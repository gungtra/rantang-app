import { SLOT_MEAL_TYPE, type EaterGroup, type Equipment, type MealSlot, type ToddlerRules } from "@/lib/constants";
import { hardFilter } from "@/lib/planner/filter";
import { indexIngredients, totalMinutes } from "@/lib/planner/recipe-facts";
import { mixSeed } from "@/lib/planner/rng";
import { parseDate } from "@/lib/planner/slots";
import type { PHousehold, PIngredient, PRecipe } from "@/lib/planner/types";
import { toddlerFit, toddlerNote, type ToddlerFit } from "@/lib/toddler";

export interface SuggestInput {
  recipes: PRecipe[];
  ingredients: PIngredient[];
  household: PHousehold;
  /** Ingredient ids in the kitchen memory. */
  available: number[];
  /** Ingredient ids not confirmed for a while ("masih ada?"); a subset of `available`. */
  stale: number[];
  groups: EaterGroup[];
  slot: MealSlot;
  /** Time available in minutes; null = santai. */
  maxMinutes: number | null;
  rules: ToddlerRules;
  /** recipeId → date (YYYY-MM-DD) it was last cooked. */
  lastCooked: Record<number, string>;
  /** recipeId → average rating 1..5. */
  ratings: Record<number, number>;
  /** YYYY-MM-DD (WITA); seeds the daily variety. */
  today: string;
  offset?: number;
  limit?: number;
}

export interface Suggestion {
  recipe: PRecipe;
  minutes: number;
  /** Never cooked before. */
  isNew: boolean;
  /** Required, non-staple ingredients in the kitchen. */
  have: number[];
  /** Of `have`, the ones that may be gone ("masih ada?"). */
  staleHave: number[];
  /** Required, non-staple ingredients to buy. */
  missing: number[];
  missingEquipment: Equipment[];
  /** Null when the toddler is not eating this meal. */
  toddler: ToddlerFit | null;
  toddlerNote: string | null;
  /** For adults-only dishes when the toddler eats too: a quick dish for the toddler. */
  toddlerAlternative: { recipeId: number; name: string } | null;
  score: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** Minutes a toddler alternative may take. */
const QUICK_TODDLER_MINUTES = 20;

function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY_MS);
}

/**
 * "Masak apa sekarang?": ranks recipes for one meal slot by what is in the kitchen, the time
 * available, the toddler rules, and variety. Deterministic for the same inputs and day.
 *
 * Score: 100 × coverage − 12 × missing − 25 × missing equipment; +10 never cooked; −30 cooked in
 * the last 2 days, −12 in the last 6; +4 × (rating − 3); when the toddler eats too, +8 shareable or
 * −20 adults-only; plus 0..6 of daily variety.
 */
export function suggestRecipes(input: SuggestInput): { items: Suggestion[]; total: number } {
  const { recipes, household, groups, slot, rules, today, offset = 0, limit = 5 } = input;
  const idx = indexIngredients(input.ingredients);
  const have = new Set(input.available);
  const stale = new Set(input.stale);
  const forToddler = groups.includes("kecil");
  const toddlerOnly = forToddler && groups.length === 1;
  const mealType = SLOT_MEAL_TYPE[slot];
  // Equipment is ranked, not filtered: show "butuh oven" rather than hiding the recipe.
  const relaxed: PHousehold = { ...household, equipment: [...new Set([...household.equipment, ...recipes.flatMap((r) => r.equipment)])] };
  const dayNumber = Number(today.replaceAll("-", ""));

  const ranked: Suggestion[] = [];
  for (const recipe of recipes) {
    if (!hardFilter(recipe, relaxed, idx, mealType).ok) continue;
    const minutes = totalMinutes(recipe);
    if (input.maxMinutes != null && minutes > input.maxMinutes) continue;
    const fit = forToddler ? toddlerFit(recipe, idx, rules) : null;
    if (toddlerOnly && fit?.kind === "tidak") continue;

    const required = recipe.ingredients.filter((ri) => !ri.optional && !idx.get(ri.ingredientId)?.staple).map((ri) => ri.ingredientId);
    const haveIds = required.filter((id) => have.has(id));
    const missing = required.filter((id) => !have.has(id));
    const missingEquipment = recipe.equipment.filter((e) => !household.equipment.includes(e));
    const coverage = required.length === 0 ? 1 : haveIds.length / required.length;
    const last = input.lastCooked[recipe.id];
    const since = last ? daysBetween(last, today) : null;
    const rating = input.ratings[recipe.id];

    let score = 100 * coverage - 12 * missing.length - 25 * missingEquipment.length;
    if (since == null) score += 10;
    else if (since <= 2) score -= 30;
    else if (since <= 6) score -= 12;
    if (rating) score += 4 * (rating - 3);
    if (forToddler && !toddlerOnly) score += fit?.kind === "tidak" ? -20 : 8;
    score += mixSeed(dayNumber, recipe.id) % 7;

    ranked.push({
      recipe,
      minutes,
      isNew: since == null,
      have: haveIds,
      staleHave: haveIds.filter((id) => stale.has(id)),
      missing,
      missingEquipment,
      toddler: fit,
      toddlerNote: fit ? toddlerNote(fit, rules) : null,
      toddlerAlternative: null,
      score,
    });
  }

  ranked.sort((a, b) => b.score - a.score || a.minutes - b.minutes || a.recipe.id - b.recipe.id);

  if (forToddler && !toddlerOnly) {
    const alt = ranked.find((s) => s.toddler?.kind !== "tidak" && s.minutes <= QUICK_TODDLER_MINUTES);
    if (alt) {
      for (const s of ranked) {
        if (s.toddler?.kind === "tidak") s.toddlerAlternative = { recipeId: alt.recipe.id, name: alt.recipe.name };
      }
    }
  }

  return { items: ranked.slice(offset, offset + limit), total: ranked.length };
}
