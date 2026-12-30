import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";
import { config } from "./proxy";

/** Whether Next's proxy matcher runs the PIN gate for a path. */
const gated = (url: string) => unstable_doesMiddlewareMatch({ config, url });

describe("PIN gate paths", () => {
  it("guards the app, its API and the household's own photos", () => {
    for (const p of ["/", "/resep/2", "/api/export", "/foto/r2-0123abcd.webp", "/foto/x.jpg"]) {
      expect(gated(p), p).toBe(true);
    }
  });

  it("lets the browser fetch the PIN page, the manifest and public images without the cookie", () => {
    for (const p of ["/pin", "/manifest.webmanifest", "/icons/icon-192.png", "/favicon.svg", "/icons/icon-512.png", "/_next/static/x.js"]) {
      expect(gated(p), p).toBe(false);
    }
  });
});
