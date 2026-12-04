// ===========================================================================
// The Google Play feature graphic (1024x500).
// ---------------------------------------------------------------------------
// The one on the listing predated the rebrand and still read "Nak Muay Shot
// Caller - meet your new virtual padholder". This rebuilds it from the same
// parts as the App Store header (app-store-header.mjs): the hero gradient, the
// SVG lockup, the site's tagline.
//
// Play crops this graphic in some placements and lays a play button over its
// centre when there is a promo video, so everything sits in the middle band
// with generous margins.
//
// Rendered at 2x and downsampled, so the type is sharper than a 1x capture.
//
// Run:    node scripts/play-feature-graphic.mjs
// Output: assets-src/store/play-feature-graphic/feature-1024x500.png
//         (gitignored with the rest of assets-src/store/)
// ===========================================================================

import { chromium } from "playwright-core";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve();
const W = 1024;
const H = 500;
const SCALE = 2;

const OUTDIR = path.join(root, "assets-src/store/play-feature-graphic");
const GROUND = path.join(root, "public/assets/hero_desktop.webp");
const LOGO = path.join(root, "public/assets/logo-shotcaller.svg");

// Straight from :root in public/home.html.
const PALETTE = { bg: "#0c0710", accent: "#ff5fb0", heading: "#f4eef6" };

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

async function findChrome() {
  for (const p of CHROME) {
    try {
      await fs.access(p);
      return p;
    } catch {
      /* next */
    }
  }
  throw new Error(`No Chrome found. Looked in:\n  ${CHROME.join("\n  ")}`);
}

const FONTS = `
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=IBM+Plex+Mono:wght@500&display=block">`;

function html(ground, logo) {
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100vw; height: 100vh; overflow: hidden; }
body { background: ${PALETTE.bg}; -webkit-font-smoothing: antialiased; position: relative; }
.ground { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.scrim { position: absolute; inset: 0;
  background: radial-gradient(ellipse 75% 70% at 50% 50%, rgba(12,7,16,0.10) 0%, rgba(12,7,16,0.62) 100%); }
.card { position: relative; height: 100%; display: flex; flex-direction: column;
  align-items: center; justify-content: center; text-align: center; }
.kicker { font-family: 'IBM Plex Mono', monospace; font-weight: 500; font-size: 4.2vh;
  letter-spacing: 0.22em; text-transform: uppercase; color: ${PALETTE.accent}; }
.logo { height: 30vh; margin: 5vh 0 5.5vh; display: block; }
.tagline { font-family: 'Anton', sans-serif; font-size: 9vh; line-height: 1;
  letter-spacing: 0.01em; color: ${PALETTE.heading}; white-space: nowrap; }
.tagline em { font-style: normal; color: ${PALETTE.accent}; }
</style></head><body>
<img class="ground" src="${ground}" alt="">
<div class="scrim"></div>
<div class="card">
  <div class="kicker">Muay Thai \u00b7 Kickboxing \u00b7 Boxing</div>
  <img class="logo" src="${logo}" alt="">
  <div class="tagline">Someone in your corner, <em>calling the shots.</em></div>
</div>
</body></html>`;
}

const groundBuf = await sharp(GROUND).jpeg({ quality: 95 }).toBuffer();
const ground = `data:image/jpeg;base64,${groundBuf.toString("base64")}`;
const logo = `data:image/svg+xml;base64,${(await fs.readFile(LOGO)).toString("base64")}`;

await fs.mkdir(OUTDIR, { recursive: true });
const browser = await chromium.launch({ executablePath: await findChrome() });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  await page.setContent(html(ground, logo), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(
    () => document.fonts.check('400 52px "Anton"') && document.fonts.check('500 20px "IBM Plex Mono"')
  );
  if (!ok) throw new Error("Webfonts did not load. Check the network and re-run.");

  const widest = await page.evaluate(() =>
    Math.max(...[".kicker", ".logo", ".tagline"].map((s) => document.querySelector(s).getBoundingClientRect().width))
  );
  if (widest > W * 0.86) throw new Error(`Content is ${Math.round(widest)}px wide on a ${W}px canvas.`);

  const big = await page.screenshot({ type: "png" });
  const out = path.join(OUTDIR, `feature-${W}x${H}.png`);
  await sharp(big).resize(W, H).png().toFile(out);
  console.log(`Wrote ${path.relative(root, out)} - ${W}x${H}`);
} finally {
  await browser.close();
}
