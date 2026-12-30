import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { DB } from "@/db/types";
import { finishCooking, lastCookedByRecipe, markCooked, recentBeliLabels, setSlotStatus } from "./day-service";
import { addToPantry, confirmPantry, deductCooked, savePantrySelection, setPantryFrozen } from "./kitchen-service";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-11-24T02:00:00Z"); // 10:00 WITA
const ingredientId = (db: DB, slug: string) => db.select().from(s.ingredient).where(eq(s.ingredient.slug, slug)).get()!.id;
const pantry = (db: DB) => new Map(db.select().from(s.pantryItem).all().map((p) => [p.ingredientId, p]));

describe("kitchen memory", () => {
  it("keeps the confirmation time of items left selected", () => {
    const db = createTestDb();
    const [bayam, tahu] = [ingredientId(db, "bayam"), ingredientId(db, "tahu")];
    savePantrySelection(db, [bayam], new Date(now.getTime() - 5 * DAY));
    savePantrySelection(db, [bayam, tahu], now);
    const p = pantry(db);
    expect(p.get(bayam)!.lastConfirmedAt.getTime()).toBe(now.getTime() - 5 * DAY);
    expect(p.get(tahu)!.lastConfirmedAt.getTime()).toBe(now.getTime());
    savePantrySelection(db, [tahu], now);
    expect(pantry(db).has(bayam)).toBe(false);
  });

  it("keeps staples when a selection without them is saved", () => {
    const db = createTestDb();
    const [garam, tahu] = [ingredientId(db, "garam"), ingredientId(db, "tahu")];
    savePantrySelection(db, [garam, tahu], now);
    savePantrySelection(db, [], now);
    expect(pantry(db).has(garam)).toBe(true);
    expect(pantry(db).has(tahu)).toBe(false);
  });

  it("remembers that an item is in the freezer", () => {
    const db = createTestDb();
    const ayam = ingredientId(db, "ayam");
    addToPantry(db, ayam, 1000, now);
    setPantryFrozen(db, ayam, true);
    expect(pantry(db).get(ayam)!.frozen).toBe(true);
    addToPantry(db, ayam, 500, now); // buying more keeps it frozen
    expect(pantry(db).get(ayam)).toMatchObject({ quantity: 1500, frozen: true });
  });

  it("confirming resets staleness", () => {
    const db = createTestDb();
    const bayam = ingredientId(db, "bayam");
    savePantrySelection(db, [bayam], new Date(now.getTime() - 9 * DAY));
    confirmPantry(db, [bayam], now);
    expect(pantry(db).get(bayam)!.lastConfirmedAt.getTime()).toBe(now.getTime());
  });

  it("adds bought quantities to the pantry", () => {
    const db = createTestDb();
    const tahu = ingredientId(db, "tahu");
    addToPantry(db, tahu, 200, new Date(now.getTime() - DAY));
    addToPantry(db, tahu, 300, now);
    expect(pantry(db).get(tahu)).toMatchObject({ quantity: 500, lastConfirmedAt: now });
    addToPantry(db, tahu, null, now);
    expect(pantry(db).get(tahu)!.quantity).toBeNull();
  });

  it("uses up required ingredients when cooking, leaving unknown amounts alone", () => {
    const db = createTestDb();
    const recipe = db.select().from(s.recipe).where(eq(s.recipe.slug, "sayur-bening-bayam")).get()!; // bayam 250 g for 4
    const [bayam, bawang] = [ingredientId(db, "bayam"), ingredientId(db, "bawang-merah")];
    addToPantry(db, bayam, 300, now);
    addToPantry(db, bawang, null, now);
    deductCooked(db, recipe.id, 2);
    expect(pantry(db).get(bayam)!.quantity).toBe(175);
    expect(pantry(db).get(bawang)!.quantity).toBeNull();
    deductCooked(db, recipe.id, 4);
    expect(pantry(db).has(bayam)).toBe(false);
  });
});

describe("day log", () => {
  it("finishing cooking marks both groups' slots, logs the cook and uses up ingredients", () => {
    const db = createTestDb();
    const recipe = db.select().from(s.recipe).where(eq(s.recipe.slug, "sayur-bening-bayam")).get()!;
    const bayam = ingredientId(db, "bayam");
    addToPantry(db, bayam, 500, now);
    finishCooking(db, {
      date: "2026-11-24",
      recipeId: recipe.id,
      servings: 4,
      targets: [
        { eaterGroup: "kecil", slot: "siang" },
        { eaterGroup: "dewasa", slot: "siang" },
      ],
      now,
    });
    const log = db.select().from(s.mealLog).all();
    expect(log.map((l) => [l.eaterGroup, l.slot, l.status, l.recipeId])).toEqual([
      ["kecil", "siang", "dimasak", recipe.id],
      ["dewasa", "siang", "dimasak", recipe.id],
    ]);
    expect(db.select().from(s.cookLog).all()).toMatchObject([{ recipeId: recipe.id, rating: null }]);
    expect(pantry(db).get(bayam)!.quantity).toBe(250);
    expect(lastCookedByRecipe(db)).toEqual({ [recipe.id]: "2026-11-24" });
  });

  it("marking a slot as cooked on Hari ini logs the cook once and uses up ingredients", () => {
    const db = createTestDb();
    const recipe = db.select().from(s.recipe).where(eq(s.recipe.slug, "sayur-bening-bayam")).get()!;
    const bayam = ingredientId(db, "bayam");
    addToPantry(db, bayam, 500, now);
    const both = [
      { eaterGroup: "kecil" as const, slot: "malam" as const },
      { eaterGroup: "dewasa" as const, slot: "malam" as const },
    ];
    markCooked(db, { date: "2026-11-24", recipeId: recipe.id, servings: 4, targets: both, now });
    expect(db.select().from(s.cookLog).all()).toHaveLength(1);
    expect(pantry(db).get(bayam)!.quantity).toBe(250);
    expect(lastCookedByRecipe(db)).toEqual({ [recipe.id]: "2026-11-24" });
    // Saving the same dish again (e.g. the other group, or an edit) does not count a second cook.
    markCooked(db, { date: "2026-11-24", recipeId: recipe.id, servings: 4, targets: [both[1]], now });
    expect(db.select().from(s.cookLog).all()).toHaveLength(1);
    expect(pantry(db).get(bayam)!.quantity).toBe(250);
  });

  it("changes and clears a slot", () => {
    const db = createTestDb();
    setSlotStatus(db, { date: "2026-11-24", eaterGroup: "dewasa", slot: "sarapan", status: "beli", label: "Bubur ayam" });
    setSlotStatus(db, { date: "2026-11-24", eaterGroup: "dewasa", slot: "sarapan", status: "lewati" });
    expect(db.select().from(s.mealLog).all()).toMatchObject([{ status: "lewati", label: null }]);
    setSlotStatus(db, { date: "2026-11-24", eaterGroup: "dewasa", slot: "sarapan", status: null });
    expect(db.select().from(s.mealLog).all()).toHaveLength(0);
  });

  it("lists recent bought-food labels without duplicates", () => {
    const db = createTestDb();
    const at = (date: string, slot: "sarapan" | "siang", label: string) => setSlotStatus(db, { date, eaterGroup: "dewasa", slot, status: "beli", label });
    at("2026-11-22", "sarapan", "Bubur ayam");
    at("2026-11-23", "sarapan", "Nasi jinggo");
    at("2026-11-24", "siang", "Bubur ayam");
    expect(recentBeliLabels(db)).toEqual(["Bubur ayam", "Nasi jinggo"]);
  });

  it("lists only the toddler's bought snacks for a toddler snack slot", () => {
    const db = createTestDb();
    setSlotStatus(db, { date: "2026-11-22", eaterGroup: "kecil", slot: "camilan_pagi", status: "beli", label: "Puding buah" });
    setSlotStatus(db, { date: "2026-11-23", eaterGroup: "dewasa", slot: "siang", status: "beli", label: "Nasi campur pedas" });
    setSlotStatus(db, { date: "2026-11-23", eaterGroup: "kecil", slot: "siang", status: "beli", label: "Bubur ayam" });
    expect(recentBeliLabels(db, 8, "kecil-snack")).toEqual(["Puding buah"]);
  });

  it("leaves the log readable when its recipe is deleted", () => {
    const db = createTestDb();
    const recipe = db.select().from(s.recipe).get()!;
    setSlotStatus(db, { date: "2026-11-24", eaterGroup: "dewasa", slot: "malam", status: "dimasak", recipeId: recipe.id });
    db.delete(s.recipe).where(eq(s.recipe.id, recipe.id)).run();
    expect(db.select().from(s.mealLog).all()).toMatchObject([{ status: "dimasak", recipeId: null }]);
  });
});
