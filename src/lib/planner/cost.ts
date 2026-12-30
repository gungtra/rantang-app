import type { PPackage } from "./types";

const EPS = 1e-6;

export interface PackCombo {
  storeId: number;
  parts: { pkg: PPackage; count: number }[];
  total: number;
  /** Total bought quantity in base units. */
  capacity: number;
  fromOtherStore: boolean;
}

export interface PackageIndex {
  /** ingredientId -> packages at the household's active stores */
  active: Map<number, PPackage[]>;
  /** ingredientId -> packages at any store (fallback) */
  all: Map<number, PPackage[]>;
}

export function indexPackages(packages: PPackage[], activeStoreIds: number[]): PackageIndex {
  const active = new Map<number, PPackage[]>();
  const all = new Map<number, PPackage[]>();
  const activeSet = new Set(activeStoreIds);
  const sorted = [...packages].sort((a, b) => a.id - b.id);
  for (const p of sorted) {
    if (p.size <= 0) continue;
    if (!all.has(p.ingredientId)) all.set(p.ingredientId, []);
    all.get(p.ingredientId)!.push(p);
    if (activeSet.has(p.storeId)) {
      if (!active.has(p.ingredientId)) active.set(p.ingredientId, []);
      active.get(p.ingredientId)!.push(p);
    }
  }
  return { active, all };
}

/** Cheapest way to cover `need` with whole packages from a single store. */
function bestComboForStore(need: number, options: PPackage[]): Omit<PackCombo, "storeId" | "fromOtherStore"> {
  const opts = [...options].sort((a, b) => b.size - a.size || a.price - b.price || a.id - b.id).slice(0, 5);
  let best: { parts: { pkg: PPackage; count: number }[]; total: number; capacity: number; packs: number } | null = null;

  const consider = (parts: { pkg: PPackage; count: number }[]) => {
    const total = parts.reduce((s, p) => s + p.pkg.price * p.count, 0);
    const capacity = parts.reduce((s, p) => s + p.pkg.size * p.count, 0);
    const packs = parts.reduce((s, p) => s + p.count, 0);
    if (capacity + EPS < need) return;
    if (
      !best ||
      total < best.total ||
      (total === best.total && capacity < best.capacity - EPS) ||
      (total === best.total && Math.abs(capacity - best.capacity) <= EPS && packs < best.packs)
    ) {
      best = { parts: parts.filter((p) => p.count > 0), total, capacity, packs };
    }
  };

  const walk = (i: number, remaining: number, parts: { pkg: PPackage; count: number }[]) => {
    const opt = opts[i];
    if (i === opts.length - 1) {
      const count = Math.max(0, Math.ceil((remaining - EPS) / opt.size));
      consider([...parts, { pkg: opt, count }]);
      return;
    }
    const maxCount = Math.min(60, Math.max(0, Math.ceil((remaining - EPS) / opt.size)));
    for (let c = 0; c <= maxCount; c++) {
      walk(i + 1, remaining - c * opt.size, [...parts, { pkg: opt, count: c }]);
    }
  };

  walk(0, need, []);
  const b = best as unknown as { parts: { pkg: PPackage; count: number }[]; total: number; capacity: number };
  return { parts: b.parts, total: b.total, capacity: b.capacity };
}

/** Cheapest package combination across stores; falls back to any store when none of the active stores sells it. */
export function bestPackCombo(ingredientId: number, need: number, idx: PackageIndex): PackCombo | null {
  if (need <= EPS) return null;
  let options = idx.active.get(ingredientId);
  let fromOtherStore = false;
  if (!options || options.length === 0) {
    options = idx.all.get(ingredientId);
    fromOtherStore = true;
  }
  if (!options || options.length === 0) return null;

  const byStore = new Map<number, PPackage[]>();
  for (const p of options) {
    if (!byStore.has(p.storeId)) byStore.set(p.storeId, []);
    byStore.get(p.storeId)!.push(p);
  }

  let best: PackCombo | null = null;
  for (const storeId of [...byStore.keys()].sort((a, b) => a - b)) {
    const c = bestComboForStore(need, byStore.get(storeId)!);
    if (!best || c.total < best.total || (c.total === best.total && c.capacity < best.capacity - EPS)) {
      best = { ...c, storeId, fromOtherStore };
    }
  }
  return best;
}
