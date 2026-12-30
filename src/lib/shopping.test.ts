import { describe, expect, it } from "vitest";
import { groupShopping, lineQuantity, mergeSameIngredient, whatsappText, type ShoppingRowLike } from "./shopping";

const row = (o: Partial<ShoppingRowLike>): ShoppingRowLike => ({
  id: 1, name: "Bayam", category: "sayur", storeId: 1, storeName: "Pasar tradisional",
  packageLabel: "1 ikat", packCount: 1, price: 3000, checked: false, isManual: false, ...o,
});

const rows = [
  row({ id: 1, name: "Bayam", packCount: 2, price: 6000 }),
  row({ id: 2, name: "Ayam potong", category: "protein", packageLabel: "1/2 kg", price: 22000 }),
  row({ id: 3, name: "Kecap asin", category: "bumbu", storeId: 3, storeName: "Indomaret", packageLabel: "1 botol 135 ml", price: 6500, checked: true }),
  row({ id: 4, name: "Sabun cuci piring", category: "lainnya", storeId: null, storeName: "Tambahan sendiri", packageLabel: null, price: 0, isManual: true }),
];

describe("shopping helpers", () => {
  it("groups by store then category with store totals, manual items last", () => {
    const g = groupShopping(rows);
    expect(g.map((s) => s.storeName)).toEqual(["Pasar tradisional", "Indomaret", "Tambahan sendiri"]);
    expect(g[0].total).toBe(28000);
    expect(g[0].categories.map((c) => c.label)).toEqual(["Sayur & buah", "Protein"]);
  });

  it("formats package quantities", () => {
    expect(lineQuantity({ packageLabel: "1 ikat", packCount: 2 })).toBe("2 × 1 ikat");
    expect(lineQuantity({ packageLabel: "1/2 kg", packCount: 1 })).toBe("1/2 kg");
  });

  it("builds a tidy WhatsApp text", () => {
    const text = whatsappText(rows, { date: "2026-11-24" });
    expect(text).toContain("*Pasar tradisional*");
    expect(text).toContain("- Bayam 2 × 1 ikat");
    expect(text).toContain("- ~Kecap asin 1 botol 135 ml~ ✓");
    expect(text).toContain("- Sabun cuci piring");
    expect(text).toContain("Perkiraan total: Rp34.500");
    expect(text.startsWith("🛒 *Belanja Rantang* (24 Nov 2026)")).toBe(true);
  });

  it("merges package lines of the same ingredient and store", () => {
    const merged = mergeSameIngredient([
      row({ id: 10, name: "Wortel", packageLabel: "1/2 kg", price: 9000, checked: true }),
      row({ id: 11, name: "Wortel", packageLabel: "1/4 kg", price: 5000 }),
      row({ id: 12, name: "Wortel", storeId: 3, storeName: "Indomaret", packageLabel: "1 bungkus 250 g", price: 7000 }),
    ]);
    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({ ids: [10, 11], price: 14000, checked: false, quantityLabel: "1/2 kg + 1/4 kg" });
    expect(lineQuantity(merged[0])).toBe("1/2 kg + 1/4 kg");
  });
});
