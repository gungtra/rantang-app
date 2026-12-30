import type { BaseUnit } from "./constants";

/**
 * "Simpan resep": turns recipe text pasted from anywhere (Cookpad, an Instagram caption, a WhatsApp
 * message) into a draft for the recipe form. Heuristic and line based; it never fetches anything and
 * never throws. Everything it finds is reviewed by a person before saving.
 */

export const MAX_PASTE = 20_000;

export interface CatalogueEntry {
  id: number;
  name: string;
  slug: string;
  baseUnit: BaseUnit;
  altUnit: string | null;
  altUnitSize: number | null;
}

export interface ParsedIngredient {
  /** The line as pasted (cleaned of bullets). */
  raw: string;
  /** Ingredient name in lower case, without amounts and notes. */
  name: string;
  quantity: number | null;
  unit: string | null;
  /** Amount in the matched ingredient's base unit, when it can be worked out. */
  baseQuantity: number | null;
  note: string | null;
  optional: boolean;
  /** Matched catalogue ingredient, or null for "Bahan baru". */
  ingredientId: number | null;
}

export interface ParsedRecipe {
  name: string;
  description: string;
  ingredients: ParsedIngredient[];
  steps: string[];
  /** 1-based step where chili or MSG first goes in (the toddler's portion is set aside before it). */
  splitStep: number | null;
  /** Chili or MSG goes in at the first step (often through the bumbu halus): no point to set a portion aside. */
  spicyFromStart: boolean;
  sourceUrl: string | null;
}

const FRACTIONS: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
const FRAC = "½¼¾⅓⅔⅛";
const QTY = `(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s*[${FRAC}]?|[${FRAC}])(?:\\s*(?:-|–|s\\/d|sampai)\\s*\\d+(?:[.,]\\d+)?)?`;

/** Units that convert to grams or millilitres (density 1 for liquids: close enough for cooking). */
const MEASURES: Record<string, number> = {
  kg: 1000, kilogram: 1000, kilo: 1000, gram: 1, gr: 1, grm: 1, g: 1, ons: 100,
  liter: 1000, ltr: 1000, l: 1000, ml: 1, cc: 1,
  "sendok makan": 15, sdm: 15, sdmk: 15, "sendok teh": 5, sdt: 5,
  gelas: 240, cup: 240, mangkok: 250, mangkuk: 250,
};
const COUNTS = [
  "butir", "buah", "bh", "biji", "bj", "pcs", "pc", "potong", "ptg", "ekor", "bonggol", "batang", "btg", "lembar", "lbr",
  "ikat", "siung", "papan", "bungkus", "bks", "sachet", "saset", "keping", "tangkai", "ruas", "genggam", "sejumput",
  "cm", "iris", "tongkol", "sisir", "kotak", "kaleng", "blok",
];
const UNIT_WORDS = [...Object.keys(MEASURES), ...COUNTS].sort((a, b) => b.length - a.length);
const UNIT = `(${UNIT_WORDS.map((u) => u.replace(/ /g, "\\s+")).join("|")})\\.?(?=\\s|$|[,.)])`;

const LEAD_QTY = new RegExp(`^${QTY}\\s*(?:${UNIT})?\\s*`, "i");
const TAIL_QTY = new RegExp(`\\s+${QTY}\\s*(?:${UNIT})?\\s*$`, "i");

const UNKNOWN_AMOUNT = /\b(secukupnya|secukup|sckp|sck|sesuai selera|secukupnya saja)\b/i;
const OPTIONAL = /\b(opsional|optional|bila suka|jika suka|kalau suka|boleh skip)\b/i;
const DESCRIPTORS =
  /\b(secukupnya|secukup|sckp|sck|sesuai|selera|segar|ukuran|sedang|besar|kecil|utuh|bila|jika|kalau|suka|opsional|optional|saja|yang|untuk|dan)\b/gi;
const ALIASES: [RegExp, string][] = [
  [/\bcabe\b/g, "cabai"],
  [/\btelor\b/g, "telur"],
  [/\bbombai\b/g, "bombay"],
  [/\blada\b/g, "merica"],
  [/\b(royco|masako|penyedap( rasa)?|kaldu jamur)\b/g, "kaldu bubuk"],
  [/^kecap$/, "kecap manis"],
  [/^gula$/, "gula pasir"],
  [/^minyak$/, "minyak goreng"],
  [/^(terigu)$/, "tepung terigu"],
];
/** Tried only when the full name matches nothing ("paha ayam" → "ayam", but "daging sapi" stays). */
const CUTS = /^(daging|dada|paha|fillet|filet|sayap)\s+(?=ayam|sapi|ikan)/;

const ING_HEADER = /^(bahan(-bahan| bahan)?( utama| pelengkap| isian| saus| kuah| tambahan)?|bumbu( halus| iris| cemplung| lainnya| tambahan| pelengkap| marinasi)?|pelengkap|isian|topping|saus|kuah|marinasi)$/;
const STEP_HEADER = /^(cara (membuat|memasak|masak|buat|bikin|pembuatan)|langkah(-langkah| langkah)?( membuat| memasak)?|step|steps|instruksi|cara)$/;
const CHILI_MSG = /\b(cabai|cabe|sambal|penyedap|micin|msg|vetsin|kaldu bubuk|kaldu jamur|royco|masako|totole)\b/i;

function toNumber(q: string): number {
  const s = q.replace(/\s*(?:-|–|s\/d|sampai)\s*\d+(?:[.,]\d+)?$/, "").trim();
  // "1.000 ml": a dot followed by three digits is the Indonesian thousands separator.
  if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ""));
  const mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = s.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const withGlyph = s.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)?\\s*([${FRAC}])?$`));
  if (withGlyph) return Number((withGlyph[1] ?? "0").replace(",", ".")) + (withGlyph[2] ? FRACTIONS[withGlyph[2]] : 0);
  return Number(s.replace(",", "."));
}

const normUnit = (u: string | undefined) => (u ? u.toLowerCase().replace(/\s+/g, " ").replace(/\.$/, "") : null);
const words = (s: string) => s.split(/\s+/).filter(Boolean);

function cleanLine(line: string): string {
  return line
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .replace(/^[^\p{L}\p{N}½¼¾⅓⅔⅛]+/u, "")
    .replace(/[\s\p{Extended_Pictographic}️‍]+$/u, "")
    .trim();
}

function headerKind(line: string): "ing" | "step" | null {
  const h = line.toLowerCase().replace(/[:：]+$/, "").replace(/\s+/g, " ").trim();
  if (h.length > 30) return null;
  if (ING_HEADER.test(h)) return "ing";
  if (STEP_HEADER.test(h)) return "step";
  return null;
}

function normaliseName(name: string): string {
  let n = name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(DESCRIPTORS, " ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const [re, to] of ALIASES) n = n.replace(re, to).trim();
  return n.slice(0, 120);
}

const MAX_NOTE = 120;
const MAX_STEP = 600;

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

/** Splits a long pasted paragraph into steps the form accepts, at sentence ends (or words, if it must). */
function splitLong(text: string, max = MAX_STEP): string[] {
  if (text.length <= max) return [text];
  const pieces = text.split(/(?<=[.!?])\s+/).flatMap((sentence) => {
    if (sentence.length <= max) return [sentence];
    const out: string[] = [];
    let cur = "";
    for (const w of words(sentence)) {
      if (cur && cur.length + 1 + w.length > max) {
        out.push(cur);
        cur = "";
      }
      cur = cur ? `${cur} ${w}` : w.slice(0, max);
    }
    if (cur) out.push(cur);
    return out;
  });
  const chunks: string[] = [];
  for (const piece of pieces) {
    const last = chunks.at(-1);
    if (last != null && last.length + 1 + piece.length <= max) chunks[chunks.length - 1] = `${last} ${piece}`;
    else chunks.push(piece);
  }
  return chunks;
}

/** Whole-word, in-order containment of `needle` in `hay`, returning the word index or -1. */
function wordIndex(hay: string[], needle: string[]): number {
  outer: for (let i = 0; i + needle.length <= hay.length; i++) {
    for (let j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer;
    return i;
  }
  return -1;
}

type Indexed = { entry: CatalogueEntry; names: string[][] };

function indexCatalogue(catalogue: CatalogueEntry[]): Indexed[] {
  return catalogue.map((entry) => ({
    entry,
    names: [...new Set([entry.name.toLowerCase(), entry.slug.replace(/-/g, " ")])].map(words),
  }));
}

function match(name: string, index: Indexed[]): CatalogueEntry | null {
  const line = words(name);
  if (line.length === 0) return null;
  // 1. The longest catalogue name found inside the line. A one-word name must start the line
  //    ("kaldu ayam bubuk" is not "ayam").
  let best: { entry: CatalogueEntry; len: number } | null = null;
  for (const { entry, names } of index) {
    for (const n of names) {
      const at = wordIndex(line, n);
      if (at < 0 || (n.length === 1 && at > 0)) continue;
      const len = n.join(" ").length;
      if (!best || len > best.len) best = { entry, len };
    }
  }
  if (best) return best.entry;
  // 2. The line is the start of a catalogue name ("kecap" → "kecap manis"); take the shortest.
  let partial: { entry: CatalogueEntry; len: number } | null = null;
  if (name.length >= 4) {
    for (const { entry, names } of index) {
      for (const n of names) {
        if (wordIndex(n, line) !== 0) continue;
        const len = n.join(" ").length;
        if (!partial || len < partial.len) partial = { entry, len };
      }
    }
  }
  return partial?.entry ?? null;
}

function toBase(qty: number | null, unit: string | null, entry: CatalogueEntry | null): number | null {
  if (qty == null || !entry) return null;
  if (unit && entry.altUnit && unit === entry.altUnit.toLowerCase() && entry.altUnitSize) return qty * entry.altUnitSize;
  if (unit && unit in MEASURES) return entry.baseUnit === "pcs" ? null : qty * MEASURES[unit];
  if (entry.baseUnit === "pcs") return qty;
  if (!unit && entry.altUnitSize) return qty * entry.altUnitSize;
  return null;
}

/** Base-unit amount of a parsed line once a person has matched it to a catalogue ingredient. */
export function baseQuantityFor(p: Pick<ParsedIngredient, "quantity" | "unit">, entry: Pick<CatalogueEntry, "baseUnit" | "altUnit" | "altUnitSize">): number | null {
  return toBase(p.quantity, p.unit, { id: 0, name: "", slug: "", ...entry });
}

function parseIngredient(raw: string, index: Indexed[]): ParsedIngredient {
  let rest = raw;
  let quantity: number | null = null;
  let unit: string | null = null;
  const lead = rest.match(LEAD_QTY);
  if (lead && lead[0].trim()) {
    quantity = toNumber(lead[1]);
    unit = normUnit(lead[2]);
    rest = rest.slice(lead[0].length);
  } else {
    const tail = rest.match(TAIL_QTY);
    if (tail) {
      quantity = toNumber(tail[1]);
      unit = normUnit(tail[2]);
      rest = rest.slice(0, tail.index);
    }
  }
  const notes: string[] = [];
  rest = rest.replace(/\(([^)]*)\)/g, (_, n: string) => {
    if (n.trim()) notes.push(n.trim());
    return " ";
  });
  const comma = rest.indexOf(",");
  if (comma >= 0) {
    notes.unshift(rest.slice(comma + 1).trim());
    rest = rest.slice(0, comma);
  }
  const unknownAmount = UNKNOWN_AMOUNT.test(raw);
  const optional = unknownAmount || OPTIONAL.test(raw);
  if (unknownAmount) quantity = null;
  const name = normaliseName(rest);
  const entry = match(name, index) ?? match(name.replace(CUTS, "").trim(), index);
  const note = notes
    .map((n) => n.replace(UNKNOWN_AMOUNT, "").replace(OPTIONAL, "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join(", ");
  return {
    raw,
    name,
    quantity: quantity != null && Number.isFinite(quantity) && quantity > 0 ? quantity : null,
    unit,
    baseQuantity: toBase(quantity, unit, entry),
    note: note ? clip(note, MAX_NOTE) : null,
    optional,
    ingredientId: entry?.id ?? null,
  };
}

const STEP_NUMBER = /^((step|langkah)\s*)?\d{1,2}\s*[.):-]\s*/i;
/** "1. panaskan minyak", "2) Masukkan ayam", "Langkah 3: aduk". */
const NUMBERED_STEP = /^((step|langkah)\s*)?\d{1,2}\s*[.):]\s+\p{L}/iu;

function looksLikeIngredient(line: string): boolean {
  if (NUMBERED_STEP.test(line)) return false;
  if (LEAD_QTY.test(line) && /^[\d½¼¾⅓⅔⅛]/.test(line)) return true;
  // Name first, amount last: "minyak 2 sdm", "Telur 2 butir".
  if (TAIL_QTY.test(line) && words(line).length <= 6 && !/[.!?]$/.test(line)) return true;
  return UNKNOWN_AMOUNT.test(line) && words(line).length <= 5;
}

/** The word a step uses for an ingredient section ("Bumbu halus" → "bumbu", "Bahan saus" → "saus"). */
function sectionWord(header: string): string | null {
  const h = header.toLowerCase().replace(/[:：]+$/, "").replace(/\s+/g, " ").trim();
  const word = h.replace(/^bahan(-bahan| bahan)?\s*/, "").split(" ")[0];
  return word && word !== "utama" ? word : null;
}

export function parseRecipeText(text: string, catalogue: CatalogueEntry[]): ParsedRecipe {
  const index = indexCatalogue(catalogue);
  const input = text.slice(0, MAX_PASTE).replace(/\r\n?/g, "\n");
  const sourceUrl = input.match(/https?:\/\/[^\s<>"')]+/)?.[0] ?? null;
  const lines = input
    .replace(/https?:\/\/[^\s<>"')]+/g, " ")
    .split("\n")
    .map(cleanLine)
    .filter(Boolean);

  const result: ParsedRecipe = { name: "", description: "", ingredients: [], steps: [], splitStep: null, spicyFromStart: false, sourceUrl };
  if (lines.length === 0) return result;

  const hasHeaders = lines.some((l) => headerKind(l));
  let i = 0;
  // Without headers, a first line that is an amount or a numbered step is not the title.
  if (!headerKind(lines[0]) && (hasHeaders || !(looksLikeIngredient(lines[0]) || NUMBERED_STEP.test(lines[0])))) {
    result.name = lines[0].replace(/[^\p{L}\p{N}\s'&(),.\-/]/gu, "").replace(/\s+/g, " ").trim().slice(0, 80);
    i = 1;
  }

  const description: string[] = [];
  /** Words for ingredient sections that hold chili or MSG ("bumbu" for "Bumbu halus"). */
  const spicySections = new Set<string>();
  let section: "intro" | "ing" | "step" = "intro";
  let sectionName: string | null = null;
  for (; i < lines.length; i++) {
    const line = lines[i];
    const kind = headerKind(line);
    if (kind) {
      section = kind;
      sectionName = kind === "ing" ? sectionWord(line) : null;
      continue;
    }
    if (hasHeaders) {
      if (section === "ing") {
        result.ingredients.push(parseIngredient(line, index));
        if (sectionName && CHILI_MSG.test(line)) spicySections.add(sectionName);
      } else if (section === "step") result.steps.push(line.replace(STEP_NUMBER, "").trim());
      else description.push(line);
    } else if (looksLikeIngredient(line)) {
      result.ingredients.push(parseIngredient(line, index));
    } else if (NUMBERED_STEP.test(line) || line.length > 25) {
      result.steps.push(line.replace(STEP_NUMBER, "").trim());
    }
  }
  result.steps = result.steps.filter(Boolean).flatMap((step) => splitLong(step));
  result.description = description.join(" ").slice(0, 300);
  const spicy = [...spicySections].map((w) => new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "iu"));
  const first = result.steps.findIndex((step) => CHILI_MSG.test(step) || spicy.some((re) => re.test(step)));
  if (first === 0) result.spicyFromStart = true;
  else if (first > 0) result.splitStep = first + 1;
  return result;
}
