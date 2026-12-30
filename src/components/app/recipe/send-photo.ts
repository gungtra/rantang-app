export type PhotoUpload = (form: FormData) => Promise<{ ok: boolean; message?: string }>;

/**
 * Sends a resized photo to the upload action. Returns an error message, or null when it was saved.
 * A dropped connection becomes a message too, so the page stays where it is.
 */
export async function sendPhoto(recipeId: number, blob: Blob, send: PhotoUpload): Promise<string | null> {
  const form = new FormData();
  form.set("recipeId", String(recipeId));
  form.set("photo", blob, blob.type === "image/webp" ? "foto.webp" : "foto.jpg");
  try {
    const res = await send(form);
    return res.ok ? null : (res.message ?? "Foto belum tersimpan. Coba lagi.");
  } catch {
    return "Foto belum terkirim. Periksa koneksi lalu coba lagi.";
  }
}
