import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as schema from "./schema";
import { INGREDIENT_SEEDS } from "./seed/ingredients";
import { RECIPE_SEEDS } from "./seed/recipes";
import { syncSeedData } from "./seed/sync";
import { createTestDb } from "./test-db";

const REAL = path.join(process.cwd(), "drizzle");

/** Migrations folder as it was at v0.1 (0000 + 0001 only). */
function legacyFolder(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rantang-v01-"));
  fs.mkdirSync(path.join(dir, "meta"));
  const journal = JSON.parse(fs.readFileSync(path.join(REAL, "meta/_journal.json"), "utf8"));
  journal.entries = journal.entries.filter((e: { idx: number }) => e.idx < 2);
  fs.writeFileSync(path.join(dir, "meta/_journal.json"), JSON.stringify(journal));
  for (const e of journal.entries) fs.copyFileSync(path.join(REAL, `${e.tag}.sql`), path.join(dir, `${e.tag}.sql`));
  return dir;
}

function legacyDb(withPlans: boolean) {
  const sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: legacyFolder() });
  sqlite.exec(`
    INSERT INTO household (id, onboarding_done, onboarding_step) VALUES (1, 0, 5);
    INSERT INTO store (id, slug, name, kind, is_active) VALUES (1, 'pasar-x', 'Pasar X', 'pasar', 1);
    INSERT INTO ingredient (id, slug, name, category, base_unit) VALUES (1, 'bayam', 'Bayam', 'sayur', 'g');
    INSERT INTO pantry_item (ingredient_id, quantity, updated_at) VALUES (1, NULL, 1795400000000);
    INSERT INTO price_update (source, item_count) VALUES ('pihps_tradisional', 3);
  `);
  if (withPlans) {
    sqlite.exec(`
      INSERT INTO meal_plan (id, start_date, seed, budget, servings_per_meal) VALUES (1, '2026-11-17', 1, 500000, 2.25);
      INSERT INTO meal_plan (id, start_date, seed, budget, servings_per_meal) VALUES (2, '2026-11-24', 2, 500000, 2.25);
      INSERT INTO shopping_list_item (plan_id, ingredient_id, store_id, package_label, price) VALUES (1, 1, 1, '1 ikat', 3000);
      INSERT INTO shopping_list_item (plan_id, ingredient_id, store_id, package_label, price, checked) VALUES (2, 1, 1, '1 ikat', 3500, 1);
      INSERT INTO shopping_list_item (plan_id, manual_name) VALUES (2, 'Sabun cuci piring');
    `);
  }
  migrate(db, { migrationsFolder: REAL });
  syncSeedData(db);
  return { db, sqlite };
}

describe("refocus migration", () => {
  it("keeps only the latest plan's shopping items, with checkmarks and manual items", () => {
    const { sqlite } = legacyDb(true);
    const rows = sqlite.prepare("SELECT price, checked, manual_name FROM shopping_list_item ORDER BY id").all() as {
      price: number;
      checked: number;
      manual_name: string | null;
    }[];
    expect(rows).toHaveLength(2);
    expect(rows.filter((r) => r.checked === 1)).toHaveLength(1);
    expect(rows[0].price).toBe(3500);
    expect(rows.map((r) => r.manual_name)).toContain("Sabun cuci piring");
  });

  it("drops the weekly plan tables", () => {
    const { sqlite } = legacyDb(true);
    const tables = (sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map((t) => t.name);
    expect(tables).not.toContain("meal_plan");
    expect(tables).not.toContain("meal_plan_entry");
    expect(tables).not.toContain("price_update");
    expect(tables).toContain("meal_log");
  });

  it("gives existing pantry items a lastConfirmedAt", () => {
    const { sqlite } = legacyDb(true);
    const row = sqlite.prepare("SELECT last_confirmed_at FROM pantry_item").get() as { last_confirmed_at: number };
    expect(row.last_confirmed_at).toBe(1795400000000);
  });

  it("migrates a database that never had a plan", () => {
    const { sqlite } = legacyDb(false);
    const n = sqlite.prepare("SELECT count(*) AS n FROM shopping_list_item").get() as { n: number };
    expect(n.n).toBe(0);
  });

  it("resets onboarding progress when onboarding was not finished", () => {
    const { sqlite } = legacyDb(true);
    const row = sqlite.prepare("SELECT onboarding_step, toddler_rules FROM household WHERE id = 1").get() as {
      onboarding_step: number;
      toddler_rules: string;
    };
    expect(row.onboarding_step).toBe(0);
    expect(JSON.parse(row.toddler_rules)).toMatchObject({ noMsg: true, noChili: true, saltSugar: "sedikit" });
  });

  it("flags msg and salty ingredients and is idempotent", () => {
    const db = createTestDb();
    const count = (table: "ingredient" | "recipe") =>
      (db.$client.prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }).n;
    const before = [count("ingredient"), count("recipe")];
    syncSeedData(db);
    syncSeedData(db);
    expect([count("ingredient"), count("recipe")]).toEqual(before);
    const flags = db.$client.prepare("SELECT slug, msg, salty FROM ingredient WHERE slug IN ('kaldu-bubuk', 'garam', 'bayam')").all() as {
      slug: string;
      msg: number;
      salty: number;
    }[];
    const by = Object.fromEntries(flags.map((f) => [f.slug, f]));
    expect(by["kaldu-bubuk"].msg).toBe(1);
    expect(by["garam"].salty).toBe(1);
    expect(by["bayam"]).toMatchObject({ msg: 0, salty: 0 });
  });

  it("keeps a set-aside step the household cleared on a seeded recipe", () => {
    const db = createTestDb();
    db.$client.prepare("UPDATE recipe SET toddler_split_step = NULL WHERE slug = 'tumis-kangkung'").run();
    syncSeedData(db);
    const row = db.$client.prepare("SELECT toddler_split_step AS step FROM recipe WHERE slug = 'tumis-kangkung'").get() as { step: number | null };
    expect(row.step).toBeNull();
  });

  it("adds the seed version 3 recipes to an older database once, around the household's own slugs", () => {
    const db = createTestDb();
    const sql = (q: string) => db.$client.prepare(q);
    const newer = RECIPE_SEEDS.filter((r) => r.since === 3).map((r) => r.slug);
    const newerIngredients = INGREDIENT_SEEDS.filter((i) => i.since === 3).map((i) => i.slug);
    const list = (xs: string[]) => xs.map((x) => `'${x}'`).join(",");
    // Make it look like a database from before seed version 3, with a custom recipe on one new slug.
    sql(`DELETE FROM recipe WHERE slug IN (${list(newer)})`).run();
    sql(`DELETE FROM ingredient WHERE slug IN (${list(newerIngredients)})`).run();
    sql("UPDATE household SET seed_version = 2").run();
    sql(`INSERT INTO recipe (slug, name, is_custom) VALUES ('${newer[0]}', 'Punya kami', 1)`).run();

    syncSeedData(db);
    const count = () => (sql(`SELECT count(*) AS n FROM recipe WHERE slug IN (${list(newer)})`).get() as { n: number }).n;
    expect(count()).toBe(newer.length);
    expect((sql(`SELECT name FROM recipe WHERE slug = '${newer[0]}'`).get() as { name: string }).name).toBe("Punya kami");
    expect((sql("SELECT seed_version AS v FROM household").get() as { v: number }).v).toBe(3);
    syncSeedData(db);
    expect(count()).toBe(newer.length);
  });
});
