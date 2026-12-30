import { eq } from "drizzle-orm";
import * as schema from "../schema";
import type { DB } from "../types";
import { insertIngredientSeed, insertRecipeSeed, SEED_VERSION } from "./index";
import { INGREDIENT_SEEDS } from "./ingredients";
import { RECIPE_SEEDS } from "./recipes";

/**
 * Brings an existing database up to date with the built-in seed data. Runs on every start, so it
 * must be idempotent and must never undo the household's own edits:
 * - once, for databases older than seed version 2 (the refocus): flags (msg, salty) on seeded
 *   ingredients are set from the seeds, and seeded recipes without a toddler split step get one
 *   (custom recipes untouched). Later, a step the household cleared stays cleared;
 * - ingredients and recipes added to the seeds after this database's seed version are inserted once.
 *   Seeds the household deleted earlier are not brought back, because they are older than its version.
 */
/** Seed version that introduced the toddler-rule data (split steps, MSG/salty flags). */
const TODDLER_DATA_VERSION = 2;

export function syncSeedData(db: DB): void {
  db.transaction((tx) => {
    const household = tx.select({ seedVersion: schema.household.seedVersion }).from(schema.household).where(eq(schema.household.id, 1)).get();
    const applied = household?.seedVersion ?? SEED_VERSION;
    const fillToddlerData = applied < TODDLER_DATA_VERSION;

    const ingredientIds = new Map(tx.select({ slug: schema.ingredient.slug, id: schema.ingredient.id }).from(schema.ingredient).all().map((r) => [r.slug, r.id]));
    const storeIds = new Map(tx.select({ slug: schema.store.slug, id: schema.store.id }).from(schema.store).all().map((r) => [r.slug, r.id]));

    for (const ing of INGREDIENT_SEEDS) {
      if (ingredientIds.has(ing.slug)) {
        if (!fillToddlerData) continue;
        tx.update(schema.ingredient)
          .set({ msg: ing.msg ?? false, salty: ing.salty ?? false })
          .where(eq(schema.ingredient.slug, ing.slug))
          .run();
      } else if ((ing.since ?? 1) > applied) {
        ingredientIds.set(ing.slug, insertIngredientSeed(tx, ing, storeIds));
      }
    }

    const recipes = new Map(
      tx
        .select({ slug: schema.recipe.slug, isCustom: schema.recipe.isCustom, split: schema.recipe.toddlerSplitStep })
        .from(schema.recipe)
        .all()
        .map((r) => [r.slug, r]),
    );
    for (const r of RECIPE_SEEDS) {
      const existing = recipes.get(r.slug);
      if (existing) {
        if (fillToddlerData && !existing.isCustom && existing.split == null && r.toddlerSplitStep != null) {
          tx.update(schema.recipe).set({ toddlerSplitStep: r.toddlerSplitStep }).where(eq(schema.recipe.slug, r.slug)).run();
        }
      } else if ((r.since ?? 1) > applied && r.ingredients.every(([slug]) => ingredientIds.has(slug))) {
        insertRecipeSeed(tx, r, ingredientIds);
      }
    }

    if (household && applied < SEED_VERSION) {
      tx.update(schema.household).set({ seedVersion: SEED_VERSION }).where(eq(schema.household.id, 1)).run();
    }
  });
}
