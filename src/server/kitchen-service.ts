import { eq, inArray, notInArray } from "drizzle-orm";
import * as s from "@/db/schema";
import type { Conn, DB } from "@/db/types";

/**
 * Kitchen memory ("isi dapur"): what is at home, with the last time someone confirmed it.
 * Quantities are optional (null = "ada", amount unknown).
 */

/**
 * Makes the non-staple pantry exactly `ingredientIds`: new items are confirmed now, kept items keep
 * their time. Staples (salt, oil…) are assumed present and never offered in the picker, so their
 * rows are left alone.
 */
export function savePantrySelection(db: DB, ingredientIds: number[], now: Date): void {
  db.transaction((tx) => {
    const staples = tx.select({ id: s.ingredient.id }).from(s.ingredient).where(eq(s.ingredient.staple, true)).all().map((r) => r.id);
    const keep = [...ingredientIds, ...staples];
    if (keep.length === 0) tx.delete(s.pantryItem).run();
    else tx.delete(s.pantryItem).where(notInArray(s.pantryItem.ingredientId, keep)).run();
    const existing = new Set(tx.select({ id: s.pantryItem.ingredientId }).from(s.pantryItem).all().map((r) => r.id));
    for (const ingredientId of ingredientIds) {
      if (!existing.has(ingredientId)) tx.insert(s.pantryItem).values({ ingredientId, quantity: null, lastConfirmedAt: now }).run();
    }
  });
}

/** "Beku": the item is in the freezer, so it keeps much longer. */
export function setPantryFrozen(db: DB, ingredientId: number, frozen: boolean): void {
  db.update(s.pantryItem).set({ frozen, updatedAt: new Date() }).where(eq(s.pantryItem.ingredientId, ingredientId)).run();
}

/** "Masih ada": the items are still there. */
export function confirmPantry(db: DB, ingredientIds: number[], now: Date): void {
  if (ingredientIds.length === 0) return;
  db.update(s.pantryItem).set({ lastConfirmedAt: now, updatedAt: now }).where(inArray(s.pantryItem.ingredientId, ingredientIds)).run();
}

/** Adds a bought item. Known amounts add up; an unknown amount makes the total unknown. */
export function addToPantry(db: Conn, ingredientId: number, quantity: number | null, now: Date): void {
  const row = db.select().from(s.pantryItem).where(eq(s.pantryItem.ingredientId, ingredientId)).get();
  if (!row) {
    db.insert(s.pantryItem).values({ ingredientId, quantity, lastConfirmedAt: now }).run();
    return;
  }
  const total = row.quantity != null && quantity != null ? row.quantity + quantity : null;
  db.update(s.pantryItem).set({ quantity: total, lastConfirmedAt: now, updatedAt: now }).where(eq(s.pantryItem.id, row.id)).run();
}

/** Takes a known amount out of the kitchen; an item that runs out is removed, unknown amounts stay. */
export function takeFromPantry(db: Conn, ingredientId: number, quantity: number): void {
  const row = db.select().from(s.pantryItem).where(eq(s.pantryItem.ingredientId, ingredientId)).get();
  if (!row || row.quantity == null) return;
  const left = row.quantity - quantity;
  if (left <= 1e-6) db.delete(s.pantryItem).where(eq(s.pantryItem.id, row.id)).run();
  else db.update(s.pantryItem).set({ quantity: left }).where(eq(s.pantryItem.id, row.id)).run();
}

/**
 * Uses up what a cooked recipe needed (required, non-staple ingredients with a known amount).
 * Items with an unknown amount stay; staleness catches them later.
 */
export function deductCooked(db: Conn, recipeId: number, servings: number): void {
  const recipe = db.select().from(s.recipe).where(eq(s.recipe.id, recipeId)).get();
  if (!recipe) return;
  const scale = servings / Math.max(1, recipe.baseServings);
  const lines = db
    .select({ ingredientId: s.recipeIngredient.ingredientId, quantity: s.recipeIngredient.quantity, optional: s.recipeIngredient.optional, staple: s.ingredient.staple })
    .from(s.recipeIngredient)
    .innerJoin(s.ingredient, eq(s.ingredient.id, s.recipeIngredient.ingredientId))
    .where(eq(s.recipeIngredient.recipeId, recipeId))
    .all();
  for (const line of lines) {
    if (!line.optional && !line.staple) takeFromPantry(db, line.ingredientId, line.quantity * scale);
  }
}
