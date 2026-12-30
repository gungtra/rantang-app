import type { Allergen, AnimalKind, BaseUnit, IngredientCategory } from "@/lib/constants";

/** [what you buy, size in base unit, price in Rupiah] */
export type PackSeed = [label: string, size: number, price: number];

export interface IngredientSeed {
  slug: string;
  name: string;
  category: IngredientCategory;
  unit: BaseUnit;
  /** Kitchen unit: [name, base units per unit] */
  alt?: [string, number];
  allergens?: Allergen[];
  animal?: AnimalKind;
  sugary?: boolean;
  spicy?: boolean;
  /** Flavour enhancer (MSG, kaldu bubuk). */
  msg?: boolean;
  /** Adds salt (garam, kecap, saus tiram, terasi). */
  salty?: boolean;
  staple?: boolean;
  perishable?: boolean;
  choking?: string;
  icon: string;
  /** Seed version that introduced it (default 1); see SEED_VERSION. */
  since?: number;
  /** Price lists. ESTIMATES (Bali, late 2026) — the UI labels them as such. */
  pasar?: PackSeed[];
  mini?: PackSeed[];
  super?: PackSeed[];
}

const FISH_BONES = "Ikan bertulang: buang semua duri dan tulang sebelum diberikan ke si kecil.";

export const INGREDIENT_SEEDS: IngredientSeed[] = [
  // ---------- Protein ----------
  {
    slug: "ayam", name: "Ayam potong", category: "protein", unit: "g", animal: "unggas", perishable: true, icon: "🍗",
    pasar: [["1/2 kg", 500, 22_000], ["1 kg", 1000, 42_000]],
    super: [["1/2 kg", 500, 26_000], ["1 kg", 1000, 48_000]],
  },
  {
    slug: "dada-ayam", name: "Dada ayam fillet", category: "protein", unit: "g", animal: "unggas", perishable: true, icon: "🍗",
    pasar: [["1/4 kg", 250, 15_000], ["1/2 kg", 500, 29_000]],
    super: [["1/2 kg", 500, 34_000]],
  },
  {
    slug: "daging-sapi", name: "Daging sapi", category: "protein", unit: "g", animal: "daging", perishable: true, icon: "🥩",
    pasar: [["1/4 kg", 250, 35_000], ["1/2 kg", 500, 68_000]],
    super: [["1/4 kg", 250, 40_000], ["1/2 kg", 500, 78_000]],
  },
  {
    slug: "ikan-tongkol", name: "Ikan tongkol", category: "protein", unit: "g", animal: "ikan", allergens: ["ikan"], perishable: true, choking: FISH_BONES, icon: "🐟",
    pasar: [["1/2 kg", 500, 25_000], ["1 kg", 1000, 48_000]],
    super: [["1/2 kg", 500, 30_000]],
  },
  {
    slug: "ikan-kakap", name: "Ikan kakap fillet", category: "protein", unit: "g", animal: "ikan", allergens: ["ikan"], perishable: true, choking: FISH_BONES, icon: "🐟",
    pasar: [["1/2 kg", 500, 45_000]],
    super: [["1/2 kg", 500, 55_000]],
  },
  {
    slug: "ikan-nila", name: "Ikan nila", category: "protein", unit: "g", alt: ["ekor", 400], animal: "ikan", allergens: ["ikan"], perishable: true, choking: FISH_BONES, icon: "🐟",
    pasar: [["1 kg (±3 ekor)", 1000, 40_000], ["1/2 kg", 500, 21_000]],
    super: [["1 kg", 1000, 46_000]],
  },
  {
    slug: "udang", name: "Udang", category: "protein", unit: "g", animal: "seafood", allergens: ["seafood"], perishable: true, icon: "🦐",
    pasar: [["1/4 kg", 250, 30_000], ["1/2 kg", 500, 58_000]],
    super: [["1/4 kg", 250, 35_000]],
  },
  {
    slug: "telur", name: "Telur ayam", category: "protein", unit: "pcs", alt: ["butir", 1], animal: "telur", allergens: ["telur"], icon: "🥚",
    pasar: [["1/4 kg (±4 butir)", 4, 8_000], ["1 kg (±16 butir)", 16, 30_000]],
    mini: [["10 butir", 10, 25_000]],
    super: [["10 butir", 10, 24_000], ["1 kg (±16 butir)", 16, 33_000]],
  },
  {
    slug: "telur-puyuh", name: "Telur puyuh", category: "protein", unit: "pcs", alt: ["butir", 1], animal: "telur", allergens: ["telur"], icon: "🥚",
    choking: "Telur puyuh utuh bulat licin: potong empat untuk si kecil.",
    pasar: [["1 pak (±20 butir)", 20, 10_000]],
    super: [["1 pak (±20 butir)", 20, 13_000]],
  },
  {
    slug: "tempe", name: "Tempe", category: "protein", unit: "g", alt: ["papan", 300], allergens: ["kedelai"], icon: "🟫",
    pasar: [["1 papan", 300, 6_000]],
    mini: [["1 papan", 300, 7_500]],
    super: [["1 papan", 300, 7_000]],
  },
  {
    slug: "tahu", name: "Tahu putih", category: "protein", unit: "g", allergens: ["kedelai"], perishable: true, icon: "⬜",
    pasar: [["10 potong", 400, 7_000]],
    super: [["1 kotak", 300, 8_000]],
  },
  {
    slug: "kacang-tanah", name: "Kacang tanah", category: "protein", unit: "g", allergens: ["kacang_tanah"], icon: "🥜",
    choking: "Kacang utuh berisiko tersedak: haluskan, atau jangan berikan ke si kecil.",
    pasar: [["1/4 kg", 250, 9_000]],
    mini: [["1 bungkus 250 g", 250, 13_000]],
    super: [["1 bungkus 250 g", 250, 12_000]],
  },
  {
    slug: "kacang-hijau", name: "Kacang hijau", category: "pokok", unit: "g", icon: "🫘",
    pasar: [["1/4 kg", 250, 8_000], ["1/2 kg", 500, 15_000]],
    mini: [["1 bungkus 250 g", 250, 10_000]],
    super: [["1 bungkus 500 g", 500, 18_000]],
  },
  {
    slug: "sosis-ayam", name: "Sosis ayam", category: "kulkas", unit: "g", animal: "unggas", icon: "🌭",
    choking: "Sosis bulat: potong memanjang lalu kecil-kecil, jangan potong bulat seperti koin.",
    mini: [["1 pak (±10 batang)", 375, 24_000]],
    super: [["1 pak (±10 batang)", 375, 23_000]],
  },

  // ---------- Sayur & buah ----------
  { slug: "bayam", name: "Bayam", category: "sayur", unit: "g", alt: ["ikat", 250], perishable: true, icon: "🥬", pasar: [["1 ikat", 250, 3_000]], super: [["1 ikat", 250, 5_000]] },
  { slug: "kangkung", name: "Kangkung", category: "sayur", unit: "g", alt: ["ikat", 250], perishable: true, icon: "🥬", pasar: [["1 ikat", 250, 3_000]], super: [["1 ikat", 250, 5_000]] },
  { slug: "sawi-hijau", name: "Sawi hijau (caisim)", category: "sayur", unit: "g", alt: ["ikat", 250], perishable: true, icon: "🥬", pasar: [["1 ikat", 250, 4_000]], super: [["1 ikat", 250, 6_000]] },
  { slug: "sawi-putih", name: "Sawi putih", category: "sayur", unit: "g", perishable: true, icon: "🥬", pasar: [["1/2 kg", 500, 7_000]], super: [["1 buah (±600 g)", 600, 11_000]] },
  { slug: "kol", name: "Kol / kubis", category: "sayur", unit: "g", icon: "🥬", pasar: [["1/2 kg", 500, 6_000]], super: [["1/2 kg", 500, 8_000]] },
  { slug: "brokoli", name: "Brokoli", category: "sayur", unit: "g", perishable: true, icon: "🥦", pasar: [["1/4 kg", 250, 10_000]], super: [["1 bonggol (±300 g)", 300, 15_000]] },
  {
    slug: "wortel", name: "Wortel", category: "sayur", unit: "g", alt: ["buah", 100], icon: "🥕",
    choking: "Wortel mentah keras: masak sampai empuk dan potong kecil untuk si kecil.",
    pasar: [["1/4 kg", 250, 5_000], ["1/2 kg", 500, 9_000]], super: [["1/2 kg", 500, 12_000]],
  },
  { slug: "kentang", name: "Kentang", category: "sayur", unit: "g", alt: ["buah", 150], icon: "🥔", pasar: [["1/2 kg", 500, 9_000], ["1 kg", 1000, 17_000]], super: [["1 kg", 1000, 22_000]] },
  {
    slug: "buncis", name: "Buncis", category: "sayur", unit: "g", perishable: true, icon: "🫛",
    choking: "Buncis mentah keras: rebus sampai lunak dan potong kecil.",
    pasar: [["1/4 kg", 250, 5_000]], super: [["1/4 kg", 250, 7_000]],
  },
  { slug: "kacang-panjang", name: "Kacang panjang", category: "sayur", unit: "g", alt: ["ikat", 250], perishable: true, icon: "🫛", pasar: [["1 ikat", 250, 4_000]], super: [["1 ikat", 250, 6_000]] },
  { slug: "labu-siam", name: "Labu siam", category: "sayur", unit: "g", alt: ["buah", 300], icon: "🍐", pasar: [["1 buah", 300, 3_000]], super: [["1 buah", 300, 5_000]] },
  { slug: "terong", name: "Terong", category: "sayur", unit: "g", alt: ["buah", 150], icon: "🍆", pasar: [["1/4 kg", 250, 4_000]], super: [["1/2 kg", 500, 10_000]] },
  { slug: "pare", name: "Pare", category: "sayur", unit: "g", icon: "🥒", pasar: [["1/4 kg", 250, 5_000]] },
  { slug: "tomat", name: "Tomat", category: "sayur", unit: "g", alt: ["buah", 100], icon: "🍅", pasar: [["1/4 kg", 250, 5_000]], super: [["1/4 kg", 250, 7_000]] },
  {
    slug: "tomat-ceri", name: "Tomat ceri", category: "sayur", unit: "g", icon: "🍅",
    choking: "Tomat ceri utuh: belah empat memanjang untuk si kecil.",
    super: [["1 pak 250 g", 250, 15_000]],
  },
  {
    slug: "jagung", name: "Jagung manis", category: "sayur", unit: "pcs", alt: ["tongkol", 1], icon: "🌽",
    choking: "Pipilan jagung bisa tersedak: haluskan atau cincang untuk si kecil.",
    pasar: [["1 tongkol", 1, 4_000]], super: [["1 tongkol", 1, 5_500]],
  },
  { slug: "nangka-muda", name: "Nangka muda", category: "sayur", unit: "g", icon: "🍈", pasar: [["1/2 kg", 500, 8_000]] },
  { slug: "tauge", name: "Tauge", category: "sayur", unit: "g", perishable: true, icon: "🌱", pasar: [["1/4 kg", 250, 3_000]], super: [["1 pak 200 g", 200, 5_000]] },
  { slug: "jamur-tiram", name: "Jamur tiram", category: "sayur", unit: "g", perishable: true, icon: "🍄", pasar: [["1/4 kg", 250, 8_000]], super: [["1 pak 200 g", 200, 10_000]] },
  { slug: "labu-kuning", name: "Labu kuning", category: "sayur", unit: "g", icon: "🎃", pasar: [["1/2 kg", 500, 6_000]], super: [["1/2 kg", 500, 9_000]] },
  {
    slug: "timun", name: "Timun", category: "sayur", unit: "g", alt: ["buah", 200], icon: "🥒",
    choking: "Timun mentah keras: kupas dan potong tipis memanjang.",
    pasar: [["1/2 kg", 500, 5_000]], super: [["1/2 kg", 500, 8_000]],
  },
  { slug: "melinjo", name: "Melinjo & daunnya", category: "sayur", unit: "g", icon: "🌿", pasar: [["1 ons", 100, 4_000]] },
  { slug: "kelapa-parut", name: "Kelapa parut", category: "sayur", unit: "g", icon: "🥥", pasar: [["1/2 butir", 250, 6_000]], super: [["1 pak 250 g", 250, 9_000]] },
  { slug: "pisang-kepok", name: "Pisang kepok", category: "sayur", unit: "g", alt: ["buah", 100], icon: "🍌", pasar: [["1 sisir (±1 kg)", 1000, 18_000]], super: [["1 sisir (±1 kg)", 1000, 24_000]] },
  { slug: "pisang-ambon", name: "Pisang ambon", category: "sayur", unit: "g", alt: ["buah", 120], icon: "🍌", pasar: [["1 sisir (±1 kg)", 1000, 20_000]], mini: [["1 sisir (±1 kg)", 1000, 26_000]], super: [["1 sisir (±1 kg)", 1000, 25_000]] },
  { slug: "jeruk-nipis", name: "Jeruk nipis", category: "bumbu", unit: "pcs", alt: ["buah", 1], icon: "🍋", pasar: [["1/4 kg (±6 buah)", 6, 5_000]], super: [["1/4 kg (±6 buah)", 6, 8_000]] },

  // ---------- Bumbu dapur ----------
  { slug: "kemangi", name: "Kemangi", category: "bumbu", unit: "g", alt: ["ikat", 50], perishable: true, icon: "🌿", pasar: [["1 ikat", 50, 2_000]], super: [["1 pak", 50, 4_000]] },
  { slug: "daun-bawang", name: "Daun bawang", category: "bumbu", unit: "g", alt: ["batang", 15], perishable: true, icon: "🌿", pasar: [["1 ikat", 100, 3_000]], super: [["1 ikat", 100, 5_000]] },
  { slug: "seledri", name: "Seledri", category: "bumbu", unit: "g", alt: ["batang", 5], perishable: true, icon: "🌿", pasar: [["1 ikat", 50, 2_000]], super: [["1 ikat", 50, 3_500]] },
  { slug: "bawang-merah", name: "Bawang merah", category: "bumbu", unit: "g", alt: ["siung", 5], icon: "🧅", pasar: [["1/4 kg", 250, 10_000], ["1/2 kg", 500, 19_000]], super: [["1/4 kg", 250, 13_000]] },
  { slug: "bawang-putih", name: "Bawang putih", category: "bumbu", unit: "g", alt: ["siung", 4], icon: "🧄", pasar: [["1/4 kg", 250, 9_000]], super: [["1/4 kg", 250, 12_000]] },
  { slug: "bawang-bombay", name: "Bawang bombay", category: "bumbu", unit: "g", alt: ["buah", 150], icon: "🧅", pasar: [["1/4 kg", 250, 8_000]], super: [["1/4 kg", 250, 10_000]] },
  { slug: "cabai-merah", name: "Cabai merah keriting", category: "bumbu", unit: "g", alt: ["buah", 5], spicy: true, icon: "🌶️", pasar: [["1 ons", 100, 6_000]], super: [["1 ons", 100, 8_000]] },
  { slug: "cabai-rawit", name: "Cabai rawit", category: "bumbu", unit: "g", alt: ["buah", 1], spicy: true, icon: "🌶️", pasar: [["1 ons", 100, 8_000]], super: [["1 ons", 100, 10_000]] },
  { slug: "kunyit", name: "Kunyit", category: "bumbu", unit: "g", alt: ["ruas", 5], icon: "🫚", pasar: [["1 ons", 100, 3_000]], super: [["1 pak 100 g", 100, 5_000]] },
  { slug: "jahe", name: "Jahe", category: "bumbu", unit: "g", alt: ["ruas", 5], icon: "🫚", pasar: [["1 ons", 100, 4_000]], super: [["1 pak 100 g", 100, 6_000]] },
  { slug: "lengkuas", name: "Lengkuas", category: "bumbu", unit: "g", alt: ["ruas", 10], icon: "🫚", pasar: [["1 ons", 100, 3_000]], super: [["1 pak 100 g", 100, 5_000]] },
  { slug: "kencur", name: "Kencur", category: "bumbu", unit: "g", alt: ["ruas", 5], icon: "🫚", pasar: [["1 ons", 100, 5_000]], super: [["1 pak 100 g", 100, 7_000]] },
  { slug: "serai", name: "Serai", category: "bumbu", unit: "g", alt: ["batang", 10], icon: "🌾", pasar: [["1 ikat (±5 batang)", 50, 2_000]], super: [["1 ikat (±5 batang)", 50, 4_000]] },
  { slug: "daun-salam", name: "Daun salam", category: "bumbu", unit: "g", alt: ["lembar", 0.5], icon: "🍃", pasar: [["1 ikat", 20, 1_000]], super: [["1 pak", 10, 3_000]] },
  { slug: "daun-jeruk", name: "Daun jeruk", category: "bumbu", unit: "g", alt: ["lembar", 0.5], icon: "🍃", pasar: [["1 ikat", 10, 1_000]], super: [["1 pak", 10, 3_000]] },
  { slug: "daun-pandan", name: "Daun pandan", category: "bumbu", unit: "pcs", alt: ["lembar", 1], icon: "🍃", pasar: [["1 ikat (±5 lembar)", 5, 2_000]] },
  { slug: "kemiri", name: "Kemiri", category: "bumbu", unit: "g", alt: ["butir", 3], allergens: ["kacang_pohon"], icon: "🌰", pasar: [["1 ons", 100, 6_000]], mini: [["1 bungkus 50 g", 50, 5_000]], super: [["1 pak 100 g", 100, 9_000]] },
  { slug: "ketumbar", name: "Ketumbar bubuk", category: "bumbu", unit: "g", alt: ["sdt", 2], staple: true, icon: "🧂", pasar: [["1 ons (biji)", 100, 6_000]], mini: [["1 bungkus 30 g", 30, 4_000]], super: [["1 botol 40 g", 40, 9_000]] },
  { slug: "merica", name: "Merica bubuk", category: "bumbu", unit: "g", alt: ["sdt", 2], staple: true, icon: "🧂", pasar: [["1 ons", 100, 15_000]], mini: [["1 bungkus 25 g", 25, 4_000]], super: [["1 botol 50 g", 50, 10_000]] },
  { slug: "garam", salty: true, name: "Garam", category: "bumbu", unit: "g", alt: ["sdt", 5], staple: true, icon: "🧂", pasar: [["1 bungkus 250 g", 250, 3_000]], mini: [["1 bungkus 250 g", 250, 3_500]], super: [["1 bungkus 500 g", 500, 6_000]] },
  { slug: "gula-pasir", name: "Gula pasir", category: "bumbu", unit: "g", alt: ["sdm", 12], sugary: true, staple: true, icon: "🍬", pasar: [["1/2 kg", 500, 9_000]], mini: [["1 kg", 1000, 18_500]], super: [["1 kg", 1000, 18_000]] },
  { slug: "gula-merah", name: "Gula merah / aren", category: "bumbu", unit: "g", sugary: true, icon: "🟤", pasar: [["1/4 kg", 250, 8_000]], mini: [["1 bungkus 250 g", 250, 12_000]], super: [["1 bungkus 250 g", 250, 11_000]] },
  { slug: "kecap-manis", salty: true, name: "Kecap manis", category: "bumbu", unit: "ml", alt: ["sdm", 15], sugary: true, allergens: ["kedelai", "gluten"], icon: "🫙", pasar: [["1 botol 275 ml", 275, 13_000]], mini: [["1 botol 275 ml", 275, 13_500], ["1 pouch 550 ml", 550, 24_000]], super: [["1 pouch 550 ml", 550, 23_500]] },
  { slug: "kecap-asin", salty: true, name: "Kecap asin", category: "bumbu", unit: "ml", alt: ["sdm", 15], allergens: ["kedelai", "gluten"], icon: "🫙", mini: [["1 botol 135 ml", 135, 6_500]], super: [["1 botol 135 ml", 135, 6_000]] },
  { slug: "saus-tiram", salty: true, name: "Saus tiram", category: "bumbu", unit: "ml", alt: ["sdm", 15], allergens: ["seafood", "kedelai", "gluten"], icon: "🫙", mini: [["1 botol 133 ml", 133, 12_000]], super: [["1 botol 133 ml", 133, 11_500]] },
  { slug: "saus-tomat", name: "Saus tomat", category: "bumbu", unit: "ml", alt: ["sdm", 15], sugary: true, icon: "🫙", mini: [["1 botol 340 ml", 340, 10_500]], super: [["1 botol 340 ml", 340, 10_000]] },
  { slug: "terasi", salty: true, name: "Terasi", category: "bumbu", unit: "g", alt: ["sdt", 3], allergens: ["seafood"], icon: "🟫", pasar: [["1 bungkus 50 g", 50, 4_000]], mini: [["1 bungkus 50 g", 50, 5_500]] },
  { slug: "asam-jawa", name: "Asam jawa", category: "bumbu", unit: "g", icon: "🟤", pasar: [["1 bungkus 100 g", 100, 4_000]], super: [["1 bungkus 100 g", 100, 6_000]] },
  { slug: "kaldu-bubuk", msg: true, name: "Kaldu bubuk", category: "bumbu", unit: "g", alt: ["sdt", 3], staple: true, icon: "🧂", mini: [["1 bungkus 100 g", 100, 8_000]], super: [["1 bungkus 100 g", 100, 7_500]] },
  { slug: "wijen", name: "Wijen", category: "bumbu", unit: "g", alt: ["sdm", 8], allergens: ["wijen"], icon: "⚪", super: [["1 bungkus 100 g", 100, 9_000]], mini: [["1 bungkus 50 g", 50, 6_000]] },
  { slug: "minyak-goreng", name: "Minyak goreng", category: "pokok", unit: "ml", alt: ["sdm", 15], staple: true, icon: "🫗", pasar: [["1 liter", 1000, 19_000]], mini: [["1 liter", 1000, 20_000], ["2 liter", 2000, 39_000]], super: [["2 liter", 2000, 38_000]] },
  { slug: "santan", name: "Santan kemasan", category: "pokok", unit: "ml", icon: "🥥", pasar: [["1 bungkus 200 ml (segar)", 200, 5_000]], mini: [["1 kotak 65 ml", 65, 4_000], ["1 kotak 200 ml", 200, 9_000]], super: [["1 kotak 200 ml", 200, 8_500]] },

  // ---------- Bahan pokok ----------
  { slug: "beras", name: "Beras", category: "pokok", unit: "g", icon: "🍚", pasar: [["5 kg", 5000, 70_000], ["1 kg", 1000, 15_000]], mini: [["1 kg", 1000, 16_000], ["5 kg", 5000, 74_000]], super: [["5 kg", 5000, 72_000]] },
  { slug: "tepung-terigu", name: "Tepung terigu", category: "pokok", unit: "g", allergens: ["gluten"], icon: "🌾", pasar: [["1/2 kg", 500, 7_000]], mini: [["1 kg", 1000, 14_000]], super: [["1 kg", 1000, 13_500]] },
  { slug: "tepung-beras", name: "Tepung beras", category: "pokok", unit: "g", icon: "🌾", pasar: [["1/2 kg", 500, 8_000]], mini: [["1 bungkus 500 g", 500, 9_000]], super: [["1 bungkus 500 g", 500, 8_500]] },
  { slug: "maizena", name: "Tepung maizena", category: "pokok", unit: "g", alt: ["sdm", 8], icon: "🌾", mini: [["1 kotak 150 g", 150, 6_000]], super: [["1 kotak 150 g", 150, 5_500]] },
  { slug: "mie-telur", name: "Mie telur kering", category: "pokok", unit: "g", allergens: ["gluten", "telur"], icon: "🍜", pasar: [["1 bungkus 200 g", 200, 7_000]], mini: [["1 bungkus 200 g", 200, 8_500]], super: [["1 bungkus 200 g", 200, 8_000]] },
  { slug: "bihun", name: "Bihun", category: "pokok", unit: "g", icon: "🍜", pasar: [["1 bungkus 175 g", 175, 5_500]], mini: [["1 bungkus 175 g", 175, 6_500]], super: [["1 bungkus 175 g", 175, 6_000]] },
  { slug: "roti-tawar", name: "Roti tawar", category: "pokok", unit: "g", alt: ["lembar", 30], allergens: ["gluten", "susu"], icon: "🍞", mini: [["1 bungkus (±14 lembar)", 420, 17_000]], super: [["1 bungkus (±14 lembar)", 420, 16_500]] },
  { slug: "oat", name: "Oat", category: "pokok", unit: "g", allergens: ["gluten"], icon: "🥣", mini: [["1 kotak 400 g", 400, 32_000]], super: [["1 kotak 400 g", 400, 30_000]] },

  // ---------- Kulkas ----------
  { slug: "susu-uht", name: "Susu UHT tawar", category: "kulkas", unit: "ml", animal: "susu", allergens: ["susu"], icon: "🥛", mini: [["1 kotak 1 liter", 1000, 21_000], ["1 kotak 200 ml", 200, 6_000]], super: [["1 kotak 1 liter", 1000, 20_000]] },
  { slug: "keju", name: "Keju cheddar", category: "kulkas", unit: "g", animal: "susu", allergens: ["susu"], icon: "🧀", mini: [["1 kotak 165 g", 165, 21_000]], super: [["1 kotak 165 g", 165, 20_000]] },
  { slug: "mentega", name: "Mentega / margarin", category: "kulkas", unit: "g", alt: ["sdm", 12], icon: "🧈", mini: [["1 bungkus 200 g", 200, 9_500]], super: [["1 bungkus 200 g", 200, 9_000]] },
  // ---------- Seed version 3: the recipe library expansion ----------
  { slug: "daging-giling", name: "Daging sapi giling", category: "protein", unit: "g", animal: "daging", perishable: true, icon: "🥩", since: 3, pasar: [["1/4 kg", 250, 35_000]], super: [["250 g", 250, 38_000]] },
  { slug: "yoghurt", name: "Yoghurt plain", category: "kulkas", unit: "g", animal: "susu", allergens: ["susu"], perishable: true, icon: "🥛", since: 3, mini: [["1 cup 100 g", 100, 9_000]], super: [["1 kotak 500 g", 500, 32_000]] },
  { slug: "mangga", name: "Mangga harum manis", category: "sayur", unit: "g", alt: ["buah", 300], perishable: true, icon: "🥭", since: 3, pasar: [["1 kg", 1000, 25_000]], super: [["1 kg", 1000, 32_000]] },
  { slug: "pepaya", name: "Pepaya", category: "sayur", unit: "g", alt: ["potong", 250], perishable: true, icon: "🍈", since: 3, pasar: [["1 buah (±1 kg)", 1000, 12_000]], super: [["1 buah (±1 kg)", 1000, 16_000]] },
  { slug: "semangka", name: "Semangka", category: "sayur", unit: "g", perishable: true, icon: "🍉", since: 3, pasar: [["1 potong (±1 kg)", 1000, 10_000]], super: [["1 potong (±1 kg)", 1000, 14_000]] },
  { slug: "apel", name: "Apel", category: "sayur", unit: "g", alt: ["buah", 150], choking: "Apel mentah keras: kukus, parut, atau iris sangat tipis untuk si kecil.", icon: "🍎", since: 3, pasar: [["1 kg", 1000, 35_000]], super: [["1 kg", 1000, 40_000]] },
  { slug: "alpukat", name: "Alpukat", category: "sayur", unit: "g", alt: ["buah", 200], perishable: true, icon: "🥑", since: 3, pasar: [["1 kg", 1000, 30_000]], super: [["1 kg", 1000, 38_000]] },
  { slug: "ubi-jalar", name: "Ubi jalar", category: "sayur", unit: "g", alt: ["buah", 200], icon: "🍠", since: 3, pasar: [["1 kg", 1000, 15_000]], super: [["1 kg", 1000, 20_000]] },
  { slug: "kembang-kol", name: "Kembang kol", category: "sayur", unit: "g", alt: ["bonggol", 400], perishable: true, icon: "🥦", since: 3, pasar: [["1 bonggol (±400 g)", 400, 12_000]], super: [["1 bonggol (±400 g)", 400, 16_000]] },
  { slug: "agar-agar", name: "Agar-agar bubuk tawar", category: "pokok", unit: "g", alt: ["bungkus", 7], icon: "🍮", since: 3, mini: [["1 bungkus 7 g", 7, 4_500]], super: [["1 bungkus 7 g", 7, 4_000]] },
  { slug: "tepung-panir", name: "Tepung panir", category: "pokok", unit: "g", allergens: ["gluten"], icon: "🍞", since: 3, mini: [["1 bungkus 100 g", 100, 6_000]], super: [["1 bungkus 200 g", 200, 11_000]] },
  { slug: "kacang-polong", name: "Kacang polong beku", category: "kulkas", unit: "g", icon: "🫛", since: 3, super: [["1 bungkus 500 g", 500, 28_000]] },
];

/** Ingredients pre-marked as "ada di rumah" during onboarding (quantity: cukup). */
export const DEFAULT_PANTRY = ["beras", "garam", "gula-pasir", "minyak-goreng", "merica", "ketumbar", "kecap-manis"];

/** Searchable "tidak suka" suggestions shown first in onboarding. */
export const COMMON_DISLIKES = ["pare", "terong", "kangkung", "udang", "ikan-tongkol", "kemangi", "tauge", "seledri", "daun-bawang", "kencur", "terasi", "santan"];

/** Dislike chips for foods that are not seeded ingredients (matched as free text). */
export const EXTRA_DISLIKE_TERMS = ["jengkol", "petai", "jeroan", "kikil", "daging kambing"];

export const RICE_SLUG = "beras";
