import type { IngredientCategory } from "@/lib/constants";

/**
 * Which line drawing stands for an ingredient. The database keeps an emoji per ingredient (seeded, or typed by the
 * family in Kelola bahan); on screen it becomes a drawing from the app's own icon set, so every list looks the same.
 */
const GLYPH_BY_EMOJI = {
  "🍗": "drumstick",
  "🥩": "steak",
  "🐟": "fish",
  "🦐": "shrimp",
  "🥚": "egg",
  "🥜": "peanut",
  "🥑": "avocado",
  "🍎": "apple",
  "🥬": "leafy",
  "🥦": "broccoli",
  "🫛": "pod",
  "🌽": "corn",
  "🍄": "mushroom",
  "🥥": "coconut",
  "🥔": "potato",
  "🎃": "pumpkin",
  "🍐": "pear",
  "🥭": "mango",
  "🌿": "herb",
  "🍃": "leaf",
  "🍈": "melon",
  "🥒": "cucumber",
  "🍌": "banana",
  "🍉": "watermelon",
  "🌱": "sprout",
  "🍆": "eggplant",
  "🍅": "tomato",
  "🍠": "sweetPotato",
  "🥕": "carrot",
  "🧅": "onion",
  "🧄": "garlic",
  "🌶": "chili",
  "🧂": "shaker",
  "🍬": "sugar",
  "🫚": "ginger",
  "🍋": "lime",
  "🫙": "jar",
  "🌰": "nut",
  "🌾": "stalk",
  "🧀": "cheese",
  "🧈": "butter",
  "🌭": "sausage",
  "🥛": "milk",
  "🍮": "pudding",
  "🍚": "rice",
  "🍜": "noodles",
  "🫘": "beans",
  "🫗": "bottle",
  "🥣": "porridge",
  "🍞": "bread",
} as const;

/**
 * Built-in ingredients whose emoji is only a rough stand-in (a brown circle for palm sugar). Applies while that emoji
 * is still the stored one. Plain shapes are only here: on a family's own ingredient they could mean anything.
 */
const GLYPH_BY_INGREDIENT = {
  "asam-jawa🟤": "pod",
  "gula-merah🟤": "block",
  "tempe🟫": "block",
  "terasi🟫": "block",
  "tahu⬜": "tofu",
  "wijen⚪": "seeds",
  "daun-bawang🌿": "scallion",
  "pepaya🍈": "papaya",
  "kecap-asin🫙": "bottle",
  "kecap-manis🫙": "bottle",
  "saus-tiram🫙": "bottle",
  "saus-tomat🫙": "bottle",
  "ketumbar🧂": "seeds",
  "yoghurt🥛": "cup",
  "tepung-beras🌾": "flour",
  "tepung-terigu🌾": "flour",
  "maizena🌾": "flour",
  "tepung-panir🍞": "flour",
} as const;

export type IngredientGlyph =
  | (typeof GLYPH_BY_EMOJI)[keyof typeof GLYPH_BY_EMOJI]
  | (typeof GLYPH_BY_INGREDIENT)[keyof typeof GLYPH_BY_INGREDIENT];

export type IngredientIconChoice =
  | { kind: "glyph"; glyph: IngredientGlyph }
  | { kind: "category"; category: IngredientCategory }
  /** Something the family typed that the set has no drawing for: shown exactly as typed. */
  | { kind: "typed"; text: string };

const lookup = (table: Readonly<Record<string, IngredientGlyph>>, key: string) => (Object.hasOwn(table, key) ? table[key] : undefined);

export function ingredientIconChoice(slug: string, icon: string | null, category: IngredientCategory): IngredientIconChoice {
  // U+FE0F only asks for the colour version of a character; the same emoji may be stored with or without it.
  const emoji = (icon ?? "").replace(/\uFE0F/g, "").trim();
  if (!emoji) return { kind: "category", category };
  const glyph = lookup(GLYPH_BY_INGREDIENT, slug + emoji) ?? lookup(GLYPH_BY_EMOJI, emoji);
  return glyph ? { kind: "glyph", glyph } : { kind: "typed", text: icon!.trim() };
}
