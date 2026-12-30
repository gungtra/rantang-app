import { expect, test, type Page } from "@playwright/test";

/** Every save is a POST to the page's own address; reading keeps working. */
async function loseSaves(page: Page) {
  await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort("internetdisconnected") : route.continue()));
}

// Runs after flow.spec.ts, on the household it set up.
test("a save without a connection keeps the page and says so", async ({ page }) => {
  const name = `Sabun ${Date.now()}`;
  await page.goto("/belanja");
  const form = page.locator("form:visible").filter({ hasText: "Tambah barang lain" }).first();
  await form.getByRole("textbox").fill(name);
  await form.getByRole("button", { name: "Tambah ke daftar" }).click();
  const item = page.getByRole("checkbox", { name });
  await expect(item).toBeAttached();
  await loseSaves(page);

  const notice = page.getByRole("alert").filter({ hasText: "Belum tersimpan" });
  await page.getByText(name, { exact: true }).click();
  await expect(notice).toBeVisible();
  await expect(item).not.toBeChecked();

  await page.goto("/masak-apa");
  await expect(page.getByText("Saran belum bisa dimuat")).toBeVisible();
  await page.unroute("**/*");
  await page.getByRole("button", { name: "Coba lagi" }).click();
  await expect(page.getByRole("heading", { name: /ide untuk/ })).toBeVisible();

  await page.goto("/resep");
  await page.locator("#konten li a").first().click();
  const heart = page.getByRole("button", { name: "Simpan ke favorit" });
  await expect(heart).toBeVisible();
  await loseSaves(page);
  await heart.click();
  await expect(notice).toBeVisible();
  await expect(heart).toHaveAttribute("aria-pressed", "false");

  await page.goto("/pengaturan");
  await page.getByRole("form", { name: "Pola makan" }).getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByRole("form", { name: "Pola makan" }).getByRole("alert")).toContainText("Belum tersimpan");
  await expect(page.getByText("Waduh, ada yang gosong")).toHaveCount(0);
});

test("a phone held sideways reaches every page and every recipe filter", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 340 });
  await page.goto("/resep");
  const nav = page.getByRole("navigation", { name: "Navigasi utama" });
  for (const name of ["Kelola", "Atur"]) await expect(nav.getByRole("link", { name })).toBeInViewport({ ratio: 1 });
  const last = page.getByRole("button", { name: "Mau dicoba" });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(900);
});

test("the shopping list stays on screen when the connection is gone", async ({ page, context }) => {
  await page.clock.install();
  await page.goto("/belanja");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await context.setOffline(true);
  for (let i = 0; i < 3; i++) {
    await page.clock.runFor(9_000); // past the 8-second sync
    await page.waitForTimeout(300);
  }
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await context.setOffline(false);
  const synced = page.waitForResponse((r) => r.url().includes("/belanja?_rsc") && !r.request().headers()["next-router-prefetch"] && r.ok());
  await page.clock.runFor(9_000);
  await synced;
});

test("a failed kitchen tap goes back to what is saved", async ({ page }) => {
  await page.goto("/masak-apa");
  await expect(page.getByRole("heading", { name: /ide untuk/ })).toBeVisible();
  const chips = page.getByRole("complementary", { name: "Atur pilihan" });
  await chips.getByRole("button", { name: /^Ubah isi dapur/ }).click();
  const tiles = chips.getByRole("button", { pressed: false }).filter({ hasNotText: /mnt|Santai/ });
  const count = async () => Number((await page.goto("/dapur"), await page.getByRole("heading", { name: /^Ada di dapur/ }).innerText()).match(/\d+/)![0]);
  expect(await tiles.count()).toBeGreaterThan(1);
  await loseSaves(page);
  await tiles.nth(-1).click();
  await expect(page.getByRole("alert").filter({ hasText: "Belum tersimpan" })).toBeVisible();
  await chips.getByRole("button", { name: "Tutup isi dapur" }).click();
  const shown = Number((await chips.getByRole("button", { name: /^Ubah isi dapur/ }).innerText()).match(/\d+/)![0]);
  await page.unroute("**/*");
  expect(shown).toBe(await count());
});
