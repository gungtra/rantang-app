// Consistent online backup of the SQLite database (safe while the app is running).
// Usage: node scripts/backup.mjs [target-file]
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const source = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "rantang.db");
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 13);
const target = process.argv[2] ?? path.join(path.dirname(source), "backups", `rantang-${stamp}.db`);

fs.mkdirSync(path.dirname(target), { recursive: true });
const db = new Database(source, { readonly: true, fileMustExist: true });
await db.backup(target);
db.close();
console.log(target);
