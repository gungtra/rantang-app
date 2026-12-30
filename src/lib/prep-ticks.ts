import type { PrepRow } from "./prep";

/** Minimal row shape needed to key and track a prep checklist tick. */
export type PrepTickRow = Pick<PrepRow, "ingredientId"> & { id?: number | null };

/**
 * Stable key for one prep checklist row.
 * Uses the recipe-ingredient row id when present, or the row's position + ingredient id so
 * duplicate-ingredient rows (e.g. bawang merah for paste and garnish) never collide.
 */
export function prepRowKey(row: PrepTickRow, index: number): string {
  return row.id != null ? `row:${row.id}` : `pos:${index}:${row.ingredientId}`;
}

/** Toggles one row key in the ticked set without mutating the previous set. */
export function togglePrepTick(done: ReadonlySet<string>, key: string, on: boolean): Set<string> {
  const next = new Set(done);
  if (on) next.add(key);
  else next.delete(key);
  return next;
}
