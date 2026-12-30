import { sql } from "drizzle-orm";
import * as schema from "../schema";
import type { DB, Tx } from "../types";

import { DEFAULT_PANTRY, INGREDIENT_SEEDS, type IngredientSeed } from "./ingredients";
import { RECIPE_SEEDS, type RecipeSeed } from "./recipes";
import { DEFAULT_ACTIVE_STORES, STORE_SEEDS } from "./stores";

/**
 * Version of the built-in seed data. Bump it when seeds gain recipes or ingredients and give the new
 * entries `since: <new version>`; `syncSeedData` inserts them into existing databases once.
 */
export const SEED_VERSION = 3;

/** Rounds estimated prices to the nearest Rp500, like real price tags. */
function roundPrice(v: number): number {
  return Math.max(500, Math.round(v / 500) * 500);
}

/** Which price list entries a store gets for an ingredient. */
function packsFor(ing: IngredientSeed, store: (typeof STORE_SEEDS)[number]) {
  if (!store.priceList) return [];
  // Tukang sayur keliling carries fresh food and basic spices, not sacks of rice or fridge items.
  if (store.kind === "keliling" && (ing.category === "pokok" || ing.category === "kulkas")) return [];
  return ing[store.priceList] ?? [];
}

export function isSeeded(db: DB): boolean {
  const row = db.select({ n: sql<number>`count(*)` }).from(schema.store).get();
  return (row?.n ?? 0) > 0;
}

/** Inserts stores, ingredients with estimated package prices, recipes and the default household. */
export function seedDatabase(db: DB): void {
  db.transaction((tx) => {
    const storeIds = new Map<string, number>();
    STORE_SEEDS.forEach((s, i) => {
      const row = tx
        .insert(schema.store)
        .values({ slug: s.slug, name: s.name, kind: s.kind, isActive: DEFAULT_ACTIVE_STORES.includes(s.slug), sortOrder: i })
        .returning({ id: schema.store.id })
        .get();
      storeIds.set(s.slug, row.id);
    });

    const ingredientIds = new Map<string, number>();
    for (const ing of INGREDIENT_SEEDS) ingredientIds.set(ing.slug, insertIngredientSeed(tx, ing, storeIds));
    for (const r of RECIPE_SEEDS) insertRecipeSeed(tx, r, ingredientIds);

    tx.insert(schema.household).values({ id: 1, toddlerAges: [12], seedVersion: SEED_VERSION }).onConflictDoNothing().run();

    for (const slug of DEFAULT_PANTRY) {
      const ingredientId = ingredientIds.get(slug);
      if (ingredientId) tx.insert(schema.pantryItem).values({ ingredientId, quantity: null }).run();
    }
  });
}

/** Inserts one seeded ingredient with its estimated packages at the given stores. Returns its id. */
export function insertIngredientSeed(tx: Tx, ing: IngredientSeed, storeIds: Map<string, number>): number {
  const row = tx
    .insert(schema.ingredient)
    .values({
      slug: ing.slug,
      name: ing.name,
      category: ing.category,
      baseUnit: ing.unit,
      altUnit: ing.alt?.[0] ?? null,
      altUnitSize: ing.alt?.[1] ?? null,
      allergens: ing.allergens ?? [],
      animal: ing.animal ?? null,
      sugary: ing.sugary ?? false,
      spicy: ing.spicy ?? false,
      msg: ing.msg ?? false,
      salty: ing.salty ?? false,
      staple: ing.staple ?? false,
      perishable: ing.perishable ?? false,
      chokingHazard: ing.choking ?? null,
      icon: ing.icon,
    })
    .returning({ id: schema.ingredient.id })
    .get();

  for (const store of STORE_SEEDS) {
    const storeId = storeIds.get(store.slug);
    if (!storeId) continue;
    for (const [label, size, price] of packsFor(ing, store)) {
      tx.insert(schema.ingredientPackage)
        .values({ ingredientId: row.id, storeId, label, size, price: roundPrice(price * store.multiplier), isEstimate: true })
        .run();
    }
  }
  return row.id;
}

/** Inserts one seeded recipe. Every ingredient slug must already exist. */
export function insertRecipeSeed(tx: Tx, r: RecipeSeed, ingredientIds: Map<string, number>): number {
  const row = tx
    .insert(schema.recipe)
    .values({
      slug: r.slug,
      name: r.name,
      description: r.description,
      prepMinutes: r.prep,
      cookMinutes: r.cook,
      equipment: r.equipment,
      styles: r.styles,
      mealTypes: r.meals,
      calories: r.kcal,
      protein: r.protein,
      carbs: r.carbs,
      fat: r.fat,
      baseServings: r.servings ?? 4,
      role: r.role,
      toddler: r.toddler,
      toddlerNotes: r.toddlerNotes,
      toddlerSplitStep: r.toddlerSplitStep ?? null,
      steps: r.steps.map((s) => (typeof s === "string" ? { text: s } : { text: s[0], minutes: s[1] })),
      mainProtein: r.mainProtein,
      cookMethod: r.method,
      leftoverFriendly: r.leftover ?? false,
      servedWithRice: r.withRice ?? true,
      illustration: r.illustration,
    })
    .returning({ id: schema.recipe.id })
    .get();
  r.ingredients.forEach(([slug, qty, note, optional], i) => {
    const ingredientId = ingredientIds.get(slug);
    if (!ingredientId) throw new Error(`Recipe ${r.slug}: unknown ingredient ${slug}`);
    tx.insert(schema.recipeIngredient)
      .values({ recipeId: row.id, ingredientId, quantity: qty, note: note ?? null, optional: optional ?? false, sortOrder: i })
      .run();
  });
  return row.id;
}
