import { describe, expect, it } from "vitest";
import { isStale, staleAfterDays } from "./kitchen";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-11-24T02:00:00Z");
const ago = (days: number) => new Date(now.getTime() - days * DAY);

describe("kitchen staleness", () => {
  it("marks fresh vegetables stale after 4 days and staples after 60", () => {
    const sayur = { category: "sayur" as const, perishable: false };
    const pokok = { category: "pokok" as const, perishable: false };
    expect(isStale(ago(4), sayur, now)).toBe(false);
    expect(isStale(ago(4.5), sayur, now)).toBe(true);
    expect(isStale(ago(59), pokok, now)).toBe(false);
    expect(isStale(ago(61), pokok, now)).toBe(true);
  });

  it("treats perishable items as stale after at most 4 days", () => {
    expect(staleAfterDays({ category: "kulkas", perishable: true })).toBe(4);
    expect(staleAfterDays({ category: "protein", perishable: true })).toBe(3);
    expect(staleAfterDays({ category: "kulkas", perishable: false })).toBe(14);
  });

  it("keeps frozen items for 30 days", () => {
    const ayam = { category: "protein" as const, perishable: true };
    expect(staleAfterDays({ ...ayam, frozen: true })).toBe(30);
    expect(isStale(ago(20), { ...ayam, frozen: true }, now)).toBe(false);
    expect(isStale(ago(31), { ...ayam, frozen: true }, now)).toBe(true);
    expect(isStale(ago(4), ayam, now)).toBe(true);
  });
});
