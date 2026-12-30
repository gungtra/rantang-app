import { describe, expect, it } from "vitest";
import { DISH_KINDS } from "@/components/illustrations/dish-illustration";
import { INGREDIENT_SEEDS } from "./ingredients";
import { RECIPE_SEEDS } from "./recipes";

const ingredients = new Map(INGREDIENT_SEEDS.map((i) => [i.slug, i]));

describe("built-in recipe library", () => {
  it("has about 80 recipes with unique slugs", () => {
    expect(RECIPE_SEEDS.length).toBeGreaterThanOrEqual(78);
    expect(new Set(RECIPE_SEEDS.map((r) => r.slug)).size).toBe(RECIPE_SEEDS.length);
    expect(new Set(INGREDIENT_SEEDS.map((i) => i.slug)).size).toBe(INGREDIENT_SEEDS.length);
  });

  it("uses known ingredients, illustrations and set-aside steps", () => {
    for (const r of RECIPE_SEEDS) {
      for (const [slug] of r.ingredients) expect(ingredients.has(slug), `${r.slug}: ${slug}`).toBe(true);
      expect(DISH_KINDS as readonly string[], r.slug).toContain(r.illustration);
      if (r.toddlerSplitStep != null) expect(r.toddlerSplitStep, r.slug).toBeLessThanOrEqual(r.steps.length);
      expect(r.steps.length, r.slug).toBeGreaterThan(0);
    }
  });

  it("marks new recipes and ingredients with seed version 3", () => {
    const newer = RECIPE_SEEDS.filter((r) => (r.since ?? 1) === 3);
    expect(newer.length).toBeGreaterThanOrEqual(30);
    for (const r of newer) {
      for (const [slug] of r.ingredients) expect(ingredients.get(slug)!.since ?? 1, `${r.slug}: ${slug}`).toBeLessThanOrEqual(3);
    }
  });

  it("has toddler snacks without added salt or flavour enhancer", () => {
    const snacks = RECIPE_SEEDS.filter((r) => r.meals.includes("camilan") && r.toddler === "aman");
    expect(snacks.length).toBeGreaterThanOrEqual(10);
    for (const r of snacks.filter((x) => x.meals.length === 1)) {
      for (const [slug] of r.ingredients) {
        const ing = ingredients.get(slug)!;
        expect(ing.salty || ing.msg || ing.spicy, `${r.slug}: ${slug}`).toBeFalsy();
      }
    }
  });

  it("counts waiting time (freezing, chilling, soaking) in the total time", () => {
    for (const r of RECIPE_SEEDS) {
      const timed = r.steps.reduce((sum, step) => sum + (Array.isArray(step) ? step[1] : 0), 0);
      expect(r.prep + r.cook, r.slug).toBeGreaterThanOrEqual(timed);
    }
    const puding = RECIPE_SEEDS.find((r) => r.slug === "puding-susu-mangga")!;
    expect(puding.prep + puding.cook).toBeGreaterThanOrEqual(60);
  });

  it("has quick breakfasts", () => {
    expect(RECIPE_SEEDS.filter((r) => r.meals.includes("sarapan") && r.prep + r.cook <= 15).length).toBeGreaterThanOrEqual(8);
  });
});
