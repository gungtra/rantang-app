import { describe, expect, it } from "vitest";
import { MAX_PASTE, parseRecipeText, type CatalogueEntry } from "./recipe-parser";

const catalogue: CatalogueEntry[] = [
  { id: 1, slug: "ayam", name: "Ayam potong", baseUnit: "g", altUnit: null, altUnitSize: null },
  { id: 2, slug: "bawang-putih", name: "Bawang putih", baseUnit: "g", altUnit: "siung", altUnitSize: 4 },
  { id: 3, slug: "telur", name: "Telur ayam", baseUnit: "pcs", altUnit: "butir", altUnitSize: 1 },
  { id: 4, slug: "kecap-manis", name: "Kecap manis", baseUnit: "ml", altUnit: "sdm", altUnitSize: 15 },
  { id: 5, slug: "garam", name: "Garam", baseUnit: "g", altUnit: null, altUnitSize: null },
  { id: 6, slug: "cabai-merah", name: "Cabai merah keriting", baseUnit: "g", altUnit: "buah", altUnitSize: 5 },
  { id: 7, slug: "jagung", name: "Jagung manis", baseUnit: "pcs", altUnit: "tongkol", altUnitSize: 1 },
  { id: 8, slug: "bawang-merah", name: "Bawang merah", baseUnit: "g", altUnit: "siung", altUnitSize: 5 },
  { id: 9, slug: "daging-sapi", name: "Daging sapi", baseUnit: "g", altUnit: null, altUnitSize: null },
  { id: 10, slug: "dada-ayam", name: "Dada ayam fillet", baseUnit: "g", altUnit: null, altUnitSize: null },
  { id: 11, slug: "minyak-goreng", name: "Minyak goreng", baseUnit: "ml", altUnit: "sdm", altUnitSize: 15 },
];

const COOKPAD = `Ayam Kecap Rumahan

Resep andalan keluarga, anak-anak suka.

Bahan:
- 1/2 kg ayam, potong kecil
- 3 siung bawang putih
- 2 sdm kecap manis
- Garam secukupnya

Bumbu halus:
- 5 siung bawang merah
- 2 buah cabai merah keriting

Cara membuat:
1. Tumis bumbu halus sampai harum.
2. Masukkan ayam, aduk rata sampai berubah warna.
3. Tambahkan kecap manis dan garam, masak sampai meresap.
4. Terakhir masukkan irisan cabai, aduk sebentar.`;

describe("Simpan resep: pasted text", () => {
  it("reads a Cookpad-style recipe with sections", () => {
    const r = parseRecipeText(COOKPAD, catalogue);
    expect(r.name).toBe("Ayam Kecap Rumahan");
    expect(r.description).toBe("Resep andalan keluarga, anak-anak suka.");
    expect(r.ingredients).toHaveLength(6);
    expect(r.ingredients[0]).toMatchObject({ name: "ayam", quantity: 0.5, unit: "kg", baseQuantity: 500, note: "potong kecil", ingredientId: 1, optional: false });
    expect(r.ingredients[1]).toMatchObject({ quantity: 3, unit: "siung", baseQuantity: 12, ingredientId: 2 });
    expect(r.ingredients[2]).toMatchObject({ quantity: 2, unit: "sdm", baseQuantity: 30, ingredientId: 4 });
    expect(r.ingredients[3]).toMatchObject({ quantity: null, baseQuantity: null, optional: true, ingredientId: 5 });
    expect(r.ingredients[5]).toMatchObject({ quantity: 2, unit: "buah", baseQuantity: 10, ingredientId: 6 });
    expect(r.steps).toEqual([
      "Tumis bumbu halus sampai harum.",
      "Masukkan ayam, aduk rata sampai berubah warna.",
      "Tambahkan kecap manis dan garam, masak sampai meresap.",
      "Terakhir masukkan irisan cabai, aduk sebentar.",
    ]);
    // Cabai is in the bumbu halus, which goes in at step 1: there is no point to set a portion aside.
    expect(r.splitStep).toBeNull();
    expect(r.spicyFromStart).toBe(true);
    expect(r.sourceUrl).toBeNull();
  });

  it("finds the set-aside step through a bumbu section that holds chili", () => {
    const text = `Sop Ayam Pedas
Bahan:
- 250 gr ayam
Bumbu halus:
- 3 siung bawang putih
- 2 buah cabai merah keriting
Cara membuat:
1. Rebus ayam sampai empuk.
2. Tumis bumbu halus lalu masukkan ke kuah.
3. Koreksi rasa.`;
    const r = parseRecipeText(text, catalogue);
    expect(r.splitStep).toBe(2);
    expect(r.spicyFromStart).toBe(false);
  });

  it("matches the catalogue name before shortening cuts of meat", () => {
    const r = parseRecipeText("Daging\nBahan:\n500 gr daging sapi\n200 gr dada ayam\n2 potong paha ayam\n300 gr daging sapi giling", catalogue);
    expect(r.ingredients.map((i) => i.ingredientId)).toEqual([9, 10, 1, 9]);
    expect(r.ingredients[3].name).toBe("daging sapi giling");
  });

  it("reads Indonesian thousands separators", () => {
    const r = parseRecipeText("Kuah\nBahan:\n1.000 ml air\n1,5 kg ayam\n0.250 kg daging sapi", catalogue);
    expect(r.ingredients.map((i) => i.quantity)).toEqual([1000, 1.5, 0.25]);
  });

  it("keeps every line of a paste without headers", () => {
    const text = `250 gr ayam
minyak 2 sdm
Telur 2 butir
1. panaskan minyak di wajan
2. goreng telur
3. Masukkan ayam, masak sampai matang.`;
    const r = parseRecipeText(text, catalogue);
    expect(r.name).toBe("");
    expect(r.ingredients.map((i) => i.ingredientId)).toEqual([1, 11, 3]);
    expect(r.ingredients[1]).toMatchObject({ quantity: 2, unit: "sdm", baseQuantity: 30 });
    expect(r.steps).toEqual(["panaskan minyak di wajan", "goreng telur", "Masukkan ayam, masak sampai matang."]);
  });

  it("keeps long steps and notes within what the form can save", () => {
    const sentence = "Aduk perlahan sampai semua bahan tercampur rata dan harum. ";
    const text = `Tumis\nBahan:\n- 2 siung bawang putih, ${"cincang halus sekali ".repeat(10)}\nCara membuat:\n1. ${sentence.repeat(25)}`;
    const r = parseRecipeText(text, catalogue);
    expect(r.ingredients[0].note!.length).toBeLessThanOrEqual(120);
    expect(r.steps.length).toBeGreaterThan(1);
    for (const step of r.steps) expect(step.length).toBeLessThanOrEqual(600);
    expect(r.steps.join(" ").replace(/\s+/g, " ")).toBe(sentence.repeat(25).trim().replace(/\s+/g, " "));
  });

  it("reads a WhatsApp paste with emoji bullets and Windows line endings", () => {
    const text = [
      "🍳 Telur Dadar Jagung 🌽",
      "",
      "Bahan-bahan:",
      "▪️ Telur 2 butir",
      "▪️ ½ buah jagung, sisir",
      "▪️ 1 1/2 gelas air",
      "▪️ 2 lembar daun jeruk",
      "",
      "Langkah:",
      "▪️ Kocok telur dengan jagung.",
      "▪️ Goreng di wajan sampai matang.",
    ].join("\r\n");
    const r = parseRecipeText(text, catalogue);
    expect(r.name).toBe("Telur Dadar Jagung");
    expect(r.ingredients[0]).toMatchObject({ name: "telur", quantity: 2, unit: "butir", baseQuantity: 2, ingredientId: 3 });
    expect(r.ingredients[1]).toMatchObject({ quantity: 0.5, unit: "buah", baseQuantity: 0.5, note: "sisir", ingredientId: 7 });
    expect(r.ingredients[2]).toMatchObject({ name: "air", quantity: 1.5, unit: "gelas", ingredientId: null });
    expect(r.ingredients[3]).toMatchObject({ name: "daun jeruk", quantity: 2, unit: "lembar", ingredientId: null });
    expect(r.steps).toEqual(["Kocok telur dengan jagung.", "Goreng di wajan sampai matang."]);
    expect(r.splitStep).toBeNull();
  });

  it("guesses ingredients and steps without headers, and keeps the source link", () => {
    const text = `Sup Ayam Bening
https://cookpad.com/id/resep/123-sup-ayam
250 gr ayam
2 siung bawang putih, geprek
Rebus ayam dengan air sampai matang dan kaldunya keluar.
Masukkan bawang putih, bumbui garam secukupnya.
#supayam #masakanrumahan`;
    const r = parseRecipeText(text, catalogue);
    expect(r.name).toBe("Sup Ayam Bening");
    expect(r.sourceUrl).toBe("https://cookpad.com/id/resep/123-sup-ayam");
    expect(r.ingredients.map((i) => [i.ingredientId, i.baseQuantity])).toEqual([
      [1, 250],
      [2, 8],
    ]);
    expect(r.steps).toEqual(["Rebus ayam dengan air sampai matang dan kaldunya keluar.", "Masukkan bawang putih, bumbui garam secukupnya."]);
  });

  it("never throws on empty or huge text", () => {
    expect(parseRecipeText("", catalogue)).toMatchObject({ name: "", ingredients: [], steps: [], splitStep: null, sourceUrl: null });
    const huge = `Judul\nBahan:\n${"1 butir telur\n".repeat(5000)}`;
    expect(huge.length).toBeGreaterThan(50_000);
    const r = parseRecipeText(huge, catalogue);
    expect(r.ingredients.length).toBeGreaterThan(0);
    expect(r.ingredients.length).toBeLessThanOrEqual(Math.ceil(MAX_PASTE / 14));
  });
});
