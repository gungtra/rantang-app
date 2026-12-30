import { describe, expect, it } from "vitest";
import { recipePhoto } from "./recipe-photo";

describe("recipe photo choice", () => {
  const curated = { "sop-ayam": { file: "sop-ayam.webp", author: "A", licence: "CC BY 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Sop.jpg" } };

  it("prefers the household's own photo, then the curated one", () => {
    expect(recipePhoto({ slug: "sop-ayam", name: "Sop ayam", photo: "r3-0123abcd.webp" }, curated)).toEqual({ src: "/foto/r3-0123abcd.webp", alt: "Sop ayam" });
    expect(recipePhoto({ slug: "sop-ayam", name: "Sop ayam", photo: null }, curated)).toEqual({
      src: "/recipes/sop-ayam.webp",
      alt: "Sop ayam",
      credit: { author: "A", licence: "CC BY 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Sop.jpg" },
    });
    expect(recipePhoto({ slug: "lain", name: "Lain", photo: null }, curated)).toBeUndefined();
  });

  it("falls back to an AI image, labelled as one", () => {
    const ai = { "tempe-bacem": "tempe-bacem.webp" };
    expect(recipePhoto({ slug: "tempe-bacem", name: "Tempe bacem", photo: null }, curated, ai)).toEqual({
      src: "/recipes/tempe-bacem.webp",
      alt: "Tempe bacem",
      credit: { author: "", licence: "", label: "Gambar AI" },
    });
    // A curated photo and the household's own photo still win.
    expect(recipePhoto({ slug: "sop-ayam", name: "Sop ayam", photo: null }, curated, { "sop-ayam": "x.webp" })?.src).toBe("/recipes/sop-ayam.webp");
    expect(recipePhoto({ slug: "tempe-bacem", name: "Tempe bacem", photo: "r1-aa.webp" }, curated, ai)?.src).toBe("/foto/r1-aa.webp");
  });
});
