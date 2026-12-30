import type { BaseUnit, IngredientCategory } from "./constants";
import { scaledQuantity } from "./portions";

/** One recipe ingredient as the prep checklist needs it. */
export interface PrepInput {
  ingredientId: number;
  slug: string;
  name: string;
  icon: string | null;
  category: IngredientCategory;
  /** For the recipe's base servings, in the ingredient's base unit. */
  quantity: number;
  baseUnit: BaseUnit;
  altUnit: string | null;
  altUnitSize: number | null;
  /** The prep action written in the recipe ("iris tipis", "potong dadu"). */
  note: string | null;
  optional: boolean;
  /** Garam, minyak…: assumed at home, never tracked in Isi dapur. */
  staple?: boolean;
}

/** A "Bahan yang disiapkan" row: what to get out, how much, what to do with it, and whether it's home. */
export interface PrepRow {
  ingredientId: number;
  slug: string;
  name: string;
  icon: string | null;
  category: IngredientCategory;
  amount: string;
  prep: string | null;
  optional: boolean;
  inKitchen: boolean;
}

export function prepRows(items: PrepInput[], servings: number, baseServings: number, kitchen: ReadonlySet<number>): PrepRow[] {
  return items.map((i) => ({
    ingredientId: i.ingredientId,
    slug: i.slug,
    name: i.name,
    icon: i.icon,
    category: i.category,
    amount: scaledQuantity(i, servings, baseServings),
    prep: i.note?.trim() || null,
    optional: i.optional,
    inKitchen: Boolean(i.staple) || kitchen.has(i.ingredientId),
  }));
}

/** Required ingredients that are not in the kitchen (what "Tambah yang kurang" puts on the list). */
export function missingIds(rows: PrepRow[]): number[] {
  return rows.filter((r) => !r.optional && !r.inKitchen).map((r) => r.ingredientId);
}
