import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IngredientIcon, type IngredientIconProps } from "./ingredient-icon";

const html = (props: Partial<IngredientIconProps>) => renderToStaticMarkup(createElement(IngredientIcon, { slug: "x", icon: null, category: "sayur", ...props }));

describe("IngredientIcon", () => {
  it("draws a hidden line icon, without the emoji, when the name is written next to it", () => {
    const out = html({ icon: "🥕" });
    expect(out).toMatch(/^<svg[^>]*aria-hidden="true"/);
    expect(out).not.toContain("🥕");
  });

  it("shows the category's icon when there is none", () => {
    expect(html({ icon: null })).toMatch(/^<svg/);
  });

  it("shows an unknown emoji as typed", () => {
    expect(html({ icon: "🎂" })).toMatch(/^<span aria-hidden="true".*>🎂<\/span>$/);
  });

  it("has a name for screen readers when it stands alone", () => {
    for (const icon of ["🥕", "🎂", null]) {
      const out = html({ icon, title: "Bahan" });
      expect(out).toContain('role="img"');
      expect(out).toContain('aria-label="Bahan"');
      expect(out).not.toContain("aria-hidden");
    }
    expect(html({ icon: "🎂", title: " " })).toContain('aria-hidden="true"');
  });
});
