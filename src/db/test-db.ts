import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import * as schema from "./schema";
import { seedDatabase } from "./seed";
import { syncSeedData } from "./seed/sync";
import type { DB } from "./types";

/** Fresh in-memory database with migrations and seed data (tests only). */
export function createTestDb(): DB {
  const sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  seedDatabase(db);
  syncSeedData(db);
  return db;
}
