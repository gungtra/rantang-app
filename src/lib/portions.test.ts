import { describe, expect, it } from "vitest";
import { formatPortions, scaledQuantity, stepPortions } from "./portions";

describe("portions", () => {
  it("formats fractional portions", () => {
    expect(formatPortions(2.25)).toBe("2¼");
    expect(formatPortions(0.5)).toBe("½");
    expect(formatPortions(3)).toBe("3");
  });
  it("steps to whole portions", () => {
    expect(stepPortions(2.25, 1)).toBe(3);
    expect(stepPortions(2.25, -1)).toBe(2);
    expect(stepPortions(1, -1)).toBe(1);
  });
  it("scales quantities with kitchen units", () => {
    expect(scaledQuantity({ quantity: 12, baseUnit: "g", altUnit: "siung", altUnitSize: 4 }, 4, 4)).toBe("3 siung");
    expect(scaledQuantity({ quantity: 500, baseUnit: "g", altUnit: null, altUnitSize: null }, 2, 4)).toBe("250 g");
    expect(scaledQuantity({ quantity: 1000, baseUnit: "g", altUnit: null, altUnitSize: null }, 6, 4)).toBe("1,5 kg");
  });

  it("writes counted ingredients as kitchen fractions", () => {
    const wortel = { quantity: 3, baseUnit: "pcs" as const, altUnit: null, altUnitSize: null };
    const bawang = { quantity: 30, baseUnit: "g" as const, altUnit: "siung", altUnitSize: 5 };
    expect(scaledQuantity(wortel, 2.25, 4)).toBe("1¾ buah");
    expect(scaledQuantity(wortel, 1, 4)).toBe("¾ buah");
    expect(scaledQuantity(bawang, 2.25, 4)).toBe("3½ siung");
  });
});
