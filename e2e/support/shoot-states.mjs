// Visual QA for interactive states that a plain page load never shows (sheets, confirmations, drafts,
// empty results). Opens UI only; never saves. Same checks as shoot.mjs: console errors, axe and the
// contrast of text placed directly on the kitchen sky.
// Usage: node e2e/support/shoot-states.mjs <baseURL> <outDir> [state...]   (default: every state)
// Env: VIEWPORTS=hp,desktop (subset), SKY_AT=HH:MM (sky phase), SKY_DEBUG=<dir>.
// Empty lists (Belanja, Isi dapur) need a household without them: run shoot.mjs against such a database.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import { checkPage, fixSkyClock, VIEWPORTS } from "./qa-checks.mjs";

const PASTE = `Sayur bening bayam

Bahan:
- 1 ikat bayam
- 2 siung bawang merah, iris
- 1 buah jagung manis, pipil

Cara membuat:
1. Didihkan air bersama bawang merah.
2. Masukkan jagung, masak 5 menit.
3. Masukkan bayam, aduk sebentar, angkat.`;

/** Each state: where it starts, what to do there, and whether to capture the whole page. */
const STATES = {
  "hari-ini-ubah-slot": {
    path: "/",
    run: async (p) => {
      await p.getByRole("button", { name: "Atur makan siang Si kecil" }).click();
      await p.getByRole("radio", { name: "Beli" }).click();
    },
  },
  "masak-selesai": {
    path: "/masak/2?untuk=kecil.siang,dewasa.siang",
    run: async (p) => {
      for (let i = 0; i < 20 && !(await p.getByRole("button", { name: "Selesai masak" }).isVisible()); i++) await p.getByRole("button", { name: "Berikutnya →" }).click();
    },
  },
  "belanja-selesai": {
    path: "/belanja",
    fullPage: true,
    run: async (p) => {
      await p.getByRole("button", { name: "Selesai belanja" }).click();
    },
  },
  "simpan-resep-draft": {
    path: "/resep/simpan",
    fullPage: true,
    run: async (p) => {
      await p.getByLabel("Teks resep").fill(PASTE);
      await p.getByRole("button", { name: "Rapikan resep" }).click();
      await p.getByRole("button", { name: "Ubah teks tempelan" }).waitFor();
    },
  },
  "resep-tanpa-hasil": {
    path: "/resep",
    run: async (p) => {
      await p.getByRole("searchbox", { name: "Cari resep" }).fill("zzzz");
    },
  },
};

const [base, out, ...picked] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const wanted = (process.env.VIEWPORTS ?? Object.keys(VIEWPORTS).join(",")).split(",");
const names = picked.length ? picked : Object.keys(STATES);
const browser = await chromium.launch();
for (const vp of wanted) {
  const [width, height] = VIEWPORTS[vp];
  const ctx = await browser.newContext({ viewport: { width, height }, locale: "id-ID", timezoneId: "Asia/Makassar" });
  for (const name of names) {
    const state = STATES[name];
    const page = await ctx.newPage();
    await fixSkyClock(page);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
    let result;
    try {
      await page.goto(base + state.path, { waitUntil: "networkidle" });
      await state.run(page);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/${name}--${vp}.png`, fullPage: state.fullPage ?? false, caret: "initial" });
      const { axe, sky } = await checkPage(page);
      result = `errors=${errors.length}${errors.length ? " [" + errors.slice(0, 2).join(" || ") + "]" : ""} axe=${axe || "ok"}${sky ? ` sky=${sky}` : ""}`;
    } catch (e) {
      result = `FAILED ${e.message.split("\n")[0]}`;
    }
    console.log(`${name} @${vp}: ${result}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
