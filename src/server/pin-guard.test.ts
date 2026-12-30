import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as s from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import type { DB } from "@/db/types";

class RedirectError extends Error {
  constructor(public readonly url: string) {
    super(`NEXT_REDIRECT:${url}`);
  }
}

let testDb: DB;
const cookieJar = new Map<string, string>();
const refreshMock = vi.fn();
const redirectMock = vi.fn((url: string): never => {
  throw new RedirectError(url);
});

vi.mock("@/db/client", () => ({
  getDb: () => testDb,
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
  })),
}));

vi.mock("next/cache", () => ({
  refresh: (...args: unknown[]) => refreshMock(...args),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
}));

import * as actions from "./actions";
import { PIN_COOKIE, pinToken, requirePin } from "./pin";

const PIN_ERROR = "PIN diperlukan. Buka ulang Rantang lalu masukkan PIN.";
const originalPin = process.env.RANTANG_PIN;
const originalSecret = process.env.RANTANG_SECRET;

function restoreEnv() {
  if (originalPin === undefined) delete process.env.RANTANG_PIN;
  else process.env.RANTANG_PIN = originalPin;
  if (originalSecret === undefined) delete process.env.RANTANG_SECRET;
  else process.env.RANTANG_SECRET = originalSecret;
}

beforeEach(() => {
  testDb = createTestDb();
  cookieJar.clear();
  refreshMock.mockClear();
  redirectMock.mockClear();
  delete process.env.RANTANG_PIN;
  delete process.env.RANTANG_SECRET;
});

afterEach(() => {
  restoreEnv();
});

describe("requirePin", () => {
  it("allows requests when RANTANG_PIN is unset or blank", async () => {
    expect(await requirePin()).toBe(true);
    process.env.RANTANG_PIN = "   ";
    expect(await requirePin()).toBe(true);
  });

  it("requires a matching PIN cookie when RANTANG_PIN is set", async () => {
    process.env.RANTANG_PIN = "1234";
    expect(await requirePin()).toBe(false);
    cookieJar.set(PIN_COOKIE, "wrong");
    expect(await requirePin()).toBe(false);
    cookieJar.set(PIN_COOKIE, await pinToken());
    expect(await requirePin()).toBe(true);
  });
});

describe("server action PIN guard", () => {
  it("refuses a mutating action and leaves the DB unchanged when RANTANG_PIN is set without a cookie", async () => {
    process.env.RANTANG_PIN = "1234";
    const res = await actions.addManualShoppingItemAction("Sabun cuci piring");
    expect(res).toEqual({ ok: false, message: PIN_ERROR });
    expect(testDb.select().from(s.shoppingListItem).all()).toHaveLength(0);
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("refuses a mutating action when the PIN cookie is wrong", async () => {
    process.env.RANTANG_PIN = "1234";
    cookieJar.set(PIN_COOKIE, "not-the-right-token");
    const res = await actions.addManualShoppingItemAction("Sabun cuci piring");
    expect(res).toEqual({ ok: false, message: PIN_ERROR });
    expect(testDb.select().from(s.shoppingListItem).all()).toHaveLength(0);
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("allows a mutating action when the right PIN cookie is present", async () => {
    process.env.RANTANG_PIN = "1234";
    cookieJar.set(PIN_COOKIE, await pinToken());
    const res = await actions.addManualShoppingItemAction("Sabun cuci piring");
    expect(res.ok).toBe(true);
    expect(testDb.select().from(s.shoppingListItem).all()).toMatchObject([{ manualName: "Sabun cuci piring" }]);
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("allows a mutating action without a cookie when RANTANG_PIN is unset", async () => {
    const res = await actions.addManualShoppingItemAction("Sabun cuci piring");
    expect(res.ok).toBe(true);
    expect(testDb.select().from(s.shoppingListItem).all()).toMatchObject([{ manualName: "Sabun cuci piring" }]);
    expect(refreshMock).toHaveBeenCalledTimes(1);
  });

  it("redirects finishOnboarding to /pin without modifying the DB when unauthorized, and succeeds with the cookie", async () => {
    process.env.RANTANG_PIN = "1234";
    await expect(actions.finishOnboarding()).rejects.toMatchObject({ url: "/pin" });
    expect(testDb.select().from(s.household).get()!.onboardingDone).toBe(false);

    cookieJar.set(PIN_COOKIE, await pinToken());
    await expect(actions.finishOnboarding()).rejects.toMatchObject({ url: "/" });
    expect(testDb.select().from(s.household).get()!.onboardingDone).toBe(true);
  });

  it("guards suggestAction with its failure shape and allows it with the right cookie", async () => {
    process.env.RANTANG_PIN = "1234";
    const input = { slot: "siang", groups: ["dewasa"], maxMinutes: null, offset: 0 };
    expect(await actions.suggestAction(input)).toEqual({ ok: false, message: PIN_ERROR });

    cookieJar.set(PIN_COOKIE, await pinToken());
    const allowed = await actions.suggestAction(input);
    expect(allowed.ok).toBe(true);
  });

  it("keeps verifyPinAction open so users can enter the PIN without an existing cookie", async () => {
    process.env.RANTANG_PIN = "1234";
    const wrong = new FormData();
    wrong.set("pin", "0000");
    expect(await actions.verifyPinAction(null, wrong)).toEqual({ ok: false, message: "PIN salah. Coba lagi ya." });

    const right = new FormData();
    right.set("pin", "1234");
    right.set("next", "/belanja");
    await expect(actions.verifyPinAction(null, right)).rejects.toMatchObject({ url: "/belanja" });
    expect(cookieJar.get(PIN_COOKIE)).toBe(await pinToken());
  });

  it("guards every exported server action except verifyPinAction", async () => {
    process.env.RANTANG_PIN = "1234";
    const exported = Object.entries(actions).filter(([, value]) => typeof value === "function");
    expect(exported.length).toBeGreaterThan(25);

    for (const [name, fn] of exported) {
      if (name === "verifyPinAction") continue;
      if (name === "finishOnboarding") {
        await expect((fn as () => Promise<void>)(), name).rejects.toMatchObject({ url: "/pin" });
        continue;
      }
      const res = await (fn as (...args: unknown[]) => Promise<unknown>)();
      expect(res, name).toEqual({ ok: false, message: PIN_ERROR });
    }
    expect(refreshMock).not.toHaveBeenCalled();
  });
});
