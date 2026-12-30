import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/test-db";
import { DEFAULT_TODDLER_RULES } from "@/lib/constants";
import { indexIngredients } from "@/lib/planner";
import { I, ingredients, recipes, R } from "@/lib/planner/test-fixtures";
import type { PIngredient, PRecipe } from "@/lib/planner/types";
import { loadIngredients, loadRecipes } from "@/server/planner-data";
import { toddlerFit, toddlerNote, toddlerStatusOf } from "./toddler";

const MSG = 90;
const extra: PIngredient[] = [
  { id: MSG, name: "Kaldu bubuk", category: "bumbu", allergens: [], animal: null, sugary: false, spicy: false, msg: true, salty: true, staple: true, perishable: false, chokingHazard: null },
];
const idx = indexIngredients([...ingredients, ...extra]);
const byId = (id: number) => recipes.find((r) => r.id === id)!;

const plain = byId(R.sayurBening);
const chiliAtStep3: PRecipe = { ...byId(R.tumisKangkung), toddlerSplitStep: 3 };
const chiliNoSplit: PRecipe = { ...byId(R.tumisKangkung), toddlerSplitStep: null };
const saltySweet = byId(R.tempeBacem);
const withMsg: PRecipe = { ...plain, toddlerSplitStep: 2, ingredients: [...plain.ingredients, { ingredientId: MSG, quantity: 3, optional: false }] };

describe("toddler rules", () => {
  it("treats a recipe without chili or MSG as safe", () => expect(toddlerFit(plain, idx, DEFAULT_TODDLER_RULES)).toEqual({ kind: "aman" }));

  it("sets the toddler portion aside at the split step", () =>
    expect(toddlerFit(chiliAtStep3, idx, DEFAULT_TODDLER_RULES)).toEqual({ kind: "sisihkan", step: 3, conflicts: ["cabai"] }));

  it("is not for the toddler when chili is in the base without a split step", () =>
    expect(toddlerFit({ ...chiliNoSplit, toddler: "aman" }, idx, DEFAULT_TODDLER_RULES).kind).toBe("tidak"));
  it("sets the portion aside without a step number when the recipe is marked adaptable", () => {
    const fit = toddlerFit(chiliNoSplit, idx, DEFAULT_TODDLER_RULES); // toddler: "sesuaikan", no split step
    expect(fit).toEqual({ kind: "sisihkan", step: null, conflicts: ["cabai"] });
    expect(toddlerNote(fit, DEFAULT_TODDLER_RULES)).toBe("Sisihkan porsi si kecil sebelum cabai masuk.");
  });

  it("flags MSG when the family avoids it", () => {
    expect(toddlerFit(withMsg, idx, DEFAULT_TODDLER_RULES)).toEqual({ kind: "sisihkan", step: 2, conflicts: ["msg"] });
    expect(toddlerFit(withMsg, idx, { ...DEFAULT_TODDLER_RULES, noMsg: false })).toEqual({ kind: "aman" });
  });

  it("allows salt and sugar in small amounts by default", () => expect(toddlerFit(saltySweet, idx, DEFAULT_TODDLER_RULES)).toEqual({ kind: "aman" }));

  it("flags salt and sugar when the rules say hindari", () =>
    expect(toddlerFit(saltySweet, idx, { ...DEFAULT_TODDLER_RULES, saltSugar: "hindari" }).kind).not.toBe("aman"));

  it("ignores chili when the family allows it", () =>
    expect(toddlerFit(chiliNoSplit, idx, { ...DEFAULT_TODDLER_RULES, noChili: false })).toEqual({ kind: "aman" }));

  it("never offers a recipe marked not for toddlers", () =>
    expect(toddlerFit({ ...plain, toddler: "tidak" }, idx, DEFAULT_TODDLER_RULES).kind).toBe("tidak"));

  it("ignores optional chili", () => {
    const optionalChili: PRecipe = { ...plain, ingredients: [...plain.ingredients, { ingredientId: I.cabai, quantity: 5, optional: true }] };
    expect(toddlerFit(optionalChili, idx, DEFAULT_TODDLER_RULES)).toEqual({ kind: "aman" });
  });

  it("maps fits onto the badge status", () => {
    expect(toddlerStatusOf({ kind: "aman" })).toBe("aman");
    expect(toddlerStatusOf({ kind: "sisihkan", step: 2, conflicts: ["cabai"] })).toBe("sesuaikan");
    expect(toddlerStatusOf({ kind: "tidak", conflicts: ["cabai"] })).toBe("tidak");
  });

  it("writes the set-aside note with the seasoning", () =>
    expect(toddlerNote({ kind: "sisihkan", step: 3, conflicts: ["cabai", "msg"] }, { ...DEFAULT_TODDLER_RULES, seasoningNote: "kaldu rumahan" })).toBe(
      "Sisihkan porsi si kecil di langkah 3, sebelum cabai dan penyedap masuk. Pakai kaldu rumahan.",
    ));

  it("writes notes for safe and unsuitable dishes", () => {
    expect(toddlerNote({ kind: "aman" }, DEFAULT_TODDLER_RULES)).toBeNull();
    expect(toddlerNote({ kind: "aman" }, { ...DEFAULT_TODDLER_RULES, seasoningNote: "kaldu rumahan" })).toBe("Untuk si kecil pakai kaldu rumahan.");
    expect(toddlerNote({ kind: "tidak", conflicts: ["cabai"] }, DEFAULT_TODDLER_RULES)).toBe("Pedas dari awal, siapkan menu lain untuk si kecil.");
    expect(toddlerNote({ kind: "tidak", conflicts: [] }, DEFAULT_TODDLER_RULES)).toBe("Belum cocok untuk si kecil.");
    expect(toddlerNote({ kind: "sisihkan", step: 1, conflicts: ["garam_gula"] }, DEFAULT_TODDLER_RULES)).toBe(
      "Sisihkan porsi si kecil di langkah 1, sebelum garam dan gula masuk.",
    );
  });

  it("keeps every seeded recipe except tum-ayam and lawar-ayam shareable", () => {
    const db = createTestDb();
    const seededIdx = indexIngredients(loadIngredients(db));
    const slugs = new Map(db.$client.prepare("SELECT id, slug FROM recipe").all().map((r) => [(r as { id: number }).id, (r as { slug: string }).slug]));
    const notShareable = loadRecipes(db)
      .filter((r) => toddlerFit(r, seededIdx, DEFAULT_TODDLER_RULES).kind === "tidak")
      .map((r) => slugs.get(r.id))
      .sort();
    expect(notShareable).toEqual(["lawar-ayam", "tum-ayam"]);
  });

  it("keeps seeded recipes shareable when the family avoids salt and sugar", () => {
    const db = createTestDb();
    const seededIdx = indexIngredients(loadIngredients(db));
    const slugs = new Map(db.$client.prepare("SELECT id, slug FROM recipe").all().map((r) => [(r as { id: number }).id, (r as { slug: string }).slug]));
    const strict = { ...DEFAULT_TODDLER_RULES, saltSugar: "hindari" as const };
    const fits = loadRecipes(db).map((r) => [slugs.get(r.id), toddlerFit(r, seededIdx, strict)] as const);
    expect(fits.filter(([, f]) => f.kind === "tidak").map(([slug]) => slug).sort()).toEqual(["lawar-ayam", "tum-ayam"]);
    // Recipes with their own set-aside step name it.
    expect(Object.fromEntries(fits.filter(([slug]) => slug === "sayur-bening-bayam" || slug === "bubur-ayam"))).toMatchObject({
      "sayur-bening-bayam": { kind: "sisihkan", step: 4 },
      "bubur-ayam": { kind: "sisihkan", step: 4 },
    });
  });
});
