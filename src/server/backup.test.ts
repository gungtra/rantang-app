import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { exportBackup, importBackup } from "./backup";

describe("backup", () => {
  it("round-trips the whole database through JSON", () => {
    const a = createTestDb();
    a.update(s.household).set({ adults: 3, toddlerRules: { noMsg: true, noChili: false, saltSugar: "hindari", seasoningNote: "kaldu rumahan" } }).where(eq(s.household.id, 1)).run();
    const recipe = a.select().from(s.recipe).get()!;
    a.insert(s.mealLog).values({ date: "2026-11-24", eaterGroup: "kecil", slot: "sarapan", status: "dimasak", recipeId: recipe.id }).run();
    a.insert(s.cookLog).values({ recipeId: recipe.id, rating: null }).run();
    const json = JSON.parse(JSON.stringify(exportBackup(a)));

    const b = createTestDb();
    expect(importBackup(b, json)).toEqual({ ok: true });
    expect(b.select().from(s.household).get()).toMatchObject({ adults: 3, toddlerRules: { seasoningNote: "kaldu rumahan", saltSugar: "hindari" } });
    expect(b.select().from(s.mealLog).all()).toEqual(a.select().from(s.mealLog).all());
    expect(b.select().from(s.cookLog).all()).toEqual(a.select().from(s.cookLog).all());
    expect(b.select().from(s.recipe).all()).toEqual(a.select().from(s.recipe).all());
  });

  it("restores a v0.1 backup, ignoring the weekly plan", () => {
    const a = createTestDb();
    const json = JSON.parse(JSON.stringify(exportBackup(a)));
    const pantry = json.tables.pantry_item as Record<string, unknown>[];
    for (const row of pantry) delete row.last_confirmed_at;
    json.tables.meal_plan = [{ id: 1, start_date: "2026-11-17", seed: 1, budget: 500000 }];
    json.tables.household[0].weekly_budget = 600000;

    const b = createTestDb();
    expect(importBackup(b, json)).toEqual({ ok: true });
    const restored = b.select().from(s.pantryItem).all();
    expect(restored).toHaveLength(pantry.length);
    for (const p of restored) expect(p.lastConfirmedAt.getTime()).toBe(p.updatedAt.getTime());
  });

  it("keeps only the latest plan's shopping lines from a v0.1 backup", () => {
    const json = JSON.parse(JSON.stringify(exportBackup(createTestDb())));
    json.tables.meal_plan = [
      { id: 1, start_date: "2026-11-10", seed: 1 },
      { id: 2, start_date: "2026-11-17", seed: 2 },
    ];
    json.tables.shopping_list_item = [
      { id: 1, plan_id: 1, manual_name: "Lama", pack_count: 1, price: 0, checked: false },
      { id: 2, plan_id: 2, manual_name: "Baru", pack_count: 1, price: 0, checked: true },
      { id: 3, plan_id: 2, manual_name: "Sabun", pack_count: 1, price: 0, checked: false },
    ];
    const b = createTestDb();
    expect(importBackup(b, json)).toEqual({ ok: true });
    expect(b.select().from(s.shoppingListItem).all().map((r) => r.manualName)).toEqual(["Baru", "Sabun"]);
  });

  it("fills the toddler-rule data a v0.1 backup lacks", () => {
    const json = JSON.parse(JSON.stringify(exportBackup(createTestDb())));
    for (const row of json.tables.recipe as Record<string, unknown>[]) delete row.toddler_split_step;
    for (const row of json.tables.ingredient as Record<string, unknown>[]) {
      delete row.msg;
      delete row.salty;
    }
    json.tables.household[0].seed_version = 0;
    delete json.tables.household[0].toddler_rules;

    const b = createTestDb();
    expect(importBackup(b, json)).toEqual({ ok: true });
    expect(b.select().from(s.ingredient).where(eq(s.ingredient.slug, "kaldu-bubuk")).get()!.msg).toBe(true);
    expect(b.select().from(s.recipe).where(eq(s.recipe.slug, "tumis-kangkung")).get()!.toddlerSplitStep).toBe(3);
  });

  it("rejects files that are not Rantang backups", () => {
    const db = createTestDb();
    expect(importBackup(db, { hello: 1 }).ok).toBe(false);
    expect(db.select().from(s.recipe).all().length).toBeGreaterThan(30);
  });
});
