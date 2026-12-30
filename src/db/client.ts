import "server-only";
import type Database from "better-sqlite3";
import { openDatabase } from "./open";
import type { DB } from "./types";

export type { DB };
export { databasePath } from "./open";

const globalForDb = globalThis as unknown as { __rantang?: { db: DB; sqlite: Database.Database } };

/** Lazily opened singleton (survives dev hot reloads). */
export function getDb(): DB {
  globalForDb.__rantang ??= openDatabase();
  return globalForDb.__rantang.db;
}

export function getSqlite(): Database.Database {
  getDb();
  return globalForDb.__rantang!.sqlite;
}
