// ===========================================================================
// Social week — renders one week of posts and the page they are approved on.
// ---------------------------------------------------------------------------
// docs/SOCIAL_PLAN.md is the schedule; docs/SOCIAL_VOICE.md is the voice.
// A week lives in assets-src/social/weeks/<first day>/posts.json. Each post is
// either an existing card (technique/mistake cards from social-cards.mjs) or
// one of three cards drawn here:
//
//   feature  kicker, headline, one line, and a real app screen in a phone frame
//   text     one statement and a short paragraph (honesty, build in public)
//   recipe   a session to try tonight, as the settings that make it
//
// Same palette and type as social-cards.mjs and the blog. Chrome renders the
// text and is asked whether the webfonts loaded; a card that fell back to a
// system font is an error, not a warning.
//
// Run:  npm run social:week -- 2026-12-01
// Out:  assets-src/social/weeks/<week>/<nn>-<slug>.png and review.html
// ===========================================================================

import { chromium } from "playwright-core";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve();
const week = process.argv[2];
if (!week) throw new Error("usage: npm run social:week -- <yyyy-mm-dd>");
const dir = path.join(root, "assets-src/social/weeks", week);
const posts = JSON.parse(await fs.readFile(path.join(dir, "posts.json"), "utf8"));

const W = 1080;
const H = 1350;
const C = {
  bg: "#0c0710", accent: "#ff5fb0", cold: "#7cc7f2", heading: "#f4eef6",
  text: "#c7b8d1", muted: "#9d8fa9", edge: "#3d2d54", panel: "#16101f",
};
const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// *word* in a headline is the accent colour.
const accent = (s) => esc(s).replace(/\*([\s\S]+?)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");

async function screen(spec, width) {
  let img = sharp(path.join(root, spec.src));
  const meta = await img.metadata();
  if (spec.crop) {
    const [top, bottom] = spec.crop;
    img = img.extract({ left: 0, top, width: meta.width, height: Math.min(bottom, meta.height) - top });
  }
  const buf = await img.resize({ width }).png().toBuffer();
  return `data:image/png;base64,${buf.toString("base64")}`;
}

const shell = (body, extra = "") => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=IBM+Plex+Mono:wght@500&family=Public+Sans:wght@500;600;800&display=block">
<style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
  body{position:relative;font-family:'Public Sans',sans-serif;color:${C.heading};
    background:radial-gradient(900px 700px at 80% 90%, #3a1238 0%, rgba(12,7,16,0) 70%),${C.bg}}
  .kicker{position:absolute;left:84px;top:96px;font:500 26px 'IBM Plex Mono',monospace;letter-spacing:.24em;color:${C.accent};text-transform:uppercase}
  h1{position:absolute;left:80px;top:150px;margin:0;font:400 var(--hs,120px)/0.98 Anton,sans-serif;text-transform:uppercase;width:var(--hw,920px)}
  h1 em{font-style:normal;color:${C.accent}}
  .foot{position:absolute;left:84px;bottom:76px;font:600 26px 'Public Sans',sans-serif;color:${C.muted};line-height:1.35}
  .foot b{color:${C.heading};font-weight:600}
  .bar{position:absolute;left:0;right:0;bottom:0;height:8px;background:${C.accent}}
  ${extra}
</style></head><body>${body}
<div class="foot"><b>Shot Caller</b><br>shotcallermuaythai.app</div><div class="bar"></div></body></html>`;

async function featureHtml(p) {
  const img = await screen(p.screen, 520);
  return shell(
    `<div class="kicker">${esc(p.kicker)}</div>
     <h1 style="--hs:${p.headlineSize ?? 112}px;--hw:${p.headlineWidth ?? 560}px">${accent(p.headline)}</h1>
     <div class="sub">${esc(p.sub)}</div>
     <div class="phone"><img src="${img}"></div>`,
    `.sub{position:absolute;left:84px;top:${p.subTop ?? 640}px;width:360px;font:500 34px/1.38 'Public Sans',sans-serif;color:${C.text}}
     .phone{position:absolute;right:64px;bottom:0;width:520px;max-height:${p.phoneHeight ?? 760}px;border-radius:44px 44px 0 0;overflow:hidden;
       border:3px solid ${C.edge};border-bottom:0;box-shadow:0 0 120px rgba(255,95,176,.22)}
     .phone img{display:block;width:100%}`
  );
}

function textHtml(p) {
  return shell(
    `<div class="kicker">${esc(p.kicker)}</div>
     <h1 style="--hs:${p.headlineSize ?? 128}px">${accent(p.headline)}</h1>
     <div class="sub">${esc(p.sub)}</div>`,
    `.sub{position:absolute;left:84px;top:${p.subTop ?? 760}px;width:880px;font:500 40px/1.4 'Public Sans',sans-serif;color:${C.text}}`
  );
}

function recipeHtml(p) {
  const rows = p.rows.map(([k, v]) => `<div class="row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
  return shell(
    `<div class="kicker">${esc(p.kicker)}</div>
     <h1 style="--hs:${p.headlineSize ?? 112}px">${accent(p.headline)}</h1>
     <div class="rows">${rows}</div>`,
    `.rows{position:absolute;left:84px;right:84px;top:${p.rowsTop ?? 500}px;border-top:2px solid ${C.edge}}
     .row{display:flex;justify-content:space-between;gap:40px;padding:26px 0;border-bottom:2px solid ${C.edge};font:500 34px 'Public Sans',sans-serif;color:${C.muted}}
     .row b{color:${C.heading};font-weight:600;text-align:right}`
  );
}

const exe = await (async () => {
  for (const c of CHROME) { try { await fs.access(c); return c; } catch {} }
  throw new Error("Chrome not found");
})();
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });

for (const [i, p] of posts.entries()) {
  const out = `${String(i + 1).padStart(2, "0")}-${p.slug}.png`;
  p.file = out;
  if (p.card) {
    await fs.copyFile(path.join(root, p.card), path.join(dir, out));
  } else {
    const html = p.type === "feature" ? await featureHtml(p) : p.type === "text" ? textHtml(p) : recipeHtml(p);
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const ok = await page.evaluate(() =>
      ["400 100px Anton", "500 20px 'IBM Plex Mono'", "500 20px 'Public Sans'"].every((f) => document.fonts.check(f))
    );
    if (!ok) throw new Error(`${p.slug}: a webfont did not load`);
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll("h1,.sub,.rows")].some((e) => e.getBoundingClientRect().bottom > 1350 - 170)
    );
    if (overflow) console.warn(`[social-week] ${p.slug}: text runs into the footer`);
    await page.screenshot({ path: path.join(dir, out) });
  }
  console.log(`[social-week] ${out}`);
}
await browser.close();

// ---------------------------------------------------------------- review page
const cohortColour = { Hobbyist: "#7cc7f2", Athlete: "#ff5fb0", Coach: "#f5b544", All: "#b9a8c9" };
const cards = posts.map((p, i) => `
  <article class="post" id="p${i + 1}">
    <img src="${p.file}" alt="" loading="lazy" width="1080" height="1350">
    <div class="meta">
      <div class="when">${esc(p.day)} · ${esc(p.date)}</div>
      <div class="tags"><span class="tag" style="--c:${cohortColour[p.cohort] ?? "#999"}">${esc(p.cohort)}</span><span class="tag">${esc(p.pillar)}</span></div>
      ${p.note ? `<p class="note">${esc(p.note)}</p>` : ""}
      <pre class="caption">${esc(p.caption)}</pre>
    </div>
  </article>`).join("");

await fs.writeFile(path.join(dir, "review.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Social Week ${esc(week)}</title>
<style>
  :root{--bg:#0c0710;--panel:#16101f;--edge:#2e2240;--ink:#f4eef6;--text:#c7b8d1;--muted:#9d8fa9}
  @media (prefers-color-scheme: light){:root:not([data-theme="dark"]){--bg:#f7f3f9;--panel:#fff;--edge:#e3d9ea;--ink:#1d1424;--text:#3b2f45;--muted:#6d6079}}
  :root[data-theme="light"]{--bg:#f7f3f9;--panel:#fff;--edge:#e3d9ea;--ink:#1d1424;--text:#3b2f45;--muted:#6d6079}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 system-ui,-apple-system,Segoe UI,sans-serif}
  header{max-width:1100px;margin:0 auto;padding:40px 16px 8px} h1{color:var(--ink);margin:0 0 6px;font-size:28px}
  header p{margin:0;color:var(--muted)} main{max-width:1100px;margin:0 auto;padding:16px;display:grid;gap:20px}
  .post{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:24px;background:var(--panel);border:1px solid var(--edge);border-radius:16px;padding:20px}
  .post img{width:100%;height:auto;border-radius:10px;display:block}
  .when{color:var(--ink);font-weight:700;font-size:18px} .tags{display:flex;gap:8px;margin:8px 0 12px;flex-wrap:wrap}
  .tag{font-size:12px;letter-spacing:.06em;text-transform:uppercase;border:1px solid var(--c,var(--edge));color:var(--c,var(--muted));border-radius:999px;padding:3px 10px}
  .note{margin:0 0 12px;padding:10px 12px;border-left:3px solid #f5b544;background:rgba(245,181,68,.08);color:var(--ink)}
  .caption{white-space:pre-wrap;font:15px/1.55 system-ui,-apple-system,Segoe UI,sans-serif;margin:0;color:var(--ink)}
  @media (max-width:700px){.post{grid-template-columns:1fr}}
</style></head><body>
<header><h1>Week of ${esc(posts[0].date)} – ${esc(posts.at(-1).date)}</h1>
<p>${posts.length} posts for Instagram and Facebook. Each goes out at 6:30 pm Eastern on its day once the week is approved.</p></header>
<main>${cards}</main></body></html>`);
console.log(`[social-week] review.html`);
