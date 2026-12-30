import { expect, test } from "@playwright/test";

// Some browsers and extensions add attributes to <html> before React hydrates (for example
// `__gcrremoteframetoken`). In development React reports that as a hydration mismatch and
// the Next dev indicator shows "1 Issue" on every page. React only reports attribute mismatches in
// development, so this test only means something against the dev server.
test("an attribute the browser adds to <html> before hydration is not reported", async ({ page }) => {
  test.skip(process.env.E2E_BUILD === "1", "React reports attribute mismatches only in development");

  await page.addInitScript(() => {
    const mark = () => document.documentElement?.setAttribute("__gcrremoteframetoken", "e2e");
    if (document.documentElement) mark();
    else new MutationObserver((_, observer) => document.documentElement && (mark(), observer.disconnect())).observe(document, { childList: true });
  });
  const mismatches: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat/i.test(message.text())) mismatches.push(message.text());
  });

  await page.goto("/pin");
  await expect(page.locator("html")).toHaveAttribute("__gcrremoteframetoken", "e2e");
  // Hydration has run once the page's own client code responds; give React a moment to log.
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_000);
  expect(mismatches).toEqual([]);
});
