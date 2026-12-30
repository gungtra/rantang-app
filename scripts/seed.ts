// Creates the database (migrations + seed data) when it does not exist yet, then prints a summary.
//
//   npm run db:seed              migrate, and seed only if the database is empty
//   npm run db:seed -- --reset   delete the database first (ALL data is lost) and seed again
import fs from "node:fs";
import { sql } from "drizzle-orm";
import { databasePath, openDatabase } from "../src/db/open";

const file = databasePath();

if (process.argv.includes("--reset")) {
  for (const f of [file, `${file}-wal`, `${file}-shm`]) fs.rmSync(f, { force: true });
  console.log(`Database dihapus: ${file}`);
}

const { db, sqlite } = openDatabase(file);
const count = (table: string) => db.get<{ n: number }>(sql.raw(`select count(*) as n from ${table}`)).n;
console.log(`Database siap: ${file}`);
console.log(`  resep: ${count("recipe")}, bahan: ${count("ingredient")}, harga: ${count("ingredient_package")}, toko: ${count("store")}`);
sqlite.close();
