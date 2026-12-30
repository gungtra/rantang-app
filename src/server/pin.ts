/**
 * Optional household PIN (RANTANG_PIN in .env, off when empty). The cookie holds an HMAC of
 * the PIN, never the PIN itself. Uses Web Crypto so it also runs in the proxy.
 */

import { cookies } from "next/headers";

export const PIN_COOKIE = "rantang_pin";

export function pinEnabled(): boolean {
  return Boolean(process.env.RANTANG_PIN?.trim());
}

function secret(): string {
  return process.env.RANTANG_SECRET?.trim() || `rantang:${process.env.RANTANG_PIN ?? ""}`;
}

export async function pinToken(pin = process.env.RANTANG_PIN?.trim() ?? ""): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`pin:${pin}`));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function equalStrings(aStr: string, bStr: string): boolean {
  const a = new TextEncoder().encode(aStr);
  const b = new TextEncoder().encode(bStr);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/** Constant-time comparison of the entered PIN. */
export function verifyPin(input: string): boolean {
  const expected = process.env.RANTANG_PIN?.trim() ?? "";
  return expected.length > 0 && equalStrings(input.trim(), expected);
}

/** True when PIN protection is off or the request carries a valid PIN cookie. */
export async function requirePin(): Promise<boolean> {
  if (!pinEnabled()) return true;
  const cookie = (await cookies()).get(PIN_COOKIE)?.value;
  if (!cookie) return false;
  return equalStrings(cookie, await pinToken());
}
