import { GROUP_SLOTS, MEAL_SLOTS, type EaterGroup, type MealLogStatus, type MealSlot } from "@/lib/constants";
import { parseClock } from "./time";

/** Eater groups of a household: the toddler group only exists with a toddler. */
export function groupsFor(h: { toddlerAges: number[] }): EaterGroup[] {
  return h.toddlerAges.length > 0 ? ["kecil", "dewasa"] : ["dewasa"];
}

export type DayLogEntry = { eaterGroup: EaterGroup; slot: MealSlot; status: MealLogStatus };

/** A slot nobody resolved yet. A planned dish ("rencana") still has to be cooked, so it stays open. */
export function isOpen(log: DayLogEntry[], group: EaterGroup, slot: MealSlot): boolean {
  return !log.some((e) => e.eaterGroup === group && e.slot === slot && e.status !== "rencana");
}

/** How far ahead an upcoming meal counts as "now", and how late a past one still does (minutes). */
const AHEAD = 90;
const LATE = 120;

/**
 * The meal "Masak apa sekarang?" should be about at `nowMinutes`, and for whom. In order:
 * the earliest open meal coming up within 90 minutes; else the latest open meal of the last
 * 2 hours; else the next open meal later today; else the latest open meal earlier today.
 * Null when every meal of the day is resolved.
 */
export function pickTarget(
  log: DayLogEntry[],
  groups: EaterGroup[],
  mealTimes: Record<MealSlot, string>,
  nowMinutes: number,
): { slot: MealSlot; groups: EaterGroup[] } | null {
  const open = MEAL_SLOTS.map((slot) => ({
    slot,
    at: parseClock(mealTimes[slot]),
    groups: groups.filter((g) => GROUP_SLOTS[g].includes(slot) && isOpen(log, g, slot)),
  }))
    .filter((s) => s.groups.length > 0)
    .sort((a, b) => a.at - b.at);

  const pick =
    open.find((s) => s.at >= nowMinutes && s.at <= nowMinutes + AHEAD) ??
    open.filter((s) => s.at < nowMinutes && s.at >= nowMinutes - LATE).at(-1) ??
    open.find((s) => s.at > nowMinutes) ??
    open.filter((s) => s.at < nowMinutes).at(-1);
  return pick ? { slot: pick.slot, groups: pick.groups } : null;
}
