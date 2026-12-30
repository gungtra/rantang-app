import { describe, expect, it } from "vitest";
import { missingIds, prepRows, type PrepInput } from "./prep";

const base = { slug: "bahan", icon: null, category: "bumbu", altUnit: null, altUnitSize: null, note: null, optional: false } as const;
const items: PrepInput[] = [
  { ...base, ingredientId: 1, name: "Ayam", quantity: 400, baseUnit: "g", note: "potong kecil" },
  { ...base, ingredientId: 2, name: "Bawang putih", quantity: 8, baseUnit: "g", altUnit: "siung", altUnitSize: 4, note: "iris tipis" },
  { ...base, ingredientId: 3, name: "Seledri", quantity: 5, baseUnit: "g", optional: true },
];

describe("prep checklist rows", () => {
  it("scales amounts, names the prep action and keeps recipe order", () => {
    const rows = prepRows(items, 2.25, 4, new Set([2]));
    expect(rows.map((r) => r.ingredientId)).toEqual([1, 2, 3]);
    expect(rows[0]).toMatchObject({ name: "Ayam", amount: "225 g", prep: "potong kecil", inKitchen: false, optional: false });
    expect(rows[1]).toMatchObject({ amount: "1¼ siung", prep: "iris tipis", inKitchen: true });
    expect(rows[2]).toMatchObject({ prep: null, optional: true, inKitchen: false });
  });

  it("lists only required ingredients that are not in the kitchen as missing", () => {
    expect(missingIds(prepRows(items, 4, 4, new Set([2])))).toEqual([1]);
    expect(missingIds(prepRows(items, 4, 4, new Set([1, 2])))).toEqual([]);
  });

  it("counts staples (garam, minyak) as at home: they are never tracked in Isi dapur", () => {
    const withSalt: PrepInput[] = [...items, { ...base, ingredientId: 4, name: "Garam", quantity: 3, baseUnit: "g", staple: true }];
    const rows = prepRows(withSalt, 4, 4, new Set([1, 2]));
    expect(rows[3]).toMatchObject({ name: "Garam", inKitchen: true });
    expect(missingIds(rows)).toEqual([]);
  });
});
