import type { ToddlerRules, ToddlerStatus } from "@/lib/constants";
import type { IngredientIndex } from "@/lib/planner/recipe-facts";
import type { PRecipe } from "@/lib/planner/types";

/** What in a recipe goes against the family's toddler rules. */
export type ToddlerConflict = "cabai" | "msg" | "garam_gula";

/**
 * How a dish works for the toddler under the family's rules:
 * - aman: share it as is;
 * - sisihkan: share it, setting the toddler's portion aside at `step` (before chili/MSG go in);
 *   `step` is null for a recipe marked adaptable ("sesuaikan") without a known step, e.g. a family
 *   recipe whose notes say when to take the portion out;
 * - tidak: the conflict is in the base of the dish; make something else for the toddler.
 */
export type ToddlerFit =
  | { kind: "aman" }
  | { kind: "sisihkan"; step: number | null; conflicts: ToddlerConflict[] }
  | { kind: "tidak"; conflicts: ToddlerConflict[] };

export function toddlerFit(recipe: Pick<PRecipe, "toddler" | "toddlerSplitStep" | "ingredients">, idx: IngredientIndex, rules: ToddlerRules): ToddlerFit {
  const conflicts = new Set<ToddlerConflict>();
  for (const ri of recipe.ingredients) {
    if (ri.optional) continue;
    const ing = idx.get(ri.ingredientId);
    if (!ing) continue;
    if (rules.noChili && ing.spicy) conflicts.add("cabai");
    if (rules.noMsg && ing.msg) conflicts.add("msg");
    if (rules.saltSugar === "hindari" && (ing.salty || ing.sugary)) conflicts.add("garam_gula");
  }
  const list = (["cabai", "msg", "garam_gula"] as const).filter((c) => conflicts.has(c));
  if (recipe.toddler === "tidak") return { kind: "tidak", conflicts: list };
  if (list.length === 0) return { kind: "aman" };
  if (recipe.toddlerSplitStep != null) return { kind: "sisihkan", step: recipe.toddlerSplitStep, conflicts: list };
  // The author says the dish can be adapted (and usually wrote how in the toddler notes).
  if (recipe.toddler === "sesuaikan") return { kind: "sisihkan", step: null, conflicts: list };
  return { kind: "tidak", conflicts: list };
}

/** Badge status for a fit. */
export function toddlerStatusOf(fit: ToddlerFit): ToddlerStatus {
  return fit.kind === "sisihkan" ? "sesuaikan" : fit.kind;
}

const CONFLICT_WORDS: Record<ToddlerConflict, string> = { cabai: "cabai", msg: "penyedap", garam_gula: "garam dan gula" };

function joinWords(words: string[]): string {
  return words.length <= 1 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} dan ${words[words.length - 1]}`;
}

/** One line on how to handle the toddler's portion, or null when there is nothing to say. */
export function toddlerNote(fit: ToddlerFit, rules: ToddlerRules): string | null {
  const seasoning = rules.seasoningNote?.trim() || null;
  switch (fit.kind) {
    case "aman":
      return seasoning ? `Untuk si kecil pakai ${seasoning}.` : null;
    case "sisihkan": {
      const before = `${joinWords(fit.conflicts.map((c) => CONFLICT_WORDS[c]))} masuk.`;
      const text = fit.step != null ? `Sisihkan porsi si kecil di langkah ${fit.step}, sebelum ${before}` : `Sisihkan porsi si kecil sebelum ${before}`;
      return seasoning ? `${text} Pakai ${seasoning}.` : text;
    }
    case "tidak":
      return fit.conflicts.includes("cabai") ? "Pedas dari awal, siapkan menu lain untuk si kecil." : "Belum cocok untuk si kecil.";
  }
}
