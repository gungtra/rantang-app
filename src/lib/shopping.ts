import { INGREDIENT_CATEGORIES, INGREDIENT_CATEGORY_LABELS, type IngredientCategory } from "./constants";
import { formatDateShort, formatRupiah } from "./format";

export interface ShoppingRowLike {
  id: number;
  name: string;
  category: IngredientCategory | "lainnya";
  storeId: number | null;
  storeName: string;
  packageLabel: string | null;
  packCount: number;
  price: number;
  checked: boolean;
  isManual: boolean;
  /** Set on merged rows: "1/2 kg + 1/4 kg". */
  quantityLabel?: string;
}

export type MergedRow<T> = T & { ids: number[]; quantityLabel: string };

/**
 * One line per ingredient and store: the planner may buy 3/4 kg as "1/2 kg + 1/4 kg",
 * which are two package lines in the database but one thing to pick up at the market.
 */
export function mergeSameIngredient<T extends ShoppingRowLike>(rows: T[]): MergedRow<T>[] {
  const out: MergedRow<T>[] = [];
  const byKey = new Map<string, MergedRow<T>>();
  for (const r of rows) {
    const key = r.isManual ? `m:${r.id}` : `${r.storeId}:${r.name}`;
    const existing = byKey.get(key);
    if (!existing) {
      const merged = { ...r, ids: [r.id], quantityLabel: lineQuantity(r) } as MergedRow<T>;
      byKey.set(key, merged);
      out.push(merged);
    } else {
      existing.ids.push(r.id);
      existing.price += r.price;
      existing.checked = existing.checked && r.checked;
      existing.quantityLabel = [existing.quantityLabel, lineQuantity(r)].filter(Boolean).join(" + ");
    }
  }
  return out;
}

export interface ShoppingCategoryGroup<T> {
  category: IngredientCategory | "lainnya";
  label: string;
  rows: T[];
}

export interface ShoppingStoreGroup<T> {
  storeId: number | null;
  storeName: string;
  total: number;
  categories: ShoppingCategoryGroup<T>[];
}

const CATEGORY_ORDER: (IngredientCategory | "lainnya")[] = [...INGREDIENT_CATEGORIES, "lainnya"];

/** Groups the list by store, then by category (sayur, protein, bumbu, pokok, kulkas, lainnya). */
export function groupShopping<T extends ShoppingRowLike>(rows: T[]): ShoppingStoreGroup<T>[] {
  const stores = new Map<string, ShoppingStoreGroup<T>>();
  for (const row of rows) {
    const key = row.isManual ? "manual" : String(row.storeId);
    if (!stores.has(key)) {
      stores.set(key, { storeId: row.isManual ? null : row.storeId, storeName: row.storeName, total: 0, categories: [] });
    }
    const g = stores.get(key)!;
    g.total += row.price;
    let cat = g.categories.find((c) => c.category === row.category);
    if (!cat) {
      cat = { category: row.category, label: row.category === "lainnya" ? "Lainnya" : INGREDIENT_CATEGORY_LABELS[row.category], rows: [] };
      g.categories.push(cat);
    }
    cat.rows.push(row);
  }
  const groups = [...stores.values()];
  for (const g of groups) g.categories.sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
  // Manual items last.
  return groups.sort((a, b) => Number(a.storeId === null) - Number(b.storeId === null));
}

/** Human quantity of a shopping line: "1 ikat", "2 × 1/2 kg". */
export function lineQuantity(row: Pick<ShoppingRowLike, "packageLabel" | "packCount" | "quantityLabel">): string {
  if (row.quantityLabel !== undefined) return row.quantityLabel;
  if (!row.packageLabel) return "";
  return row.packCount > 1 ? `${row.packCount} × ${row.packageLabel}` : row.packageLabel;
}

/** Plain-text list for WhatsApp (bold store names, struck-through items already bought). */
export function whatsappText<T extends ShoppingRowLike>(
  rows: T[],
  opts: { date: string },
): string {
  const lines: string[] = [`🛒 *Belanja Rantang* (${formatDateShort(opts.date)})`];
  let total = 0;
  for (const store of groupShopping(mergeSameIngredient(rows))) {
    lines.push("", `*${store.storeName}*`);
    for (const cat of store.categories) {
      lines.push(`_${cat.label}_`);
      for (const r of cat.rows) {
        const qty = lineQuantity(r);
        const text = qty ? `${r.name} ${qty}` : r.name;
        lines.push(r.checked ? `- ~${text}~ ✓` : `- ${text}`);
      }
    }
    total += store.total;
  }
  lines.push("", `Perkiraan total: ${formatRupiah(total)}`);
  return lines.join("\n");
}
