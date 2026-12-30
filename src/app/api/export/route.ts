import { connection } from "next/server";
import { getDb } from "@/db/client";
import { exportBackup } from "@/server/backup";
import { todayISO } from "@/lib/time";

/** Downloads the whole household database as JSON. */
export async function GET() {
  await connection();
  const data = exportBackup(getDb());
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="rantang-backup-${todayISO()}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
