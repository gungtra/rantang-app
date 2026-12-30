import { describe, expect, it } from "vitest";
import { prepRowKey, togglePrepTick, type PrepTickRow } from "./prep-ticks";

const duplicateIngredientRows: PrepTickRow[] = [
  { ingredientId: 10 }, // e.g. bawang merah — haluskan (bumbu halus)
  { ingredientId: 10 }, // e.g. bawang merah — iris tipis (taburan)
  { ingredientId: 20 }, // e.g. garam
];

const rowsWithIds: PrepTickRow[] = [
  { id: 101, ingredientId: 10 },
  { id: 102, ingredientId: 10 },
  { id: 103, ingredientId: 20 },
];

describe("prep checklist row keys and ticks", () => {
  it("gives duplicate-ingredient rows distinct keys and ticks them independently", () => {
    const firstKey = prepRowKey(duplicateIngredientRows[0], 0);
    const secondKey = prepRowKey(duplicateIngredientRows[1], 1);
    const thirdKey = prepRowKey(duplicateIngredientRows[2], 2);

    expect(firstKey).not.toBe(secondKey);
    expect(new Set([firstKey, secondKey, thirdKey]).size).toBe(3);

    let done: ReadonlySet<string> = new Set();
    done = togglePrepTick(done, firstKey, true);
    expect(done.has(firstKey)).toBe(true);
    expect(done.has(secondKey)).toBe(false);
    expect(done.has(thirdKey)).toBe(false);

    done = togglePrepTick(done, secondKey, true);
    expect(done.has(firstKey)).toBe(true);
    expect(done.has(secondKey)).toBe(true);

    done = togglePrepTick(done, firstKey, false);
    expect(done.has(firstKey)).toBe(false);
    expect(done.has(secondKey)).toBe(true);
  });

  it("keys by recipe-ingredient row id when present, independent of position", () => {
    const k1 = prepRowKey(rowsWithIds[0], 0);
    const k2 = prepRowKey(rowsWithIds[1], 1);
    expect(k1).not.toBe(k2);
    // Same row id at a different index keeps its key.
    expect(prepRowKey(rowsWithIds[0], 4)).toBe(k1);
  });
});
