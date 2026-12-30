import { redirect } from "next/navigation";
import { describe, expect, it } from "vitest";
import { NOT_SAVED, send } from "./send";

describe("send", () => {
  it("hands back what the action returned", async () => {
    expect(await send(async () => ({ ok: true, id: 7 }))).toEqual({ ok: true, id: 7 });
    expect(await send(async () => ({ ok: false, message: "PIN diperlukan." }))).toEqual({ ok: false, message: "PIN diperlukan." });
  });

  it("turns a lost connection into a failed result", async () => {
    const lost = () => Promise.reject<{ ok: true }>(new TypeError("Failed to fetch"));
    expect(await send(lost)).toEqual({ ok: false, message: NOT_SAVED });
    expect(await send(lost, "Saran belum dimuat.")).toEqual({ ok: false, message: "Saran belum dimuat." });
  });

  it("lets redirects through", async () => {
    await expect(send(async (): Promise<{ ok: true }> => redirect("/pin"))).rejects.toThrow("NEXT_REDIRECT");
  });
});
