import { formatFraction, formatQuantity } from "./format";
import type { BaseUnit } from "./constants";

/** "2¼" style portion label. */
export function formatPortions(n: number): string {
  return formatFraction(Math.round(n * 4) / 4);
}

/** Next portion count when pressing + / − (integers, starting from a fractional household value). */
export function stepPortions(current: number, dir: 1 | -1): number {
  if (dir === 1) return Number.isInteger(current) ? current + 1 : Math.ceil(current);
  const next = Number.isInteger(current) ? current - 1 : Math.floor(current);
  return Math.max(1, next);
}

export function scaledQuantity(
  ing: { quantity: number; baseUnit: BaseUnit; altUnit: string | null; altUnitSize: number | null },
  servings: number,
  baseServings: number,
): string {
  return formatQuantity((ing.quantity * servings) / baseServings, ing.baseUnit, { unit: ing.altUnit, size: ing.altUnitSize });
}
