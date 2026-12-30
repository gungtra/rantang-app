import * as s from "@/db/schema";
import type { DB } from "@/db/types";
import type { EaterGroup, MealSlot } from "@/lib/constants";
import { isStale } from "@/lib/kitchen";
import type { SuggestInput } from "@/lib/suggest";
import { lastCookedByRecipe } from "./day-service";
import { getHouseholdRow, loadIngredients, loadRatings, loadRecipes, toPHousehold } from "./planner-data";

/** Builds the suggestion input from the database: recipes, the kitchen memory, history and rules. */
export function loadSuggestInput(
  db: DB,
  a: { slot: MealSlot; groups: EaterGroup[]; maxMinutes: number | null; today: string; now: Date; offset?: number; limit?: number },
): SuggestInput {
  const household = getHouseholdRow(db);
  const ingredients = loadIngredients(db);
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const pantry = db.select().from(s.pantryItem).all();
  const stale = pantry.filter((p) => {
    const ing = byId.get(p.ingredientId);
    return ing ? isStale(p.lastConfirmedAt, { ...ing, frozen: p.frozen }, a.now) : false;
  });
  return {
    recipes: loadRecipes(db),
    ingredients,
    household: toPHousehold(household),
    available: pantry.map((p) => p.ingredientId),
    stale: stale.map((p) => p.ingredientId),
    groups: a.groups,
    slot: a.slot,
    maxMinutes: a.maxMinutes,
    rules: household.toddlerRules,
    lastCooked: lastCookedByRecipe(db),
    ratings: loadRatings(db),
    today: a.today,
    offset: a.offset,
    limit: a.limit,
  };
}
