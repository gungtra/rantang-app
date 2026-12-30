import { describe, expect, it } from "vitest";
import { DEFAULT_MEAL_TIMES, GROUP_SLOTS } from "@/lib/constants";
import { groupsFor, isOpen, pickTarget, type DayLogEntry } from "./day";
import { minutesOfDay, todayISO } from "./time";

const both = ["kecil", "dewasa"] as const;

describe("time in WITA", () => {
  it("uses the WITA date after midnight", () => expect(todayISO(new Date("2026-11-24T16:30:00Z"))).toBe("2026-11-25"));
  it("reads the minutes of the day in WITA", () => expect(minutesOfDay(new Date("2026-11-24T23:15:00Z"))).toBe(7 * 60 + 15));
});

describe("today's meal slots", () => {
  it("only has the adult group without a toddler", () => expect(groupsFor({ toddlerAges: [] })).toEqual(["dewasa"]));
  it("has both groups with a toddler", () => expect(groupsFor({ toddlerAges: [24] })).toEqual(["kecil", "dewasa"]));

  it("treats a slot without a log as open", () => {
    const log: DayLogEntry[] = [{ eaterGroup: "kecil", slot: "sarapan", status: "dimasak" }];
    expect(isOpen(log, "kecil", "sarapan")).toBe(false);
    expect(isOpen(log, "dewasa", "sarapan")).toBe(true);
  });

  it("targets breakfast for everyone at 06:30", () =>
    expect(pickTarget([], [...both], DEFAULT_MEAL_TIMES, 390)).toEqual({ slot: "sarapan", groups: ["kecil", "dewasa"] }));

  it("targets lunch at 11:00", () => expect(pickTarget([], [...both], DEFAULT_MEAL_TIMES, 660)?.slot).toBe("siang"));

  it("targets the toddler's snack only for the toddler", () =>
    expect(pickTarget([{ eaterGroup: "kecil", slot: "sarapan", status: "dimasak" }, { eaterGroup: "dewasa", slot: "sarapan", status: "beli" }], [...both], DEFAULT_MEAL_TIMES, 570)).toEqual({
      slot: "camilan_pagi",
      groups: ["kecil"],
    }));

  it("drops a group whose slot is already done", () =>
    expect(pickTarget([{ eaterGroup: "dewasa", slot: "sarapan", status: "beli" }], [...both], DEFAULT_MEAL_TIMES, 400)).toEqual({
      slot: "sarapan",
      groups: ["kecil"],
    }));

  it("still offers a meal that is a little late", () =>
    expect(pickTarget([], ["dewasa"], DEFAULT_MEAL_TIMES, 13 * 60)).toEqual({ slot: "siang", groups: ["dewasa"] }));

  it("falls back to the next open slot later in the day", () =>
    expect(pickTarget([], ["dewasa"], DEFAULT_MEAL_TIMES, 14 * 60 + 1)?.slot).toBe("malam"));

  it("returns null when everything today is done", () => {
    const log: DayLogEntry[] = both.flatMap((g) => GROUP_SLOTS[g].map((slot) => ({ eaterGroup: g, slot, status: "lewati" as const })));
    expect(log).toHaveLength(8);
    expect(pickTarget(log, [...both], DEFAULT_MEAL_TIMES, 600)).toBeNull();
  });

  it("offers the last open meal of the evening after its time", () =>
    expect(pickTarget([], ["dewasa"], DEFAULT_MEAL_TIMES, 22 * 60)).toEqual({ slot: "malam", groups: ["dewasa"] }));
});
