import * as s from "@/db/schema";
import type { DB } from "@/db/types";
import { EQUIPMENT_LABELS, GROUP_SLOTS, MEAL_SLOTS } from "@/lib/constants";
import { homeListKey, type Audience } from "@/lib/home";
import { chokingWarnings, indexIngredients, totalMinutes } from "@/lib/planner/recipe-facts";
import { suggestRecipes } from "@/lib/suggest";
import { toddlerFit, toddlerNote } from "@/lib/toddler";
import { loadSuggestInput } from "./suggest-service";

/** Suggestions per meal and audience: enough to browse with "Saran lain"; Masak apa has the full list. */
const PER_LIST = 12;

export type HomeIngredient = { name: string; state: "ada" | "cek" | "kurang" | "opsional" };

export type HomeDish = {
  id: number;
  slug: string;
  name: string;
  illustration: string | null;
  photo: string | null;
  minutes: number;
  calories: number;
  ingredients: HomeIngredient[];
  /** Equipment labels this household lacks. */
  missingEquipment: string[];
  /** How to handle the toddler's portion: the family's rules, choking hazards, then the recipe's own notes. */
  toddlerAdvice: string[];
};

export type HomeMenu = {
  /** Every dish the lists (and today's plans) mention. */
  dishes: Record<number, HomeDish>;
  /** `${slot}.${audience.key}` → recipe ids, best first. */
  lists: Record<string, number[]>;
};

/**
 * The suggestions behind Hari ini, for every meal and audience at once, so switching between them is instant.
 * Same ranking as Masak apa. For the whole family, dishes that do not suit the toddler are left out: picking
 * one would put it on the toddler's menu too.
 */
export function loadHomeMenu(db: DB, a: { audiences: Audience[]; plannedIds: number[]; today: string; now: Date }): HomeMenu {
  const base = loadSuggestInput(db, { slot: "siang", groups: ["dewasa"], maxMinutes: null, today: a.today, now: a.now, limit: Number.POSITIVE_INFINITY });
  const lists: HomeMenu["lists"] = {};
  const wanted = new Set(a.plannedIds);
  for (const slot of MEAL_SLOTS) {
    for (const audience of a.audiences) {
      if (!audience.groups.every((g) => GROUP_SLOTS[g].includes(slot))) continue;
      const ids = suggestRecipes({ ...base, slot, groups: audience.groups })
        .items.filter((it) => it.toddler?.kind !== "tidak")
        .slice(0, PER_LIST)
        .map((it) => it.recipe.id);
      lists[homeListKey(slot, audience.key)] = ids;
      ids.forEach((id) => wanted.add(id));
    }
  }

  const idx = indexIngredients(base.ingredients);
  const available = new Set(base.available);
  const stale = new Set(base.stale);
  const looks = new Map(
    db.select({ id: s.recipe.id, slug: s.recipe.slug, illustration: s.recipe.illustration, photo: s.recipe.photo }).from(s.recipe).all().map((r) => [r.id, r]),
  );
  const dishes: HomeMenu["dishes"] = {};
  for (const r of base.recipes) {
    if (!wanted.has(r.id)) continue;
    const look = looks.get(r.id)!;
    const note = toddlerNote(toddlerFit(r, idx, base.rules), base.rules);
    dishes[r.id] = {
      ...look,
      name: r.name,
      minutes: totalMinutes(r),
      calories: r.calories,
      ingredients: r.ingredients.map((ri) => {
        const ing = idx.get(ri.ingredientId);
        const have = ing?.staple || available.has(ri.ingredientId);
        const state = have ? (!ing?.staple && stale.has(ri.ingredientId) ? "cek" : "ada") : ri.optional ? "opsional" : "kurang";
        return { name: ing?.name ?? "Bahan", state };
      }),
      missingEquipment: r.equipment.filter((e) => !base.household.equipment.includes(e)).map((e) => EQUIPMENT_LABELS[e]),
      toddlerAdvice: [...new Set([...(note ? [note] : []), ...chokingWarnings(r, idx), ...r.toddlerNotes])],
    };
  }
  return { dishes, lists };
}
