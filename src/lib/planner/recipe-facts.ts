import type { DietPattern } from "@/lib/constants";
import type { PIngredient, PRecipe } from "./types";

export type IngredientIndex = Map<number, PIngredient>;

export function indexIngredients(list: PIngredient[]): IngredientIndex {
  return new Map(list.map((i) => [i.id, i]));
}

function requiredIngredients(recipe: PRecipe, idx: IngredientIndex): PIngredient[] {
  return recipe.ingredients
    .filter((ri) => !ri.optional)
    .map((ri) => idx.get(ri.ingredientId))
    .filter((i): i is PIngredient => Boolean(i));
}

export function isSpicy(recipe: PRecipe, idx: IngredientIndex): boolean {
  return requiredIngredients(recipe, idx).some((i) => i.spicy);
}

export function totalMinutes(recipe: Pick<PRecipe, "prepMinutes" | "cookMinutes">): number {
  return recipe.prepMinutes + recipe.cookMinutes;
}

/** Automatic choking-hazard warnings from the recipe's ingredients. */
export function chokingWarnings(recipe: PRecipe, idx: IngredientIndex): string[] {
  const out: string[] = [];
  for (const ri of recipe.ingredients) {
    const ing = idx.get(ri.ingredientId);
    if (ing?.chokingHazard && !out.includes(ing.chokingHazard)) out.push(ing.chokingHazard);
  }
  return out;
}

/** Grams of sugary ingredients per portion. */
function sugarPerPortion(recipe: PRecipe, idx: IngredientIndex): number {
  let total = 0;
  for (const ri of recipe.ingredients) {
    if (ri.optional) continue;
    if (idx.get(ri.ingredientId)?.sugary) total += ri.quantity;
  }
  return total / Math.max(1, recipe.baseServings);
}

/** Whether the recipe fits a diet pattern (derived from ingredients and nutrition). */
export function fitsDiet(recipe: PRecipe, diet: DietPattern, idx: IngredientIndex): boolean {
  const req = requiredIngredients(recipe, idx);
  switch (diet) {
    case "bebas":
      return true;
    case "vegetarian":
      return !req.some((i) => i.animal === "daging" || i.animal === "unggas" || i.animal === "ikan" || i.animal === "seafood");
    case "pescatarian":
      return !req.some((i) => i.animal === "daging" || i.animal === "unggas");
    case "tinggi_protein":
      return recipe.protein >= 15;
    case "rendah_gula":
      return sugarPerPortion(recipe, idx) <= 5;
    case "diet_ringan":
      return recipe.calories <= 420 && recipe.cookMethod !== "goreng";
  }
}

/** Diet labels that apply to a recipe, for display and filtering in the UI. */
export function dietTags(recipe: PRecipe, idx: IngredientIndex): DietPattern[] {
  const all: DietPattern[] = ["vegetarian", "pescatarian", "tinggi_protein", "rendah_gula", "diet_ringan"];
  return all.filter((d) => fitsDiet(recipe, d, idx));
}
