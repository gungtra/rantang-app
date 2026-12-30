// Shared QA checks for shoot.mjs and shoot-states.mjs: axe (WCAG 2.0/2.1 A + AA) and the contrast of
// text placed directly on the kitchen sky, measured against the real pixels behind it.
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

export const VIEWPORTS = { hp: [390, 844], "tablet-portrait": [820, 1180], "tablet-landscape": [1180, 820], desktop: [1440, 900] };

/** SKY_AT=21:00 fixes the browser clock (WITA, today) so the kitchen sky shows that phase. */
export async function fixSkyClock(page) {
  if (!process.env.SKY_AT) return;
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Makassar" });
  await page.clock.setFixedTime(new Date(`${day}T${process.env.SKY_AT}:00+08:00`));
}

/** WCAG contrast of two linear-light luminances. */
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const lum = ([r, g, b]) => {
  const ch = (c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};

/**
 * Text placed directly on the kitchen sky: every visible element with its own text and no surface
 * (solid or glass background, backdrop blur, gradient) between it and the [data-sky] root. Marks them
 * with data-sky-check and returns what skyContrast() needs. null when the page has no sky, [] when a modal
 * dialog is open.
 */
export async function markBareSkyText(page) {
  if ((await page.locator("[data-sky]").count()) === 0) return null;
  // A modal dialog makes the page behind it inert under a dimming backdrop: nothing there is meant to be read.
  if (await page.evaluate(() => document.querySelector("dialog:modal") !== null)) return [];
  return page.$$eval("[data-sky] *", (els) => {
    const surface = (el) => {
      const cs = getComputedStyle(el);
      const alpha = cs.backgroundColor.match(/rgba?\(([^)]+)\)/)?.[1].split(/[ ,/]+/)[3];
      return (alpha === undefined ? cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent" : Number(alpha) > 0.4) || (cs.backdropFilter && cs.backdropFilter !== "none") || cs.backgroundImage !== "none";
    };
    const out = [];
    for (const el of els) {
      const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!ownText || el.closest("dialog, [aria-hidden='true'], svg")) continue;
      const box = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (box.width <= 2 || box.height <= 2 || cs.visibility !== "visible" || Number(cs.opacity) === 0) continue;
      let bare = true;
      for (let a = el; a && !a.hasAttribute("data-sky"); a = a.parentElement) {
        if (surface(a)) {
          bare = false;
          break;
        }
      }
      if (!bare) continue;
      const i = out.length;
      el.setAttribute("data-sky-check", String(i));
      const size = parseFloat(cs.fontSize);
      out.push({ i, text: el.textContent.trim().slice(0, 24), color: cs.color, large: size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700) });
    }
    return out;
  });
}

/** The viewport rectangle covered by an element's own text, or null when it is off screen. */
function textClip(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
  if (rects.length === 0) return null;
  const left = Math.max(0, Math.min(...rects.map((r) => r.left)));
  const top = Math.max(0, Math.min(...rects.map((r) => r.top)));
  const right = Math.min(window.innerWidth, Math.max(...rects.map((r) => r.right)));
  const bottom = Math.min(window.innerHeight, Math.max(...rects.map((r) => r.bottom)));
  return right - left >= 2 && bottom - top >= 2 ? { x: left, y: top, width: right - left, height: bottom - top } : null;
}

/**
 * Contrast of the marked on-sky text against what is really behind it: hides the text, photographs
 * each element (sky, clouds, stars, sun) and compares the text colour with those pixels at the 5th
 * percentile, so a single twinkling star does not fail a heading. "ok" or the failures.
 */
export async function skyContrast(page, items) {
  if (items.length === 0) return "ok";
  await page.addStyleTag({ content: "[data-sky-check], [data-sky-check] * { color: transparent !important; fill: transparent !important; stroke: transparent !important; }" });
  const { default: sharp } = await import("sharp");
  const fails = [];
  for (const it of items) {
    const rgb = it.color.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
    const textLum = lum(rgb);
    // Centre the element (away from the fixed bottom bar), let the page settle (the new frame painted,
    // lazy images that change the layout loaded), then photograph only the area its text covers. If the
    // text moved while it was being photographed, measure again.
    const sel = `[data-sky-check="${it.i}"]`;
    await page.$eval(sel, (el) => el.scrollIntoView({ block: "center" }));
    let shot = null;
    for (let attempt = 0; attempt < 3 && !shot; attempt++) {
      await page.evaluate(async () => {
        // Bounded: a lazy image outside the viewport never loads (Masak apa keeps revealing cards).
        const loaded = Promise.all([...document.images].filter((img) => !img.complete).map((img) => new Promise((r) => (img.addEventListener("load", r, { once: true }), img.addEventListener("error", r, { once: true })))));
        await Promise.race([loaded, new Promise((r) => setTimeout(r, 3000))]);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      const clip = await page.$eval(sel, textClip);
      if (!clip) break;
      const taken = await page.screenshot({ clip, animations: "disabled", caret: "initial" }).catch(() => null);
      const after = await page.$eval(sel, textClip);
      if (taken && after && Math.abs(after.x - clip.x) < 1 && Math.abs(after.y - clip.y) < 1) shot = taken;
    }
    if (!shot) continue;
    if (process.env.SKY_DEBUG) fs.writeFileSync(`${process.env.SKY_DEBUG}/${it.i}.png`, shot);
    const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
    const ratios = [];
    for (let p = 0; p < data.length; p += info.channels * 3) ratios.push(ratio(textLum, lum([data[p], data[p + 1], data[p + 2]])));
    ratios.sort((x, y) => x - y);
    const worst = ratios[Math.floor(ratios.length * 0.05)];
    if (worst < (it.large ? 3 : 4.5)) fails.push(`"${it.text}" ${worst.toFixed(2)}`);
  }
  return fails.length ? fails.join(", ") : "ok";
}

/**
 * axe and the sky check for the page as it is now. axe measures text against the body colour, not the
 * fixed sky layer behind it, so text placed directly on the sky is left to skyContrast(). Leaves that text
 * transparent: take screenshots before calling this. Returns { axe, sky } ("" when clean / no sky).
 */
export async function checkPage(page) {
  const bare = await markBareSkyText(page);
  const builder = () => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]);
  const all = await builder().disableRules(["color-contrast"]).analyze();
  const contrast = await (bare?.length ? builder().withRules(["color-contrast"]).exclude("[data-sky-check]") : builder().withRules(["color-contrast"])).analyze();
  const axe = [...all.violations, ...contrast.violations]
    .map((v) => `${v.id}(${v.impact})x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`)
    .join("; ");
  const sky = bare ? await skyContrast(page, bare) : "";
  return { axe, sky };
}
