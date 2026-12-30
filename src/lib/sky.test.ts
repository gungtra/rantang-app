import { describe, expect, it } from "vitest";
import { skyPhaseAt } from "./sky";

describe("kitchen sky phase", () => {
  it("follows the meal times: pagi for breakfast, siang for lunch, sore for the afternoon, malam for dinner", () => {
    const at = (t: string) => skyPhaseAt(Number(t.slice(0, 2)), Number(t.slice(3)));
    expect(["04:59", "05:00", "09:59", "10:00", "14:59", "15:00", "18:29", "18:30", "23:59", "00:00"].map(at)).toEqual([
      "malam",
      "pagi",
      "pagi",
      "siang",
      "siang",
      "sore",
      "sore",
      "malam",
      "malam",
      "malam",
    ]);
  });
});
