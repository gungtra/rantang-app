"use client";

import { useRef, useState, useTransition } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { removeRecipePhotoAction, uploadRecipePhotoAction } from "@/server/actions";
import { PhotoDecodeError, resizeImage } from "./resize-image";
import { sendPhoto } from "./send-photo";

/** Uploads a resized photo for a recipe. Returns an error message, or null when it was saved. */
export async function uploadPhoto(recipeId: number, file: File): Promise<string | null> {
  let blob: Blob;
  try {
    blob = await resizeImage(file);
  } catch (e) {
    return e instanceof PhotoDecodeError ? "Foto ini belum bisa dibaca browser. Coba ambil ulang sebagai JPG." : "Fotonya masih terlalu besar. Coba foto lain.";
  }
  return sendPhoto(recipeId, blob, uploadRecipePhotoAction);
}

async function removePhoto(recipeId: number): Promise<string | null> {
  try {
    const res = await removeRecipePhotoAction(recipeId);
    return res.ok ? null : (res.message ?? "Foto belum terhapus. Coba lagi.");
  } catch {
    return "Foto belum terhapus. Periksa koneksi lalu coba lagi.";
  }
}

/** "Foto masakanmu": add, replace or remove the household's own photo of a recipe. */
export function PhotoControl({ recipeId, hasOwnPhoto }: { recipeId: number; hasOwnPhoto: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const pick = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    start(async () => setError(await uploadPhoto(recipeId, file)));
    if (input.current) input.current.value = "";
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
        {hasOwnPhoto && <span className="mr-1 text-xs font-semibold text-ink-muted">Foto masakanmu</span>}
        <label
          className={`${buttonClasses({ variant: "ghost", size: "sm" })} cursor-pointer has-focus-visible:outline-[2.5px] has-focus-visible:outline-offset-2 has-focus-visible:outline-(--color-focus) has-focus-visible:outline-solid`}
        >
          <input ref={input} type="file" accept="image/*" className="sr-only" disabled={pending} onChange={(e) => pick(e.target.files?.[0])} />
          {pending ? "Menyimpan foto…" : hasOwnPhoto ? "Ganti foto" : "Tambah foto masakanmu"}
        </label>
        {hasOwnPhoto && (
          <Button variant="ghost" size="sm" disabled={pending} onClick={() => start(async () => setError(await removePhoto(recipeId)))}>
            Hapus foto
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger-ink">
          {error}
        </p>
      )}
    </div>
  );
}
