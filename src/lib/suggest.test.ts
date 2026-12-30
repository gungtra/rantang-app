import { describe, expect, it } from "vitest";
import { DEFAULT_TODDLER_RULES } from "@/lib/constants";
import { household, I, ingredients, R, recipes } from "@/lib/planner/test-fixtures";
import type { PRecipe } from "@/lib/planner/types";
import { suggestRecipes, type SuggestInput } from "./suggest";

const input = (extra: Partial<SuggestInput> = {}): SuggestInput => ({
  recipes,
  ingredients,
  household: household(),
  available: [],
  stale: [],
  groups: ["dewasa"],
  slot: "siang",
  maxMinutes: null,
  rules: DEFAULT_TODDLER_RULES,
  lastCooked: {},
  ratings: {},
  today: "2026-11-24",
  limit: 20,
  ...extra,
});
const ids = (r: ReturnType<typeof suggestRecipes>) => r.items.map((i) => i.recipe.id);
const byId = (id: number) => recipes.find((r) => r.id === id)!;

describe("suggestRecipes", () => {
  it("ranks recipes covered by the kitchen first", () => {
    const res = suggestRecipes(input({ available: [I.tahu, I.kemangi, I.bawang] }));
    expect(ids(res).slice(0, 2).sort()).toEqual([R.tahuKemangi, R.tahuGoreng].sort());
    expect(res.items[0].missing).toEqual([]);
    expect(res.items[0].have.length).toBeGreaterThan(0);
  });

  it("still suggests something when the kitchen is empty, fewest missing first", () => {
    const res = suggestRecipes(input());
    expect(res.items.length).toBeGreaterThan(0);
    const fewest = Math.min(...res.items.map((i) => i.missing.length));
    expect(res.items[0].missing.length).toBe(fewest);
  });

  it("respects the time limit", () => {
    const res = suggestRecipes(input({ maxMinutes: 15 }));
    expect(res.items.length).toBeGreaterThan(0);
    for (const item of res.items) expect(item.minutes).toBeLessThanOrEqual(15);
  });

  it("only offers breakfast dishes for sarapan", () => {
    const res = suggestRecipes(input({ slot: "sarapan" }));
    expect(ids(res).sort()).toEqual([R.telurDadar, R.buburAyam].sort());
  });

  it("excludes adults-only dishes when cooking for the toddler alone", () => {
    // Chili in the base, not marked adaptable, no set-aside step: adults only.
    const adultsOnly = recipes.map((r): PRecipe => (r.id === R.tumisKangkung ? { ...r, toddler: "aman", toddlerSplitStep: null } : r));
    const res = suggestRecipes(input({ recipes: adultsOnly, groups: ["kecil"] }));
    expect(res.items.length).toBeGreaterThan(0);
    for (const item of res.items) expect(item.toddler?.kind).not.toBe("tidak");
    expect(ids(res)).not.toContain(R.tumisKangkung);
  });

  it("keeps a dish with a set-aside step for the toddler", () => {
    const withSplit = recipes.map((r): PRecipe => (r.id === R.tumisKangkung ? { ...r, toddlerSplitStep: 3 } : r));
    const res = suggestRecipes(input({ recipes: withSplit, groups: ["kecil", "dewasa"] }));
    const item = res.items.find((i) => i.recipe.id === R.tumisKangkung)!;
    expect(item.toddler).toEqual({ kind: "sisihkan", step: 3, conflicts: ["cabai"] });
    expect(item.toddlerNote).toBe("Sisihkan porsi si kecil di langkah 3, sebelum cabai masuk.");
  });

  it("adds a quick toddler alternative to adults-only dishes when cooking for both", () => {
    const res = suggestRecipes(input({ groups: ["kecil", "dewasa"] }));
    const adultsOnly = res.items.filter((i) => i.toddler?.kind === "tidak");
    expect(adultsOnly.length).toBeGreaterThan(0);
    for (const item of adultsOnly) {
      expect(item.toddlerAlternative).not.toBeNull();
      const alt = byId(item.toddlerAlternative!.recipeId);
      expect(alt.prepMinutes + alt.cookMinutes).toBeLessThanOrEqual(20);
      expect(res.items.find((i) => i.recipe.id === alt.id)?.toddler?.kind).not.toBe("tidak");
    }
    for (const item of res.items.filter((i) => i.toddler?.kind !== "tidak")) expect(item.toddlerAlternative).toBeNull();
  });

  it("has no toddler info for adults only", () => {
    for (const item of suggestRecipes(input()).items) {
      expect(item.toddler).toBeNull();
      expect(item.toddlerNote).toBeNull();
    }
  });

  it("pushes down what was cooked yesterday and marks never-cooked as new", () => {
    const res = suggestRecipes(input({ available: [I.tahu, I.kemangi, I.bawang], lastCooked: { [R.tahuGoreng]: "2026-11-23" } }));
    expect(ids(res).indexOf(R.tahuGoreng)).toBeGreaterThan(ids(res).indexOf(R.tahuKemangi));
    expect(res.items.find((i) => i.recipe.id === R.tahuGoreng)!.isNew).toBe(false);
    expect(res.items.find((i) => i.recipe.id === R.tahuKemangi)!.isNew).toBe(true);
  });

  it("reports stale ingredients it relied on", () => {
    const res = suggestRecipes(input({ available: [I.tahu, I.kemangi, I.bawang], stale: [I.kemangi] }));
    expect(res.items.find((i) => i.recipe.id === R.tahuKemangi)!.staleHave).toEqual([I.kemangi]);
  });

  it("shows missing equipment instead of hiding the recipe", () => {
    const res = suggestRecipes(input({ household: household({ equipment: ["kompor"] }) }));
    expect(res.items.find((i) => i.recipe.id === R.pepesIkan)!.missingEquipment).toEqual(["kukusan"]);
  });

  it("is deterministic per day and changes order across days", () => {
    expect(ids(suggestRecipes(input()))).toEqual(ids(suggestRecipes(input())));
    const orders = new Set(["2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28"].map((today) => ids(suggestRecipes(input({ today }))).join(",")));
    expect(orders.size).toBeGreaterThan(1);
  });

  it("pages with offset", () => {
    const all = suggestRecipes(input({ limit: 50 }));
    const page2 = suggestRecipes(input({ limit: 5, offset: 5 }));
    expect(ids(page2)).toEqual(ids(all).slice(5, 10));
    expect(page2.total).toBe(all.total);
  });
});
