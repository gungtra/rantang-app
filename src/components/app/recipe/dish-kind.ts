import type { CookMethod } from "@/lib/constants";
import { DISH_KINDS, type DishKind } from "@/components/illustrations/dish-illustration";

/** Maps a recipe's stored illustration name onto a known dish illustration. */
export function toDishKind(value: string | null | undefined): DishKind {
  return (DISH_KINDS as readonly string[]).includes(value ?? "") ? (value as DishKind) : "tumis";
}

/** The illustration a recipe gets from its cooking method (used for recipes the household writes). */
export const COOK_METHOD_DISH: Record<CookMethod, DishKind> = {
  goreng: "goreng",
  tumis: "tumis",
  kuah: "kuah",
  kukus: "kukus",
  bakar: "bakar",
  ungkep: "ungkep",
  rebus: "kuah",
  panggang: "bakar",
};
