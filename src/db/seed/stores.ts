import type { StoreKind } from "@/lib/constants";

export interface StoreSeed {
  slug: string;
  name: string;
  kind: StoreKind;
  /** Price multiplier applied to the base estimate of its price list. */
  multiplier: number;
  /** Which price list the store uses (see ingredients.ts). */
  priceList: "pasar" | "mini" | "super" | null;
}

export const STORE_SEEDS: StoreSeed[] = [
  { slug: "pasar", name: "Pasar tradisional", kind: "pasar", multiplier: 1, priceList: "pasar" },
  { slug: "tukang-sayur", name: "Tukang sayur keliling", kind: "keliling", multiplier: 1.1, priceList: "pasar" },
  { slug: "indomaret", name: "Indomaret", kind: "minimarket", multiplier: 1, priceList: "mini" },
  { slug: "alfamart", name: "Alfamart", kind: "minimarket", multiplier: 1, priceList: "mini" },
  { slug: "hardys", name: "Hardys", kind: "supermarket", multiplier: 1, priceList: "super" },
  { slug: "tiara-dewata", name: "Tiara Dewata", kind: "supermarket", multiplier: 0.95, priceList: "super" },
  { slug: "pepito", name: "Pepito", kind: "supermarket", multiplier: 1.15, priceList: "super" },
  { slug: "coco-mart", name: "Coco Mart", kind: "supermarket", multiplier: 1.05, priceList: "super" },
  { slug: "superindo", name: "Superindo", kind: "supermarket", multiplier: 1, priceList: "super" },
  { slug: "lainnya", name: "Lainnya", kind: "lainnya", multiplier: 1, priceList: null },
];

/** Stores pre-selected in onboarding. */
export const DEFAULT_ACTIVE_STORES = ["pasar", "tukang-sayur", "indomaret"];
