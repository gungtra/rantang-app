// Visual QA helper: full-page screenshots at the four QA viewports, console errors, axe results and the
// contrast of text placed directly on the kitchen sky.
// Usage: node e2e/support/shoot.mjs <baseURL> <outDir> <path> [path...]
// Env: VIEWPORTS=hp,desktop (subset), SKY_AT=HH:MM (browser clock, picks the sky phase), AXE=0 (skip axe
//   and the sky check), REDUCED=1 (prefers-reduced-motion), SKY_DEBUG=<dir> (save each measured crop).
import { chromium } from "@playwright/test";
import fs from "node:fs";
import { checkPage, fixSkyClock, VIEWPORTS as ALL } from "./qa-checks.mjs";

(async () => {
  const [base, out, ...paths] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const wanted = (process.env.VIEWPORTS ?? Object.keys(ALL).join(",")).split(",");
  const browser = await chromium.launch();
  for (const name of wanted) {
    const [width, height] = ALL[name];
    const ctx = await browser.newContext({ viewport: { width, height }, locale: "id-ID", timezoneId: "Asia/Makassar", reducedMotion: process.env.REDUCED === "1" ? "reduce" : "no-preference" });
    for (const path of paths) {
      const page = await ctx.newPage();
      await fixSkyClock(page);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
      await page.goto(base + path, { waitUntil: "networkidle" });
      await page.waitForTimeout(700);
      // Scroll through once so lazy images below the fold load before the full-page capture.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
        // Bounded: a lazy image that never entered the viewport (e.g. a card revealed after the pass) never loads.
        const loaded = Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); }))));
        await Promise.race([loaded, new Promise((r) => setTimeout(r, 5000))]);
      });
      await page.waitForTimeout(300);
      const slug = path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
      await page.screenshot({ path: `${out}/${slug}--${name}.png`, fullPage: true, timeout: 120_000, caret: "initial" });
      let axe = "";
      let sky = "";
      if (process.env.AXE !== "0") ({ axe, sky } = await checkPage(page));
      console.log(`${slug} @${name}: errors=${errors.length}${errors.length ? " [" + errors.slice(0, 2).join(" || ") + "]" : ""} axe=${axe || "ok"}${sky ? ` sky=${sky}` : ""}`);
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
})();
