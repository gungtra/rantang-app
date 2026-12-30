import { z } from "zod";
import { syncSeedData } from "@/db/seed/sync";
import type { DB } from "@/db/types";

/**
 * JSON export/import of the whole household database. Tables and columns that no longer exist
 * (e.g. the weekly plan in v0.1 backups) are ignored on import.
 */

export const BACKUP_VERSION = 1;

/** Child tables first (delete order); inserts go in reverse. */
const TABLES = [
  "shopping_list_item",
  "meal_log",
  "cook_log",
  "pantry_item",
  "recipe_ingredient",
  "recipe",
  "ingredient_package",
  "ingredient",
  "store",
  "household",
] as const;

const backupSchema = z.object({
  app: z.literal("rantang"),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string(),
  tables: z.record(z.string(), z.array(z.record(z.string(), z.unknown()))),
});

export function exportBackup(db: DB) {
  const sqlite = db.$client;
  const tables: Record<string, unknown[]> = {};
  for (const t of TABLES) tables[t] = sqlite.prepare(`SELECT * FROM "${t}"`).all();
  return { app: "rantang" as const, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), tables };
}

export function importBackup(db: DB, data: unknown): { ok: true } | { ok: false; message: string } {
  const parsed = backupSchema.safeParse(data);
  if (!parsed.success) return { ok: false, message: "Ini bukan file backup Rantang yang valid." };
  const sqlite = db.$client;
  const tables = { ...parsed.data.tables };
  // v0.1 backups: one shopping list per weekly plan. Keep the latest plan's list, as the migration does.
  const plans = (tables.meal_plan ?? []) as { id?: unknown; start_date?: unknown }[];
  if (plans.length > 0 && tables.shopping_list_item) {
    const latest = [...plans].sort((a, b) => String(b.start_date ?? "").localeCompare(String(a.start_date ?? "")))[0].id;
    tables.shopping_list_item = tables.shopping_list_item.filter((row) => row.plan_id == null || row.plan_id === latest);
  }
  const columns = new Map<string, Set<string>>(
    TABLES.map((t) => [t, new Set((sqlite.prepare(`PRAGMA table_info("${t}")`).all() as { name: string }[]).map((c) => c.name))]),
  );
  try {
    sqlite.transaction(() => {
      for (const t of TABLES) sqlite.prepare(`DELETE FROM "${t}"`).run();
      for (const t of [...TABLES].reverse()) {
        const allowed = columns.get(t)!;
        for (const original of tables[t] ?? []) {
          // Backups from v0.1 have no kitchen confirmation time: use the last update instead.
          const row = t === "pantry_item" && original.last_confirmed_at == null ? { ...original, last_confirmed_at: original.updated_at } : original;
          const cols = Object.keys(row).filter((c) => allowed.has(c));
          if (cols.length === 0) continue;
          const sql = `INSERT INTO "${t}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`;
          sqlite.prepare(sql).run(...cols.map((c) => normalize(row[c])));
        }
      }
    })();
  } catch (e) {
    return { ok: false, message: `Backup tidak bisa dipulihkan: ${(e as Error).message}` };
  }
  // Older backups lack newer seed data (toddler split steps, MSG/salty flags): fill it in now,
  // not only at the next server start.
  syncSeedData(db);
  return { ok: true };
}

function normalize(v: unknown): unknown {
  if (v === undefined) return null;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (v !== null && typeof v === "object") return JSON.stringify(v);
  return v;
}
