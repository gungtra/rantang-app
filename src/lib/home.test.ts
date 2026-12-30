import { describe, expect, it } from "vitest";
import { audiencesFor, joinNames, openAudiences, withoutRepeats } from "./home";

const family = { adults: 2, children: 0, toddlerAges: [24], groupNames: { kecil: "Si kecil", dewasa: "Kami berdua" } };
const labels = (h: typeof family) => audiencesFor(h, ["kecil", "dewasa"]).map((a) => a.label);

describe("audiencesFor", () => {
  it("follows the family's own names", () => {
    expect(labels(family)).toEqual(["Bertiga", "Berdua", "Si kecil"]);
    expect(labels({ ...family, toddlerAges: [24, 30] })[0]).toBe("Berempat");
  });
  it("counts the household when the name holds no number", () => {
    expect(labels({ ...family, children: 1, groupNames: { kecil: "Adik", dewasa: "Ayah & Ibu" } })).toEqual(["Berempat", "Ayah & Ibu", "Adik"]);
  });
  it("has one audience without a toddler", () => {
    expect(audiencesFor({ ...family, toddlerAges: [] }, ["dewasa"]).map((a) => a.key)).toEqual(["dewasa"]);
  });
});

describe("openAudiences", () => {
  const all = audiencesFor(family, ["kecil", "dewasa"]);
  it("offers only the toddler at snack time", () => {
    expect(openAudiences(all, [], "camilan_sore").map((a) => a.key)).toEqual(["kecil"]);
  });
  it("drops groups that already ate, but keeps planned ones", () => {
    const planned = { eaterGroup: "dewasa" as const, slot: "malam" as const, status: "rencana" as const };
    expect(openAudiences(all, [planned], "malam")).toHaveLength(3);
    expect(openAudiences(all, [{ ...planned, status: "beli" }], "malam").map((a) => a.key)).toEqual(["kecil"]);
  });
});

describe("withoutRepeats", () => {
  const lunch = { eaterGroup: "dewasa" as const, slot: "siang" as const, status: "dimasak" as const, recipe: { id: 1 } };
  it("hides dishes eaten at another meal today", () => {
    expect(withoutRepeats([1, 2], [lunch], "malam")).toEqual([2]);
    expect(withoutRepeats([1, 2], [lunch], "siang")).toEqual([1, 2]);
  });
  it("shows them anyway when nothing else is left", () => {
    expect(withoutRepeats([1], [lunch], "malam")).toEqual([1]);
  });
});

it("joins names in a sentence", () => {
  expect(joinNames(["Wortel"])).toBe("wortel");
  expect(joinNames(["Wortel", "Kol / kubis"])).toBe("wortel dan kol / kubis");
  expect(joinNames(["Wortel", "Kol", "Tomat"])).toBe("wortel, kol, dan tomat");
});
