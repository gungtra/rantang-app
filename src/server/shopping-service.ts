import { and, eq, inArray, isNotNull } from "drizzle-orm";
import * as s from "@/db/schema";
import type { Conn, DB } from "@/db/types";
import { bestPackCombo, indexPackages } from "@/lib/planner";
import { servingsFor } from "@/lib/planner/slots";
import { addToPantry, takeFromPantry } from "./kitchen-service";
import { getHouseholdRow, loadActiveStoreIds, loadPackages } from "./planner-data";

/** Standalone shopping list (no longer tied to a weekly plan). Plain functions over a DB: testable. */

/** Required, non-staple ingredients of a recipe that are not in the kitchen, in recipe order. */
export function missingForRecipe(db: Conn, recipeId: number): number[] {
  const present = new Set(db.select({ id: s.pantryItem.ingredientId }).from(s.pantryItem).all().map((r) => r.id));
  return db
    .select({ id: s.recipeIngredient.ingredientId, optional: s.recipeIngredient.optional, staple: s.ingredient.staple })
    .from(s.recipeIngredient)
    .innerJoin(s.ingredient, eq(s.ingredient.id, s.recipeIngredient.ingredientId))
    .where(eq(s.recipeIngredient.recipeId, recipeId))
    .orderBy(s.recipeIngredient.sortOrder, s.recipeIngredient.id)
    .all()
    .filter((r) => !r.optional && !r.staple && !present.has(r.id))
    .map((r) => r.id);
}

/**
 * Adds ingredients with the cheapest package combination at the household's stores (any store
 * when none of them sells it). Ingredients already on the list and not yet ticked are skipped.
 * Returns the number of lines added. `now` stamps the new lines (see `syncPlannedLines`).
 */
export function addIngredientsToList(db: Conn, items: { ingredientId: number; quantity: number }[], now?: Date): number {
  const pending = new Set(
    db
      .select({ id: s.shoppingListItem.ingredientId })
      .from(s.shoppingListItem)
      .where(eq(s.shoppingListItem.checked, false))
      .all()
      .map((r) => r.id),
  );
  const idx = indexPackages(loadPackages(db), loadActiveStoreIds(db));
  let added = 0;
  db.transaction((tx) => {
    for (const { ingredientId, quantity } of items) {
      if (pending.has(ingredientId)) continue;
      pending.add(ingredientId);
      const combo = bestPackCombo(ingredientId, quantity, idx);
      if (!combo) {
        tx.insert(s.shoppingListItem).values({ ingredientId, packCount: 1, price: 0, createdAt: now }).run();
        added++;
        continue;
      }
      for (const { pkg, count } of combo.parts) {
        if (count <= 0) continue;
        tx.insert(s.shoppingListItem)
          .values({
            ingredientId,
            storeId: pkg.storeId,
            packageId: pkg.id,
            packageLabel: pkg.label,
            packCount: count,
            packSize: pkg.size,
            price: pkg.price * count,
            fromOtherStore: combo.fromOtherStore,
            createdAt: now,
          })
          .run();
        added++;
      }
    }
  });
  return added;
}

/** What the dishes planned for `date` need and the kitchen lacks, summed per ingredient; `stamp` is the plan that owns the line. */
function plannedNeeds(db: Conn, date: string): Map<number, { quantity: number; stamp: Date }> {
  const household = getHouseholdRow(db);
  const plans = db
    .select({ group: s.mealLog.eaterGroup, plannedAt: s.mealLog.updatedAt, recipeId: s.recipe.id, baseServings: s.recipe.baseServings })
    .from(s.mealLog)
    .innerJoin(s.recipe, eq(s.recipe.id, s.mealLog.recipeId))
    .where(and(eq(s.mealLog.date, date), eq(s.mealLog.status, "rencana")))
    .orderBy(s.mealLog.updatedAt, s.mealLog.id)
    .all();
  const needs = new Map<number, { quantity: number; stamp: Date }>();
  for (const plan of plans) {
    const missing = new Set(missingForRecipe(db, plan.recipeId));
    const scale = servingsFor(household, [plan.group]) / Math.max(1, plan.baseServings);
    for (const l of db.select().from(s.recipeIngredient).where(eq(s.recipeIngredient.recipeId, plan.recipeId)).all()) {
      if (l.optional || !missing.has(l.ingredientId)) continue;
      const before = needs.get(l.ingredientId);
      needs.set(l.ingredientId, { quantity: (before?.quantity ?? 0) + l.quantity * scale, stamp: before?.stamp ?? plan.plannedAt });
    }
  }
  return needs;
}

/**
 * Brings the shopping lines of planned dishes in line with what is planned for `date` now, after a dish was
 * planned, cancelled, replaced or resolved. Lines a plan added carry that plan's own time as `createdAt`;
 * `stamps` are the plans from before the change. Lines that were already there, manual items and ticked
 * lines are never touched.
 */
export function syncPlannedLines(db: Conn, date: string, stamps: Date[]): void {
  const needs = plannedNeeds(db, date);
  const lines = stamps.length
    ? db
        .select()
        .from(s.shoppingListItem)
        .where(and(inArray(s.shoppingListItem.createdAt, stamps), eq(s.shoppingListItem.checked, false), isNotNull(s.shoppingListItem.ingredientId)))
        .all()
    : [];
  const idx = indexPackages(loadPackages(db), loadActiveStoreIds(db));
  const packs = (rows: { id: number | null; count: number }[]) => rows.map((r) => `${r.id}x${r.count}`).sort().join();
  for (const ingredientId of new Set(lines.map((l) => l.ingredientId!))) {
    const own = lines.filter((l) => l.ingredientId === ingredientId);
    const where = inArray(s.shoppingListItem.id, own.map((l) => l.id));
    const need = needs.get(ingredientId);
    const combo = need && bestPackCombo(ingredientId, need.quantity, idx);
    const wanted = combo ? combo.parts.filter((p) => p.count > 0).map((p) => ({ id: p.pkg.id, count: p.count })) : [{ id: null, count: 1 }];
    // Same packages as before: keep the lines, so a phone showing them can still tick them.
    if (need && packs(wanted) === packs(own.map((l) => ({ id: l.packageId, count: l.packCount })))) {
      db.update(s.shoppingListItem).set({ createdAt: need.stamp }).where(where).run();
    } else db.delete(s.shoppingListItem).where(where).run();
  }
  for (const [ingredientId, need] of needs) addIngredientsToList(db, [{ ingredientId, quantity: need.quantity }], need.stamp);
}

/**
 * Someone asked for these ingredients themselves ("Tambah yang kurang"): lines a plan already put on the list
 * become theirs, so cancelling the plan leaves them. Whole seconds, like the column default: never a plan's time.
 */
export function keepRequestedLines(db: Conn, ingredientIds: number[], now: Date): void {
  if (ingredientIds.length === 0) return;
  db.update(s.shoppingListItem)
    .set({ createdAt: new Date(Math.floor(now.getTime() / 1000) * 1000) })
    .where(and(inArray(s.shoppingListItem.ingredientId, ingredientIds), eq(s.shoppingListItem.checked, false)))
    .run();
}

/**
 * Ticks or un-ticks lines. Ticking puts the bought amount into the kitchen memory; un-ticking
 * (a mis-tap) takes it back out. Lines already in the requested state are left alone.
 */
export function setChecked(db: DB, ids: number[], checked: boolean, now: Date): void {
  if (ids.length === 0) return;
  db.transaction((tx) => {
    const rows = tx
      .select({ item: s.shoppingListItem, pkgSize: s.ingredientPackage.size })
      .from(s.shoppingListItem)
      .leftJoin(s.ingredientPackage, eq(s.ingredientPackage.id, s.shoppingListItem.packageId))
      .where(and(inArray(s.shoppingListItem.id, ids), eq(s.shoppingListItem.checked, !checked)))
      .all();
    for (const { item, pkgSize } of rows) {
      tx.update(s.shoppingListItem)
        .set({ checked, checkedAt: checked ? now : null })
        .where(eq(s.shoppingListItem.id, item.id))
        .run();
      if (item.ingredientId == null) continue;
      const size = item.packSize ?? pkgSize;
      const amount = size != null ? size * item.packCount : null;
      if (checked) addToPantry(tx, item.ingredientId, amount, now);
      else if (amount != null) takeFromPantry(tx, item.ingredientId, amount);
    }
  });
}

/** "Selesai belanja": removes the ticked lines. Returns how many were removed. */
export function clearChecked(db: DB): number {
  return db.delete(s.shoppingListItem).where(eq(s.shoppingListItem.checked, true)).run().changes;
}

export function addManualItem(db: DB, name: string): void {
  db.insert(s.shoppingListItem).values({ manualName: name.trim(), packCount: 1, price: 0 }).run();
}

export function deleteItem(db: DB, id: number): void {
  db.delete(s.shoppingListItem).where(eq(s.shoppingListItem.id, id)).run();
}

/**
 * "Harga di toko": stores the price actually paid for one package. Updates the package (no longer
 * an estimate) and the matching list lines; checkmarks and stores stay as they are.
 */
export function recordActualPrice(db: DB, input: { itemIds: number[]; price: number }): { ok: true } | { ok: false; message: string } {
  const items = db.select().from(s.shoppingListItem).where(inArray(s.shoppingListItem.id, input.itemIds)).all();
  const packageIds = [...new Set(items.map((i) => i.packageId))];
  if (!items.length || packageIds.length !== 1 || packageIds[0] == null) return { ok: false, message: "Barang ini tidak punya harga kemasan." };
  const packageId = packageIds[0];
  db.transaction((tx) => {
    tx.update(s.ingredientPackage).set({ price: input.price, isEstimate: false, updatedAt: new Date() }).where(eq(s.ingredientPackage.id, packageId)).run();
    for (const it of items) {
      tx.update(s.shoppingListItem).set({ price: input.price * it.packCount }).where(eq(s.shoppingListItem.id, it.id)).run();
    }
  });
  return { ok: true };
}
