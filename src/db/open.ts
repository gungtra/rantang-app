import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import { isSeeded, seedDatabase } from "./seed";
import { syncSeedData } from "./seed/sync";
import type { DB } from "./types";

/** Location of the SQLite file: DATABASE_PATH or ./data/rantang.db. */
export function databasePath(): string {
  return process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "rantang.db");
}

/**
 * Opens the SQLite file, applies migrations and seeds an empty database.
 * Shared by the app (via ./client) and CLI scripts, so it must not import "server-only".
 */
export function openDatabase(file = databasePath()): { db: DB; sqlite: Database.Database } {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  if (!isSeeded(db)) seedDatabase(db);
  syncSeedData(db);
  return { db, sqlite };
}
