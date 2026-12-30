import { FROZEN_STALE_DAYS, STALE_DAYS, type IngredientCategory } from "@/lib/constants";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Perishable items (leafy greens, fresh meat) ask "masih ada?" after at most this many days. */
const PERISHABLE_MAX_DAYS = 4;

type StaleInput = { category: IngredientCategory; perishable: boolean; frozen?: boolean };

/** Days after which a kitchen item is no longer assumed to be there. */
export function staleAfterDays(ing: StaleInput): number {
  if (ing.frozen) return FROZEN_STALE_DAYS;
  const days = STALE_DAYS[ing.category];
  return ing.perishable ? Math.min(days, PERISHABLE_MAX_DAYS) : days;
}

/** True when the item was last confirmed longer ago than its category allows. */
export function isStale(lastConfirmedAt: Date, ing: StaleInput, now: Date): boolean {
  return now.getTime() - lastConfirmedAt.getTime() > staleAfterDays(ing) * DAY_MS;
}
