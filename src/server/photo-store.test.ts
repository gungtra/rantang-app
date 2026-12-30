import { eq } from "drizzle-orm";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { deleteRecipe, isPhotoFileName, removeRecipePhoto, saveRecipePhoto } from "./photo-store";

const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9]);
const WEBP = Uint8Array.from([...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP"), 7]);

function setup() {
  const db = createTestDb();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rantang-photos-"));
  const recipe = db.select().from(s.recipe).get()!;
  const photoOf = () => db.select().from(s.recipe).where(eq(s.recipe.id, recipe.id)).get()!.photo;
  return { db, dir, recipe, photoOf };
}

describe("own recipe photos", () => {
  it("stores JPEG, PNG and WebP under a content-hashed name", () => {
    const { db, dir, recipe, photoOf } = setup();
    for (const [bytes, ext] of [[JPEG, "jpg"], [PNG, "png"], [WEBP, "webp"]] as const) {
      const res = saveRecipePhoto(db, recipe.id, bytes, dir);
      expect(res.ok).toBe(true);
      if (!res.ok) continue;
      expect(res.file).toMatch(new RegExp(`^r${recipe.id}-[0-9a-f]{8}\\.${ext}$`));
      expect(isPhotoFileName(res.file)).toBe(true);
      expect(photoOf()).toBe(res.file);
    }
    // Each save replaced the previous file.
    expect(fs.readdirSync(dir)).toEqual([photoOf()]);
  });

  it("refuses files that are not photos or are too big", () => {
    const { db, dir, recipe, photoOf } = setup();
    expect(saveRecipePhoto(db, recipe.id, new TextEncoder().encode("hello, not a photo"), dir)).toEqual({
      ok: false,
      message: "File ini bukan foto. Coba pilih foto JPG atau PNG.",
    });
    const big = new Uint8Array(1_000_001);
    big.set(JPEG);
    expect(saveRecipePhoto(db, recipe.id, big, dir).ok).toBe(false);
    expect(saveRecipePhoto(db, 999_999, JPEG, dir)).toEqual({ ok: false, message: "Resep tidak ditemukan." });
    expect(photoOf()).toBeNull();
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it("removes the file with the photo and with the recipe", () => {
    const { db, dir, recipe, photoOf } = setup();
    saveRecipePhoto(db, recipe.id, JPEG, dir);
    removeRecipePhoto(db, recipe.id, dir);
    expect(photoOf()).toBeNull();
    expect(fs.readdirSync(dir)).toEqual([]);
    saveRecipePhoto(db, recipe.id, PNG, dir);
    deleteRecipe(db, recipe.id, dir);
    expect(db.select().from(s.recipe).where(eq(s.recipe.id, recipe.id)).get()).toBeUndefined();
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it("only accepts its own file names", () => {
    for (const bad of ["../rantang.db", "r1-0123abcd.webp/../x", "r1-0123abcd.gif", "rantang.db", "r1-XYZ.webp", ""]) {
      expect(isPhotoFileName(bad)).toBe(false);
    }
  });
});
