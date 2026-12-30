import { describe, expect, it } from "vitest";
import { bestPackCombo, indexPackages } from "./cost";
import { hardFilter } from "./filter";
import { chokingWarnings, fitsDiet, indexIngredients } from "./recipe-facts";
import { servingsFor, servingsPerMeal } from "./slots";
import { household, I, ingredients, packages, R, recipes, STORE } from "./test-fixtures";

const idx = indexIngredients(ingredients);
const recipeById = (id: number) => recipes.find((r) => r.id === id)!;

describe("portions and slots", () => {
  it("counts adults as 1, children as 1/2 and toddlers as 1/4 portion", () => {
    expect(servingsPerMeal({ adults: 2, children: 0, toddlerAges: [12] })).toBe(2.25);
    expect(servingsPerMeal({ adults: 2, children: 2, toddlerAges: [12, 30] })).toBe(3.5);
  });

  it("counts only the eaters a dish is cooked for", () => {
    const h = { adults: 2, children: 1, toddlerAges: [24] };
    expect(servingsFor(h, ["kecil"])).toBe(0.25);
    expect(servingsFor(h, ["dewasa"])).toBe(2.5); // older children eat with the adults
    expect(servingsFor(h, ["kecil", "dewasa"])).toBe(2.75);
  });
});

describe("package costing", () => {
  const pkgIdx = indexPackages(packages, [STORE.pasar, STORE.indomaret]);

  it("buys whole packages, choosing the cheapest combination", () => {
    expect(bestPackCombo(I.ayam, 400, pkgIdx)!.total).toBe(35_000); // 1/2 kg
    expect(bestPackCombo(I.ayam, 600, pkgIdx)!.total).toBe(65_000); // 1 kg beats 2 x 1/2 kg
    const big = bestPackCombo(I.ayam, 1100, pkgIdx)!;
    expect(big.total).toBe(100_000); // 1 kg + 1/2 kg
    expect(big.parts.map((p) => [p.pkg.label, p.count])).toEqual([
      ["1 kg", 1],
      ["1/2 kg", 1],
    ]);
  });

  it("falls back to another store when no chosen store sells the ingredient", () => {
    const onlyPasar = indexPackages(packages, [STORE.pasar]);
    const combo = bestPackCombo(I.kecap, 30, onlyPasar)!;
    expect(combo.fromOtherStore).toBe(true);
    expect(combo.storeId).toBe(STORE.indomaret);
  });
});

describe("hard filters and recipe facts", () => {
  it("excludes allergens, dislikes, diet, equipment and wrong meal time", () => {
    expect(hardFilter(recipeById(R.tempeBacem), household({ allergens: ["kedelai"] }), idx).ok).toBe(false);
    expect(hardFilter(recipeById(R.tumisKangkung), household({ dislikes: [I.kangkung] }), idx).ok).toBe(false);
    expect(hardFilter(recipeById(R.tumisKangkung), household({ dislikeTerms: ["KANGKUNG"] }), idx).ok).toBe(false);
    expect(hardFilter(recipeById(R.ayamGoreng), household({ diet: "vegetarian" }), idx).ok).toBe(false);
    expect(hardFilter(recipeById(R.telurDadar), household({ diet: "vegetarian" }), idx).ok).toBe(true);
    expect(hardFilter(recipeById(R.pepesIkan), household({ diet: "pescatarian" }), idx).ok).toBe(true);
    expect(hardFilter(recipeById(R.pepesIkan), household({ equipment: ["kompor"] }), idx).ok).toBe(false);
    expect(hardFilter(recipeById(R.sayurBening), household(), idx, "sarapan").ok).toBe(false);
  });

  it("explains why a recipe is filtered out", () => {
    const res = hardFilter(recipeById(R.pepesIkan), household({ equipment: ["kompor"], allergens: ["ikan"] }), idx);
    expect(res.reasons.join(" | ")).toMatch(/ikan/i);
    expect(res.reasons.join(" | ")).toMatch(/kukusan/i);
  });

  it("derives diets from ingredients", () => {
    expect(fitsDiet(recipeById(R.tempeBacem), "rendah_gula", idx)).toBe(false); // 7.5 g kecap per portion
    expect(fitsDiet(recipeById(R.sayurBening), "rendah_gula", idx)).toBe(true);
    expect(fitsDiet(recipeById(R.ayamGoreng), "tinggi_protein", idx)).toBe(true);
  });

  it("warns about choking hazards", () => {
    expect(chokingWarnings(recipeById(R.sambalKacang), idx)[0]).toMatch(/tersedak/);
  });
});
