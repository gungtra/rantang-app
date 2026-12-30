import fs from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { isPhotoFileName, photoDir } from "@/server/photo-store";

const TYPES = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" } as const;

/** Serves the household's own dish photos. Only file names the photo store makes are accepted. */
export async function GET(_req: Request, ctx: RouteContext<"/foto/[file]">) {
  await connection();
  const { file } = await ctx.params;
  if (!isPhotoFileName(file)) return new Response("Not found", { status: 404 });
  try {
    const bytes = await fs.readFile(path.join(photoDir(), file));
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": TYPES[file.split(".").pop() as keyof typeof TYPES],
        // Names are content-hashed: a new photo gets a new name.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
