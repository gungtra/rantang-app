import { and, desc, eq, inArray, isNotNull, lt } from "drizzle-orm";
import * as s from "@/db/schema";
import type { Conn, DB } from "@/db/types";
import { MEAL_SLOTS, SLOT_MEAL_TYPE, type EaterGroup, type MealLogStatus, type MealSlot } from "@/lib/constants";
import { todayISO } from "@/lib/time";
import { isOpen } from "@/lib/day";
import { deductCooked } from "./kitchen-service";
import { syncPlannedLines } from "./shopping-service";

/** The day log: how each meal slot of each eater group was resolved. */

export type SlotTarget = { eaterGroup: EaterGroup; slot: MealSlot };

type SlotChange = { date: string; now?: Date } & SlotTarget &
  ({ status: MealLogStatus; recipeId?: number | null; label?: string | null } | { status: null });

/**
 * Runs a change to the day log and then updates the shopping lines of planned dishes. Dishes planned on an
 * earlier day and never cooked are dropped here too, so their ingredients do not stay on the list for good.
 */
function withPlans(db: Conn, date: string, change: () => void): void {
  const planned = () => db.select().from(s.mealLog).where(eq(s.mealLog.status, "rencana")).all();
  const before = planned();
  db.delete(s.mealLog).where(and(eq(s.mealLog.status, "rencana"), lt(s.mealLog.date, date))).run();
  change();
  if (before.length > 0 || planned().length > 0) syncPlannedLines(db, date, before.map((p) => p.updatedAt));
}

function writeSlot(db: Conn, a: SlotChange): void {
  if (a.status === null) {
    db.delete(s.mealLog)
      .where(and(eq(s.mealLog.date, a.date), eq(s.mealLog.eaterGroup, a.eaterGroup), eq(s.mealLog.slot, a.slot)))
      .run();
    return;
  }
  const values = { status: a.status, recipeId: a.recipeId ?? null, label: a.label?.trim() || null, updatedAt: a.now ?? new Date() };
  db.insert(s.mealLog)
    .values({ date: a.date, eaterGroup: a.eaterGroup, slot: a.slot, ...values })
    .onConflictDoUpdate({ target: [s.mealLog.date, s.mealLog.eaterGroup, s.mealLog.slot], set: values })
    .run();
}

/**
 * Sets a slot's status, or clears it with `status: null`. When that ends a planned dish, the ingredients the
 * plan put on the shopping list are taken back (unless another planned dish needs them).
 */
export function setSlotStatus(db: Conn, a: SlotChange): void {
  db.transaction((tx) => withPlans(tx, a.date, () => writeSlot(tx, a)));
}

/** The targets a plan may still change: not logged yet, or only planned. */
function openTargets(db: Conn, date: string, targets: SlotTarget[]): SlotTarget[] {
  const log = db.select().from(s.mealLog).where(eq(s.mealLog.date, date)).all();
  return targets.filter((t) => isOpen(log, t.eaterGroup, t.slot));
}

/**
 * "Masak ini": plans a dish for the slots that are still open and puts its missing ingredients on the shopping
 * list. Nothing is cooked yet, so the kitchen and the cook log stay as they are. Returns the slots planned.
 */
export function planMeal(db: DB, a: { date: string; recipeId: number; targets: SlotTarget[]; now: Date }): SlotTarget[] {
  return db.transaction((tx) => {
    const targets = openTargets(tx, a.date, a.targets);
    if (targets.length === 0) return [];
    withPlans(tx, a.date, () => {
      for (const t of targets) writeSlot(tx, { date: a.date, ...t, status: "rencana", recipeId: a.recipeId, now: a.now });
    });
    return targets;
  });
}

/** "Batal pilih": drops a planned dish. Meals already logged are left alone. */
export function unplanMeal(db: DB, a: { date: string; targets: SlotTarget[] }): void {
  db.transaction((tx) =>
    withPlans(tx, a.date, () => {
      for (const t of openTargets(tx, a.date, a.targets)) writeSlot(tx, { date: a.date, ...t, status: null });
    }),
  );
}

/** After cooking: marks the slots as cooked, logs the cook (rating optional) and uses up the kitchen. */
export function finishCooking(
  db: DB,
  a: { date: string; recipeId: number; servings: number; targets: SlotTarget[]; now: Date; rating?: number | null },
): void {
  db.transaction((tx) => {
    for (const t of a.targets) setSlotStatus(tx, { date: a.date, ...t, status: "dimasak", recipeId: a.recipeId });
    tx.insert(s.cookLog).values({ recipeId: a.recipeId, rating: a.rating ?? null, cookedAt: a.now }).run();
    deductCooked(tx, a.recipeId, a.servings);
  });
}

/**
 * "Dimasak" chosen on Hari ini, or cook mode finished: slots, cook log and kitchen, unless one of the
 * slots already records this dish today — then only the slots change, so re-saving, adding the other
 * group or trying again after a lost connection does not count a second cook.
 */
export function markCooked(
  db: DB,
  a: { date: string; recipeId: number; servings: number; targets: SlotTarget[]; now: Date; rating?: number | null },
): void {
  const already = a.targets.some((t) =>
    db
      .select({ id: s.mealLog.id })
      .from(s.mealLog)
      .where(
        and(
          eq(s.mealLog.date, a.date),
          eq(s.mealLog.eaterGroup, t.eaterGroup),
          eq(s.mealLog.slot, t.slot),
          eq(s.mealLog.status, "dimasak"),
          eq(s.mealLog.recipeId, a.recipeId),
        ),
      )
      .get(),
  );
  if (!already) return finishCooking(db, a);
  db.transaction((tx) => {
    for (const t of a.targets) setSlotStatus(tx, { date: a.date, ...t, status: "dimasak", recipeId: a.recipeId });
  });
}

const SNACK_SLOTS = MEAL_SLOTS.filter((slot) => SLOT_MEAL_TYPE[slot] === "camilan");

/**
 * Labels of food bought outside, most recent first, without duplicates (for quick picks).
 * "kecil-snack": only what was bought for the toddler's snacks (Masak apa's "Atau beli" line).
 */
export function recentBeliLabels(db: DB, limit = 8, only?: "kecil-snack"): string[] {
  const rows = db
    .select({ label: s.mealLog.label })
    .from(s.mealLog)
    .where(
      and(
        eq(s.mealLog.status, "beli"),
        isNotNull(s.mealLog.label),
        only === "kecil-snack" ? and(eq(s.mealLog.eaterGroup, "kecil"), inArray(s.mealLog.slot, SNACK_SLOTS)) : undefined,
      ),
    )
    .orderBy(desc(s.mealLog.date), desc(s.mealLog.updatedAt), desc(s.mealLog.id))
    .all();
  return [...new Set(rows.map((r) => r.label!))].slice(0, limit);
}

/** recipeId → WITA date of its latest cook. */
export function lastCookedByRecipe(db: DB): Record<number, string> {
  const out: Record<number, string> = {};
  for (const row of db.select({ recipeId: s.cookLog.recipeId, cookedAt: s.cookLog.cookedAt }).from(s.cookLog).all()) {
    const date = todayISO(row.cookedAt);
    if (!out[row.recipeId] || out[row.recipeId] < date) out[row.recipeId] = date;
  }
  return out;
}
