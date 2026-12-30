import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "@/db/test-db";
import type { DB } from "@/db/types";

let testDb: DB;

vi.mock("@/db/client", () => ({ getDb: () => testDb }));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ get: () => undefined, set: () => {} })) }));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { suggestAction } from "./actions";

beforeEach(() => {
  delete process.env.RANTANG_PIN;
  testDb = createTestDb();
});

describe("suggestAction", () => {
  // Masak apa shows the list as one continuous scroll; the page reveals it in steps.
  it("returns every ranked suggestion in one response", async () => {
    const res = await suggestAction({ slot: "siang", groups: ["kecil", "dewasa"], maxMinutes: null });
    if (!res.ok) throw new Error(res.message);
    expect(res.total).toBeGreaterThan(5);
    expect(res.items).toHaveLength(res.total);
    expect(new Set(res.items.map((s) => s.id)).size).toBe(res.total);
  });
});
