import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { addIngredientsToList, addManualItem, clearChecked, deleteItem, missingForRecipe, recordActualPrice, setChecked } from "./shopping-service";

function listWithPackage() {
  const db = createTestDb();
  const pkg = db.select().from(s.ingredientPackage).get()!;
  const item = db
    .insert(s.shoppingListItem)
    .values({ ingredientId: pkg.ingredientId, storeId: pkg.storeId, packageId: pkg.id, packageLabel: pkg.label, packCount: 2, price: pkg.price * 2, checked: true })
    .returning()
    .get();
  return { db, pkg, item };
}

describe("shopping list", () => {
  it("records the price paid without moving the item", () => {
    const { db, item } = listWithPackage();
    expect(recordActualPrice(db, { itemIds: [item.id], price: 7_000 })).toEqual({ ok: true });
    const pkg = db.select().from(s.ingredientPackage).where(eq(s.ingredientPackage.id, item.packageId!)).get()!;
    expect(pkg).toMatchObject({ price: 7_000, isEstimate: false });
    const after = db.select().from(s.shoppingListItem).where(eq(s.shoppingListItem.id, item.id)).get()!;
    expect(after).toMatchObject({ price: 14_000, checked: true, storeId: item.storeId });
  });

  it("refuses a price for a manual item without a package", () => {
    const db = createTestDb();
    addManualItem(db, "  Sabun cuci piring ");
    const row = db.select().from(s.shoppingListItem).get()!;
    expect(row.manualName).toBe("Sabun cuci piring");
    expect(recordActualPrice(db, { itemIds: [row.id], price: 5_000 }).ok).toBe(false);
    deleteItem(db, row.id);
    expect(db.select().from(s.shoppingListItem).all()).toHaveLength(0);
  });

  it("ticks and unticks items", () => {
    const { db, item } = listWithPackage();
    const now = new Date("2026-11-24T02:00:00Z");
    setChecked(db, [item.id], false, now);
    expect(db.select().from(s.shoppingListItem).get()).toMatchObject({ checked: false, checkedAt: null });
    setChecked(db, [item.id], true, now);
    expect(db.select().from(s.shoppingListItem).get()).toMatchObject({ checked: true, checkedAt: now });
  });

  it("adds missing ingredients at the cheapest active store", () => {
    const db = createTestDb();
    db.update(s.store).set({ isActive: true }).run();
    const pkgs = db.select().from(s.ingredientPackage).all();
    const target = [...Map.groupBy(pkgs, (p) => p.ingredientId).values()].find((list) => new Set(list.map((p) => p.storeId)).size > 1)!;
    const cheap = target.at(-1)!;
    db.update(s.ingredientPackage).set({ price: 1 }).where(eq(s.ingredientPackage.id, cheap.id)).run();
    expect(addIngredientsToList(db, [{ ingredientId: cheap.ingredientId, quantity: cheap.size }])).toBe(1);
    expect(db.select().from(s.shoppingListItem).all()).toMatchObject([{ ingredientId: cheap.ingredientId, storeId: cheap.storeId, packageId: cheap.id, packCount: 1, price: 1, checked: false }]);
  });

  it("does not add an ingredient twice while it is still unchecked", () => {
    const db = createTestDb();
    const pkg = db.select().from(s.ingredientPackage).get()!;
    expect(addIngredientsToList(db, [{ ingredientId: pkg.ingredientId, quantity: pkg.size }])).toBeGreaterThan(0);
    expect(addIngredientsToList(db, [{ ingredientId: pkg.ingredientId, quantity: pkg.size }])).toBe(0);
    const rows = db.select().from(s.shoppingListItem).all();
    setChecked(db, rows.map((r) => r.id), true, new Date());
    expect(addIngredientsToList(db, [{ ingredientId: pkg.ingredientId, quantity: pkg.size }])).toBeGreaterThan(0);
  });

  it("puts ticked items into the kitchen memory", () => {
    const { db, item, pkg } = listWithPackage();
    setChecked(db, [item.id], false, new Date());
    const now = new Date("2026-11-24T02:00:00Z");
    setChecked(db, [item.id], true, now);
    const kitchen = () => db.select().from(s.pantryItem).where(eq(s.pantryItem.ingredientId, pkg.ingredientId)).get();
    expect(kitchen()).toMatchObject({ quantity: pkg.size * 2, lastConfirmedAt: now });
    setChecked(db, [item.id], true, now); // already ticked: no double count
    expect(kitchen()!.quantity).toBe(pkg.size * 2);
    setChecked(db, [item.id], false, now); // un-ticked by mistake: taken back out
    expect(kitchen()).toBeUndefined();
  });

  it("clears only ticked items when shopping is done", () => {
    const { db } = listWithPackage();
    addManualItem(db, "Sabun");
    expect(clearChecked(db)).toBe(1);
    expect(db.select().from(s.shoppingListItem).all()).toMatchObject([{ manualName: "Sabun", checked: false }]);
  });
});

describe("missing ingredients of a recipe", () => {
  function recipeWith() {
    const db = createTestDb();
    db.delete(s.pantryItem).run();
    const id = (slug: string) => db.select().from(s.ingredient).where(eq(s.ingredient.slug, slug)).get()!.id;
    const recipe = db.insert(s.recipe).values({ slug: "uji-missing", name: "Uji" }).returning().get();
    db.insert(s.recipeIngredient)
      .values([
        { recipeId: recipe.id, ingredientId: id("ayam"), quantity: 400 },
        { recipeId: recipe.id, ingredientId: id("bawang-putih"), quantity: 8 },
        { recipeId: recipe.id, ingredientId: id("seledri"), quantity: 5, optional: true },
      ])
      .run();
    return { db, recipe, id };
  }

  it("lists required ingredients that are not in the kitchen", () => {
    const { db, recipe, id } = recipeWith();
    db.insert(s.pantryItem).values({ ingredientId: id("bawang-putih"), quantity: 50 }).run();
    expect(missingForRecipe(db, recipe.id)).toEqual([id("ayam")]);
  });

  it("leaves out staples, which Isi dapur never tracks", () => {
    const { db, recipe, id } = recipeWith();
    db.insert(s.recipeIngredient).values({ recipeId: recipe.id, ingredientId: id("garam"), quantity: 3 }).run();
    expect(missingForRecipe(db, recipe.id)).toEqual([id("ayam"), id("bawang-putih")]);
  });

  it("is empty when everything is there, even without a known amount", () => {
    const { db, recipe, id } = recipeWith();
    db.insert(s.pantryItem).values([{ ingredientId: id("bawang-putih"), quantity: null }, { ingredientId: id("ayam"), quantity: null }]).run();
    expect(missingForRecipe(db, recipe.id)).toEqual([]);
  });
});
