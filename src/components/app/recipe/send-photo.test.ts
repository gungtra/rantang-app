import { describe, expect, it } from "vitest";
import { sendPhoto } from "./send-photo";

const blob = new Blob([new Uint8Array([0x52, 0x49, 0x46, 0x46])], { type: "image/webp" });

describe("sending a resized photo", () => {
  it("sends the recipe id and the photo, and reports success as no message", async () => {
    let sent: FormData | null = null;
    const msg = await sendPhoto(7, blob, async (form) => {
      sent = form;
      return { ok: true };
    });
    expect(msg).toBeNull();
    expect(sent!.get("recipeId")).toBe("7");
    expect((sent!.get("photo") as File).name).toBe("foto.webp");
  });

  it("passes on the server's message", async () => {
    expect(await sendPhoto(7, blob, async () => ({ ok: false, message: "File ini bukan foto." }))).toBe("File ini bukan foto.");
  });

  it("turns a dropped connection into a friendly message instead of an error page", async () => {
    const msg = await sendPhoto(7, blob, () => Promise.reject(new TypeError("Failed to fetch")));
    expect(msg).toBe("Foto belum terkirim. Periksa koneksi lalu coba lagi.");
  });
});
