import { PORTION_WEIGHTS, type EaterGroup } from "@/lib/constants";
import type { PHousehold } from "./types";

/** Portions per meal: adults 1, children 1/2, toddlers 1/4. */
export function servingsPerMeal(h: Pick<PHousehold, "adults" | "children" | "toddlerAges">): number {
  return (
    h.adults * PORTION_WEIGHTS.adult +
    h.children * PORTION_WEIGHTS.child +
    h.toddlerAges.length * PORTION_WEIGHTS.toddler
  );
}

/** Portions for the eater groups a dish is cooked for ("kecil": toddlers; "dewasa": adults and older children). */
export function servingsFor(h: Pick<PHousehold, "adults" | "children" | "toddlerAges">, groups: readonly EaterGroup[]): number {
  return (
    (groups.includes("dewasa") ? h.adults * PORTION_WEIGHTS.adult + h.children * PORTION_WEIGHTS.child : 0) +
    (groups.includes("kecil") ? h.toddlerAges.length * PORTION_WEIGHTS.toddler : 0)
  );
}

export function parseDate(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
