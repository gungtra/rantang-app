import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { databasePath } from "@/db/open";
import * as s from "@/db/schema";
import type { DB } from "@/db/types";

/** The household's own dish photos: files next to the database, named r<recipeId>-<hash>.<ext>. */

/** Upload limit, the same as the default Server Action body limit. */
export const MAX_PHOTO_BYTES = 1_000_000;

const FILE_NAME = /^r\d+-[0-9a-f]{8}\.(webp|jpg|png)$/;

export function photoDir(): string {
  return path.join(path.dirname(databasePath()), "photos");
}

export function isPhotoFileName(name: string): boolean {
  return FILE_NAME.test(name);
}

/** Recognises JPEG, PNG and WebP by their first bytes; anything else is not a photo. */
function photoExt(b: Uint8Array): "jpg" | "png" | "webp" | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "png";
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b.length > 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

function removeFile(dir: string, file: string | null | undefined) {
  if (file && isPhotoFileName(file)) fs.rmSync(path.join(dir, file), { force: true });
}

export function saveRecipePhoto(db: DB, recipeId: number, bytes: Uint8Array, dir = photoDir()): { ok: true; file: string } | { ok: false; message: string } {
  const recipe = db.select({ photo: s.recipe.photo }).from(s.recipe).where(eq(s.recipe.id, recipeId)).get();
  if (!recipe) return { ok: false, message: "Resep tidak ditemukan." };
  const ext = photoExt(bytes);
  if (!ext) return { ok: false, message: "File ini bukan foto. Coba pilih foto JPG atau PNG." };
  if (bytes.length > MAX_PHOTO_BYTES) return { ok: false, message: "Fotonya masih terlalu besar. Coba foto lain." };
  const file = `r${recipeId}-${createHash("sha1").update(bytes).digest("hex").slice(0, 8)}.${ext}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), bytes);
  db.update(s.recipe).set({ photo: file }).where(eq(s.recipe.id, recipeId)).run();
  if (recipe.photo !== file) removeFile(dir, recipe.photo);
  return { ok: true, file };
}

export function removeRecipePhoto(db: DB, recipeId: number, dir = photoDir()): void {
  const recipe = db.select({ photo: s.recipe.photo }).from(s.recipe).where(eq(s.recipe.id, recipeId)).get();
  if (!recipe?.photo) return;
  db.update(s.recipe).set({ photo: null }).where(eq(s.recipe.id, recipeId)).run();
  removeFile(dir, recipe.photo);
}

/** Deletes a recipe together with its own photo file. */
export function deleteRecipe(db: DB, recipeId: number, dir = photoDir()): void {
  const recipe = db.select({ photo: s.recipe.photo }).from(s.recipe).where(eq(s.recipe.id, recipeId)).get();
  db.delete(s.recipe).where(eq(s.recipe.id, recipeId)).run();
  removeFile(dir, recipe?.photo);
}
