import { ALLERGEN_LABELS, DIET_LABELS, EQUIPMENT_LABELS, MEAL_TYPE_LABELS, type MealType } from "@/lib/constants";
import { fitsDiet, type IngredientIndex } from "./recipe-facts";
import type { PHousehold, PRecipe } from "./types";

export interface FilterResult {
  ok: boolean;
  /** Human readable reasons (Indonesian) when rejected. */
  reasons: string[];
}

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").trim();
}

/** Hard filters: allergies, dislikes, diet pattern, kitchen equipment, meal time. */
export function hardFilter(
  recipe: PRecipe,
  household: PHousehold,
  idx: IngredientIndex,
  mealType?: MealType,
): FilterResult {
  const reasons: string[] = [];

  if (mealType && !recipe.mealTypes.includes(mealType)) {
    reasons.push(`Tidak cocok untuk ${MEAL_TYPE_LABELS[mealType].toLowerCase()}`);
  }

  const terms = household.dislikeTerms.map(normalize).filter(Boolean);
  if (terms.some((t) => normalize(recipe.name).includes(t))) {
    reasons.push("Ada di daftar tidak suka");
  }

  for (const ri of recipe.ingredients) {
    if (ri.optional) continue;
    const ing = idx.get(ri.ingredientId);
    if (!ing) continue;
    const allergen = ing.allergens.find((a) => household.allergens.includes(a));
    if (allergen) reasons.push(`Mengandung ${ALLERGEN_LABELS[allergen].toLowerCase()} (${ing.name})`);
    if (household.dislikes.includes(ing.id) || terms.some((t) => normalize(ing.name).includes(t))) {
      reasons.push(`Ada ${ing.name.toLowerCase()}, yang tidak disukai`);
    }
  }

  if (!fitsDiet(recipe, household.diet, idx)) {
    reasons.push(`Tidak sesuai pola makan ${DIET_LABELS[household.diet].toLowerCase()}`);
  }

  const missing = recipe.equipment.filter((e) => !household.equipment.includes(e));
  if (missing.length > 0) {
    reasons.push(`Butuh ${missing.map((e) => EQUIPMENT_LABELS[e].toLowerCase()).join(", ")}`);
  }

  return { ok: reasons.length === 0, reasons };
}
