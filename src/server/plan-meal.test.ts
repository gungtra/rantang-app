import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { DB } from "@/db/types";
import { finishCooking, markCooked, planMeal, setSlotStatus, unplanMeal, type SlotTarget } from "./day-service";
import { servingsFor } from "@/lib/planner/slots";
import { savePantrySelection } from "./kitchen-service";
import { getHouseholdRow } from "./planner-data";
import { addIngredientsToList, addManualItem, keepRequestedLines, missingForRecipe, setChecked } from "./shopping-service";

const date = "2026-12-27";
const at = (ms: number) => new Date(Date.UTC(2026, 11, 27, 9, 0, 0, 123 + ms));
const both: SlotTarget[] = [
  { eaterGroup: "kecil", slot: "malam" },
  { eaterGroup: "dewasa", slot: "malam" },
];
const recipeId = (db: DB, slug: string) => db.select().from(s.recipe).where(eq(s.recipe.slug, slug)).get()!.id;
const list = (db: DB) => db.select().from(s.shoppingListItem).all();
const onList = (db: DB) => new Set(list(db).flatMap((r) => r.ingredientId ?? []));
const plan = (db: DB, slug: string, targets = both, ms = 0) => planMeal(db, { date, recipeId: recipeId(db, slug), targets, now: at(ms) });

function emptyKitchen() {
  const db = createTestDb();
  savePantrySelection(db, [], at(0));
  db.delete(s.shoppingListItem).run();
  return db;
}

describe("planning a dish on Hari ini", () => {
  it("fills the slots and lists what is missing, without cooking anything", () => {
    const db = emptyKitchen();
    expect(plan(db, "sop-ayam")).toEqual(both);
    const id = recipeId(db, "sop-ayam");
    expect(db.select().from(s.mealLog).all()).toMatchObject([
      { eaterGroup: "kecil", slot: "malam", status: "rencana", recipeId: id },
      { eaterGroup: "dewasa", slot: "malam", status: "rencana", recipeId: id },
    ]);
    expect(onList(db)).toEqual(new Set(missingForRecipe(db, id)));
    expect(db.select().from(s.cookLog).all()).toHaveLength(0);
  });

  it("never overwrites a meal that was already logged", () => {
    const db = emptyKitchen();
    setSlotStatus(db, { date, eaterGroup: "kecil", slot: "malam", status: "beli", label: "Puding" });
    expect(plan(db, "sop-ayam")).toEqual([both[1]]);
    unplanMeal(db, { date, targets: both });
    expect(db.select().from(s.mealLog).all()).toMatchObject([{ eaterGroup: "kecil", status: "beli", label: "Puding" }]);
    setSlotStatus(db, { date, eaterGroup: "dewasa", slot: "malam", status: "lewati" });
    expect(plan(db, "sop-ayam")).toEqual([]);
    expect(list(db)).toHaveLength(0);
  });

  it("cancelling takes back only the lines the plan added", () => {
    const db = emptyKitchen();
    const [first, second] = missingForRecipe(db, recipeId(db, "sop-ayam"));
    addIngredientsToList(db, [{ ingredientId: first, quantity: 100 }]);
    addManualItem(db, "Sabun");
    const before = list(db);
    plan(db, "sop-ayam");
    const bought = list(db).filter((r) => r.ingredientId === second).map((r) => r.id);
    setChecked(db, bought, true, at(5));
    unplanMeal(db, { date, targets: both });
    expect(list(db).map((r) => r.id)).toEqual([...before.map((r) => r.id), ...bought]);
  });

  it("swapping the dish swaps its shopping lines", () => {
    const db = emptyKitchen();
    plan(db, "sop-ayam");
    plan(db, "tempe-bacem", both, 10);
    expect(onList(db)).toEqual(new Set(missingForRecipe(db, recipeId(db, "tempe-bacem"))));
  });

  it("keeps lines another planned dish still needs, until that one goes too", () => {
    const db = emptyKitchen();
    const lunch: SlotTarget[] = [{ eaterGroup: "dewasa", slot: "siang" }];
    plan(db, "sop-ayam");
    plan(db, "nasi-tim-ayam", lunch, 10);
    unplanMeal(db, { date, targets: both });
    expect(onList(db)).toEqual(new Set(missingForRecipe(db, recipeId(db, "nasi-tim-ayam"))));
    unplanMeal(db, { date, targets: lunch });
    expect(list(db)).toHaveLength(0);
  });

  it("one group leaving a shared plan keeps the list for the other", () => {
    const db = emptyKitchen();
    plan(db, "sop-ayam");
    const n = list(db).length;
    setSlotStatus(db, { date, eaterGroup: "kecil", slot: "malam", status: "beli", label: "Bubur" });
    expect(list(db)).toHaveLength(n);
  });

  it("finishing cook mode turns the plan into a cooked meal", () => {
    const db = emptyKitchen();
    plan(db, "sop-ayam");
    finishCooking(db, { date, recipeId: recipeId(db, "sop-ayam"), servings: 2.25, targets: both, now: at(20) });
    expect(db.select().from(s.mealLog).all().map((l) => l.status)).toEqual(["dimasak", "dimasak"]);
    expect(list(db)).toHaveLength(0);
  });

  it("buys enough when two planned dishes share an ingredient", () => {
    const db = emptyKitchen();
    const lunch: SlotTarget[] = [{ eaterGroup: "kecil", slot: "siang" }, { eaterGroup: "dewasa", slot: "siang" }];
    const bought = () => {
      const sum = new Map<number, number>();
      for (const l of list(db)) sum.set(l.ingredientId!, (sum.get(l.ingredientId!) ?? 0) + l.packCount * (l.packSize ?? 0));
      return sum;
    };
    const household = getHouseholdRow(db);
    const need = (slug: string) => {
      const r = db.select().from(s.recipe).where(eq(s.recipe.slug, slug)).get()!;
      const missing = new Set(missingForRecipe(db, r.id));
      return db.select().from(s.recipeIngredient).where(eq(s.recipeIngredient.recipeId, r.id)).all()
        .filter((l) => missing.has(l.ingredientId) && !l.optional)
        .map((l) => ({ id: l.ingredientId, q: (l.quantity * servingsFor(household, ["kecil", "dewasa"])) / r.baseServings }));
    };
    plan(db, "sop-ayam", lunch);
    const alone = list(db).map((l) => [l.packageId, l.packCount]);
    plan(db, "ayam-kecap", both, 10);
    const total = new Map<number, number>();
    for (const n of [...need("sop-ayam"), ...need("ayam-kecap")]) total.set(n.id, (total.get(n.id) ?? 0) + n.q);
    for (const [id, q] of total) if (bought().get(id)) expect(bought().get(id)).toBeGreaterThanOrEqual(q - 0.01);
    expect(new Set(list(db).map((l) => l.packageId)).size).toBe(list(db).length);
    unplanMeal(db, { date, targets: both });
    expect(list(db).map((l) => [l.packageId, l.packCount]).sort()).toEqual(alone.sort());
  });

  it("drops yesterday's uncooked plan and its lines", () => {
    const db = emptyKitchen();
    plan(db, "sop-ayam");
    const tomorrow = "2026-12-28";
    planMeal(db, { date: tomorrow, recipeId: recipeId(db, "tempe-bacem"), targets: both, now: at(86_400_000) });
    expect(new Set(db.select().from(s.mealLog).all().map((l) => l.date))).toEqual(new Set([tomorrow]));
    expect(onList(db)).toEqual(new Set(missingForRecipe(db, recipeId(db, "tempe-bacem"))));
  });

  it("keeps lines someone also asked for themselves", () => {
    const db = emptyKitchen();
    plan(db, "sop-ayam");
    const asked = missingForRecipe(db, recipeId(db, "sop-ayam")).slice(0, 2);
    keepRequestedLines(db, asked, at(30));
    unplanMeal(db, { date, targets: both });
    expect(onList(db)).toEqual(new Set(asked));
  });

  it("finishing again after a lost answer does not cook twice", () => {
    const db = emptyKitchen();
    const cook = { date, recipeId: recipeId(db, "sop-ayam"), servings: 2.25, targets: both };
    markCooked(db, { ...cook, now: at(20), rating: 4 });
    markCooked(db, { ...cook, now: at(40), rating: 4 });
    expect(db.select().from(s.cookLog).all()).toMatchObject([{ rating: 4 }]);
  });
});
