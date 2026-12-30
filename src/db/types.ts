import type Database from "better-sqlite3";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type * as schema from "./schema";

export type DB = BetterSQLite3Database<typeof schema> & { $client: Database.Database };

/** A transaction handle, as passed to `db.transaction(tx => …)`. */
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

/** Anything queries can run on: the database or an open transaction. */
export type Conn = DB | Tx;
