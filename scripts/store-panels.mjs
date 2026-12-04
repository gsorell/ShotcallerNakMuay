// ===========================================================================
// Captioned store screenshots ("panels") for the App Store and Google Play.
// ---------------------------------------------------------------------------
// store-shots.mjs captures the bare app screens. Those are accurate but read
// as raw captures next to other listings: no headline says what each screen
// is for, the app's own logo banner repeats the icon on every image, and the
// timer screen - the hero - is half empty below the callout.
//
// This puts each capture into a panel: the brand gradient, a headline, and the
// screen in a phone frame that runs off the bottom edge. The overflow is the
// point - it keeps the top of each screen, where everything happens, at a size
// you can read in a store carousel, and drops the empty bottom of the timer.
// The hero also carries a speech bubble repeating the callout on its screen,
// because nothing else on a listing says the app talks.
//
// Chrome renders it, as app-store-header.mjs does, so the type is real type and
// a missing webfont fails loudly instead of falling back silently.
//
// Run:  npm run dev   (only for the captures)
//       SHOT_OUT=assets-src/store/raw node scripts/store-shots.mjs
//       node scripts/store-panels.mjs
//
// Input:  assets-src/store/raw/<profile>/<nn>-<name>.png (+ 01-callout.json)
// Output: assets-src/store/panels/<profile>/<nn>-<name>.png, same pixel size
//         as the input, so each folder uploads to the slot its name gives.
//         Both gitignored with the rest of assets-src/store/.
// ===========================================================================

import { chromium } from "playwright-core";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve();
const RAW = path.join(root, process.env.PANEL_IN ?? "assets-src/store/raw");
const OUT = path.join(root, process.env.PANEL_OUT ?? "assets-src/store/panels");
const GROUND = path.join(root, "public/assets/hero_mobile.webp");

// Straight from :root in public/home.html, so the panels sit with the site.
const PALETTE = {
  bg: "#0c0710",
  accent: "#ff5fb0",
  heading: "#f4eef6",
  body: "#cbbfd2",
};

// In store order. `raw` names the capture; numbering is re-done here, so the
// order is this list and nothing else. Copy follows docs/STORE_LISTING.md -
// change a number there, change it here.
const PANELS = [
  {
    raw: "callout",
    kicker: "Muay Thai \u00b7 Kickboxing \u00b7 Boxing",
    head: "It calls the shots.",
    tail: "You throw them.",
    sub: "A round timer that calls combos out loud. Hands up, eyes off the screen.",
    bubble: true,
  },
  {
    raw: "styles",
    kicker: "Pick one or stack them",
    head: "18 fighting",
    tail: "styles.",
    sub: "Muay Mat, Muay Khao, Dutch kickboxing, boxing. Each one calls its own techniques.",
  },
  {
    raw: "roadmap",
    kicker: "New to Muay Thai?",
    head: "Start from",
    tail: "zero.",
    sub: "Ten guided levels, from your first jab to full combinations.",
  },
  {
    raw: "lesson",
    kicker: "Technique library",
    head: "Know what",
    tail: "you're throwing.",
    sub: "How to throw it, what it's for, and the mistakes that make it miss.",
  },
  {
    raw: "learn",
    kicker: "35 techniques \u00b7 48 combinations",
    head: "Learn it.",
    tail: "Then drill it.",
    sub: "Punches, kicks, knees, elbows and defence, strung together the way the path trains them.",
  },
  {
    raw: "logs",
    kicker: "Free to start \u00b7 No account \u00b7 No ads",
    head: "Every round",
    tail: "counts.",
    sub: "Every session logged, with streaks to keep and charms to earn.",
  },
];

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

/**
 * Where the app's own logo banner ends. The banner is near-black; the screen
 * under it is the purple gradient. Measured, not hard-coded, because the
 * banner's height depends on the viewport the capture was taken at.
 */
async function headerBottom(file) {
  const { data, info } = await sharp(file)
    .extract({ left: 0, top: 0, width: 24, height: 600 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const lum = (y) => {
    let sum = 0;
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * info.channels;
      sum += data[i] + data[i + 1] + data[i + 2];
    }
    return sum / info.width / 3;
  };
  const dark = lum(4);
  for (let y = 40; y < info.height; y++) {
    if (lum(y) > dark + 18) return y;
  }
  throw new Error(`Could not find the end of the app header in ${file}`);
}

const FONTS = `
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=IBM+Plex+Mono:wght@500&family=Public+Sans:wght@500;600&display=block">`;

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const SPEAKER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>`;

function html({ ground, screen, screenAspect, panel, callout }) {
  // Everything in vw/vh so the 9:16 Play canvas and the 9:19.5 iPhone canvas
  // share one layout. The phone is sized by width; its height follows the
  // screen, and whatever does not fit is cut off by the canvas edge.
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100vw; height: 100vh; overflow: hidden; }
body { background: ${PALETTE.bg}; -webkit-font-smoothing: antialiased; position: relative; }
.ground { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.scrim { position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(12,7,16,0.72) 0%, rgba(12,7,16,0.35) 38%, rgba(12,7,16,0.15) 100%); }
.copy { position: absolute; left: 7vw; right: 7vw; top: 5.2vh; text-align: center; }
.kicker { font-family: 'IBM Plex Mono', monospace; font-weight: 500; font-size: min(3.1vw, 1.5vh);
  letter-spacing: 0.14em; white-space: nowrap; text-transform: uppercase; color: ${PALETTE.accent}; }
.head { font-family: 'Anton', sans-serif; font-size: min(11.2vw, 5.6vh); line-height: 1.04;
  text-transform: uppercase; color: ${PALETTE.heading}; margin-top: 1.6vh; letter-spacing: 0.005em; }
.head em { font-style: normal; color: ${PALETTE.accent}; display: block; }
.sub { font-family: 'Public Sans', sans-serif; font-weight: 500; font-size: min(3.9vw, 1.9vh);
  line-height: 1.42; color: ${PALETTE.body}; margin: 1.8vh auto 0; max-width: 84vw; }
.phone { position: absolute; left: 50%; transform: translateX(-50%); width: 78vw;
  top: var(--phone-top); aspect-ratio: ${screenAspect};
  padding: 2.2vw; border-radius: 9.5vw; background: #120c18;
  box-shadow: 0 0 0 0.45vw #3a2c48, 0 0 0 0.8vw #0a060d, 0 3vh 8vh rgba(0,0,0,0.6), 0 0 9vw rgba(255,95,176,0.28); }
.phone img { display: block; width: 100%; height: 100%; border-radius: 7.5vw; object-fit: cover; object-position: top; }
.bubble { position: absolute; left: 50%; top: var(--bubble-top); z-index: 2;
  display: flex; align-items: center; gap: 2.4vw; 
  padding: 2.6vw 4.4vw 2.6vw 3.6vw; border-radius: 6vw 6vw 1.2vw 6vw;
  background: ${PALETTE.accent}; color: #1a0712; transform: translateX(-50%) rotate(-3deg); white-space: nowrap;
  box-shadow: 0 2vh 5vh rgba(0,0,0,0.5), 0 0 6vw rgba(255,95,176,0.55); }
.bubble svg { width: 7.4vw; height: 7.4vw; flex: none; }
.bubble span { font-family: 'Anton', sans-serif; font-size: var(--bubble-size); line-height: 1.08; text-transform: uppercase; }
</style></head><body>
<img class="ground" src="${ground}" alt="">
<div class="scrim"></div>
<div class="copy">
  <div class="kicker">${esc(panel.kicker)}</div>
  <div class="head">${esc(panel.head)} <em>${esc(panel.tail)}</em></div>
  <div class="sub">${esc(panel.sub)}</div>
</div>
<div class="phone"><img src="${screen}" alt=""></div>
${callout ? `<div class="bubble">${SPEAKER}<span>\u201c${esc(callout)}!\u201d</span></div>` : ""}
</body></html>`;
}

const SCALE = 2;

async function main() {
  const groundBuf = await sharp(GROUND).jpeg({ quality: 95 }).toBuffer();
  const ground = `data:image/jpeg;base64,${groundBuf.toString("base64")}`;

  const profiles = (await fs.readdir(RAW, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  if (!profiles.length) throw new Error(`No captures under ${RAW}. Run store-shots.mjs first.`);

  const browser = await chromium.launch({ executablePath: await findChrome() });
  let made = 0;
  try {
    for (const profile of profiles) {
      const inDir = path.join(RAW, profile);
      const outDir = path.join(OUT, profile);
      await fs.mkdir(outDir, { recursive: true });
      const files = await fs.readdir(inDir);

      for (const [i, panel] of PANELS.entries()) {
        const rawName = files.find((f) => f.endsWith(`-${panel.raw}.png`));
        if (!rawName) {
          console.error(`  ${profile} ${panel.raw}: no capture, skipped`);
          continue;
        }
        const rawFile = path.join(inDir, rawName);
        const { width: w, height: h } = await sharp(rawFile).metadata();

        const top = await headerBottom(rawFile);
        const screenBuf = await sharp(rawFile)
          .extract({ left: 0, top, width: w, height: h - top })
          .png()
          .toBuffer();
        const screen = `data:image/png;base64,${screenBuf.toString("base64")}`;

        let callout = null;
        let controls = 0.6;
        if (panel.bubble) {
          const meta = JSON.parse(await fs.readFile(rawFile.replace(/\.png$/, ".json"), "utf8"));
          callout = meta.callout;
          // Fraction of the cropped screen at which the controls end.
          controls = ((meta.controlsBottom ?? 0.6) * h - top) / (h - top);
        }

        const page = await browser.newPage({
          viewport: { width: Math.round(w / SCALE), height: Math.round(h / SCALE) },
          deviceScaleFactor: SCALE,
        });
        await page.setContent(
          html({ ground, screen, screenAspect: `${w} / ${h - top}`, panel, callout }),
          { waitUntil: "load" }
        );
        await page.evaluate(() => document.fonts.ready);
        const got = await page.evaluate(() => ({
          anton: document.fonts.check('400 40px "Anton"'),
          mono: document.fonts.check('500 16px "IBM Plex Mono"'),
          sans: document.fonts.check('500 16px "Public Sans"'),
        }));
        const missing = Object.entries(got).filter(([, ok]) => !ok).map(([k]) => k);
        if (missing.length) throw new Error(`Webfonts did not load: ${missing.join(", ")}.`);

        // Phone starts just under the copy, wherever the copy ended up; the
        // bubble's type shrinks until the combo fits on one line.
        await page.evaluate((controls) => {
          const copy = document.querySelector(".copy").getBoundingClientRect();
          // A common floor keeps the phones level across the set whether a
          // subhead took one line or two.
          const phoneTop = Math.max(copy.bottom + window.innerHeight * 0.035, window.innerHeight * 0.3);
          document.body.style.setProperty("--phone-top", `${phoneTop}px`);
          // The bubble sits in the empty lower half of the timer screen, under
          // the buttons, so it never covers the clock or the callout itself.
          const img = document.querySelector(".phone img").getBoundingClientRect();
          document.body.style.setProperty("--bubble-top", `${img.top + img.height * controls + window.innerHeight * 0.03}px`);
          const span = document.querySelector(".bubble span");
          if (!span) return;
          let size = window.innerWidth * 0.1;
          const lh = () => parseFloat(getComputedStyle(span).lineHeight);
          do {
            document.body.style.setProperty("--bubble-size", `${size}px`);
            size *= 0.94;
          } while (document.querySelector(".bubble").getBoundingClientRect().width > window.innerWidth * 0.84 && size > 10);
        }, controls);

        // The screen has to stay big enough to read in a carousel: if the copy
        // wrapped long, fail rather than ship a panel that is mostly words.
        const phoneTop = await page.evaluate(() => document.querySelector(".phone").getBoundingClientRect().top);
        if (phoneTop > (h / SCALE) * 0.42) {
          throw new Error(`${profile} ${panel.raw}: copy runs to ${Math.round((phoneTop / (h / SCALE)) * 100)}% of the panel. Shorten it.`);
        }

        const out = path.join(outDir, `${String(i + 1).padStart(2, "0")}-${panel.raw}.png`);
        await page.screenshot({ path: out, type: "png" });
        await page.close();

        const meta = await sharp(out).metadata();
        if (meta.width !== w || meta.height !== h) {
          throw new Error(`${out} is ${meta.width}x${meta.height}, wanted ${w}x${h}.`);
        }
        console.log(`  ${profile.padEnd(26)} ${panel.raw.padEnd(8)} ${w}x${h}  ${path.relative(root, out)}`);
        made++;
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${made} panels written under ${path.relative(root, OUT)}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
