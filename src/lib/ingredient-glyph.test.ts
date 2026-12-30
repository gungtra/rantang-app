import { describe, expect, it } from "vitest";
import { INGREDIENT_SEEDS } from "@/db/seed/ingredients";
import { ingredientIconChoice } from "./ingredient-glyph";

describe("ingredient icons", () => {
  it("draws every built-in ingredient from the app's own set, never as an emoji", () => {
    const notDrawn = INGREDIENT_SEEDS.filter((i) => ingredientIconChoice(i.slug, i.icon, i.category).kind !== "glyph").map((i) => i.slug);
    expect(notDrawn).toEqual([]);
  });

  it("uses a closer drawing where the built-in emoji is only a stand-in", () => {
    expect(ingredientIconChoice("kecap-manis", "🫙", "bumbu")).toEqual({ kind: "glyph", glyph: "bottle" });
    expect(ingredientIconChoice("tepung-terigu", "🌾", "pokok")).toEqual({ kind: "glyph", glyph: "flour" });
  });

  it("follows an icon the family changed on a built-in ingredient", () => {
    expect(ingredientIconChoice("kecap-manis", "🥕", "bumbu")).toEqual({ kind: "glyph", glyph: "carrot" });
  });

  it("matches an emoji with or without its colour marker", () => {
    expect(ingredientIconChoice("sambal", "\u{1F336}\uFE0F", "bumbu")).toEqual({ kind: "glyph", glyph: "chili" });
    expect(ingredientIconChoice("sambal", "\u{1F336}", "bumbu")).toEqual({ kind: "glyph", glyph: "chili" });
  });

  it("falls back to the category when there is no icon", () => {
    for (const icon of [null, "", "  ", "\uFE0F"]) expect(ingredientIconChoice("oregano", icon, "bumbu")).toEqual({ kind: "category", category: "bumbu" });
  });

  it("does not guess what a plain shape means on a family's own ingredient", () => {
    expect(ingredientIconChoice("tahu", "⬜", "protein")).toEqual({ kind: "glyph", glyph: "tofu" });
    expect(ingredientIconChoice("kue", "⬜", "pokok")).toEqual({ kind: "typed", text: "⬜" });
  });

  it("keeps what the family typed when the set has no drawing for it", () => {
    expect(ingredientIconChoice("kue", "🎂", "pokok")).toEqual({ kind: "typed", text: "🎂" });
    expect(ingredientIconChoice("kue", "constructor", "pokok")).toEqual({ kind: "typed", text: "constructor" });
  });
});
