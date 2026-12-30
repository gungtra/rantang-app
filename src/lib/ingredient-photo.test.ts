import { describe, expect, it } from "vitest";
import { ingredientPhotoSrc } from "./ingredient-photo";

describe("ingredientPhotoSrc", () => {
  const curated = { tempe: { file: "tempe.webp", author: "A", licence: "CC0 1.0", sourceUrl: "https://example.org/tempe" } };

  it("serves a curated photo from /ingredients/", () => {
    expect(ingredientPhotoSrc("tempe", curated)).toBe("/ingredients/tempe.webp");
  });

  it("has nothing for ingredients without a photo, such as ones the family added", () => {
    expect(ingredientPhotoSrc("tempe-mendoan-buatan-sendiri", curated, {})).toBeUndefined();
  });

  it("falls back to an AI image", () => {
    expect(ingredientPhotoSrc("mie-telur", curated, { "mie-telur": "mie-telur.webp" })).toBe("/ingredients/mie-telur.webp");
  });
});
