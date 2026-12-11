import fs from 'fs';
import path from 'path';

const outDir = path.resolve('public/blog');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

const baseStyle = `
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=IBM+Plex+Mono:wght@400;500;600&family=Public+Sans:wght@400;500;600;800&display=swap">
    <style>
        /* ===================================================================
           Palette taken from the technique sheets themselves. The silhouettes
           are hot pink on transparent, so the ground has to stay dark for them
           to glow; every neutral carries a violet bias rather than sitting on
           a flat grey, which is what keeps the pink from looking pasted on.
           Deliberately single-theme - this is the app's world, not a document.
           =================================================================== */
        :root {
            --bg: #0c0710;
            --card-bg: #16101f;
            --panel-2: #1e1629;
            --card-border: #2e2240;
            --edge-2: #3d2d54;
            --accent: #ff5fb0;
            --accent-hover: #ff8ac6;
            --cold: #7cc7f2;
            --heading: #f4eef6;
            --text: #c7b8d1;
            --muted: #9d8fa9;
            --dim: #6d6079;

            /* Anton ships one weight (400). Never ask for a heavier one - the
               browser synthesises a faux-bold and the condensed face smears. */
            --display: 'Anton', Impact, 'Arial Narrow Bold', sans-serif;
            --body: 'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
            --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        }
        * { box-sizing: border-box; }
        body {
            font-family: var(--body);
            line-height: 1.7;
            background-color: var(--bg);
            color: var(--text);
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
        }
        :focus-visible { outline: 2px solid var(--cold); outline-offset: 2px; }

        .navbar {
            background-color: #0a0510;
            height: 94px;
            display: flex;
            align-items: stretch;
            justify-content: center;
            border-bottom: 1px solid var(--card-border);
            padding: env(safe-area-inset-top) 0 0 0;
            position: sticky;
            top: 0;
            z-index: 100;
        }
        .navbar .logo {
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
            box-sizing: border-box;
            border: none;
            background: transparent;
            text-decoration: none;
            padding: 8px 12px;
        }
        .navbar img {
            height: 100%;
            max-height: 66px;
            width: auto;
            object-fit: contain;
            user-select: none;
            -webkit-user-drag: none;
        }

        /* Wide enough for the index grid; the article container centres itself
           at 720px inside it, so widening this does not widen running text.
           (The old 980px silently clamped .container--wide, which is 1120.) */
        .page-wrapper {
            max-width: 1160px;
            margin: 40px auto;
            padding: 20px;
            min-height: calc(100vh - 94px - 140px);
            display: flex;
            flex-direction: column;
        }

        /* Flat. The article sits directly on the ink ground; panels are for
           things that are genuinely set apart, not for the page itself. */
        .container {
            width: 100%;
            max-width: 720px;
            margin: 0 auto;
            background: none;
            border: 0;
            border-radius: 0;
            box-shadow: none;
            padding: 0;
        }
        .container--wide { max-width: 1120px; }

        /* ------------------------------------------------------------ type */
        h1, h2, h3 {
            color: var(--heading);
            font-family: var(--display);
            font-weight: 400;
            letter-spacing: 0.005em;
            text-wrap: balance;
            margin-top: 2em;
            margin-bottom: 0.7em;
        }
        h1 {
            font-size: clamp(2.1rem, 5.4vw, 3.05rem);
            line-height: 1;
            margin-top: 0;
            margin-bottom: 0.35em;
        }
        h2 {
            font-size: clamp(1.55rem, 3.4vw, 2rem);
            line-height: 1.06;
            border-bottom: 1px solid var(--card-border);
            padding-bottom: 12px;
        }
        h3 { font-size: 1.3rem; line-height: 1.15; }
        p { font-size: 1.115rem; margin-bottom: 1.5em; }
        ul { margin-bottom: 1.5em; font-size: 1.115rem; padding-left: 20px; }
        li { margin-bottom: 0.6em; }
        li::marker { color: var(--accent); }
        strong, .highlight { color: var(--heading); font-weight: 600; }

        a { color: var(--cold); text-decoration: none; font-weight: 500; transition: color 0.2s, border-color 0.2s; }
        a:hover { color: #a6dcf7; }
        /* Underline only links sitting in running prose - cards and nav are
           anchors too, and a rule on bare \`a\` puts a line under all of them. */
        p a, li a, td a {
            border-bottom: 1px solid rgba(124, 199, 242, 0.32);
        }
        p a:hover, li a:hover, td a:hover { border-bottom-color: var(--cold); }

        .meta {
            font-family: var(--mono);
            color: var(--dim);
            font-size: 0.82rem;
            letter-spacing: 0.04em;
            margin-bottom: 2.8em;
            display: flex;
            align-items: center;
            gap: 14px;
        }
        .meta strong { color: var(--muted); font-weight: 500; }

        /* The author mark is a real technique sheet held on its extension
           frame - square, like the figure boxes in the app's own shelf. */
        .author-avatar {
            width: 46px;
            height: 46px;
            border-radius: 3px;
            background: var(--card-bg);
            border: 1px solid var(--accent);
            flex: none;
            overflow: hidden;
            clip-path: inset(0);
        }
        .author-avatar img {
            display: block;
            height: 100%;
            width: 600%; /* 6 frames */
            max-width: none;
            /* -50% of a sheet six cells wide is three cells across, landing on frame 4 (LANDED_FRAME) */
            transform: translateX(-50%);
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin: 2.2em 0;
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-radius: 3px;
            overflow: hidden;
            font-size: 1.02rem;
        }
        th, td { padding: 13px 16px; border: 1px solid var(--card-border); text-align: left; }
        th {
            background: var(--panel-2);
            color: var(--muted);
            font-family: var(--mono);
            font-size: 0.74rem;
            font-weight: 500;
            letter-spacing: 0.12em;
            text-transform: uppercase;
        }

        /* --------------------------------------------------------- callout */
        .verdict {
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-left: 2px solid var(--accent);
            border-radius: 0 3px 3px 0;
            padding: 22px 24px;
            margin: 2.5em 0;
        }
        .verdict h3 {
            margin: 0 0 10px;
            font-family: var(--mono);
            font-weight: 500;
            font-size: 0.78rem;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--accent);
        }
        .verdict p:last-child { margin-bottom: 0; }

        /* ----------------------------------------------------- index chrome */
        .masthead {
            text-align: left;
            padding: 8px 0 34px;
            border-bottom: 1px solid var(--card-border);
            margin-bottom: 34px;
        }
        .masthead-kicker {
            display: inline-block;
            font-family: var(--mono);
            font-size: 0.72rem;
            font-weight: 500;
            letter-spacing: 0.2em;
            text-transform: uppercase;
            color: var(--accent);
            margin-bottom: 18px;
        }
        .masthead h1 {
            font-size: clamp(2.6rem, 7vw, 4.4rem);
            text-transform: uppercase;
            line-height: 0.94;
            margin: 0 0 16px;
        }
        .masthead h1 em { font-style: normal; color: var(--accent); }
        .masthead p { font-size: 1.1rem; color: var(--muted); max-width: 58ch; margin: 0; }

        .filter-bar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 40px; }
        .filter-pill {
            font-family: var(--mono);
            font-size: 0.74rem;
            font-weight: 500;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--text);
            background: transparent;
            border: 1px solid var(--edge-2);
            border-radius: 3px;
            padding: 9px 15px;
            cursor: pointer;
            transition: all 0.15s ease;
        }
        .filter-pill:hover { border-color: var(--accent); color: var(--accent); }
        .filter-pill.active { background: var(--accent); border-color: var(--accent); color: #180a12; }

        .category-chip {
            display: inline-block;
            /* The grid cards are column flex containers, which stretch a plain
               inline-block child to the full card width. The chip has a solid
               background, so that reads as a coloured bar rather than a tag. */
            align-self: flex-start;
            font-family: var(--mono);
            font-size: 0.66rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.11em;
            padding: 4px 9px;
            border-radius: 2px;
            margin-bottom: 14px;
            color: #12070f;
        }

        /* The lead story borrows the "selected" treatment from the app's own
           panes: neon edge, warmed ground. Everything else stays quiet. */
        .featured-card {
            display: block;
            background: #1a0f18;
            border: 1px solid var(--accent);
            border-radius: 3px;
            padding: 36px;
            margin-bottom: 40px;
            text-decoration: none !important;
            transition: background 0.2s ease, transform 0.2s ease;
        }
        .featured-card:hover { background: #22131f; transform: translateY(-2px); }
        .featured-label {
            display: block;
            font-family: var(--mono);
            font-size: 0.72rem;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.16em;
            color: var(--accent);
            margin-bottom: 16px;
        }
        .featured-card h2 { font-size: clamp(1.7rem, 3.6vw, 2.2rem); margin: 0 0 14px; border: none; padding: 0; }
        .featured-card p { font-size: 1.08rem; color: var(--text); margin-bottom: 18px; }

        .post-card {
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-radius: 3px;
            padding: 24px;
            margin-bottom: 20px;
            transition: border-color 0.2s ease, transform 0.2s ease, background 0.2s ease;
            display: block;
            text-decoration: none !important;
        }
        .post-card:hover { transform: translateY(-2px); border-color: var(--accent); background: var(--panel-2); }
        .post-card h2 {
            border: none;
            padding: 0;
            margin: 0 0 10px;
            font-size: 1.32rem;
            line-height: 1.1;
            color: var(--heading) !important;
        }
        .post-card p { margin: 0; font-size: 1rem; color: var(--muted); }

        .post-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; align-items: start; }
        .post-grid .post-card { margin-bottom: 0; display: flex; flex-direction: column; }

        .card-meta {
            font-family: var(--mono);
            color: var(--dim);
            font-size: 0.72rem;
            font-weight: 500;
            letter-spacing: 0.09em;
            text-transform: uppercase;
            margin-top: 16px;
        }
        .read-more {
            display: inline-flex;
            align-self: flex-start;
            align-items: center;
            gap: 6px;
            margin-top: 14px;
            font-family: var(--mono);
            font-size: 0.72rem;
            font-weight: 500;
            letter-spacing: 0.11em;
            text-transform: uppercase;
            color: var(--accent);
        }
        .post-card:hover .read-more, .featured-card:hover .read-more { color: var(--accent-hover); }

        /* --------------------------------------------------- article chrome */
        .back-link-top {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-family: var(--mono);
            font-size: 0.72rem;
            font-weight: 500;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--accent);
            margin-bottom: 28px;
        }
        .back-link-top:hover { color: var(--accent-hover); }
        .back-link {
            display: inline-block;
            margin-top: 4em;
            border-top: 1px solid var(--card-border);
            padding-top: 1.6em;
            width: 100%;
            text-align: left;
            font-family: var(--mono);
            font-size: 0.75rem;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: var(--accent);
        }

        .article-eyebrow { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
        .article-eyebrow .category-chip { margin-bottom: 0; }
        .read-time {
            font-family: var(--mono);
            font-size: 0.72rem;
            font-weight: 500;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--dim);
        }

        .post-nav { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 3em; padding-top: 2em; border-top: 1px solid var(--card-border); }
        .post-nav a {
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-radius: 3px;
            padding: 16px 18px;
            text-decoration: none !important;
            transition: border-color 0.2s ease, transform 0.2s ease;
        }
        .post-nav a:hover { border-color: var(--accent); transform: translateY(-2px); }
        .post-nav-label {
            display: block;
            font-family: var(--mono);
            font-size: 0.68rem;
            text-transform: uppercase;
            letter-spacing: 0.14em;
            color: var(--accent);
            font-weight: 500;
            margin-bottom: 8px;
        }
        .post-nav-title { color: var(--heading); font-family: var(--display); font-weight: 400; font-size: 1.05rem; line-height: 1.15; display: block; }
        .post-nav-next { text-align: right; }

        .related-section { margin-top: 3.4em; }
        .related-section h3 { border: none; padding: 0; margin: 0 0 0.2em; font-size: 1.5rem; }
        .related-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 18px; margin-top: 1.2em; }
        .related-grid .post-card { padding: 20px; margin-bottom: 0; }
        .related-grid .post-card h2 { font-size: 1.08rem; }

        /* ------------------------------------------------ app screenshots */
        /* Phone captures, so they are held to a phone's width rather than let
           loose across the column - a 720px-wide screenshot of a 420px screen
           reads as a mistake. */
        .shot { margin: 2.6em 0; }
        .shot img {
            display: block;
            width: 100%;
            max-width: 330px;
            /* REQUIRED alongside the width/height attributes. Those attributes
               are presentational hints, so without this the intrinsic height
               (1800px) wins and every screenshot renders stretched to 2.5x. */
            height: auto;
            margin: 0 auto;
            border: 1px solid var(--card-border);
            border-radius: 4px;
        }
        .shot figcaption {
            font-family: var(--mono);
            font-size: 0.72rem;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--dim);
            text-align: center;
            margin-top: 14px;
            line-height: 1.6;
        }
        .shot-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
        .shot-pair img { max-width: 100%; }
        @media (max-width: 520px) {
            .shot-pair { grid-template-columns: 1fr; }
        }

        /* ----------------------------------------------- photographs */
        /* Not a phone capture, so it is NOT held to .shot's 330px - a
           landscape photo clamped to a phone's width reads as a thumbnail.
           Full column, and allowed to bleed slightly wider than the 720px
           text measure on roomy screens because the subject is a crowd. */
        .photo { margin: 2.8em 0; }
        .photo img {
            display: block;
            width: 100%;
            height: auto;
            border: 1px solid var(--card-border);
            border-radius: 4px;
        }
        .photo figcaption {
            font-family: var(--mono);
            font-size: 0.72rem;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--dim);
            text-align: center;
            margin-top: 14px;
            line-height: 1.6;
        }
        @media (min-width: 900px) {
            .photo--wide { width: 860px; margin-left: -70px; margin-right: -70px; }
        }

        /* ------------------------------------------ technique figures */
        /* The app's own sprite sheets, run at the app's own tempo. Each sheet
           is 1536x256: six 256px cells laid out left to right. The <img> is
           sized to 600% of its cell so one cell fills the window, and the
           animation slides it by exactly its own width over six discrete
           steps - so every stop lands on a cell boundary. Sub-pixel drift
           here shows up as a sliver of the next frame down the edge, which is
           why this is a percentage of the image rather than a pixel count.
           SPRITE_FRAMES = 6 and the 1.15s period both mirror the app. */
        .figure-row {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 14px;
            margin: 2.6em 0;
        }
        .tfig {
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-radius: 3px;
            padding: 10px 10px 14px;
            text-align: center;
        }
        /* --ink is the per-sheet centring nudge, in percent of one cell. Five
           sheets frame their figure left of centre (see INK_CENTRE in
           techniqueSprites.ts) and this element is exactly one cell wide, so
           the number carries over unchanged from the app.
           It goes on the WINDOW, not on the image, and that is the whole
           trick: the clip is applied in this element's own coordinates and
           only then is the result moved, so the cell is never re-cropped.
           Sliding the image instead would drag 9.8% of the PREVIOUS frame in
           at the left edge - which is the sliver the app's own note warns
           about. The image keeps the transform property to itself for the
           frame-stepping animation, so the two never collide. */
        .tfig-cell {
            position: relative;
            width: 100%;
            aspect-ratio: 1 / 1;
            overflow: hidden;
            transform: translateX(var(--ink, 0%));
        }
        .tfig-cell img {
            position: absolute;
            top: 0;
            left: 0;
            height: 100%;
            width: 600%;      /* six frames */
            max-width: none;
            animation: sprite-run 1.15s steps(6) infinite;
        }
        /* -100% of the IMAGE is six cells across, so steps(6) stops on each. */
        @keyframes sprite-run {
            from { transform: translateX(0); }
            to   { transform: translateX(-100%); }
        }
        .tfig-name {
            display: block;
            font-family: var(--mono);
            font-size: 0.68rem;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--muted);
            margin-top: 8px;
            line-height: 1.4;
        }
        .tfig-num { color: var(--accent); }
        .figure-row-caption {
            font-family: var(--mono);
            font-size: 0.72rem;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--dim);
            text-align: center;
            margin: -1.4em 0 2.6em;
            line-height: 1.6;
        }
        @media (max-width: 560px) {
            .figure-row { grid-template-columns: repeat(2, 1fr); }
        }

        /* --------------------------------------- technique reference grid */
        /* The whole sheet library as a lookup table, for the one post that is
           a reference rather than an essay. The cells are the .tfig/.tfig-cell
           mechanics above, unchanged - one cell wide, 600% image, six discrete
           steps - which is what lets the reduced-motion rule at the bottom of
           this sheet keep holding the extension frame here too. What is new is
           the density, the per-card text, and the two toggles.
           It breaks the 720px reading column on purpose. Running prose wants a
           narrow measure; a table of figures wants to be scanned. */
        .ref-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 12px;
            margin: 1.6em 0 3em;
        }
        @media (min-width: 900px) {
            .ref-grid {
                width: 860px;
                margin-left: -70px;
                margin-right: -70px;
                grid-template-columns: repeat(4, 1fr);
            }
        }
        @media (max-width: 560px) {
            .ref-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
        }
        .ref-grid .tfig { padding: 8px 8px 13px; }
        .ref-thai {
            display: block;
            font-family: var(--mono);
            font-size: 0.63rem;
            letter-spacing: 0.07em;
            color: var(--dim);
            margin-top: 3px;
        }
        .ref-cue {
            display: block;
            font-size: 0.79rem;
            line-height: 1.5;
            color: var(--muted);
            text-align: left;
            margin-top: 9px;
            padding-top: 9px;
            border-top: 1px solid var(--card-border);
        }

        /* Southpaw. Every sheet was shot orthodox, so the mirror is a flip of
           the cell - and the centring nudge has to flip with it, because a
           figure sitting left of centre sits RIGHT of centre once mirrored.
           Order is what does that: the flip comes first, so the slide is taken
           in the mirrored frame and reverses for free. No second value needed.
           Same composition as .technique-sprite in the app, deliberately.
           It goes on the CELL rather than the image because the image is busy
           carrying the frame-stepping animation, and the two cannot share the
           transform property. */
        .ref-grid.is-southpaw .tfig-cell {
            transform: scaleX(-1) translateX(var(--ink, 0%));
        }
        /* Freeze holds LANDED_FRAME: -50% of a six-cell sheet is three cells
           across, so it stops on the fourth - the extension pose. Same number
           the reduced-motion rule uses, for the same reason. */
        .ref-grid.is-frozen .tfig-cell img {
            animation: none;
            transform: translateX(-50%);
        }
        .ref-tools {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            align-items: center;
            justify-content: center;
            background: var(--panel-2);
            border: 1px solid var(--card-border);
            border-radius: 3px;
            padding: 13px;
            margin: 2.2em 0 1.4em;
        }
        @media (min-width: 700px) {
            /* Parks under the 94px navbar. Worth the stickiness on a page you
               scroll for several minutes; not worth the screen it would cost
               on a phone, where the toolbar wraps to two rows. */
            .ref-tools { position: sticky; top: 94px; z-index: 50; }
        }
        .ref-tools-label {
            font-family: var(--mono);
            font-size: 0.68rem;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--dim);
        }

        /* ------------------------------------------- technique viewing mode */
        /* A looping silhouette shows the shape but not the order. Six frames
           in 1.15s is under 200ms a pose - the whole point when you want the
           rhythm, and useless when you want to know where the rear heel is at
           the moment of extension. So the card opens: bigger figure, and a
           transport to stop it and step.
           Same bargain the app strikes in TechniqueViewer.tsx, including the
           two things that look like quirks and are not. Pausing holds
           LANDED_FRAME rather than wherever the loop was, because CSS
           animation position cannot be read back and "pause exactly here" is
           therefore not on offer; landing on the frame the sheet was built
           around beats landing on an arbitrary one. And playing restarts from
           frame one, for the same reason. */
        .ref-open {
            display: block;
            width: 100%;
            padding: 0;
            border: 0;
            background: none;
            cursor: zoom-in;
        }
        .ref-open:focus-visible { outline: 2px solid var(--cold); outline-offset: 3px; }

        .ref-lightbox {
            position: fixed;
            inset: 0;
            z-index: 200;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(6, 2, 10, 0.86);
            -webkit-backdrop-filter: blur(3px);
            backdrop-filter: blur(3px);
        }
        /* The hidden attribute is display:none, but the rule above sets
           display:flex on the same element and wins. Say it again, louder.
           (No backticks anywhere in this sheet: it lives inside a template
           literal in generate_blog.mjs, and one would end the string.) */
        .ref-lightbox[hidden] { display: none; }

        .ref-view {
            position: relative;
            background: var(--card-bg);
            border: 1px solid var(--edge-2);
            border-radius: 3px;
            padding: 22px;
            max-width: 560px;
            width: 100%;
            max-height: 100%;
            overflow-y: auto;
            text-align: center;
        }
        .ref-close {
            position: absolute;
            top: 8px;
            right: 8px;
            width: 34px;
            height: 34px;
            line-height: 1;
            font-size: 1.3rem;
            color: var(--muted);
            background: none;
            border: 1px solid transparent;
            border-radius: 3px;
            cursor: pointer;
        }
        .ref-close:hover { color: var(--accent); border-color: var(--edge-2); }

        .ref-view-title {
            font-family: var(--display);
            font-weight: 400;
            color: var(--heading);
            font-size: 1.5rem;
            line-height: 1.1;
            margin: 0 34px 2px;
        }
        .ref-view-title .tfig-num { color: var(--accent); }
        .ref-view-thai {
            font-family: var(--mono);
            font-size: 0.68rem;
            letter-spacing: 0.08em;
            color: var(--dim);
            margin: 0 0 14px;
        }

        /* The figure is the play/pause target - the thing you are already
           looking at, rather than a control sitting beside it. */
        .ref-view-figure {
            display: block;
            margin: 0 auto;
            padding: 0;
            border: 0;
            background: none;
            cursor: pointer;
            width: min(72vw, 42vh, 380px);
        }
        .ref-view-figure:focus-visible { outline: 2px solid var(--cold); outline-offset: 3px; }
        .ref-lightbox.is-southpaw .ref-view-figure .tfig-cell,
        .ref-lightbox.is-southpaw .ref-view-thumb .tfig-cell {
            transform: scaleX(-1) translateX(var(--ink, 0%));
        }

        /* The filmstrip. Six stills of the sheet, which is what tells you
           whether the frame you are looking at is the one you wanted. */
        .ref-view-strip {
            display: flex;
            justify-content: center;
            gap: 6px;
            margin: 14px 0 12px;
        }
        .ref-view-thumb {
            width: 52px;
            padding: 2px;
            border: 1px solid var(--card-border);
            border-radius: 3px;
            background: none;
            cursor: pointer;
        }
        .ref-view-thumb:hover { border-color: var(--edge-2); }
        .ref-view-thumb--on { border-color: var(--accent); }

        .ref-view-transport {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        .ref-step, .ref-play {
            font-family: var(--mono);
            font-size: 0.74rem;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--text);
            background: transparent;
            border: 1px solid var(--edge-2);
            border-radius: 3px;
            padding: 8px 13px;
            cursor: pointer;
            transition: all 0.15s ease;
        }
        .ref-step:hover, .ref-play:hover { border-color: var(--accent); color: var(--accent); }
        .ref-view-count {
            font-family: var(--mono);
            font-size: 0.74rem;
            letter-spacing: 0.08em;
            color: var(--muted);
            min-width: 4.5em;
        }
        .ref-view-cue {
            font-size: 0.92rem;
            line-height: 1.55;
            color: var(--muted);
            margin: 16px 0 0;
        }
        .ref-view-hint {
            font-family: var(--mono);
            font-size: 0.64rem;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--dim);
            margin: 12px 0 0;
        }
        @media (max-width: 560px) {
            .ref-view { padding: 18px 14px; }
            .ref-view-thumb { width: 40px; }
            .ref-view-hint { display: none; }
        }

        .hero { background: var(--card-bg); border: 1px solid var(--card-border); padding: 30px; border-radius: 3px; margin-bottom: 40px; }
        .hero h1 { margin-top: 0; font-size: 2.1rem; }
        .hero p { color: var(--muted); margin-bottom: 0; }

        /* ------------------------------------------------------ store CTA */
        /* The reason this block exists: every CTA on this site used to point
           at "/", the PWA - which cannot sell Pro, because RevenueCat is never
           configured on web. A reader who wanted the app had to find the
           stores themselves. These are the only links here that lead to a
           purchase, so they get the accent and the full width. */
        .store-cta {
            background: linear-gradient(160deg, var(--panel-2), var(--card-bg));
            border: 1px solid var(--edge-2);
            border-radius: 3px;
            padding: 30px;
            margin: 50px 0 10px;
            text-align: center;
        }
        .store-cta h3 {
            font-family: var(--display);
            font-size: 1.8rem;
            font-weight: 400;
            letter-spacing: 0.01em;
            color: var(--heading);
            margin: 0 0 10px;
        }
        .store-cta p { color: var(--muted); margin: 0 auto 22px; max-width: 46ch; }
        .store-cta-buttons {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            justify-content: center;
        }
        .store-cta-button {
            display: inline-block;
            padding: 13px 24px;
            border-radius: 3px;
            font-weight: 600;
            font-size: 0.95rem;
            text-decoration: none;
            border: 1px solid var(--accent);
            background: var(--accent);
            color: #1a0a12;
            transition: background 0.2s ease, color 0.2s ease;
        }
        .store-cta-button:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
        .store-cta-button--alt { background: transparent; color: var(--accent); }
        .store-cta-button--alt:hover { background: rgba(255,95,176,0.12); color: var(--accent-hover); }
        .store-cta-note { color: var(--dim); font-size: 0.82rem; margin: 18px 0 0; }

        /* ---------------------------------------------------------- footer */
        .app-footer {
            margin-top: 60px;
            background: #0a0510;
            border-top: 1px solid var(--card-border);
            padding: 26px 16px
                calc(var(--footer-padding-bottom, 2rem) + env(safe-area-inset-bottom, 0px));
        }
        .app-footer-content {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 1.5rem;
            max-width: 600px;
            margin: 0 auto;
            flex-wrap: wrap;
        }
        .app-footer-logo {
            width: 38px;
            height: 38px;
            border-radius: 3px;
            object-fit: cover;
            opacity: 0.75;
            cursor: pointer;
            transition: opacity 0.2s ease;
        }
        .app-footer-logo:hover { opacity: 1; }
        .app-footer-link {
            color: var(--dim);
            font-family: var(--mono);
            font-size: 0.72rem;
            font-weight: 500;
            text-decoration: none;
            transition: color 0.2s ease;
            text-transform: uppercase;
            letter-spacing: 0.12em;
        }
        .app-footer-link:hover { color: var(--accent); }
        .app-footer-social img { width: 24px; height: 24px; opacity: 0.55; transition: opacity 0.2s ease; }
        .app-footer-social:hover img { opacity: 1; }

        @media (max-width: 600px) {
            .post-nav { grid-template-columns: 1fr; }
            .post-nav-next { text-align: left; }
            .featured-card { padding: 26px; }
        }
        @media (prefers-reduced-motion: reduce) {
            * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
            .post-card:hover, .post-nav a:hover, .featured-card:hover { transform: none; }
            /* Hold LANDED_FRAME rather than letting the sheet stop wherever
               the 0.01ms override leaves it: -50% of a six-cell sheet is three
               cells across, which is frame 4 - the extension pose. */
            .tfig-cell img { animation: none; transform: translateX(-50%); }
        }
    </style>
`;

const SITE = 'https://shotcallermuaythai.app';

// Every post used to ship without an og:image, which is a bare grey box
// wherever the link is pasted - Reddit, Discord, iMessage, Slack. The default
// answers that; a post sets `image` only when it has a card of its own.
//
// This was /assets/hero_og.jpg, which turned out to be the hero's BACKGROUND
// PLATE - a bare gradient carrying no logo, no wordmark and no title. It fixed
// the grey box by replacing it with an empty purple one. og-card.jpg is the
// real card, built by scripts/site-og-card.mjs.
const DEFAULT_OG_IMAGE = '/assets/og-card.jpg';

const renderHead = (title, metaDesc, url, bodyClass = '', image = DEFAULT_OG_IMAGE) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${metaDesc}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${metaDesc}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${SITE}${image}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:image" content="${SITE}${image}">
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": "${title}",
      "description": "${metaDesc}",
      "image": "${SITE}${image}",
      "author": { "@type": "Organization", "name": "Shot Caller" },
      "publisher": { "@type": "Organization", "name": "Shot Caller" }
    }
    </script>
    ${baseStyle}
</head>
<body>
    <div class="navbar app-header">
        <a href="/" class="logo">
            <img src="/assets/Logo_Header_Banner_Smooth.webp" alt="Shot Caller">
        </a>
    </div>
    <div class="page-wrapper">
        <div class="container ${bodyClass}">
`;

const renderFoot = () => `
        </div>
    </div>
    <footer class="app-footer">
        <div class="app-footer-content">
            <a href="/">
                <img src="/assets/logo_icon.webp" alt="Logo" class="app-footer-logo">
            </a>
            <a href="/app" class="app-footer-link">Open the app</a>
            <a href="/privacy-policy.html" class="app-footer-link">Privacy</a>
            <a href="/terms.html" class="app-footer-link">Terms</a>
            <a href="https://www.instagram.com/shotcaller_muay_thai/" target="_blank" rel="noopener noreferrer" class="app-footer-social" aria-label="Instagram">
                <img src="/assets/icon.instagram.webp" alt="Instagram">
            </a>
        </div>
    </footer>
</body>
</html>
`;

const renderMeta = (author, date) => `
    <div class="meta">
        <div class="author-avatar">
            <img src="/assets/technique/head-kick.webp" alt="Author">
        </div>
        <div>
            <div>By <strong>${author}</strong></div>
            <div>${date}</div>
        </div>
    </div>
`;

// Category color-coding, media-outlet style.
// Category colours, pulled toward the violet ground so eight chips read as one
// set rather than eight unrelated highlighters. Every one of these takes dark
// text (#12070f) at AA, which is what the chip style assumes.
const CATEGORY_COLORS = {
    'Comparisons': '#7cc7f2',
    'Technique': '#ff5fb0',
    'App Guides': '#a98bff',
    'Training Plans': '#5fd6a8',
    'Behind The Scenes': '#ffa552',
    'Training Mindset': '#ff8ac6',
    'Gear Guides': '#ffd166',
    'Fitness': '#5fd0d6',
};

const renderCategoryChip = (tag) => `<span class="category-chip" style="background: ${CATEGORY_COLORS[tag] || '#94a3b8'};">${tag}</span>`;

// ~200 words/min, estimated off the rendered post body (tags stripped).
const estimateReadTime = (html) => {
    // Script bodies out first. Stripping tags alone leaves the JS *between*
    // them standing, and it counts as prose - the reference post's toggles
    // were worth a minute and a half of reading they do not represent.
    const prose = html.replace(/<script[\s\S]*?<\/script>/gi, ' ');
    const words = prose.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
};

// ===========================================================================
// STORE LINKS
// ---------------------------------------------------------------------------
// Campaign-tagged, because an untagged install is an install you cannot
// attribute: the blog is the top of the funnel and there was previously no way
// to tell whether any of it produced a single download.
//
// Play reads `referrer`, which the Play Install Referrer API hands back to the
// app after install, and which Play Console reports on directly.
//
// Apple reads `ct` (campaign token) and `pt` (provider token). Without `pt`,
// App Analytics cannot attribute the click to a campaign - `ct` alone still
// tags the URL, but nothing groups it. Get the value by generating a campaign
// link in App Store Connect -> App Analytics -> Acquisition -> Campaigns and
// copying the `pt` out of it; see docs/CONVERSION_INSTRUMENTATION.md.
//
// SET THIS and re-run `node scripts/generate_blog.mjs`. While it is null the
// links still work and still carry `ct`, they just are not grouped.
// ===========================================================================
const PLAY_APP_ID = 'com.shotcallernakmuay.app';
const APPLE_APP_ID = '6757487630';
const APPLE_PROVIDER_TOKEN = null;

const playUrl = (campaign) => {
    const referrer = encodeURIComponent(
        `utm_source=blog&utm_medium=organic&utm_campaign=${campaign}`
    );
    return `https://play.google.com/store/apps/details?id=${PLAY_APP_ID}&referrer=${referrer}`;
};

const appleUrl = (campaign) => {
    const params = [
        ...(APPLE_PROVIDER_TOKEN ? [`pt=${APPLE_PROVIDER_TOKEN}`] : []),
        `ct=${encodeURIComponent(campaign)}`,
        'mt=8',
    ];
    return `https://apps.apple.com/us/app/shot-caller-nak-muay/id${APPLE_APP_ID}?${params.join('&')}`;
};

/**
 * The download block. `campaign` is the post slug, so a click can be traced
 * back to the article that earned it rather than to "the blog".
 */
const renderStoreCta = (campaign) => `
    <div class="store-cta">
        <h3>Train To It Tonight</h3>
        <p>Shot Caller calls real Muay Thai combinations out loud while you work. Free to start &mdash; the round timer, Freestyle and Nak Muay Newb cost nothing.</p>
        <div class="store-cta-buttons">
            <a href="${appleUrl(campaign)}" class="store-cta-button">Download on iPhone &amp; iPad</a>
            <a href="${playUrl(campaign)}" class="store-cta-button store-cta-button--alt">Get it on Google Play</a>
        </div>
        <p class="store-cta-note">Prefer to try it in the browser first? <a href="/app">Open the web version</a>.</p>
    </div>
`;

const renderPostCard = (post) => `
    <a href="/blog/${post.filename}" class="post-card" data-tag="${post.tag}">
        ${renderCategoryChip(post.tag)}
        <h2>${post.title}</h2>
        <p>${post.desc}</p>
        <div class="card-meta">${post.date} &middot; ${estimateReadTime(post.content)} min read</div>
        <span class="read-more">Read More &rarr;</span>
    </a>
`;

const renderFeatured = (post) => `
    <a href="/blog/${post.filename}" class="featured-card" data-tag="${post.tag}">
        <span class="featured-label">Latest &middot; ${post.tag}</span>
        <h2>${post.title}</h2>
        <p>${post.desc}</p>
        <div class="card-meta">${post.date} &middot; ${estimateReadTime(post.content)} min read</div>
        <span class="read-more">Read Full Story &rarr;</span>
    </a>
`;

const renderArticleEyebrow = (post) => `
    <div class="article-eyebrow">
        ${renderCategoryChip(post.tag)}
        <span class="read-time">${estimateReadTime(post.content)} min read</span>
    </div>
`;

const renderPrevNext = (prev, next) => `
    <div class="post-nav">
        ${prev ? `<a href="/blog/${prev.filename}"><span class="post-nav-label">&larr; Previous</span><span class="post-nav-title">${prev.title}</span></a>` : '<span></span>'}
        ${next ? `<a href="/blog/${next.filename}" class="post-nav-next"><span class="post-nav-label">Next &rarr;</span><span class="post-nav-title">${next.title}</span></a>` : '<span></span>'}
    </div>
`;

const renderRelated = (related) => related.length === 0 ? '' : `
    <div class="related-section">
        <h3>You Might Also Like</h3>
        <div class="related-grid">
            ${related.map(renderPostCard).join('')}
        </div>
    </div>
`;


const posts = [
    {
        filename: 'how-to-shadow-box-muay-thai.html',
        title: 'How to Shadow Box for Muay Thai: A Beginner’s Step-by-Step Guide',
        desc: 'Shadow boxing is the cheapest, most portable way to get better at Muay Thai. Here is how to do it properly: stance, the first strikes, defence, footwork, and a first three-round session.',
        date: 'Dec 11, 2026',
        tag: 'Technique',
        content: `
            <h1>How to Shadow Box for Muay Thai: A Beginner’s Step-by-Step Guide</h1>
            ${renderMeta('Shotcaller Sam', 'December 11, 2026')}
            <p>Shadow boxing is striking at nothing, on purpose. No bag, no partner, no pads — just you, a patch of floor, and the techniques. It is the one part of Muay Thai training every fighter does, from first-week beginners to stadium regulars, because it is where technique gets built before anything is pushing back.</p>
            <p>It is also the part beginners most often do badly: flailing, holding their breath, throwing the same two punches for three minutes. Here is how to do it properly.</p>

            <h2>1. Get Your Stance Right First</h2>
            <p>Everything comes out of the stance, so spend the first minute of every session just standing in it.</p>
            <ul>
                <li><strong>Feet:</strong> about shoulder-width apart, lead foot pointing forward, rear foot turned out slightly. A Muay Thai stance is a little more square and upright than a boxing stance, so the lead leg is free to check kicks and teep.</li>
                <li><strong>Weight:</strong> mostly on the back leg, light on the front foot, on the balls of both feet.</li>
                <li><strong>Hands:</strong> high, around the forehead or brow, elbows in. Your hands start at your face and every strike comes back to it.</li>
                <li><strong>Chin:</strong> tucked. Eyes up, looking at an imaginary opponent at chest height.</li>
            </ul>
            <p>If you are left-handed, mirror all of this — right foot forward. (<a href="/blog/southpaw-muay-thai-training-guide.html">More on training southpaw here.</a>)</p>

            <h2>2. Learn Five Strikes Before You Learn Twenty</h2>
            <p>Beginners try to use everything at once. Instead, start with the five that make up most of Muay Thai:</p>
            <ol>
                <li><strong>Jab</strong> — the lead-hand straight punch. Quick, snaps back.</li>
                <li><strong>Cross</strong> — the rear-hand straight punch, with the rear hip turning through.</li>
                <li><strong>Teep</strong> — the push kick with the lead leg, to the stomach. (<a href="/blog/mastering-the-teep.html">The full teep breakdown.</a>)</li>
                <li><strong>Rear roundhouse kick</strong> — the signature Muay Thai kick: pivot on the lead foot, swing the hip over, land with the shin.</li>
                <li><strong>Rear knee</strong> — drive the hip forward, pull the imaginary head down.</li>
            </ol>
            <p>Throw each one slowly, ten times, before you put them together. Slow is where you notice that your hands drop when you kick.</p>

            <h2>3. The Three Rules of Good Shadow Boxing</h2>
            <ul>
                <li><strong>Always come back to guard.</strong> A strike isn’t finished when it lands; it’s finished when your hands are back at your face. This is the habit that matters most in a real fight, and shadow boxing is where it is built.</li>
                <li><strong>Breathe out on every strike.</strong> A short, sharp exhale. Holding your breath is why beginners are exhausted after one round.</li>
                <li><strong>Move between combinations.</strong> Step, angle off, reset your stance. Standing still and throwing is bag work without a bag.</li>
            </ul>

            <h2>4. Add Defence — It Is Half the Sport</h2>
            <p>Every few combinations, defend something. The basic three:</p>
            <ul>
                <li><strong>Check:</strong> lift the lead shin to block an imagined kick.</li>
                <li><strong>Block (high guard):</strong> bring the glove to the side of the head as a punch or kick comes in.</li>
                <li><strong>Lean back:</strong> shift the weight to the back leg to let a kick pass.</li>
            </ul>
            <p>Then counter straight after: check, then a rear kick. Defend, then answer. (<a href="/blog/shadow-boxing-defense-drills.html">Defence drills for shadow boxing.</a>)</p>

            <h2>5. Your First Session: Three Rounds</h2>
            <ul>
                <li><strong>Round 1 (2 minutes) — Technique.</strong> Single strikes only, slow, perfect form, back to guard every time.</li>
                <li><strong>Round 2 (2 minutes) — Combinations.</strong> Two- and three-strike combos: jab–cross, jab–cross–rear kick, teep–cross. (<a href="/blog/muay-thai-combos-for-beginners.html">Twelve combinations to start with.</a>)</li>
                <li><strong>Round 3 (2 minutes) — Defence and counters.</strong> Check–kick, block–cross, lean back–teep.</li>
            </ul>
            <p>Rest one minute between rounds. Three rounds, nine minutes including rest, is a complete first session.</p>

            <figure class="shot">
                <img src="/assets/blog/app-callout.webp" alt="A live round in Shot Caller: Round 1 of 5, a 2:52 round clock, and the technique Low Kick called on screen above Pause and Stop." loading="lazy" width="840" height="1440">
                <figcaption>A called round: the strike is announced out loud, so your eyes stay on your imaginary opponent.</figcaption>
            </figure>

            <h2>The Problem With Shadow Boxing Alone</h2>
            <p>After a few sessions, most people hit the same wall: they run out of ideas, or they throw the same three combinations on repeat. In a gym, the trainer fixes that by calling the strikes. On your own, nobody calls anything.</p>
            <p>That is the gap <strong><a href="/">Shot Caller</a></strong> fills. It calls combinations out loud, in real Muay Thai styles, on a round timer — so you react instead of deciding, which is closer to how a fight actually works. The free <strong>Nak Muay Newb</strong> style sticks to beginner punches, kicks, knees and defence, and the <strong>Start Here</strong> path builds them up level by level.</p>

            <div class="verdict">
                <h3>Start Small, Start Today</h3>
                <p>Stance, five strikes, back to guard, breathe out. Three rounds. That is all shadow boxing needs to be in week one — and it is the same thing the best fighters in the world are doing in week five hundred.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'muay-thai-combos-for-beginners.html',
        title: 'Muay Thai Combos for Beginners: 12 Combinations to Drill First',
        desc: 'Twelve beginner Muay Thai combinations, from jab–cross to check-and-counter, with what each one teaches and how to drill it on the bag or in shadow boxing.',
        date: 'Dec 11, 2026',
        tag: 'Technique',
        content: `
            <h1>Muay Thai Combos for Beginners: 12 Combinations to Drill First</h1>
            ${renderMeta('Shotcaller Sam', 'December 11, 2026')}
            <p>Muay Thai has punches, kicks, knees, elbows and the clinch — the “art of eight limbs”. That is a lot of options, and beginners tend to either freeze or throw everything at once. The fix is a small set of combinations, drilled until they come out without thinking.</p>
            <p>These twelve are a sensible first set. They are written for an orthodox stance (left foot forward); southpaws mirror them.</p>

            <h2>Hands Into Kicks</h2>
            <ol>
                <li><strong>Jab – Cross.</strong> The foundation. Everything else builds on these two.</li>
                <li><strong>Jab – Cross – Rear Kick.</strong> The classic Muay Thai finish: the cross turns your hips, which loads the rear kick on the same side.</li>
                <li><strong>Jab – Rear Kick.</strong> The jab covers the distance and hides the kick.</li>
                <li><strong>Cross – Lead Hook – Rear Low Kick.</strong> A favourite of Dutch-style kickboxing: punches upstairs, kick downstairs. (<a href="/blog/dutch-kickboxing-vs-muay-thai.html">Dutch kickboxing vs Muay Thai.</a>)</li>
            </ol>

            <h2>Using the Teep</h2>
            <ol start="5">
                <li><strong>Lead Teep – Cross.</strong> Push them back, then step in behind it.</li>
                <li><strong>Jab – Cross – Lead Teep.</strong> Finish your punches by creating distance instead of standing in front of the return fire.</li>
            </ol>

            <h2>Knees and Elbows</h2>
            <ol start="7">
                <li><strong>Jab – Rear Knee.</strong> The jab brings their guard up; the knee goes through the middle.</li>
                <li><strong>Cross – Lead Hook – Rear Knee.</strong> Punch your way in, finish at close range. The bread and butter of the knee-fighter style, <em>Muay Khao</em>. (<a href="/blog/solo-drills-muay-khao.html">Solo Muay Khao drills.</a>)</li>
                <li><strong>Jab – Rear Elbow.</strong> Step in behind the jab and turn the rear elbow across. Short range only.</li>
            </ol>

            <h2>Defend, Then Answer</h2>
            <ol start="10">
                <li><strong>Check – Rear Kick.</strong> Block the kick with your shin, then kick back immediately — before they reset.</li>
                <li><strong>Block – Cross – Rear Kick.</strong> High guard against the punch, then your own one-two finish.</li>
                <li><strong>Lean Back – Rear Kick.</strong> Let their kick pass, then return it while they are still turning.</li>
            </ol>

            <h2>How to Drill Them</h2>
            <ul>
                <li><strong>One combination per round to start.</strong> Three minutes of the same combo, slow then fast, is how it becomes automatic.</li>
                <li><strong>Guard back after every combo.</strong> The combination ends when your hands are home, not when the last strike lands.</li>
                <li><strong>Then mix them.</strong> Once a few are automatic, the skill to train is <em>choosing</em> — reacting to a call instead of running a script.</li>
            </ul>

            <figure class="shot">
                <img src="/assets/blog/app-setup.webp" alt="The style selection screen with Muay Mat and Muay Tae selected, above a bar setting rounds, length, rest and difficulty." loading="lazy" width="840" height="1880">
                <figcaption>Pick a style and the round length; the combinations are called for you.</figcaption>
            </figure>

            <p>That last step is the hardest one to do alone, because you always know what is coming next. <strong><a href="/">Shot Caller</a></strong> calls combinations like these out loud during your rounds, in random order, so you have to react. The free <strong>Nak Muay Newb</strong> style starts with the basics; Pro styles like <em>Muay Khao</em>, <em>Muay Mat</em> and <em>Dutch Kickboxing</em> each call their own combinations, and you can <a href="/blog/building-custom-combinations.html">build your own</a> too.</p>

            <div class="verdict">
                <h3>Twelve Is Plenty</h3>
                <p>Fighters with hundreds of fights still lean on a handful of combinations. Learn these twelve well — with your guard coming home every time — and you will have more than most people use in a real exchange.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'muay-thai-workout-at-home.html',
        title: 'A 30-Minute Muay Thai Workout at Home (No Equipment Needed)',
        desc: 'A complete 30-minute Muay Thai workout you can do at home with no bag and no equipment: warm-up, five shadow boxing rounds, and a conditioning finisher.',
        date: 'Dec 11, 2026',
        tag: 'Training Plans',
        content: `
            <h1>A 30-Minute Muay Thai Workout at Home (No Equipment Needed)</h1>
            ${renderMeta('Shotcaller Sam', 'December 11, 2026')}
            <p>You don’t need a gym, a bag, or a partner to get a real Muay Thai workout. You need about six feet of floor and thirty minutes. This session is built the way a Thai camp structures training — warm-up, technique, pressure, conditioning — scaled down to fit a living room.</p>

            <h2>Minutes 0–5: Warm-Up</h2>
            <ul>
                <li><strong>1 minute</strong> of light bouncing on the balls of your feet, in stance.</li>
                <li><strong>1 minute</strong> of arm circles, hip circles, and leg swings (front-to-back and side-to-side).</li>
                <li><strong>3 minutes</strong> of easy shadow boxing: single jabs, crosses and teeps at half speed. Get the joints moving before you load them.</li>
            </ul>

            <h2>Minutes 5–25: Five Rounds</h2>
            <p>Five rounds of 3 minutes, with 1 minute of rest between them. Each round has one job:</p>
            <ul>
                <li><strong>Round 1 — Hands.</strong> Jab, cross, hooks, uppercuts. Move your feet between combinations.</li>
                <li><strong>Round 2 — Kicks and teeps.</strong> Rear kick, lead teep, switch kick. Hands up while you kick; reset your stance every time.</li>
                <li><strong>Round 3 — Mixed combinations.</strong> Punches into kicks: jab–cross–rear kick, cross–hook–low kick. (<a href="/blog/muay-thai-combos-for-beginners.html">Twelve combinations to choose from.</a>)</li>
                <li><strong>Round 4 — Close range.</strong> Knees and elbows, as if in the clinch. Short, sharp, hips forward.</li>
                <li><strong>Round 5 — Pressure.</strong> Everything, at a faster pace. Last 30 seconds: as many rear kicks as you can, alternating sides, with good form.</li>
            </ul>
            <p>Living in an apartment? Land your kicks and knees with control and skip the jumping switch kicks. (<a href="/blog/small-apartment-muay-thai-training.html">Small-space tips here.</a>)</p>

            <figure class="shot">
                <img src="/assets/blog/app-callout.webp" alt="A live round in Shot Caller: Round 1 of 5, a 2:52 round clock, and the technique Low Kick called on screen above Pause and Stop." loading="lazy" width="840" height="1440">
                <figcaption>Five 3-minute rounds, called out loud, with the rest timed for you.</figcaption>
            </figure>

            <h2>Minutes 25–30: Conditioning Finisher</h2>
            <p>Two rounds of this circuit, 30 seconds each, no rest within a round:</p>
            <ul>
                <li><strong>Fast alternating knees</strong> (hands reaching for an imaginary clinch)</li>
                <li><strong>Push-ups</strong></li>
                <li><strong>Teep–teep–teep</strong>, alternating legs</li>
                <li><strong>Sit-ups or a plank</strong></li>
            </ul>
            <p>Then a minute of walking and slow breathing to cool down.</p>

            <h2>How Often?</h2>
            <p>Three times a week is a strong start for beginners, with a rest day between sessions. Consistency beats intensity: three ordinary sessions every week for two months will do more for you than one brutal session that leaves you sore for five days. (<a href="/blog/is-muay-thai-good-for-weight-loss.html">What to expect for fitness and weight loss.</a>)</p>

            <h2>Let Someone Else Call It</h2>
            <p>The hardest part of training at home is that you’re also the coach — deciding what to throw next, watching the clock, keeping the pace honest. <strong><a href="/">Shot Caller</a></strong> runs the rounds and calls the combinations out loud, in real Muay Thai styles, so all you have to do is react. Set five 3-minute rounds with a minute’s rest and press start.</p>

            <div class="verdict">
                <h3>Thirty Minutes, Three Times a Week</h3>
                <p>No bag, no gym, no commute. Warm up, five rounds with a job each, a short finisher. Do it three times a week and you are training Muay Thai — not just thinking about it.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'record-my-session-highlight-reel.html',
        title: 'Film Your Rounds: Shot Caller Now Cuts You A Highlight Reel',
        desc: 'Record My Session films your workout from the corner of the screen, then cuts a short vertical highlight reel of your best work. Free for everyone, and the video never leaves your phone.',
        date: 'Nov 30, 2026',
        tag: 'App Guides',
        content: `
            <h1>Film Your Rounds: Shot Caller Now Cuts You A Highlight Reel</h1>
            ${renderMeta('Shotcaller Sam', 'November 30, 2026')}
            <p>Every coach says the same thing: film yourself. You think your guard comes back after the kick. The camera knows better. The trouble is that almost nobody does it, because filming yourself means propping a phone up, hitting record, training, and then scrubbing through twenty minutes of footage to find the ten seconds worth looking at.</p>
            <p>Shot Caller now does the boring half. Turn on <strong>Record My Session</strong>, train the way you already do, and when the last bell goes the app cuts a short <strong>highlight reel</strong> of your best work and saves it to your phone, along with the full session if you want it.</p>

            <h2>Turning It On</h2>
            <p>On the setup screen, next to the start controls, there&rsquo;s a <strong>Rec</strong> button. Tap it once and it stays on until you turn it off. The same switch lives in <strong>Session Settings</strong> under <strong>Recording</strong>, if you&rsquo;d rather set it there.</p>
            <figure class="shot">
                <div class="shot-pair">
                    <img src="/assets/blog/reel-rec-button.webp" alt="The setup screen with Muay Femur selected. In the start controls at the bottom, a red Rec button with a camera icon sits to the left of the rounds, length and rest counters, above the difficulty buttons, the Session settings line and the Let's Go button." loading="lazy" width="840" height="1821">
                    <img src="/assets/blog/reel-settings-recording.webp" alt="The Session Settings sheet. Under Stance, a Southpaw mode switch. Under Recording, Record my session is ticked, with the note The camera films you in the corner, and a highlight reel is cut at the end." loading="lazy" width="840" height="1111">
                </div>
                <figcaption>The Rec button on the setup screen, and the same switch in Session Settings</figcaption>
            </figure>

            <p>The first time, your phone asks for camera and microphone access. The microphone is there so the reel has the sound of the session in it: the bell, the callouts, and the bag taking the work.</p>
            <p>Once a round starts, a small camera preview sits in a corner of the timer screen so you can check your framing. If you change your mind mid-session, the <strong>&times;</strong> on the preview turns the camera off for that session only.</p>

            <h2>Setting Up The Shot</h2>
            <p>The reel is vertical and uses the front camera, so the phone stands upright and faces you. A few things make a big difference:</p>
            <ul>
                <li><strong>Get your whole body in.</strong> Kicks and knees are the best part of a Muay Thai reel, and they&rsquo;re the first thing to get cut off by a phone that&rsquo;s too close. Step back until your feet are in the preview.</li>
                <li><strong>Prop it, don&rsquo;t hold it.</strong> A shoe, a water bottle, a shelf. Anything steady. The app can tell when the phone gets moved or picked up, and it leaves those moments out, but it can&rsquo;t film what it can&rsquo;t see.</li>
                <li><strong>Light in front of you, not behind.</strong> A window behind you turns you into a silhouette.</li>
                <li><strong>Keep the dog out of it.</strong> Seriously. A nose over the lens was one of the first things we had to teach the app to throw away.</li>
            </ul>

            <h2>How The Reel Gets Picked</h2>
            <p>This is the part we spent the most time on, and the part we&rsquo;re still tuning. A highlight reel is only as good as what it chooses, and &ldquo;the ten seconds after each callout&rdquo; turns out to be mostly a person standing in guard, waiting.</p>
            <p>So the reel isn&rsquo;t built around the callouts. While you train, the app keeps a timeline of what it called, what it heard land, and where the movement was. After the session, it looks for your <strong>flurries</strong>: the stretches where you actually let your hands and feet go. A clip starts just before the first movement and runs until your guard is back, so you never see yourself waiting, and you never lose the last strike of a combination.</p>
            <p>Every clip on the shortlist then gets one more check. The app looks at where you are in the frame and whether you finish back in your stance, and it favours the clean reps over the ones where you fell out of position. If someone walks through the shot, those moments get dropped. And filming keeps going a moment past the round&rsquo;s bell, so the last strike of a round can make the cut.</p>
            <p>The finished reel is cut to a vertical frame that follows you, with a title card at the start (rounds, round length and the date) and an end card with how many callouts you took and how many minutes you worked. It&rsquo;s sized for a story or a reel, so there&rsquo;s nothing to crop before you post it.</p>
            <p>Building it takes a minute or two after a full session. The completion screen shows a progress bar while it works. Keep the app open until it&rsquo;s done.</p>

            <h2>Don&rsquo;t Like A Pick? Pick Your Own</h2>
            <p>When it&rsquo;s ready, a <strong>Your reel is ready</strong> row appears on the completion screen. Tap it to watch. The player has two tabs: <strong>Reel</strong> and <strong>Full session</strong>.</p>
            <p>If the reel chose a clip you&rsquo;d rather nobody saw, or skipped the one head kick you&rsquo;re proud of, tap <strong>Edit clips</strong>. You get every clip the app shortlisted, with what was called during it. Add the ones you want, remove the ones you don&rsquo;t, and tap <strong>Rebuild reel</strong>. The new reel is cut again from the uncut recording, so nothing loses quality, and a hand-picked reel can run longer than the automatic one. If a rebuild fails for any reason, your first reel is still saved.</p>
            <p>The uncut recording the editor works from is kept until your next session, so do your editing before you train again.</p>

            <h2>The Full Session, Uncut</h2>
            <p>The reel is for sharing. The full session is for learning. That&rsquo;s the footage your coach means when they tell you to film yourself: every round, start to finish, with the sound.</p>
            <p>It&rsquo;s the <strong>Also keep the full session</strong> switch under Recording in Session Settings, and it&rsquo;s on by default. The whole session is saved to your photos or gallery beside the reel. Rests are kept, pauses are cut, and a full session can run to a few hundred megabytes, so turn it off if your phone is short on space and you only want the reel.</p>
            <p>Watching your own rounds back is uncomfortable the first time. Do it anyway. Pick one thing per session (does the right hand come home after the cross? does the teep leg come back to stance or drift?) and watch for only that.</p>

            <h2>It Never Leaves Your Phone</h2>
            <p>Everything happens on the device. The camera, the clip picking and the editing all run on your phone, and the finished videos go straight to your photo library or gallery. <strong>Nothing is uploaded to us</strong>, ever. A video only goes anywhere if you tap <strong>Share</strong> and send it yourself.</p>

            <h2>Small Things Worth Knowing</h2>
            <ul>
                <li><strong>Stopping early.</strong> If you stop a session before you&rsquo;ve done about a round&rsquo;s work, there&rsquo;s no reel. There isn&rsquo;t enough to cut one from.</li>
                <li><strong>Low battery.</strong> On Android, the app won&rsquo;t start filming at 15% battery or below unless the phone is charging. Recording on a dying battery is how a session ends halfway through.</li>
                <li><strong>Phone calls.</strong> On Android, a ringing call pauses the session and the camera. Decline it and everything picks back up on its own.</li>
            </ul>

            <h2>What&rsquo;s Free And What&rsquo;s Pro</h2>
            <p><strong>All of it is free.</strong> Record My Session, the highlight reel, picking your own clips and the full-session recording are available to everyone.</p>

            <div class="verdict">
                <h3>Film One Session This Week</h3>
                <p>Not every session. One. Prop the phone up, tap Rec, and train a normal three rounds. Post the reel if you like it, but watch the full session either way. If you&rsquo;re looking for a session worth filming, <a href="/blog/structuring-5-round-heavy-bag-workout.html">our five-round heavy bag structure</a> gives every round a job, and the reel will show it.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'callouts-that-sound-like-a-corner.html',
        title: 'Callouts That Sound More Like A Corner: What Changed In The Round',
        desc: 'Pick from jab, check, teep, block and slip to fill the gap after every combination, now landing as the combo\'s last strike. Plus a true singles-only warm-up round and five new switch kick combos.',
        date: 'Nov 30, 2026',
        tag: 'App Guides',
        content: `
            <h1>Callouts That Sound More Like A Corner: What Changed In The Round</h1>
            ${renderMeta('Shotcaller Sam', 'November 30, 2026')}
            <p>Most of what&rsquo;s changed in Shot Caller over the last couple of months you&rsquo;ll never see. You&rsquo;ll hear it. The goal hasn&rsquo;t changed since day one: the voice in your ear should sound like someone standing at the other end of the bag, not a metronome reading a list. Here&rsquo;s what&rsquo;s different in the round, and why.</p>

            <h2>More Than A Jab Between Callouts</h2>
            <p>When we added <a href="/blog/plan-your-rounds-session-settings.html">round structure</a>, the most-used new setting was <strong>Between callouts</strong>: a jab or a check thrown in after each combination, so you stay busy instead of standing in guard waiting for the next instruction.</p>
            <p>It used to be one choice from a short list. It&rsquo;s now a set of switches: <strong>Jab, Check, Teep, Block</strong> and <strong>Slip</strong>. Turn on any of them, and after each combination one of the ones you picked is called at random.</p>
            <ul>
                <li><strong>Jab</strong> and <strong>Teep</strong> are for keeping your range and your opponent honest.</li>
                <li><strong>Check</strong> and <strong>Block</strong> are for the habit everybody loses when they get tired: answering the kick that comes back.</li>
                <li><strong>Slip</strong> is for the boxers, and for anyone whose head stays on the centre line after the cross.</li>
            </ul>
            <figure class="shot">
                <img src="/assets/blog/between-callouts-settings.webp" alt="The Session Settings sheet. Under Callouts, Round 1 calls single techniques only is ticked. Under Between callouts, five buttons read Jab, Check, Teep, Block and Slip, with Check and Slip selected, and the note Check or slip, one at random, is called after every combination." loading="lazy" width="840" height="1140">
                <figcaption>Pick as many as you like; one is called at random after each combination</figcaption>
            </figure>

            <p>If you had Jab, Check or Jab/Check set before, your setting carried over.</p>

            <h2>It Follows The Combinations, Not The Singles</h2>
            <p>The first version called the extra technique after <em>every</em> callout, single shots included. Most styles are about half singles, so with it switched on, three calls in four were single strikes and the combinations got buried. Muay Khao, for example, dropped from 38% combinations to 19%.</p>
            <p>Now it only follows a combination. That&rsquo;s where it belongs anyway: the reset after a combination is the moment you&rsquo;re trying to drill.</p>

            <h2>Now It Lands As The Combo&rsquo;s Last Strike</h2>
            <p>This is the newest change, in <strong>Shot Caller 1.28.4</strong>. Until now the between-callout was spoken after the combination&rsquo;s full rest, and then given a rest of its own. Two problems: it sounded like the start of the <em>next</em> combination, and it made every round feel slower.</p>
            <p>It now comes a short beat after the combination, as if it were the last strike of it: &ldquo;1, 2, right kick&hellip; <em>check</em>.&rdquo; The rest you would have had comes after it, not before. So it builds the habit it&rsquo;s meant to build (finish every exchange on a defensive reset) and <strong>it adds no rest to the round</strong>. Your callouts come at the same pace they did with the setting off.</p>

            <h2>No More Long Pause After A Single Word</h2>
            <p>Text-to-speech voices trail on a little after they finish speaking, and the app used to count that silence as part of the callout. Long combinations didn&rsquo;t notice. A one-word callout like &ldquo;Teep&rdquo; did: it was earning over two seconds of extra wait. That gap is gone. Single techniques now come at the pace your difficulty setting asks for.</p>

            <h2>The Warm-Up Round Is Singles Only. Really.</h2>
            <p>The warm-up round (Session Settings, <strong>Round 1 calls single techniques only</strong>) had a hole in it. Some styles, like <strong>Two-Piece Combos</strong>, are combinations only. Blend one of those with other styles, and its share of the first round came out as combinations. With seven styles picked, nearly a third of a &ldquo;singles only&rdquo; round was combos.</p>
            <p>Now a combo-only style sits the warm-up round out and joins from round two. If none of the styles you picked has singles at all, round one borrows the basics from Nak Muay Newb, so the round is always singles, and never silent.</p>

            <h2>Five New Combos That Open On A Switch Kick</h2>
            <p>The switch kick is one of the most useful weapons in Muay Thai, and it was badly under-called. Five styles each get a new combination that opens with one:</p>
            <ul>
                <li><strong>Muay Tae:</strong> Switch Kick, Right High Kick</li>
                <li><strong>Muay Femur:</strong> Switch Kick, Lean Back, Right Kick</li>
                <li><strong>Meat &amp; Potatoes:</strong> Switch Kick, 1 2, Right Kick</li>
                <li><strong>Two-Piece Combos:</strong> Switch Kick, 2</li>
                <li><strong>White Lotus:</strong> Switch Kick, Clinch, Double Knees</li>
            </ul>
            <p>If you&rsquo;ve never edited those styles, the new combos arrive with the update. If you have customised one, it&rsquo;s yours, and we leave it exactly as you made it. You can add any of these by hand in the <a href="/blog/building-custom-combinations.html">Technique Manager</a>.</p>

            <h2>What&rsquo;s Free And What&rsquo;s Pro</h2>
            <p><strong>Between callouts</strong> and the <strong>warm-up round</strong> are part of round structure, which is Pro. The timing fixes (no pause after single words, the combinations-only rule) apply to everyone, and the new switch kick combos come with each style for anyone who has it.</p>

            <div class="verdict">
                <h3>Try This Tonight</h3>
                <p>Pick Muay Femur, turn on the warm-up round, and set Between callouts to <strong>Check</strong> and <strong>Slip</strong>. Three rounds. Every combination ends on a defensive reset, and when the switch kick, lean back, right kick comes up, you&rsquo;ll know exactly why it&rsquo;s in there. If defence is the habit you keep skipping, <a href="/blog/shadow-boxing-defense-drills.html">our guide to drilling checks and parries solo</a> goes further.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'share-your-streak-southpaw-stance.html',
        title: 'Show Your Streak, Pick Your Stance: Small Changes That Add Up',
        desc: 'Your day streak is back on the home screen and can be shared as a card, southpaw mode is now free and set from day one, and new users start on a gentler first session.',
        date: 'Nov 29, 2026',
        tag: 'App Guides',
        content: `
            <h1>Show Your Streak, Pick Your Stance: Small Changes That Add Up</h1>
            ${renderMeta('Shotcaller Sam', 'November 29, 2026')}
            <p>Not every update is a headline feature. Some of the changes we&rsquo;re happiest with this autumn are small ones, about showing up and starting right. Here they are in one place.</p>

            <h2>Your Streak Is Back Where You Can See It</h2>
            <p>When we cleaned up the home screen, the streak moved into the app menu, and it turned out almost nobody saw it there. A streak you can&rsquo;t see isn&rsquo;t doing its job.</p>
            <p>So on the home screen, the menu button now carries a small badge: a flame and your day count. It&rsquo;s news, not decoration. Open the menu and the badge clears; it comes back the next time your streak changes. Train today, see the number go up tomorrow.</p>

            <figure class="shot">
                <img src="/assets/blog/streak-badge-home.webp" alt="The top of the home screen. Next to the Timer Only and Freestyle buttons, the pink menu button carries a small dark badge with a flame and the number 5." loading="lazy" width="840" height="869">
                <figcaption>A five-day streak, on the menu button</figcaption>
            </figure>
            <p>While we were in there we fixed a bug that some of you will have noticed: with exactly one training day ever logged, the app showed a one-day streak forever, however long ago that day was. A streak now has to include today or yesterday, like it always should have.</p>

            <h2>Share Your Streak</h2>
            <p>On <strong>Workout Logs</strong>, the <strong>Day streak</strong> number is now tappable. It opens a card you can share or save: your streak in big numbers, &ldquo;Days straight&rdquo; underneath, and a line against your best streak.</p>
            <p>The card reads <strong>&ldquo;Show up. Repeat.&rdquo;</strong> That&rsquo;s the whole idea. A streak isn&rsquo;t a challenge for anyone else to match. It&rsquo;s a record of you turning up when you didn&rsquo;t feel like it. <strong>Share your streak</strong> opens your phone&rsquo;s share sheet; <strong>Save image</strong> puts the card in your photos.</p>

            <figure class="shot">
                <img src="/assets/blog/streak-share-card.webp" alt="The streak card. Training Streak, a large 5, Days Straight in pink, Longest: 8 days, a gradient band reading Show up. Repeat., and the address shotcallermuaythai.app. Below it, a Share your streak button, and Save image and Close." loading="lazy" width="840" height="1211">
                <figcaption>Tap Day streak on Workout Logs to get the card</figcaption>
            </figure>
            <p>A tip if you post it: Instagram and Facebook drop the caption that comes with a shared image, so the card carries the app&rsquo;s web address on it. For the full story on why streaks and charms help, see <a href="/blog/gamifying-the-grind-workout-logs.html">our post on gamifying the grind</a>.</p>

            <h2>Southpaw Mode Is Free, And Set From Day One</h2>
            <p>The first-run setup now asks one more question: <strong>which stance do you train in?</strong> Pick southpaw and every callout swaps left and right from your very first round, so the kick called for your rear leg is your left one.</p>
            <figure class="shot">
                <img src="/assets/blog/onboarding-stance.webp" alt="The first-run setup step titled What should we call you?, with a name field, and below it Which stance do you train in?, with two choices: Orthodox, left foot forward, and Southpaw, right foot forward, and the note Southpaw swaps left and right in every callout. Change it any time in Session Settings." loading="lazy" width="840" height="1821">
                <figcaption>One question during setup, and every callout is the right way round</figcaption>
            </figure>

            <p>Southpaw mode used to be a Pro setting. That never made sense: being left-handed isn&rsquo;t an upgrade. It&rsquo;s now free for everyone, in its own <strong>Stance</strong> section of Session Settings, where you can change it any time. If you&rsquo;re a lefty, <a href="/blog/southpaw-muay-thai-training-guide.html">our southpaw training guide</a> covers the adjustments that matter most.</p>

            <h2>A Gentler First Session</h2>
            <p>New installs now start on <strong>three rounds of two minutes</strong> instead of five of three. Fifteen minutes of work on your first day is a lot to ask of someone who has never thrown a teep. And the last step of the first-run setup now leads with <strong>Start Level 1</strong>, which is free, and drops you straight into the first lesson of the <a href="/blog/learn-module-guided-path-technique-library.html">Start Here path</a>.</p>
            <p>If you&rsquo;ve been using the app for a while, nothing changes for you. Your saved settings stay as they are.</p>

            <h2>And A Way To Say Thanks</h2>
            <p>There&rsquo;s a new <strong>Rate Shot Caller</strong> row in the app menu. Shot Caller is built by a very small team, and a rating in the App Store or Google Play does more for us than almost anything else. After you&rsquo;ve finished a few full workouts, the app may ask, never more than twice. It never interrupts a round, and once you&rsquo;ve rated it from the menu it won&rsquo;t ask again.</p>

            <div class="verdict">
                <h3>Day One Counts</h3>
                <p>If your streak is at zero, today is a good day to fix that. Three rounds is enough. Show up. Repeat.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'plan-your-rounds-session-settings.html',
        title: 'Give Every Round A Job: Round Structure Is Here',
        desc: 'Shot Caller 1.22 lets you plan a session round by round: one style per round, a warm-up round, a pace that builds, a calisthenics finisher, and a jab or a check between callouts.',
        date: 'Oct 6, 2026',
        tag: 'App Guides',
        content: `
            <h1>Give Every Round A Job: Round Structure Is Here</h1>
            ${renderMeta('Shotcaller Sam', 'October 6, 2026')}
            <p>Until now, a Shot Caller session was one big pool. Pick three styles, hit go, and all five rounds drew from the same mix. Round one sounded like round five. That&rsquo;s fine for a quick bag session, but it isn&rsquo;t how anyone actually trains. A real session has a shape: you warm up, you work on one thing at a time, the pace climbs, and somewhere near the end somebody makes you do burpees.</p>
            <p><strong>Shot Caller 1.22</strong> lets you build that shape. A session now runs off a plan with one entry per round, and you set the plan in a single new sheet called <strong>Session Settings</strong>. This release also tidies up how you get around the app and rebuilds Workout Logs, which we&rsquo;ll get to further down.</p>

            <h2>One Line Under The Difficulty Buttons</h2>
            <p>Pick your styles the way you always have. Under the Novice / Amateur / Pro buttons there&rsquo;s a new line that starts <strong>Session settings</strong>. It sums up whatever is set behind it, and tapping it opens the sheet.</p>

            <figure class="shot">
                <img src="/assets/blog/session-settings-start-bar.webp" alt="The home screen with Muay Mat, Muay Khao and Muay Sok selected. The start bar shows 5 rounds, 3 minute length, 1 minute rest, the Amateur difficulty selected, and a line reading Session settings: One style per round, Warm-up round, Buil, cut off with an ellipsis, above the Let's Go button." loading="lazy" width="840" height="1800">
                <figcaption>One line, however much is set behind it</figcaption>
            </figure>

            <p>If you never tap it, nothing changes. Every round runs the way it always has. The old Advanced Settings panel at the bottom of the home screen is gone, and everything that lived in it (reading techniques in order, southpaw mode, the voice) now lives in this sheet too.</p>

            <h2>One Style Per Round</h2>
            <p>With two or more styles selected, the first choice in the sheet is how they share the session: <strong>Blended</strong> or <strong>By round</strong>.</p>
            <p><strong>By round</strong> gives each round to one style, in the order you picked them. Pick Muay Mat, Muay Khao and Muay Sok for five rounds and you get hands, then knees, then elbows, then back around to hands and knees. Any round can be changed by hand, including to &ldquo;Blend all&rdquo; if you want the last round to be everything at once.</p>

            <figure class="shot">
                <img src="/assets/blog/session-settings-plan.webp" alt="The Session Settings sheet. Under Styles, By round is selected, with a picker for each of five rounds reading Muay Mat, Muay Khao, Muay Sok, Muay Mat, Muay Khao. Below, a section titled Your session lists the five rounds with notes: round 1 is Single techniques only, Calisthenics finisher, Easier pace; rounds 4 and 5 read Faster pace. Under Pace, Build is selected." loading="lazy" width="840" height="1800">
                <figcaption>&ldquo;Your session&rdquo; shows the plan as you build it</figcaption>
            </figure>

            <p>The <strong>Your session</strong> list underneath is the plan itself, updated as you change things, so you can see exactly what round four holds before you start.</p>
            <p>Two edge cases, since somebody will ask. If you pick more styles than you have rounds, nothing gets dropped: the last round blends whatever hasn&rsquo;t had a round of its own. And if you have rounds to spare, the rotation just starts again from the top.</p>

            <h3>Blended Got Fairer</h3>
            <p>This one changes even if you never open the sheet. Blending used to pull from one combined list, so a style with sixty entries would drown out one with ten. Now <strong>every selected style gets an equal share of the callouts</strong>, whatever its size. If you&rsquo;ve built a small custom style and wondered why you hardly ever heard it next to Muay Mat, that&rsquo;s why, and it&rsquo;s fixed.</p>

            <h2>A Warm-Up Round, And A Pace That Moves</h2>
            <p>Tick <strong>Round 1 calls single techniques only</strong> and the first round is singles: a jab, a teep, a knee. Combinations come in from round two. It&rsquo;s the round where you find your range before anyone asks you for a four-piece.</p>
            <p><strong>Pace</strong> decides how the gap between callouts moves across the session:</p>
            <ul>
                <li><strong>Steady.</strong> The same pace in every round. This is how it&rsquo;s always worked.</li>
                <li><strong>Build.</strong> Starts easier and gets a little faster each round.</li>
                <li><strong>Pyramid.</strong> Builds to the middle rounds, then eases back off.</li>
            </ul>
            <p>Pace sits on top of your difficulty setting; it doesn&rsquo;t replace it. Amateur with Build is still Amateur, with a gentler first round and a busier last one.</p>

            <h2>Three Places To Put The Calisthenics</h2>
            <p>Calisthenics used to be a single switch that sprinkled push-ups and squats among the techniques. Now you choose where they go:</p>
            <ul>
                <li><strong>Mixed in.</strong> The old behaviour. Bodyweight exercises turn up among the techniques.</li>
                <li><strong>Finisher.</strong> The last 30 seconds of every round are bodyweight exercises, marked by a bell so you know the switch has happened. Shorter rounds get a shorter finisher, and a round too short to split doesn&rsquo;t get one at all.</li>
                <li><strong>Last round.</strong> Your striking rounds stay clean, and the final round is bodyweight only. It needs at least two rounds, for obvious reasons.</li>
            </ul>
            <p>If you&rsquo;ve been following our <a href="/blog/hybrid-muay-thai-calisthenics-workout.html">hybrid Muay Thai and calisthenics plan</a>, Finisher is the setting that matches how a conditioning round feels in a gym.</p>

            <h2>A Jab Or A Check Between Callouts</h2>
            <p>This is the one we&rsquo;ve been using the most. In a real round you don&rsquo;t throw a combination and then stand there waiting for the next instruction. You stay busy: a jab to keep them honest, a check because the kick is coming back.</p>
            <p>Under <strong>Between callouts</strong>, choose <strong>Jab</strong>, <strong>Check</strong>, or <strong>Jab/Check</strong> (one or the other at random), and the app calls it in the gap after every callout.</p>

            <figure class="shot">
                <img src="/assets/blog/session-settings-callouts.webp" alt="The lower half of the Session Settings sheet. Calisthenics is set to Finisher, with the note The last 30 seconds of every round are bodyweight exercises. Under Callouts, Round 1 calls single techniques only is ticked. Between callouts is set to Jab, with the note A jab is called after every callout. Below are the voice picker, voice speed, and Reset and Done buttons." loading="lazy" width="840" height="1800">
                <figcaption>Callouts, calisthenics and the voice, all in one sheet</figcaption>
            </figure>

            <p>The important detail is that <strong>it doesn&rsquo;t take a combination&rsquo;s place</strong>. The next callout still lands when it would have. The jab or check is fitted into the pause before it, so the round keeps all its combinations and adds work on top.</p>
            <p>Two things worth knowing before you turn it on:</p>
            <ul>
                <li><strong>It stays out of the calisthenics.</strong> Nobody needs &ldquo;Jab&rdquo; shouted at them halfway through a burpee.</li>
                <li><strong>It won&rsquo;t repeat itself.</strong> If the round has just called a plain jab or a plain check, the extra one is skipped that time.</li>
            </ul>

            <h2>The Rest Screen Tells You What&rsquo;s Coming</h2>
            <p>Once rounds differ from each other, you need to know which one is next. So the rest screen now shows it: the round number, the style, and anything else that round carries. The ten-second warning says it out loud as well, so you don&rsquo;t have to walk back to the phone.</p>

            <figure class="shot">
                <img src="/assets/blog/session-rest-up-next.webp" alt="The rest screen after round 1 of 5, with 59 seconds of rest remaining. A card reads Up next, Round 2, Muay Khao, Calisthenics finisher, Easier pace, above the Pause and Stop buttons and the three selected styles." loading="lazy" width="840" height="1800">
                <figcaption>Sixty seconds to breathe, and to know what round two is</figcaption>
            </figure>

            <p>The plan is saved with the session. Stop halfway and resume it later from Workout Logs, and you pick up the same plan from the round you left, even if you&rsquo;ve changed your styles on the home screen in the meantime.</p>

            <h2>One Menu, Everywhere</h2>
            <p>Getting around the app used to depend on where you were. There was a footer, a stats chip, and a couple of links tucked under the style grid. All of that is now one menu, in the top corner of every page: <strong>Train, Learn, Technique Manager, Workout Logs, Help</strong>. It disappears during a live round, because that is not the moment to be browsing.</p>

            <figure class="shot">
                <img src="/assets/blog/app-menu.webp" alt="The app menu open over the home screen, listing Train, Pick your styles and start a round; Learn, Guided path and technique library; Technique Manager, Edit styles or build your own; Workout Logs, Your history and streak, with a flame and the number 5; and Help, How the app works." loading="lazy" width="840" height="1800">
                <figcaption>Five destinations, same corner on every page</figcaption>
            </figure>

            <p>The home screen is lighter for it. <strong>Timer Only</strong> and <strong>Freestyle</strong> are now two switches at the top of the page, not tiles in the grid, so the grid is only styles. And if you&rsquo;re on Pro you can <strong>reorder the styles</strong> so the ones you use every week sit at the top. The Technique Manager follows the same order.</p>

            <h2>Workout Logs, Rebuilt</h2>
            <p>The logs page now opens with a card that&rsquo;s about you: your name, your most-trained style, and your day streak, best streak, total workouts and total rounds in a single row, with your charms underneath.</p>

            <figure class="shot">
                <img src="/assets/blog/workout-logs-fighter-card.webp" alt="The Workout Logs page. A card at the top shows the name Jake with a pencil to edit it, Favorite style Muay Khao, a 5 day streak, best streak 5, 11 workouts and 47 rounds, and a row of charms. Below, Recent workouts are grouped under Today and Yesterday. Today's session of Muay Mat, Muay Khao and Muay Sok shows 2 of 5 rounds with a Resume action; yesterday's Boxing session shows Completed with a View result action." loading="lazy" width="840" height="1800">
                <figcaption>Your record first, then every session behind it</figcaption>
            </figure>

            <p>Below it, sessions are grouped by day (Today, Yesterday, then dates) and every row does one thing, written out in words: <strong>Resume</strong> for a session you didn&rsquo;t finish, <strong>View result</strong> for one you did. Delete has moved into the three-dot menu, where you won&rsquo;t hit it by accident with a glove on.</p>
            <p>If streaks are what get you to the bag, <a href="/blog/gamifying-the-grind-workout-logs.html">our post on workout logs and charms</a> covers how those work.</p>

            <h2>What&rsquo;s Free And What&rsquo;s Pro</h2>
            <p><strong>Round structure is part of Pro</strong>: styles by round, the warm-up round, pace, calisthenics placement and the jab or check between callouts, plus reordering your styles. On the free version you can open Session Settings and see every control; choosing one brings up the upgrade screen.</p>
            <p><strong>Everything else here is free</strong>: the new menu, the cleaner home screen, the rebuilt Workout Logs, the fairer blending and the voice settings.</p>

            <div class="verdict">
                <h3>A Session To Try Tonight</h3>
                <p>Five rounds, three minutes, one minute rest. Pick Muay Mat, Muay Khao and Muay Sok in that order. In Session Settings: <strong>By round</strong>, pace on <strong>Build</strong>, calisthenics on <strong>Finisher</strong>, warm-up round ticked, and <strong>Jab</strong> between callouts. Hands, knees, elbows, then hands and knees again at a faster clip, with thirty seconds of bodyweight work closing every round. If you want the reasoning behind laying rounds out like that, <a href="/blog/structuring-5-round-heavy-bag-workout.html">our guide to structuring five rounds on the heavy bag</a> has it.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'share-custom-styles-with-training-partners.html',
        title: 'Send Your Training Partner Your Rounds: Style Sharing Is Here',
        desc: 'Shot Caller can now send any style to a friend as a single link. They tap it, the app opens, and your exact combos are ready to drill. No accounts, no uploads.',
        date: 'Sep 30, 2026',
        tag: 'App Guides',
        image: '/assets/blog/style-share-og.png',
        content: `
            <h1>Send Your Training Partner Your Rounds: Style Sharing Is Here</h1>
            ${renderMeta('Shotcaller Sam', 'September 30, 2026')}
            <p>You spent an evening building the perfect style. Every kick gets answered, every combo finishes on the low kick your coach keeps nagging you about. Then your training partner asks what you were drilling, and the only way to tell them used to be reading out twenty combos over text while they typed them back in by hand.</p>
            <p>Not anymore. As of <strong>Shot Caller 1.21</strong>, any style can be sent to a friend as <strong>one link</strong>. They tap it, the app opens, and your exact rounds are sitting in their library ready to drill.</p>

            <h2>Sending One: One Tap, Then Pick A Name</h2>
            <p>Open <strong>Manage Techniques</strong>. Every style now has a <strong>&nearr;</strong> button next to it. That covers the built-in ones too, but it&rsquo;s your own creations that are worth sending. Tap it and your phone&rsquo;s normal share sheet opens, so you can send it wherever you already talk to your gym: Messages, WhatsApp, Signal, Discord.</p>
            <p>The first time, the app asks what name to send it under. That&rsquo;s the name your friend sees at the top of the style, so &ldquo;Jake&rdquo; beats the placeholder it gives you. It&rsquo;s stored on your phone and nowhere else, and you can change it any time from the <strong>Sharing as</strong> line under the buttons. After that first time, sharing is a single tap.</p>

            <figure class="shot">
                <div class="shot-pair">
                    <img src="/assets/blog/style-share-manage.webp" alt="The Technique Manager screen. A custom style called Friday Bag Finisher sits at the top of the list, above the built-in styles, each with a share button, a duplicate button and an expand button. Under the New Style and Import buttons a line reads Sharing as Jake, Change." loading="lazy" width="840" height="1800">
                    <img src="/assets/blog/style-share-name.webp" alt="A dialog titled Share as, reading: This is the name your friend sees on the style you send them. The name field contains Jake, with the note Stored on this phone only, and buttons for Cancel and Save and Share." loading="lazy" width="840" height="1800">
                </div>
                <figcaption>Tap &nearr; on any style. The first share asks for your name, and never again.</figcaption>
            </figure>

            <h2>What Your Friend Actually Gets</h2>
            <p>A bare link would be a wall of random characters, and nobody taps a wall of random characters from a friend without a second thought. So every share comes with a card: who sent it, what it&rsquo;s called, your description, and how big it is.</p>

            <figure class="photo" style="max-width: 560px; margin-left: auto; margin-right: auto;">
                <img src="/assets/blog/style-share-card.webp" alt="The share card. Small caps reading Jake Shares, above the title Friday Bag Finisher and the description Everything ends on a low kick. Answer every kick with one back. Below it, 6 techniques, 8 combos, a gradient band reading Train it with me, and the Shot Caller web address." loading="lazy" width="1000" height="670">
                <figcaption>The card that rides along with the link</figcaption>
            </figure>

            <p>Under the card comes a line of text (&ldquo;Jake shared a Muay Thai style with you&rdquo;) and then the link itself. The card is deliberately a summary, not a listing. It tells your friend what they&rsquo;re being handed; the link is what hands it over.</p>

            <h2>Receiving One: Tap, Check, Add</h2>
            <p>When your friend taps the link, <strong>Shot Caller opens straight to the style</strong>. No browser detour, no hunting for an import button. The first thing they see is who sent it, what&rsquo;s in it, and a preview of the actual techniques and combos.</p>

            <figure class="shot">
                <img src="/assets/blog/style-share-receive.webp" alt="A confirmation sheet reading Jake shared a style with you, Friday Bag Finisher, with its description, 6 singles and 8 combos, and a preview of chips such as Left Check, Right Low Kick, Check the Low Kick 2 3 Right Low Kick, and plus 4 more. Buttons read Not now and Add to my styles." loading="lazy" width="840" height="1800">
                <figcaption>Nothing is saved until they say yes</figcaption>
            </figure>

            <p><strong>Nothing gets saved until they tap &ldquo;Add to my styles.&rdquo;</strong> A link from someone else shouldn&rsquo;t quietly change your app, so the preview is there to make &ldquo;yes&rdquo; an informed answer. Once added, the style lands at the top of their list and the editor opens on it. From there it&rsquo;s theirs: trim a combo, star the ones they want called more often, or just pick it and hit go.</p>
            <p>An imported style always arrives as a <em>new</em> style. It can never overwrite one of the built-in styles, so accepting a link can&rsquo;t cost anyone the styles they already have.</p>

            <h2>If The Link Doesn&rsquo;t Open The App</h2>
            <p>If your friend doesn&rsquo;t have Shot Caller yet, the link opens the web version of the app instead, with the same confirmation. And if they go and install it from the App Store or Google Play, that&rsquo;s where the link loses the thread: neither store passes it through the install. The fix takes ten seconds. Go back to the message and tap the link again, or copy it and paste it in:</p>

            <figure class="shot">
                <img src="/assets/blog/style-share-paste.webp" alt="A dialog titled Import a style, reading Paste a link someone shared with you, with a field for the link and buttons for Cancel and Import." loading="lazy" width="840" height="1800">
                <figcaption>Manage Techniques &rarr; Import &rarr; paste</figcaption>
            </figure>

            <p>It&rsquo;s the <strong>Import</strong> button next to New Style in Manage Techniques. A pasted link goes through exactly the same confirmation as a tapped one.</p>

            <h2>The Style Lives Inside The Link</h2>
            <p>This part is a little unusual, and it&rsquo;s on purpose. There&rsquo;s no account and no upload, and there&rsquo;s no server holding your style somewhere. <strong>The link <em>is</em> the style</strong>, packed down small enough to text. The one in these screenshots, fourteen entries with a description, is 339 characters long.</p>
            <p>That buys you a few things:</p>
            <ul>
                <li><strong>It never expires.</strong> There&rsquo;s nothing on our end to go down or get deleted. The link works for as long as the message exists.</li>
                <li><strong>It&rsquo;s private.</strong> The style is in the part of the web address that browsers never send to a server, so it doesn&rsquo;t even land in our logs. Only the person you send it to sees it.</li>
                <li><strong>You only ever get what someone chose to send you.</strong> There&rsquo;s no public gallery of strangers&rsquo; styles, and that&rsquo;s deliberate. Everything in a style gets read aloud by the app&rsquo;s voice mid-round, so sharing works like a text message and not like a public feed.</li>
            </ul>
            <p>The trade-off is that there&rsquo;s no browsable library of community styles. If that&rsquo;s something you&rsquo;d use, tell us. It&rsquo;s a different project, but not an unthinkable one.</p>

            <h2>Where To Send It (And Where Not To)</h2>
            <p>Send it in a message: Messages, WhatsApp, Signal, Discord, your gym&rsquo;s group chat. Those carry the card <em>and</em> the link together in one message.</p>
            <p>Don&rsquo;t post it to Instagram or Facebook and expect it to work. Both drop the text that comes with a shared image, and the text is where the link lives. The card still says where to find the app, but the style itself only travels with the link.</p>

            <h2>What&rsquo;s Free And What&rsquo;s Pro</h2>
            <p><strong>Sending a style is part of Pro</strong>, along with building your own styles in the first place. <strong>Receiving one isn&rsquo;t</strong>: anyone on the free version can add <strong>two</strong> shared styles before they hit the upgrade screen. If you&rsquo;re the one in your gym who builds the rounds, everyone you train with can use them without paying a thing.</p>

            <div class="verdict">
                <h3>Build It Once, Train It Together</h3>
                <p>The best use of this is the obvious one. Whoever builds the good rounds in your gym builds them once, and everyone else taps a link. If you haven&rsquo;t built a style of your own yet, <a href="/blog/building-custom-combinations.html">start with our guide to building custom combinations</a>, then send it to the person who holds your pads.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'muay-thai-techniques-animated-reference.html',
        title: 'Muay Thai Techniques, Animated: A Free Visual Reference',
        desc: 'A visual reference of Muay Thai techniques as looping silhouettes - punches, kicks, knees, elbows and defense, each with the Thai name, the number it is called by, and the one cue that makes it work. Free, no signup, and it flips to southpaw.',
        date: 'Sep 1, 2026',
        tag: 'Technique',
        // Built by scripts/technique-reference-og.mjs: the logo over five of
        // the sheets this post is about, held on the extension frame.
        image: '/assets/blog/technique-reference-og.png',
        content: `
            <h1>Muay Thai Techniques, Animated: A Free Visual Reference</h1>
            ${renderMeta('Shotcaller Sam', 'September 1, 2026')}
            <p>Every technique below is a looping silhouette of somebody actually throwing it &mdash; the punches, the kicks, the knees, the elbows and the defenses &mdash; each with the Thai name where there is one, the number it gets called by, and the single cue that makes it work.</p>
            <p>It is free. No signup, no email, nothing held back. Bookmark it, link it, or screenshot it for the person in your gym who still doesn&rsquo;t know what <strong>3</strong> means.</p>

            <h2>How To Read The Figures</h2>
            <p>Each figure is six frames on a loop, a second and a bit end to end &mdash; long enough to carry the tempo, because a technique is a piece of timing as much as it is a shape.</p>
            <p>But every one is cut around a single frame in particular: <strong>the fourth of the six, the extension</strong>. That is the frame where the shape is legible &mdash; elbow at its arc, shin turned over, knee at the top. Hit <strong>Frozen</strong> in the toolbar below and every figure on the page stops there at once, which turns the page from a set of loops into a set of poses. Do both passes. The loop tells you the rhythm; the freeze tells you where everything actually goes.</p>
            <p>And any figure opens. <strong>Click one</strong> for a larger view with a transport under it: step a frame at a time with the buttons or the arrow keys, or pick one straight off the filmstrip. Worth doing on anything whose order you are unsure of &mdash; at six frames in a little over a second, no pose is on screen for two-tenths of a second.</p>
            <p>The figures were <strong>filmed and then keyed down to silhouette</strong>, not generated. That distinction does more work than it sounds like: image models produce plausible-and-wrong Muay Thai &mdash; a flat rear foot on a cross, a round kick landing on the instep, a &ldquo;check&rdquo; that is really a knee &mdash; and if it is wrong in the picture you will learn it wrong. <a href="/blog/fighters-in-the-park-technique-library-inspiration.html">The longer story of where these came from is here.</a></p>
            <p>Last thing before the toolbar: everything was shot <strong>orthodox</strong>, left foot forward. If you fight southpaw, flip the whole page.</p>

            <h2>The Numbers, First</h2>
            <p>Most of the punches carry a number as well as a name, and the number is what a coach or a timer app will actually shout at you mid-round. There is no point owning a good hook if <em>&ldquo;three&rdquo;</em> doesn&rsquo;t make you throw one.</p>
            <table>
                <thead>
                    <tr><th>Call</th><th>Name</th><th>Which hand</th></tr>
                </thead>
                <tbody>
                    <tr><td><strong>1</strong></td><td>Jab</td><td>Straight, lead hand</td></tr>
                    <tr><td><strong>2</strong></td><td>Cross</td><td>Straight, rear hand</td></tr>
                    <tr><td><strong>3</strong></td><td>Left Hook</td><td>Hook, lead hand</td></tr>
                    <tr><td><strong>4</strong></td><td>Right Hook</td><td>Hook, rear hand</td></tr>
                    <tr><td><strong>5</strong></td><td>Left Uppercut</td><td>Uppercut, lead hand</td></tr>
                    <tr><td><strong>6</strong></td><td>Right Uppercut</td><td>Uppercut, rear hand</td></tr>
                </tbody>
            </table>
            <p>Add <em>&ldquo;to the body&rdquo;</em> to any of them and it is the same punch downstairs: <strong>1 to the body</strong> is the jab into the ribs. Kicks, knees and elbows carry no numbers &mdash; those get called by name.</p>

            <div class="verdict">
                <h3>Southpaws, one warning</h3>
                <p>The numbers do <em>not</em> mirror. They are stance-relative &mdash; <strong>3</strong> is the lead hook whichever foot is forward &mdash; so a southpaw reading <em>Right Hook &middot; 3</em> is reading it correctly, not reading a typo. Only the names and the pictures flip. That is why the toolbar below changes the words and leaves the digits exactly where they are.</p>
            </div>

            <div class="ref-tools">
                <span class="ref-tools-label">Stance</span>
                <button id="ref-southpaw" class="filter-pill" type="button" aria-pressed="false">Orthodox</button>
                <span class="ref-tools-label">Motion</span>
                <button id="ref-freeze" class="filter-pill" type="button" aria-pressed="false">Looping</button>
            </div>

            <h2>Punches</h2>
            <p>The six numbered punches, the overhand, the double jab, and the work downstairs.</p>
            <div class="ref-grid">
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell" style="--ink: 9.8%"><img src="/assets/technique/jab.webp" alt="Animated silhouette of a jab" loading="lazy"></div></button>
                    <span class="tfig-name">Jab <span class="tfig-num">1</span></span>
                    <span class="ref-thai">Mat Na</span>
                    <span class="ref-cue">Fire from where the hand already sits &mdash; no drawing it back first &mdash; and retract on the same line, fast.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell" style="--ink: 10.4%"><img src="/assets/technique/cross.webp" alt="Animated silhouette of a cross" loading="lazy"></div></button>
                    <span class="tfig-name">Cross <span class="tfig-num">2</span></span>
                    <span class="ref-thai">Mat Trong</span>
                    <span class="ref-cue">Pivot the rear heel out and let the hip turn drive the arm. A flat back foot means all shoulder, no power.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell" style="--ink: 14.5%"><img src="/assets/technique/lead-hook.webp" alt="Animated silhouette of a lead hook" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Right Hook">Left Hook</span> <span class="tfig-num">3</span></span>
                    <span class="ref-cue">Elbow at the same height as the fist &mdash; a flat, level arc. Turn the lead foot and knee inward.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell" style="--ink: 13.7%"><img src="/assets/technique/rear-hook.webp" alt="Animated silhouette of a rear hook" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Left Hook">Right Hook</span> <span class="tfig-num">4</span></span>
                    <span class="ref-cue">A follow-up, not a lead. It needs them occupied first, and the whole back side turns through it.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/lead-uppercut.webp" alt="Animated silhouette of a lead uppercut" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Right Uppercut">Left Uppercut</span> <span class="tfig-num">5</span></span>
                    <span class="ref-cue">Dip at the knees and drive up &mdash; legs first, arm second. The elbow stays underneath the fist.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/rear-uppercut.webp" alt="Animated silhouette of a rear uppercut" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Left Uppercut">Right Uppercut</span> <span class="tfig-num">6</span></span>
                    <span class="ref-cue">Sit into the rear leg, then extend as the hip turns over. Keep it almost vertical, on your own centreline.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/overhand.webp" alt="Animated silhouette of an overhand" loading="lazy"></div></button>
                    <span class="tfig-name">Overhand</span>
                    <span class="ref-cue">Drop the level first and step the lead foot offline. It comes over the top, so it has to start underneath.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell" style="--ink: 9.8%"><img src="/assets/technique/double-jab.webp" alt="Animated silhouette of a double jab" loading="lazy"></div></button>
                    <span class="tfig-name">Double Jab <span class="tfig-num">1 1</span></span>
                    <span class="ref-cue">First one short and quick to cover the entry, second one long and committed. Step in on the second.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/jab-to-body.webp" alt="Animated silhouette of a jab to the body" loading="lazy"></div></button>
                    <span class="tfig-name">Jab to the Body <span class="tfig-num">1 &middot; body</span></span>
                    <span class="ref-cue">Change level with the legs, not the waist. Bending at the waist puts your head onto a knee.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/cross-to-body.webp" alt="Animated silhouette of a cross to the body" loading="lazy"></div></button>
                    <span class="tfig-name">Cross to the Body <span class="tfig-num">2 &middot; body</span></span>
                    <span class="ref-cue">The same hip and rear foot as the cross upstairs, which makes it the heaviest punch on this page.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/body-hooks.webp" alt="Animated silhouette of hooks to the body" loading="lazy"></div></button>
                    <span class="tfig-name">Body Hooks <span class="tfig-num">3 4 &middot; body</span></span>
                    <span class="ref-cue">Turn through the ribs, never scoop up into them. The lead hook under their right elbow is the liver.</span>
                </figure>
            </div>

            <h2>Kicks</h2>
            <p>Notice how many of these are the same kick aimed somewhere else &mdash; the round kick, the head kick and the low kick are one mechanic at three heights.</p>
            <div class="ref-grid">
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/roundhouse-kick.webp" alt="Animated silhouette of a roundhouse kick" loading="lazy"></div></button>
                    <span class="tfig-name">Round Kick</span>
                    <span class="ref-thai">Tae Wiang</span>
                    <span class="ref-cue">Turn the support heel toward the target and swing the shin through, past where they stand. A bat, not a snap.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/head-kick.webp" alt="Animated silhouette of a head kick" loading="lazy"></div></button>
                    <span class="tfig-name">Head Kick</span>
                    <span class="ref-thai">Tae Kor</span>
                    <span class="ref-cue">Identical mechanics, carried higher. Lean the upper body away as the leg comes up; the two counterbalance.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/low-kick.webp" alt="Animated silhouette of a low kick" loading="lazy"></div></button>
                    <span class="tfig-name">Low Kick</span>
                    <span class="ref-thai">Tae Kha</span>
                    <span class="ref-cue">Aim through the far side of the thigh. Thrown on its own it just gets checked onto your own shin.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/inside-low-kick.webp" alt="Animated silhouette of an inside low kick" loading="lazy"></div></button>
                    <span class="tfig-name">Inside Low Kick</span>
                    <span class="ref-cue">Off the lead leg, angled up into the inner thigh. A clean one buckles the base and takes their kick away.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/switch-kick.webp" alt="Animated silhouette of a switch kick" loading="lazy"></div></button>
                    <span class="tfig-name">Switch Kick</span>
                    <span class="ref-cue">One beat, not two. The feet change and the kick is already leaving; a visible hop is an announcement.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/teep-lead.webp" alt="Animated silhouette of a lead teep" loading="lazy"></div></button>
                    <span class="tfig-name">Lead Teep</span>
                    <span class="ref-thai">Theep</span>
                    <span class="ref-cue">Chamber the knee, push with the hip, snap the foot straight back. A range tool, not a finisher.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/teep-rear.webp" alt="Animated silhouette of a rear teep" loading="lazy"></div></button>
                    <span class="tfig-name">Rear Teep</span>
                    <span class="ref-thai">Theep</span>
                    <span class="ref-cue">The hips are behind this one, so it moves people rather than touching them &mdash; and it has further to travel.</span>
                </figure>
            </div>

            <h2>Knees</h2>
            <p>The difference between the two sides is most of what there is to say about knees.</p>
            <div class="ref-grid">
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/straight-knee-lead.webp" alt="Animated silhouette of a lead straight knee" loading="lazy"></div></button>
                    <span class="tfig-name">Lead Straight Knee</span>
                    <span class="ref-thai">Khao Trong</span>
                    <span class="ref-cue">The quick one &mdash; that leg is already there. Toe down, and pull with the hands as the knee goes up.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/straight-knee-rear.webp" alt="Animated silhouette of a rear straight knee" loading="lazy"></div></button>
                    <span class="tfig-name">Rear Straight Knee</span>
                    <span class="ref-thai">Khao Trong</span>
                    <span class="ref-cue">Drive the back hip through the target and past it. Carries far more, and costs your stance to throw.</span>
                </figure>
            </div>

            <h2>Elbows</h2>
            <p>All of these only exist at close range &mdash; if you can jab it, you cannot elbow it.</p>
            <div class="ref-grid">
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/horizontal-elbow-lead.webp" alt="Animated silhouette of a lead horizontal elbow" loading="lazy"></div></button>
                    <span class="tfig-name">Lead Horizontal Elbow</span>
                    <span class="ref-thai">Sok Tud</span>
                    <span class="ref-cue">No set-up needed. Keep it tight enough that the elbow passes close to your own face, and land the point.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/horizontal-elbow-rear.webp" alt="Animated silhouette of a rear horizontal elbow" loading="lazy"></div></button>
                    <span class="tfig-name">Rear Horizontal Elbow</span>
                    <span class="ref-thai">Sok Tud</span>
                    <span class="ref-cue">Foot, hip, shoulder, elbow last. Heavier than the lead version, and easier for them to see arriving.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/up-elbow-lead.webp" alt="Animated silhouette of a lead up elbow" loading="lazy"></div></button>
                    <span class="tfig-name">Lead Up Elbow</span>
                    <span class="ref-thai">Sok Ngat</span>
                    <span class="ref-cue">Up the centre like an uppercut, driven from the legs. It fits through the gap a tight guard leaves.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/up-elbow-rear.webp" alt="Animated silhouette of a rear up elbow" loading="lazy"></div></button>
                    <span class="tfig-name">Rear Up Elbow</span>
                    <span class="ref-thai">Sok Ngat</span>
                    <span class="ref-cue">The rear hip lifts it. Wants somebody already bent forward or held in place &mdash; clinch work, mostly.</span>
                </figure>
            </div>

            <h2>Defense</h2>
            <p>The half of the sport that separates people who spar from people who hit bags. Several come as mirrored pairs, because a slip toward the lead side and a slip toward the rear side set up completely different counters.</p>
            <div class="ref-grid">
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/high-guard.webp" alt="Animated silhouette of a high guard block" loading="lazy"></div></button>
                    <span class="tfig-name">High Guard Block</span>
                    <span class="ref-cue">Gloves at the temples, elbows on the ribs, eyes through the gap. The position everything else returns to.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/long-guard.webp" alt="Animated silhouette of a long guard" loading="lazy"></div></button>
                    <span class="tfig-name">Long Guard</span>
                    <span class="ref-cue">Lead arm out, palm forward, elbow soft. A frame that breaks their rhythm &mdash; not a place to stand and rest.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/check-lead.webp" alt="Animated silhouette of a lead-leg check" loading="lazy"></div></button>
                    <span class="tfig-name">Lead Check</span>
                    <span class="ref-thai">Bang</span>
                    <span class="ref-cue">Knee turns out, toe down, shin angled so bone meets the kick. A half-raised leg is worse than none.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/check-rear.webp" alt="Animated silhouette of a rear-leg check" loading="lazy"></div></button>
                    <span class="tfig-name">Rear Check</span>
                    <span class="ref-thai">Bang</span>
                    <span class="ref-cue">The same shape arrived at the long way round: the hips have to turn or the back leg never gets there.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/slip-left.webp" alt="Animated silhouette of a slip toward the lead side" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Slip Right">Slip Left</span></span>
                    <span class="ref-cue">Inches, not feet. The weight settles onto the lead leg and the rear hand stays loaded behind it.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/slip-right.webp" alt="Animated silhouette of a slip toward the rear side" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Slip Left">Slip Right</span></span>
                    <span class="ref-cue">Bend at the waist and the knees; don&rsquo;t lean the neck. This is the one the lead hook comes off.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/roll-left.webp" alt="Animated silhouette of a roll toward the lead side" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Roll Right">Roll Left</span></span>
                    <span class="ref-cue">Dip with the legs and rotate &mdash; a U underneath the punch, not a duck. Come up already turned into the answer.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/roll-right.webp" alt="Animated silhouette of a roll toward the rear side" loading="lazy"></div></button>
                    <span class="tfig-name"><span data-sp="Roll Left">Roll Right</span></span>
                    <span class="ref-cue">Come up over the back leg with the weight already there to spend. The heavy counter lives on this side.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/duck.webp" alt="Animated silhouette of a duck" loading="lazy"></div></button>
                    <span class="tfig-name">Duck</span>
                    <span class="ref-cue">Knees bent, back straight, eyes up. Come back up immediately and offline &mdash; the bottom is not a place to live.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/lean-back.webp" alt="Animated silhouette of a lean back" loading="lazy"></div></button>
                    <span class="tfig-name">Lean Back</span>
                    <span class="ref-cue">The smallest margin for error of anything here. Hands stay up, and you come forward the instant it misses.</span>
                </figure>
                <figure class="tfig">
                    <button type="button" class="ref-open" aria-label="Enlarge figure"><div class="tfig-cell"><img src="/assets/technique/pivot.webp" alt="Animated silhouette of a pivot" loading="lazy"></div></button>
                    <span class="tfig-name">Pivot</span>
                    <span class="ref-cue">Turn on the ball of the lead foot. Changes your angle without changing your distance &mdash; the exit from a combination.</span>
                </figure>
            </div>

            <h2>How To Actually Use This</h2>
            <p>Reading a reference is not training, so here is the honest version of what this page is for.</p>
            <p>Freeze it and copy the extension frame in a mirror, one technique at a time, until your shape matches the figure&rsquo;s. Then let it loop and match the tempo. Then &mdash; and this is the part that matters &mdash; <strong>close the page</strong>, because the last thing you want mid-round is to be looking at a screen. The whole point of learning the vocabulary is that somebody can say <em>&ldquo;1 2 3, right low kick&rdquo;</em> and your body goes and does it while your eyes stay where they belong.</p>
            <p>Which is exactly why these figures exist. They live inside <strong>Shot Caller</strong>, an app that calls Muay Thai combinations out loud while you work the bag or shadow box &mdash; the figures are there to hand you the words before the voice starts using them.</p>

            <div class="ref-lightbox" id="ref-lightbox" hidden>
                <div class="ref-view" role="dialog" aria-modal="true" aria-labelledby="ref-view-title">
                    <button class="ref-close" type="button" aria-label="Close">&times;</button>
                    <h3 class="ref-view-title" id="ref-view-title"></h3>
                    <p class="ref-view-thai"></p>
                    <button class="ref-view-figure" type="button" aria-label="Play or pause">
                        <div class="tfig-cell"><img alt=""></div>
                    </button>
                    <div class="ref-view-strip" role="group" aria-label="Frames"></div>
                    <div class="ref-view-transport">
                        <button class="ref-step" type="button" data-step="-1" aria-label="Previous frame">&larr;</button>
                        <span class="ref-view-count" aria-live="polite">&mdash;</span>
                        <button class="ref-step" type="button" data-step="1" aria-label="Next frame">&rarr;</button>
                        <button class="ref-play" type="button">Pause</button>
                    </div>
                    <p class="ref-view-cue"></p>
                    <p class="ref-view-hint">&larr; &rarr; step &middot; Esc closes</p>
                </div>
            </div>

            <script>
            (function () {
                var FRAMES = 6;
                // The extension - the frame every sheet is cut around.
                var LANDED = 3;

                var grids = document.querySelectorAll('.ref-grid');
                var box = document.getElementById('ref-lightbox');
                var view = box.querySelector('.ref-view');
                var titleEl = box.querySelector('.ref-view-title');
                var thaiEl = box.querySelector('.ref-view-thai');
                var cueEl = box.querySelector('.ref-view-cue');
                var figBtn = box.querySelector('.ref-view-figure');
                var cell = figBtn.querySelector('.tfig-cell');
                var img = cell.querySelector('img');
                var strip = box.querySelector('.ref-view-strip');
                var count = box.querySelector('.ref-view-count');
                var playBtn = box.querySelector('.ref-play');
                var closeBtn = box.querySelector('.ref-close');

                var southpaw = false;
                var frozen = false;
                var frame = null; // null = playing
                var opener = null;

                // ------------------------------------------------- toolbar
                // Re-queried each time rather than cached once, because the
                // viewer clones a card's name into its own heading and that
                // clone has to flip along with everything else.
                function directionalNames() {
                    return document.querySelectorAll('.tfig-name [data-sp]');
                }
                directionalNames().forEach(function (el) {
                    el.setAttribute('data-ortho', el.textContent);
                });
                function applyStance() {
                    directionalNames().forEach(function (el) {
                        el.textContent = southpaw
                            ? el.getAttribute('data-sp')
                            : el.getAttribute('data-ortho');
                    });
                }

                function setPressed(btn, on) {
                    btn.classList.toggle('active', on);
                    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
                }

                var stanceBtn = document.getElementById('ref-southpaw');
                stanceBtn.addEventListener('click', function () {
                    southpaw = !southpaw;
                    setPressed(stanceBtn, southpaw);
                    stanceBtn.textContent = southpaw ? 'Southpaw' : 'Orthodox';
                    grids.forEach(function (g) { g.classList.toggle('is-southpaw', southpaw); });
                    box.classList.toggle('is-southpaw', southpaw);
                    // Only names carrying a DIRECTION flip, because the picture
                    // flips under them. The numbers deliberately do not: they are
                    // stance-relative, so "Right Hook - 3" is what a southpaw
                    // should read. Lead and Rear do not move either.
                    applyStance();
                });

                var motionBtn = document.getElementById('ref-freeze');
                motionBtn.addEventListener('click', function () {
                    frozen = !frozen;
                    setPressed(motionBtn, frozen);
                    motionBtn.textContent = frozen ? 'Frozen' : 'Looping';
                    grids.forEach(function (g) { g.classList.toggle('is-frozen', frozen); });
                });

                // -------------------------------------------- viewing mode
                function offsetFor(n) { return '-' + (n * 100 / FRAMES) + '%'; }

                function render() {
                    var playing = frame === null;
                    // Inline, so it beats both the running animation and the
                    // reduced-motion rule - which holds a frame of its own, and
                    // must not win over a frame the reader chose.
                    img.style.animation = playing ? '' : 'none';
                    img.style.transform = playing ? '' : 'translateX(' + offsetFor(frame) + ')';
                    count.textContent = playing ? '—' : (frame + 1) + ' / ' + FRAMES;
                    playBtn.textContent = playing ? 'Pause' : 'Play';
                    Array.prototype.forEach.call(strip.children, function (t, i) {
                        var on = !playing && i === frame;
                        t.classList.toggle('ref-view-thumb--on', on);
                        t.setAttribute('aria-pressed', on ? 'true' : 'false');
                    });
                }

                function step(delta) {
                    var from = frame === null ? LANDED : frame;
                    // Wraps, because the movement does - six runs into one.
                    frame = (from + delta + FRAMES) % FRAMES;
                    render();
                }

                // Pausing lands on LANDED rather than wherever the loop was:
                // CSS animation position cannot be read back, so "pause exactly
                // here" is not on offer, and the frame the sheet was built
                // around beats an arbitrary one. Playing restarts from the top
                // for the same reason. Same bargain as the app's viewer.
                function togglePlay() {
                    frame = frame === null ? LANDED : null;
                    render();
                }

                function buildStrip(src, ink) {
                    strip.innerHTML = '';
                    for (var i = 0; i < FRAMES; i++) {
                        var b = document.createElement('button');
                        b.type = 'button';
                        b.className = 'ref-view-thumb';
                        b.setAttribute('aria-label', 'Frame ' + (i + 1));
                        var c = document.createElement('div');
                        c.className = 'tfig-cell';
                        if (ink) c.style.setProperty('--ink', ink);
                        var im = document.createElement('img');
                        im.src = src;
                        im.alt = '';
                        im.style.animation = 'none';
                        im.style.transform = 'translateX(' + offsetFor(i) + ')';
                        c.appendChild(im);
                        b.appendChild(c);
                        b.addEventListener('click', (function (n) {
                            return function () { frame = n; render(); };
                        })(i));
                        strip.appendChild(b);
                    }
                }

                function open(fig, trigger) {
                    var srcCell = fig.querySelector('.tfig-cell');
                    var srcImg = srcCell.querySelector('img');
                    var ink = srcCell.style.getPropertyValue('--ink');
                    var thai = fig.querySelector('.ref-thai');
                    var cue = fig.querySelector('.ref-cue');

                    titleEl.innerHTML = fig.querySelector('.tfig-name').innerHTML;
                    thaiEl.innerHTML = thai ? thai.innerHTML : '';
                    thaiEl.hidden = !thai;
                    cueEl.innerHTML = cue ? cue.innerHTML : '';
                    img.src = srcImg.src;
                    img.alt = srcImg.alt;
                    if (ink) cell.style.setProperty('--ink', ink);
                    else cell.style.removeProperty('--ink');
                    buildStrip(srcImg.src, ink);

                    // Always opens playing. The reader tapped a looping figure;
                    // it should keep looping until they ask it not to.
                    frame = null;
                    render();
                    opener = trigger;
                    box.hidden = false;
                    document.body.style.overflow = 'hidden';
                    closeBtn.focus();
                }

                function close() {
                    box.hidden = true;
                    document.body.style.overflow = '';
                    if (opener) opener.focus();
                    opener = null;
                }

                document.querySelectorAll('.ref-open').forEach(function (btn) {
                    var fig = btn.closest('.tfig');
                    var nameEl = fig.querySelector('.tfig-name');
                    if (nameEl) {
                        btn.setAttribute('aria-label', 'Enlarge ' + nameEl.textContent.trim());
                    }
                    btn.addEventListener('click', function () { open(fig, btn); });
                });

                box.querySelectorAll('.ref-step').forEach(function (b) {
                    b.addEventListener('click', function () {
                        step(parseInt(b.getAttribute('data-step'), 10));
                    });
                });
                playBtn.addEventListener('click', togglePlay);
                figBtn.addEventListener('click', togglePlay);
                closeBtn.addEventListener('click', close);

                // Nothing inside the panel closes it; the ground around it does.
                box.addEventListener('mousedown', function (e) {
                    if (!view.contains(e.target)) close();
                });

                document.addEventListener('keydown', function (e) {
                    if (box.hidden) return;
                    if (e.key === 'Escape') { close(); return; }
                    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); return; }
                    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); return; }
                    if (e.key === 'Tab') {
                        // Hold Tab inside the dialog while it is up.
                        var f = view.querySelectorAll('button');
                        if (!f.length) return;
                        var first = f[0];
                        var last = f[f.length - 1];
                        if (e.shiftKey && document.activeElement === first) {
                            e.preventDefault();
                            last.focus();
                        } else if (!e.shiftKey && document.activeElement === last) {
                            e.preventDefault();
                            first.focus();
                        }
                    }
                });
            })();
            </script>
        `
    },
    {
        filename: 'fighters-in-the-park-technique-library-inspiration.html',
        title: 'The Fighters in the Park: Where Shot Caller\'s Technique Library Came From',
        desc: 'At Bang Kung Camp in Samut Songkhram, a hundred concrete Nak Muays stand frozen mid-technique with the name of each one painted across the shorts. It is a syllabus in a field, and it is why Shot Caller shows you a figure instead of a paragraph.',
        date: 'Sep 1, 2026',
        tag: 'Behind The Scenes',
        content: `
            <h1>The Fighters in the Park: Where Shot Caller&rsquo;s Technique Library Came From</h1>
            ${renderMeta('Shotcaller Sam', 'September 1, 2026')}
            <p>I wasn&rsquo;t looking for it. I was walking the grounds at <strong>Bang Kung Camp</strong>, an old Ayutthaya-era fort site wrapped around a temple in Samut Songkhram, a couple of hours southwest of Bangkok &mdash; and there they were. Concrete fighters standing in the grass, each on a low plinth, each caught in the middle of a technique, a hundred of them running back under the trees.</p>
            <p>Rope-wrapped hands. Head bands. Elbows up, shins turned over, teeps extended into nothing. It took me a minute to work out what I was actually looking at, which is that it isn&rsquo;t a monument. It&rsquo;s a <strong>curriculum</strong>.</p>

            <figure class="photo photo--wide">
                <img src="/assets/blog/thailand-statue-park.webp" alt="Life-size painted concrete statues of Muay Thai fighters at Bang Kung Camp in Samut Songkhram, Thailand, standing on grass under trees. Each is frozen mid-technique with rope-wrapped hands and a head band, and the name of the technique is painted in Thai script across the waistband of the shorts." loading="lazy" width="1720" height="1147">
                <figcaption>Bang Kung Camp, Samut Songkhram. Each pair is one technique, held at the moment it reads.</figcaption>
            </figure>

            <h2>A Reference Book You Walk Through</h2>
            <p>What stopped me wasn&rsquo;t the craft, though the craft is real. It was the <em>structure</em>.</p>
            <p>Every figure is frozen at one instant &mdash; and it is never the wind-up and never the follow-through. It&rsquo;s the moment where the shape of the technique is legible: the elbow at its arc, the knee at the top, the grip closed. Whoever sculpted these picked the single frame at which you can tell what the technique <em>is</em>.</p>
            <p>And then, painted by hand across the waistband of every pair of shorts, is its name.</p>
            <p>That&rsquo;s not decoration. That&rsquo;s a catalogue entry. One technique, held at its clearest pose, labelled with what to call it &mdash; and a long row of them you can walk at your own pace, doubling back to the ones you didn&rsquo;t get. Somebody built a technique library out of concrete and stood it in a field, and it works better than most of the ones on the internet.</p>

            <h2>The Same Problem, Read From The Other End</h2>
            <p>Shot Caller was standing at the far end of what that field had worked out, and I&rsquo;d been circling it for months.</p>
            <p>The app calls <em>&ldquo;1 2 3, Right Low Kick&rdquo;</em> out loud while you work, and for anyone who already speaks that language it does exactly what it should: hands free, eyes off the screen, nothing to decide mid-round. The callouts are the product and they work.</p>
            <p>What they also do is assume the language. Come to it without knowing what <strong>3</strong> is and the calls arrive faster than you can decode them &mdash; not because anything is broken, but because the app is talking and you haven&rsquo;t been taught the words yet. Everything good about it is on the far side of a vocabulary nobody had handed over.</p>
            <p>We&rsquo;d been handing it over in prose. Descriptions, key points, common mistakes. <em>Turn the hip over and land with the shin, not the instep.</em> Every word of that is true and worth reading &mdash; and nearly all of it lands better <em>after</em> you have seen the movement than before. Writing is a fine place to keep the detail. It&rsquo;s a hard place to meet a shape for the first time.</p>
            <p>Bang Kung had settled that question in concrete a long time before I turned up: <strong>stop describing it and show me the shape.</strong></p>

            <h2>Why One Frozen Pose Is Exactly The Right Amount</h2>
            <p>The obvious answer is video, and video is worse. This is the part it took the park to teach me.</p>
            <p>A statue can&rsquo;t move, and that turns out to be the best thing about it. A clip of a round kick is forty-odd frames of which thirty-nine are transit &mdash; the leg on its way somewhere. You watch it, you get a general impression of speed, and you learn almost nothing about where anything actually goes, because nothing holds still long enough to be studied. To learn from a clip you have to pause it, and to pause it usefully you have to already know which frame matters.</p>
            <p>The statue does that part for you. It is a video that has already been paused on the right frame, permanently, by somebody who knew which frame that was.</p>
            <p>So that&rsquo;s what the figures in the app are built around. Each one runs six frames across about 1.15 seconds &mdash; enough to carry the rhythm, because a technique is also a piece of timing &mdash; but every sheet is cut around a single <strong>extension frame</strong>, the fourth of the six. Hit pause anywhere and it lands there. Step through with the arrow keys and that&rsquo;s the one you stop on.</p>
            <p>It&rsquo;s the statue&rsquo;s pose, with the approach and the recovery added back around it. Here are four &mdash; a fist, a shin, a knee and an elbow, which between them are most of the art:</p>

            <div class="figure-row">
                <figure class="tfig">
                    <div class="tfig-cell" style="--ink: 9.8%"><img src="/assets/technique/jab.webp" alt="Animated neon silhouette of the jab, looping through six frames." loading="lazy"></div>
                    <span class="tfig-name">Jab <span class="tfig-num">1</span></span>
                </figure>
                <figure class="tfig">
                    <div class="tfig-cell"><img src="/assets/technique/roundhouse-kick.webp" alt="Animated neon silhouette of the roundhouse kick, looping through six frames." loading="lazy"></div>
                    <span class="tfig-name">Round Kick</span>
                </figure>
                <figure class="tfig">
                    <div class="tfig-cell"><img src="/assets/technique/straight-knee-rear.webp" alt="Animated neon silhouette of the rear straight knee, looping through six frames." loading="lazy"></div>
                    <span class="tfig-name">Straight Knee</span>
                </figure>
                <figure class="tfig">
                    <div class="tfig-cell"><img src="/assets/technique/horizontal-elbow-lead.webp" alt="Animated neon silhouette of the lead horizontal elbow, looping through six frames." loading="lazy"></div>
                    <span class="tfig-name">Horizontal Elbow</span>
                </figure>
            </div>
            <p class="figure-row-caption">Six frames, 1.15 seconds, built around the fourth &mdash; the extension</p>

            <h2>The Name On The Shorts</h2>
            <p>The other half of what the park got right is the label, and it&rsquo;s the half I nearly missed.</p>
            <p>A figure with no name is a picture. A figure <em>with</em> its name is a lookup &mdash; it closes the gap between the thing you can see and the thing somebody is about to say to you. Those statues carry the technique&rsquo;s name in Thai script right where you cannot avoid reading it, and that is the whole difference between an art installation and a teaching tool.</p>
            <p>Read the shorts and you find out what the row actually is. One pair is <strong>&#3627;&#3633;&#3585;&#3591;&#3623;&#3591;&#3652;&#3629;&#3618;&#3619;&#3634;</strong> &mdash; <em>hak nguang aiyara</em>, &ldquo;breaking the elephant&rsquo;s trunk&rdquo;. Another is <strong>&#3609;&#3634;&#3588;&#3634;&#3610;&#3636;&#3604;&#3627;&#3634;&#3591;</strong>, <em>naka bit hang</em>, &ldquo;the naga twists its tail&rdquo;. The first is the tenth of the fifteen <em>Mae Mai</em>, the foundational techniques every fighter learns first. The second is the twelfth of the fifteen <em>Luk Mai</em> &mdash; the ones you are meant to reach only once the Mae Mai are already in you.</p>
            <p>So it isn&rsquo;t a row of statues. It&rsquo;s a <strong>syllabus</strong>, thirty entries long, standing in a field in the order it is meant to be learned. Which is the oldest idea in the art and the one we&rsquo;d arrived at from the other direction: these first, then those.</p>
            <p>In the app, the label does one extra job. Under every figure is the name, and under the name is <strong>the number the app is going to shout at you</strong>. Jab 1. Cross 2. Left Hook 3.</p>
            <p>The shelf isn&rsquo;t a gallery. It&rsquo;s a decoder for the voice in your headphones.</p>

            <h2>What A Phone Can Carry Home</h2>
            <p>Two things had to change on the way back, and neither of them is an improvement on that field. They&rsquo;re the parts of it you can&rsquo;t put in your pocket.</p>
            <p>The order at Bang Kung is cast into the ground, and that is a <em>strength</em> where what&rsquo;s being kept is a canon &mdash; the same thirty, in the same sequence, for everyone who has walked that row for as long as it has stood there. Nothing on a phone is that durable. What a phone can do instead is the one thing a fixed row was never asked to: keep track of which of the thirty <em>you</em> have got. So every lesson carries its place in the path with it &mdash; <strong>&ldquo;Taught at level 4 of Start Here&rdquo;</strong> is a link, and the path counts the vocabulary you have actually covered.</p>
            <p>And a field stays where it is. You walk it, you leave, and what you keep is whatever you managed to remember. <strong>&ldquo;Drill it&rdquo;</strong> loads a style that calls the technique and starts the timer, so looking something up and hitting it are two halves of one errand. That&rsquo;s the whole reason the library lives inside the app rather than on this website &mdash; not because it beats standing in front of the real thing, but because it&rsquo;s there on a Tuesday night, and the real thing is on the other side of the world.</p>
            <p>There&rsquo;s more on how the path and the shelf fit together in <a href="/blog/learn-module-guided-path-technique-library.html">the write-up of the Learn module</a>.</p>

            <h2>Not One Of Them Is Generated</h2>
            <p>Worth saying, because it cost months: every figure in the library is cut from real footage, frame by frame, by hand. None of them came out of an image generator.</p>
            <p>The failure mode of a generated technique isn&rsquo;t that it looks wrong. It&rsquo;s that it looks <em>plausible</em> and is wrong &mdash; a flat rear foot on a cross, a &ldquo;check&rdquo; that&rsquo;s really a knee, a guard hand drifting to exactly where the counter comes through. Errors that are invisible to precisely the person least equipped to catch them, who is the beginner the whole module exists for.</p>
            <p>The fighters at Bang Kung were shaped by somebody who knew what they were shaping, and named by somebody who knew what to call it. It seemed like the wrong lesson to take from them and then ignore.</p>

            <div class="verdict">
                <h3>Go And See The Shape</h3>
                <p>If a callout has ever gone past you because you didn&rsquo;t know the word, that isn&rsquo;t a gap in your fitness &mdash; it&rsquo;s a gap in the vocabulary, and it closes fast once you can see the thing. Open <strong>Learn</strong>, scroll the shelf, and read the number under the name. It&rsquo;s what I managed to carry home from a field full of concrete fighters, and the people who built that field had it right first.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'learn-module-guided-path-technique-library.html',
        title: 'From Your First Jab to Every Callout: Inside the New Learn Module',
        desc: 'Shot Caller now ships a guided eleven-level path and a library of 35 moving technique figures, so a beginner can see what the app is calling and work up to using the whole thing.',
        date: 'Aug 31, 2026',
        tag: 'Behind The Scenes',
        content: `
            <h1>From Your First Jab to Every Callout: Inside the New Learn Module</h1>
            ${renderMeta('Shotcaller Sam', 'August 31, 2026')}
            <p>A combo-calling app has one failure mode that nothing else about it can fix: it shouts <em>&ldquo;1 2 3, Right Low Kick&rdquo;</em> at somebody who doesn&rsquo;t yet know what <strong>3</strong> means. Every feature past that point &mdash; the timer, the styles, the round structure &mdash; is sitting behind a wall the beginner can&rsquo;t get over.</p>
            <p>The new <strong>Learn</strong> module is the way over it. Two halves: a guided path that hands you the vocabulary in a deliberate order, and a library where every technique the app calls is now something you can actually <em>look at</em>.</p>

            <figure class="shot">
                <img src="/assets/blog/learn-landing.webp" alt="The Learn screen in Shot Caller, showing the Start Here guided path card above category filters reading All 35, Punches 11, Kicks 7, Knees 2, Elbows 4, Defense and Movement 11." loading="lazy" width="840" height="1800">
                <figcaption>Learn, in two halves &mdash; the guided path on top, the reference underneath</figcaption>
            </figure>

            <h2>The Path: Ten Levels, In An Order That Means Something</h2>
            <p>The problem was never a shortage of material. It was <strong>sequence</strong>. <em>Nak Muay Newb</em> is 32 individual techniques and every one of them is live from the first bell &mdash; set the difficulty to Novice and a first-timer still gets hit with the full vocabulary immediately.</p>
            <p><strong>Start Here</strong> is a curated ordering of that exact pool. Ten levels to graduation, each one introducing two to five techniques and then drilling them against everything already learned:</p>
            <ul>
                <li><strong>Hands before legs.</strong> Lowest injury risk, fastest wins. Levels 1 and 2 are the jab, cross and both hooks.</li>
                <li><strong>Distance before power.</strong> The teep comes before any round kick &mdash; it&rsquo;s the safest thing the lead leg can do and it teaches range, which every later kick depends on.</li>
                <li><strong>Defense the moment you can be countered.</strong> Level 5 is checks and guards, deliberately placed straight after kicks. The moment you can kick, you can be kicked.</li>
                <li><strong>Committed shots last.</strong> Uppercuts, the overhand and the head kick punish bad fundamentals hardest, so they wait until level 10.</li>
            </ul>
            <p>The ladder is honest about where you are, because the point isn&rsquo;t the levels &mdash; it&rsquo;s the coverage. The progress bar counts how much of the callout vocabulary you can actually answer to.</p>

            <figure class="shot">
                <img src="/assets/blog/roadmap-ladder.webp" alt="The Start Here ladder: ten levels from Stance and the Two Numbers through The Committed Shots, plus a bonus elbow level, with a progress bar reading 0 of 32 callouts." loading="lazy" width="840" height="1800">
                <figcaption>&ldquo;You answer to 0 of 32 callouts&rdquo; &mdash; the ladder measures coverage, not levels</figcaption>
            </figure>

            <p>Graduate level 10 and the union of everything you&rsquo;ve been taught is <em>exactly</em> the 32 techniques Nak Muay Newb draws from. Not approximately &mdash; a test in the codebase enforces it, so the curriculum can&rsquo;t quietly drift away from what the app actually says out loud. After that there&rsquo;s a bonus eleventh level for elbows.</p>

            <h2>The Library: 35 Figures You Can Look At</h2>
            <p>A written lesson can tell you the round kick turns the hip over. It can&rsquo;t show you the shape. Every technique on the shelf now carries a moving figure &mdash; 35 of them across 28 techniques, with seven shot from both sides because the two sides genuinely differ.</p>
            <p>Here&rsquo;s the part that does the real work: <strong>the number sits right under the name.</strong> Jab 1. Cross 2. Left Hook 3. The shelf isn&rsquo;t just a reference &mdash; it&rsquo;s a decoder for the thing the app is shouting at you.</p>

            <figure class="shot">
                <img src="/assets/blog/learn-shelf.webp" alt="The technique shelf showing neon silhouette figures in a grid, each labelled with its name and callout number: Jab 1, Cross 2, Left Hook 3, Right Hook 4, Left Uppercut 5, Right Uppercut 6." loading="lazy" width="840" height="1800">
                <figcaption>The number under the name &mdash; the shelf decodes the callouts</figcaption>
            </figure>

            <p>Categories are a filter that narrows in place rather than a screen you push into, so looking something up mid-session is a tap and a scroll instead of three taps and a back button.</p>

            <h2>Every Figure Is A Lesson</h2>
            <p>Tap one and you get the written technique behind it: what it is, the key points, and the common mistakes &mdash; the ones that actually cost you, like kicking with the instep instead of the shin, or dropping the kicking-side hand right when the counter cross arrives.</p>
            <p>The figure runs six frames in 1.15 seconds, which is about 190 milliseconds a pose. That&rsquo;s right when you want the rhythm and useless when you want to know where the rear heel is at the moment of extension &mdash; so there are transport controls. Back, play, forward, and the arrow keys step. Pause lands on the extension frame, the one each figure was built around.</p>

            <figure class="shot">
                <img src="/assets/blog/learn-lesson.webp" alt="The Roundhouse Kick lesson page, showing the technique figure held at full extension above the written description and a Key Points list." loading="lazy" width="840" height="1800">
                <figcaption>Roundhouse Kick, held on the extension frame</figcaption>
            </figure>

            <h2>Then The Loop Closes</h2>
            <p>This is the bit that makes it a learning module rather than a glossary. Every lesson knows where it sits in the path, and every lesson can start a round.</p>
            <p><strong>Taught at level 4 of Start Here</strong> takes you to the level that drills it. <strong>Drill it</strong> loads a style that calls it and starts the timer. So the reference and the curriculum point at each other in both directions, and both of them point at actually training.</p>

            <figure class="shot">
                <img src="/assets/blog/learn-loop.webp" alt="The bottom of a lesson page: a link reading Taught at level 4 of Start Here, The Round Kick, above a Drill It panel listing styles that call the technique." loading="lazy" width="840" height="1564">
                <figcaption>Look it up &rarr; find it in the path &rarr; drill it. In two taps.</figcaption>
            </figure>

            <p>That&rsquo;s the whole reason the library lives inside the app instead of on a website. Looking a technique up and drilling it are two halves of the same errand.</p>

            <h2>Southpaws Included</h2>
            <p>Every figure was shot orthodox, so a southpaw browsing the library used to be looking at someone standing the other way round from them. Turn on <strong>Southpaw Mode</strong> and the figures mirror &mdash; and so does every name that carries a side.</p>
            <p>The numbering doesn&rsquo;t move, because it was always stance-relative: 3 is your lead hook whichever way you stand, and that&rsquo;s already what the callout engine says out loud. There&rsquo;s more on training left-handed <a href="/blog/southpaw-muay-thai-training-guide.html">in our southpaw guide</a>.</p>

            <h2>A Note On How They Were Made</h2>
            <p>Worth saying, because it took months longer than the alternative: the figures are cut from real footage, frame by frame. None of them are AI-generated.</p>
            <p>Image generators produce something worse than obviously wrong &mdash; they produce plausible and wrong. A flat rear foot on a cross. A &ldquo;check&rdquo; that&rsquo;s really a knee. Errors that look fine to exactly the person least equipped to spot them, which is the person using a beginner module. Not a great trade for saving an afternoon.</p>

            <h2>What&rsquo;s Free, And What&rsquo;s Missing</h2>
            <p>Level 1 of the path is free and the whole ladder is visible. Browsing the shelf is free too &mdash; the figures, the names and the numbers are all there before you pay anything. Opening a full lesson and levels 2 onward are part of Pro.</p>
            <p>And 37 techniques in the written library still have no figure, all thirteen feints among them. A lesson without one isn&rsquo;t on the shelf at all, because a grid full of placeholders reads as a half-built page where a shelf of real figures reads as a library. Each one appears the moment its footage is shot.</p>

            <div class="verdict">
                <h3>Start At Level 1, Not At The Timer</h3>
                <p>If you&rsquo;re new, don&rsquo;t start by picking a style and hitting go &mdash; that&rsquo;s the wall. Open Learn, begin level 1, and let the path hand you the vocabulary two techniques at a time. Ten levels later the entire app is talking a language you speak.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'southpaw-muay-thai-training-guide.html',
        title: 'Training Muay Thai as a Southpaw: The Adjustments Every Left-Handed Fighter Needs',
        desc: 'A guide for left-handed fighters training Muay Thai solo: stance adjustments, common mistakes orthodox-first content misses, and how to drill authentic southpaw combinations.',
        date: 'Aug 31, 2026',
        tag: 'App Guides',
        content: `
            <h1>Training Muay Thai as a Southpaw: The Adjustments Every Left-Handed Fighter Needs</h1>
            ${renderMeta('Shotcaller Sam', 'August 31, 2026')}
            <p>Roughly one in ten people is left-handed, but almost all Muay Thai instructional content, numbering systems, and combo apps are built orthodox-first. If you're a southpaw, you've probably spent training sessions doing mental gymnastics — mirroring every "jab, cross, hook" call in real time before your body can react.</p>
            <p>That translation delay is the exact opposite of what a reactive drill is supposed to build. Here's how to actually train Muay Thai as a southpaw, without constantly working against the material.</p>

            <h2>Why Southpaw Training Gets Overlooked</h2>
            <p>Most combo generators and timer apps are written by and for orthodox fighters, since they're the majority. Numbering systems like "1 = jab" assume a lead left hand. When a southpaw hears these calls, they have to flip lead and rear on the fly — a small tax on every single strike that adds up over a 5-round session and quietly caps how fast you can react.</p>

            <h2>The Core Stance Adjustments</h2>
            <p>As a southpaw, your lead hand and lead leg are your right side. Your power side — the one generating the heavy cross and rear kick — is your left. This isn't just a mirror image of orthodox technique; it changes how you close distance and where your power angles land.</p>
            <ul>
                <li><strong>Open vs. Closed Stance:</strong> Against an orthodox opponent, you're in an "open" stance — your lead legs are on the same side. This changes which angles are available compared to fighting another southpaw, where the stance is "closed."</li>
                <li><strong>The Outside Angle:</strong> Southpaws in an open stance often have easier access to the outside of an orthodox opponent's lead leg with the rear teep and rear low kick, since there's nothing blocking that lane.</li>
                <li><strong>Rear Straight Placement:</strong> Your rear cross (left hand) travels a slightly different line than an orthodox rear cross, because your hips and shoulders are rotated the opposite way. Drill it deliberately rather than assuming it's a pure mirror.</li>
            </ul>

            <h2>The Mistake Most Lefties Make</h2>
            <p>The most common error isn't technical — it's mental. Southpaws who learn primarily from orthodox instruction often just mirror everything 1:1 without questioning it, including footwork patterns that were designed around an orthodox fighter's angles. Pivots that create outside angles for an orthodox fighter can put a southpaw in a worse position if copied blindly. Treat every drill as something to test for your own stance, not just flip.</p>

            <h2>How Shot Caller Handles It</h2>
            <p>Under <strong>Advanced Settings</strong>, <strong><a href="/">Shot Caller</a></strong> has a dedicated <strong>Southpaw Mode</strong> toggle. Flip it on, and every "Left" and "Right" in the callout engine mirrors automatically — so "Left Hook" becomes your actual lead hook instead of forcing you to translate mid-combo. It's a small switch that removes the single biggest source of hesitation in southpaw solo training.</p>

            <figure class="shot">
                <img src="/assets/blog/app-training-options.webp" alt="Advanced Settings in Shot Caller showing Training Options: Southpaw Mode, Include Calisthenics and Read Techniques in Order, above the rounds, length and rest controls." loading="lazy" width="840" height="1400">
                <figcaption>Advanced Settings &rarr; Southpaw Mode. One toggle, and every &ldquo;Left&rdquo; and &ldquo;Right&rdquo; flips.</figcaption>
            </figure>


            <div class="verdict">
                <h3>Turn On Southpaw Mode First</h3>
                <p>Before you drill a single round, flip on Southpaw Mode in Advanced Settings. Every combination the app calls will already be correct for your stance, which means the only thing left to work on is your actual technique — not translation lag.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'small-apartment-muay-thai-training.html',
        title: 'How to Train Muay Thai in a Small Apartment (No Bag, No Space, No Problem)',
        desc: 'You do not need a garage gym to train Muay Thai. Here is how to run a full shadow boxing session in a small apartment, hotel room, or dorm without disturbing your neighbors.',
        date: 'Aug 30, 2026',
        tag: 'Training Plans',
        content: `
            <h1>How to Train Muay Thai in a Small Apartment (No Bag, No Space, No Problem)</h1>
            ${renderMeta('Shotcaller Sam', 'August 30, 2026')}
            <p>"I don't have room for a heavy bag" is one of the most common reasons people put off training. It's also not a real barrier. Shadow boxing — striking against air, with intent and full extension — builds the vast majority of the technical skill a heavy bag does. You just need a plan that respects thin walls and downstairs neighbors.</p>

            <h2>What You Actually Need</h2>
            <p>A patch of floor roughly six feet square, shoes off, and a phone. That's it. No bag, no mount, no mats. Everything that makes a combo-calling app valuable — reactive timing, authentic terminology, unpredictable sequencing — works exactly the same whether you're hitting a bag or hitting air.</p>

            <h2>Respect the Downstairs Neighbors</h2>
            <p>The adjustment isn't the technique, it's the landing. A few practical swaps keep a small-space session quiet:</p>
            <ul>
                <li><strong>Control your foot-down:</strong> Land kicks and knees with control instead of stomping the recovery step. The strike itself doesn't need to be loud to be sharp.</li>
                <li><strong>Skip the jumping footwork:</strong> Save switch kicks that involve a hop for a gym or park session. Standard switch kicks without the jump still build the same hip mechanics.</li>
                <li><strong>Trade volume for precision:</strong> A slower, deliberately controlled combination teaches your body the same pattern as a loud, fast one — and it's the pattern that matters when there's no bag giving you feedback.</li>
            </ul>

            <h2>Let the Audio Do the Resistance's Job</h2>
            <p>A heavy bag gives you two things shadow boxing doesn't: impact feedback and a reason to stay committed to full extension. Without a bag, the temptation is to go through combos lazily since nothing is pushing back. This is exactly where an unpredictable audio callout timer earns its keep — <strong><a href="/">Shot Caller</a></strong> calls the combination, and your job is to snap through it with full technique and a real return to guard, exactly as if it were about to be checked.</p>

            <h2>Combinations That Fit a Small Footprint</h2>
            <p>Favor combinations built around knees, elbows, and pivots, which need almost no lateral space, over combos that lean on wide lateral footwork or a long switch-kick step. You lose nothing technically — you're just choosing the tools that suit the room.</p>

            <div class="verdict">
                <h3>Consistency Beats Equipment</h3>
                <p>A six-foot square of apartment floor and a phone is a complete training setup. The bag, the mats, and the garage gym are nice-to-haves that come later — they were never the thing standing between you and showing up today.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'is-muay-thai-good-for-weight-loss.html',
        title: 'Is Muay Thai Good for Weight Loss? Calories, Realistic Results, and What Actually Works',
        desc: 'Can shadow boxing and heavy bag training help you lose weight? A realistic breakdown of calorie burn, training intensity, and how to structure sessions for fat loss.',
        date: 'Aug 29, 2026',
        tag: 'Fitness',
        content: `
            <h1>Is Muay Thai Good for Weight Loss? Calories, Realistic Results, and What Actually Works</h1>
            ${renderMeta('Shotcaller Sam', 'August 29, 2026')}
            <p>Muay Thai is routinely cited as one of the more demanding forms of cardio conditioning, and for good reason: it combines full-body strikes, constant footwork, and short bursts of high output over multiple rounds. But does that translate to actual weight loss? Broadly, yes — with a few honest caveats.</p>

            <h2>Roughly How Much You're Burning</h2>
            <p>Exact numbers depend heavily on your body weight and how hard you're actually working, but trainers commonly cite a hard round of continuous striking — shadow boxing or bag work — in the same general range as other vigorous cardio: often estimated between 500–800 calories per hour of sustained effort. A relaxed, technical session burns meaningfully less than an all-out interval session. The intensity you bring is the biggest variable, not the sport itself.</p>

            <h2>Why Unpredictable Combos Beat a Fixed Routine</h2>
            <p>Your heart rate climbs fastest when your body doesn't know what's coming next. A memorized routine, no matter how demanding on paper, gets easier every time you repeat it because your brain stops working as hard to execute it. This is the same principle behind interval training research generally: variability keeps effort — and heart rate — higher for longer.</p>
            <p>A dynamic combo-generator closes that loophole. Because <strong><a href="/">Shot Caller</a></strong> never calls the exact same sequence twice, your nervous system stays engaged round after round instead of coasting through a pattern it has already memorized.</p>

            <h2>Structuring Rounds for Fat Loss vs. Skill</h2>
            <p>The two goals pull in slightly different directions, and it's worth being deliberate about which one a given session is for:</p>

            <figure class="shot">
                <img src="/assets/blog/app-setup.webp" alt="The style selection screen with Muay Mat and Muay Tae selected, above a bar setting rounds, length, rest and difficulty." loading="lazy" width="840" height="1880">
                <figcaption>Round count, round length and rest are the three dials that decide the session.</figcaption>
            </figure>

            <ul>
                <li><strong>Fat-loss focused:</strong> Shorter rest periods, a heavier-hands style focus like <em>Muay Mat</em>, and higher round counts at a controlled pace you can sustain.</li>
                <li><strong>Skill focused:</strong> Longer rest, slower and more deliberate combinations, and a technical style focus like <em>Muay Femur</em> where precision matters more than volume.</li>
            </ul>
            <p>Both are valid training days. Just don't confuse a technical, precision-focused session for a fat-loss session — they're doing different jobs.</p>

            <div class="verdict">
                <h3>A Real Tool, Not a Magic Fix</h3>
                <p>Muay Thai training — even entirely solo, entirely at home — is a legitimate, demanding form of conditioning that can support weight loss as part of a broader plan that includes diet. It won't out-train a poor diet, but as a consistency-friendly, genuinely difficult cardio session you can do without a commute to a gym, it's hard to beat.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'home-muay-thai-equipment-guide.html',
        title: "The Complete Beginner's Equipment Guide: What You Actually Need for Home Muay Thai Training",
        desc: 'Hand wraps, gloves, a bag or none at all — here is exactly what gear beginners need (and do not need yet) to start training Muay Thai from home.',
        date: 'Aug 28, 2026',
        tag: 'Gear Guides',
        content: `
            <h1>The Complete Beginner's Equipment Guide: What You Actually Need for Home Muay Thai Training</h1>
            ${renderMeta('Shotcaller Sam', 'August 28, 2026')}
            <p>Gear checklists for combat sports have a way of spiraling — wraps, gloves, shin guards, a bag, a mount, a mouthguard, headgear. Almost none of that is required to start. Here's what actually matters at each stage.</p>

            <h2>The Non-Negotiables</h2>
            <ul>
                <li><strong>Hand wraps:</strong> Even for shadow boxing, wrapping your hands builds a good habit for wrist support and protects your knuckles the moment you do start hitting something.</li>
                <li><strong>Something to structure the session:</strong> A round timer with real combinations to react to — like <strong><a href="/">Shot Caller</a></strong> — is the difference between a workout and aimless flailing.</li>
                <li><strong>Shoes or bare feet on an appropriate surface:</strong> Whatever lets you pivot without slipping or scraping your skin raw.</li>
            </ul>

            <h2>If You're Hitting Something</h2>
            <p>Once you add a heavy bag — a hanging bag, a freestanding base for apartments, or even a securely mounted banana bag — add two things: bag gloves sized for your hand and the bag's density, and shin guards if you're kicking regularly while your shins are still conditioning. Neither needs to be expensive to do its job.</p>

            <h2>If You're Shadow Boxing Only</h2>
            <p>You genuinely need nothing beyond wraps. A mirror is a nice-to-have for visual self-correction, but it isn't mandatory — an audio callout timer replaces a lot of that self-correction by forcing you to react on a beat instead of admiring your form.</p>

            <h2>What You Don't Need Yet</h2>
            <p>Competition gloves, headgear, and thigh pads are sparring and fight-day gear. Buying them before you've built a consistent solo habit is a common way beginners burn money on equipment that sits in a closet. Let your training habit prove itself first.</p>

            <div class="verdict">
                <h3>Start With Wraps and an App</h3>
                <p>Everything past hand wraps and a good callout timer is an upgrade you earn by showing up consistently, not a prerequisite to start. Begin with the minimum, and let your own training tell you what to add next.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'hybrid-muay-thai-calisthenics-workout.html',
        title: 'Building a Hybrid Muay Thai + Calisthenics Workout: Strength Training Without a Gym',
        desc: 'Combine Muay Thai striking with bodyweight strength work. Here is how to structure a hybrid calisthenics and combo-generator workout for full-body conditioning.',
        date: 'Aug 27, 2026',
        tag: 'Training Plans',
        content: `
            <h1>Building a Hybrid Muay Thai + Calisthenics Workout: Strength Training Without a Gym</h1>
            ${renderMeta('Shotcaller Sam', 'August 27, 2026')}
            <p>Striking builds sharp conditioning and rotational power, but it doesn't build much raw pushing or posterior-chain strength on its own. Calisthenics fills exactly that gap, and it doesn't require a single piece of gym equipment — just a bit of floor space and the willingness to mix disciplines in the same session.</p>

            <h2>Why the Combination Works</h2>
            <p>Bodyweight strength work — push-ups, squats, planks, lunges — builds the structural strength that makes every strike hit harder and every round feel easier to sustain. Meanwhile, the striking keeps the session from turning into a plain calisthenics circuit; you're still drilling reactive technique, just with strength work woven through it as active recovery.</p>

            <h2>How Shot Caller Blends Them</h2>
            <p>Under <strong>Advanced Settings</strong>, the <strong>Include Calisthenics</strong> toggle adds bodyweight exercises like jumping jacks and high knees directly into your combo rounds. Rather than treating strength work as a separate workout bolted onto the end, it's interleaved with striking — so your heart rate never gets the chance to fully settle, and your muscles get a break from throwing strikes without the round actually slowing down.</p>

            <figure class="shot">
                <img src="/assets/blog/app-training-options.webp" alt="Advanced Settings in Shot Caller showing Training Options: Southpaw Mode, Include Calisthenics and Read Techniques in Order, above the rounds, length and rest controls." loading="lazy" width="840" height="1400">
                <figcaption>Include Calisthenics mixes bodyweight work into the same callout stream.</figcaption>
            </figure>


            <h2>A Sample Hybrid Round Structure</h2>
            <p>Five rounds, alternating focus:</p>
            <ul>
                <li><strong>Round 1 — Pure Combos:</strong> Standard striking combinations to establish rhythm and warm the joints.</li>
                <li><strong>Round 2 — Combos + Calisthenics On:</strong> The app weaves in bodyweight moves between combinations, keeping intensity high without added striking volume.</li>
                <li><strong>Round 3 — Pure Combos, Heavier Style:</strong> Switch to a heavy-hands focus like <em>Muay Mat</em> for pure output.</li>
                <li><strong>Round 4 — Combos + Calisthenics On:</strong> Back to the hybrid format as fatigue sets in — this is where the conditioning work really counts.</li>
                <li><strong>Round 5 — Freestyle:</strong> Whatever combination of the two your body has left, finishing on strikes.</li>
            </ul>

            <div class="verdict">
                <h3>Toggle It On for Full-Body Conditioning</h3>
                <p>If your solo sessions have started to feel like pure cardio with nothing left for strength, flip on Include Calisthenics. It's a small setting that turns a striking-only workout into genuine full-body conditioning, no gym required.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'best-shadow-boxing-apps.html',
        title: 'The Best Shadow Boxing & Heavy Bag Apps for 2026',
        desc: 'What to look for in the best shadow boxing app: an authentic heavy bag audio callout timer, dynamic kickboxing combo generator, and true martial arts pacing.',
        date: 'Aug 26, 2026',
        tag: 'Comparisons',
        content: `
            <h1>The Best Shadow Boxing & Heavy Bag Apps for 2026</h1>
            ${renderMeta('Shotcaller Sam', 'August 26, 2026')}
            
            <p>If you train solo—whether you're shadow boxing in your living room, hitting a heavy bag in a garage gym, or drilling combos before a class—a good training app can be the difference between a highly productive session and mindlessly repeating the same three punches for twenty minutes.</p>

            <p>Without a coach holding pads and calling out combinations, it’s remarkably easy to fall into repetitive, low-effort routines. A <strong>combo-generator application</strong> acts as a digital pad-holder, keeping your brain engaged and forcing you to react to audio cues.</p>

            <p>But not all apps are created equal. Let’s break down what actually matters and look at the top contenders in 2026.</p>

            <h2>Where Most Apps Fall Short</h2>
            <p>If you search the app store for a "heavy bag timer" or "kickboxing combo generator," you'll find dozens of options. However, most of them suffer from the same three problems:</p>

            <figure class="shot">
                <img src="/assets/blog/app-callout.webp" alt="A live round in Shot Caller: Round 1 of 5, a 2:52 round clock, and the technique Low Kick called on screen above Pause and Stop." loading="lazy" width="840" height="1440">
                <figcaption>A live round: what is called, and how long is left.</figcaption>
            </figure>

            <ul>
                <li><strong>Boxing Bias:</strong> They are built for western boxing first. Kicks and knees are simply tacked onto the end of punch routines.</li>
                <li><strong>Predictability:</strong> They loop a predefined set of 15 combinations, which you memorize by your third workout.</li>
                <li><strong>Generic Terminology:</strong> They use numbering systems (1 = jab, 2 = cross) that completely ignore authentic Muay Thai strikes and defenses like the teep, sok (elbow), and checks.</li>
            </ul>

            <h2>Top Contenders in 2026</h2>

            <h3>1. FightFlow (Great for Fitness Kickboxing)</h3>
            <p>FightFlow has built a huge following, and for good reason—it features a highly polished interface and a gamified experience. It’s excellent for anyone looking to get a sweat on and burn calories. </p>
            <p><strong>The Catch:</strong> It leans very heavily into cardio kickboxing conventions. You can expect to throw high-volume punch combinations with exactly one kick to finish. It’s less ideal if you’re looking to focus authentically on the pacing, clinching, and defensive work required for real Muay Thai.</p>

            <h3>2. Heavy Bag Pro (Great for Guided Workouts)</h3>
            <p>Heavy Bag Pro takes a different approach by offering hundreds of pre-recorded, guided workout tracks. It feels more like attending a digital class, complete with a coach walking you through a specific routine for 30 minutes.</p>
            <p><strong>The Catch:</strong> Because the workouts are pre-recorded tracks, they lack dynamic randomization. Once you do a specific workout track a few times, you know exactly what’s coming next, which removes the reactive, brain-engaging element of true pad work.</p>

            <h3>3. Shot Caller (Best for Authentic Muay Thai)</h3>
            <p>We built <strong><a href="/">Shot Caller</a></strong> precisely because we couldn't find an app that respected the "Art of 8 Limbs." </p>
            <p>Shot Caller uses a dynamic engine that randomly generates infinite, biomechanically sound combinations on the fly. It utilizes true Nak Muay terminology, calling out strikes like "Teep," "Sok," and "Khao." Most importantly, the app lets you choose targeted Thai fighting styles. Want to work heavy hands and low kicks? Select <em>Muay Mat</em> mode. Want to work long-range kicks and evasion? Switch to <em>Muay Tae</em>.</p>

            <div class="verdict">
                <h3>The Verdict</h3>
                <p>If you want a fitness-focused cardio session with a slick UI, <strong>FightFlow</strong> is great. If you want a pre-recorded guided class, try <strong>Heavy Bag Pro</strong>. But if you train Muay Thai and want an infinite, highly authentic digital pad-holder that dynamically tests your skills using authentic terminology, <strong>Shot Caller</strong> is unmatched.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'muay-thai-timer-app-comparison.html',
        title: 'Shot Caller vs. FightFlow vs. Heavy Bag Pro: Which Muay Thai App is Best?',
        desc: 'A feature-by-feature comparison of Shot Caller, FightFlow, and Heavy Bag Pro comparing callout authenticity, round customization, and dynamic combo generation.',
        date: 'Aug 25, 2026',
        tag: 'Comparisons',
        content: `
            <h1>Shot Caller vs. FightFlow vs. Heavy Bag Pro: Which Muay Thai App is Best?</h1>
            ${renderMeta('Shotcaller Sam', 'August 25, 2026')}

            <p>If you are looking to elevate your solo heavy bag or shadow boxing sessions, the top digital tools on the market consistently boil down to three options: <strong>FightFlow</strong>, <strong>Heavy Bag Pro</strong>, and <strong>Shot Caller</strong>. </p>
            <p>Each app takes a completely different philosophical approach to combat sports training. Which one should you install? Here is an honest, feature-by-feature breakdown.</p>

            <h2>The High-Level Differences</h2>
            <ul>
                <li><strong>FightFlow:</strong> A highly polished, gamified app designed heavily around western boxing and cardio-kickboxing volume.</li>
                <li><strong>Heavy Bag Pro:</strong> A library of static, pre-recorded audio workouts styled like a digital fitness class.</li>
                <li><strong>Shot Caller:</strong> A dynamic, infinitely generating audio callout engine built specifically around authentic Muay Thai styles and terminology.</li>
            </ul>

            <h2>Feature Comparison Breakdown</h2>
            
            <table>
                <thead>
                    <tr>
                        <th>Feature</th>
                        <th>Shot Caller</th>
                        <th>FightFlow</th>
                        <th>Heavy Bag Pro</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Combo Generation</strong></td>
                        <td>Infinite, dynamic algorithm</td>
                        <td>Dynamic, boxing-heavy</td>
                        <td>Static, pre-recorded tracks</td>
                    </tr>
                    <tr>
                        <td><strong>Authentic Thai Terms</strong></td>
                        <td>Yes (Teep, Sok, Khao, Check)</td>
                        <td>No (Numbers & Generic Kicks)</td>
                        <td>No (Standard Kickboxing)</td>
                    </tr>
                    <tr>
                        <td><strong>Style Focus Modes</strong></td>
                        <td>Yes (Muay Mat, Femur, Khao, etc.)</td>
                        <td>No (General)</td>
                        <td>No (Categorized by intensity)</td>
                    </tr>
                    <tr>
                        <td><strong>Custom Round Timers</strong></td>
                        <td>Fully customizable</td>
                        <td>Fully customizable</td>
                        <td>Pre-set to the workout track</td>
                    </tr>
                </tbody>
            </table>

            <h2>1. Callout Authenticity & Terminology</h2>
            <p>If you train in a real Muay Thai gym, you are used to a coach yelling "Teep," "Check," or "Elbow." <span class="highlight">FightFlow</span> and <span class="highlight">Heavy Bag Pro</span> primarily lean on standard western boxing translation: calling out a "1-2-3-Right Kick."</p>
            <p><strong>Shot Caller</strong> was built for Nak Muays. The audio engine uses the actual terminology of the sport, and equally importantly, calls for defensive maneuvers like checks and slips mid-combo, forcing you to maintain a defensive mindset.</p>

            <h2>2. Reactive Training vs. Rote Memorization</h2>
            <p><span class="highlight">Heavy Bag Pro</span> excels if you don't want to think; you just press play on a 30-minute track and follow the coach. The downside is that you are listening to a static MP3 file. Once you've done a track a few times, you anticipate the calls.</p>

            <figure class="shot">
                <img src="/assets/blog/app-callout.webp" alt="A live round in Shot Caller: Round 1 of 5, a 2:52 round clock, and the technique Low Kick called on screen above Pause and Stop." loading="lazy" width="840" height="1440">
                <figcaption>One technique at a time, called out loud, against a running round clock.</figcaption>
            </figure>

            <p>Both <span class="highlight">FightFlow</span> and <span class="highlight">Shot Caller</span> use procedural generation, meaning no two rounds are ever the same. However, Shot Caller takes this a step further by grouping combos into actual Thai fighting styles (such as the aggressive, low-kicking <em>Muay Mat</em> or the technical <em>Muay Femur</em>).</p>

            <div class="verdict">
                <h3>Final Thought</h3>
                <p>There is no "wrong" app here—it depends on your goals. For a sweat-inducing cardio workout, FightFlow is fantastic. For guided classes, Heavy Bag Pro is unmatched. But if you want a tool that authentically replicates an experienced Thai pad-holder challenging your timing, defense, and technique, <strong>Shot Caller</strong> is the clear choice.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'why-i-built-shotcaller.html',
        title: 'Why We Built Shot Caller: The Muay Thai App We Couldn\'t Find',
        desc: 'The origin story of Shot Caller, and why generic shadow boxing apps fail to capably capture the Art of 8 Limbs.',
        date: 'Aug 24, 2026',
        tag: 'Behind The Scenes',
        content: `
            <h1>Why We Built Shot Caller: The Muay Thai App We Couldn't Find</h1>
            ${renderMeta('Shotcaller Sam', 'August 24, 2026')}

            <p>The idea for Shot Caller was born out of frustration in a damp, poorly-insulated garage gym.</p>

            <p>Like many practitioners, I frequently trained solo. Showing up to the gym for classes wasn't always possible, so I'd spend hours on my heavy bag at home. But hitting a bag for rounds on end can quickly devolve into sloppy habits. Without a coach, you start dropping your hands, abandoning defense, and throwing the same three comfortable combinations over and over.</p>

            <h2>The Shortcomings of Existing Apps</h2>
            <p>To fix this, I downloaded every "shadow boxing app" and "combo generator" on the market. Most of them were beautifully designed, but the moment I pressed play, it became obvious they were built by—and for—western boxers.</p>
            <p>I would hear calls like <em>"One, Two, Three, Four, Right Kick!"</em> It was all high-volume punch output with a token kick slapped onto the end for flavor. I wanted to drill knees. I wanted to throw slicing elbows. I wanted an app to yell "Check!" forcing me to lift my leg before firing back.</p>

            <h2>Building a Digital Pad-Holder</h2>
            <p>A good Thai pad session has a specific rhythm. It’s not just a barrage of strikes. A good pad-holder will throw a kick at you to test your guard, ask you to teep them away, and then command a heavy roundhouse.</p>

            <figure class="shot">
                <img src="/assets/blog/app-callout.webp" alt="A live round in Shot Caller: Round 1 of 5, a 2:52 round clock, and the technique Low Kick called on screen above Pause and Stop." loading="lazy" width="840" height="1440">
                <figcaption>A digital pad-holder: it calls the shot, you throw it.</figcaption>
            </figure>

            <p>I built <strong>Shot Caller</strong> to emulate that rhythm. We threw out the generic boxing templates and mapped out the biomechanics of real Muay Thai.</p>
            
            <ul>
                <li><strong>Authentic Pacing:</strong> Combos range from single, devastating power strikes to complex 5-strike flurries, mixed with defensive actions.</li>
                <li><strong>True Terminology:</strong> Using proper Nak Muay terms so the audio cues translate directly to what you'll hear in a real gym in Thailand.</li>
                <li><strong>Stylistic Approaches:</strong> Because no two fighters fight the same, we programmed specific modes. You can train like a <em>Muay Khao</em> (clincher/knee fighter) for three rounds, then switch to a <em>Muay Tae</em> (heavy kicker) for the next three.</li>
            </ul>

            <div class="verdict">
                <h3>Our Mission</h3>
                <p>Shot Caller was built by practitioners, for practitioners. It is designed to be the ultimate companion for the days you can't make it to the mats, ensuring your solo work remains sharp, reactive, and relentlessly authentic.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'how-to-optimize-heavy-bag-workouts.html',
        title: 'How to Optimize Your Heavy Bag Workouts with an Audio Callout Timer',
        desc: 'Actionable tips and training methods for using a kickboxing combo generator to improve your shadow boxing and heavy bag sessions.',
        date: 'Aug 23, 2026',
        tag: 'App Guides',
        content: `
            <h1>How to Optimize Your Heavy Bag Workouts with an Audio Callout Timer</h1>
            ${renderMeta('Shotcaller Sam', 'August 23, 2026')}

            <p>A heavy bag is arguably the most valuable piece of equipment for a solo martial artist. However, without direction, staring at a bag for three minutes often reinforces bad habits. You fatigue, your output drops, and you stop practicing defense.</p>

            <p>Using an audio callout timer or combo generator like <strong>Shot Caller</strong> immediately fixes this by outsourcing the mental load of <em>what</em> to throw. Here is how to structure your session to get the most out of it.</p>

            <h2>1. Warm Up with Intent</h2>
            <p>Don't jump immediately into complex, high-intensity combinations. Use your first two rounds purely to warm up the nervous system.</p>
            <p>In Shot Caller, set your style to <strong>"Nak Muay Newb"</strong> or <strong>"Meat & Potatoes"</strong> for rounds one and two. These modes prioritize fundamental, high-percentage strikes (1-2s, single kicks, teeps). Focus 100% on your balance, the snap of your punches, and returning to your stance perfectly after every strike.</p>

            <h2>2. Don't Stare at the Screen</h2>
            <p>The entire point of an <em>audio</em> callout timer is to keep your eyes forward. Put your phone on a bench or tripod out of your direct line of sight. Keep your chin tucked, eyes on the "opponent" (the center of the bag), and rely entirely on your hearing to react.</p>

            <figure class="shot">
                <img src="/assets/blog/app-callout.webp" alt="A live round in Shot Caller: Round 1 of 5, a 2:52 round clock, and the technique Low Kick called on screen above Pause and Stop." loading="lazy" width="840" height="1440">
                <figcaption>The screen is the fallback &mdash; the callout is audio first.</figcaption>
            </figure>


            <h2>3. Treat Defensive Calls as Real Threats</h2>
            <p>When the app calls <strong>"Check"</strong> or <strong>"Slip,"</strong> do it with urgency. Treat the heavy bag as if it is actively fighting back. If the combo is "Check, Lead Hook, Low Kick," envision the incoming kick, physically raise your block to meet it, plant your foot firmly, and explode into the hook.</p>

            <h2>4. Divide Your Rounds by Style</h2>
            <p>To avoid monotony in a 6 or 8-round workout, change your fighting style focus every two rounds. A fantastic template looks like this:</p>
            <ul>
                <li><strong>Rounds 1-2:</strong> Warmup / Meat & Potatoes.</li>
                <li><strong>Rounds 3-4:</strong> <em>Muay Mat</em> focus. The app will prioritize heavy hands finishing with low kicks. Dig your feet in and throw with bad intentions.</li>
                <li><strong>Rounds 5-6:</strong> <em>Muay Tae</em> focus. The engine will call an exhausting amount of body and head kicks. Focus on hip rotation and flexibility.</li>
            </ul>

            <div class="verdict">
                <h3>Track Your Consistency</h3>
                <p>Progress in combat sports isn't made in a single, brutal workout; it's made through weeks of relentless consistency. Use Shot Caller's <strong>Workout Log</strong> feature to track the rounds you put in, and trust the process.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'overcoming-the-muay-thai-learning-curve.html',
        title: 'Overcoming the Muay Thai Learning Curve: How to Keep Training When It Gets Hard',
        desc: 'Muay Thai is famously brutal on beginners. Here is how to conquer the early learning curve and use tools like a combination generator to build confidence.',
        date: 'Aug 22, 2026',
        tag: 'Training Mindset',
        content: `
            <h1>Overcoming the Muay Thai Learning Curve: How to Keep Training When It Gets Hard</h1>
            ${renderMeta('Shotcaller Sam', 'August 22, 2026')}

            <p>The first few months of Muay Thai training are notoriously difficult. Unlike some fitness routines where you can simply "muscle through" a workout, the Art of 8 Limbs requires tremendous coordination, balance, and fine motor skills. When your shins are bruised, your hips are tight, and you still can't throw a roundhouse without losing your balance, it’s easy to feel entirely demoralized.</p>

            <p>Every single practitioner—from your gym's newest white shirt to world champions fighting at Rajadamnern Stadium—started exactly where you are. Here is how to navigate the infamous Muay Thai learning curve.</p>

            <h2>Embrace Being Bad </h2>
            <p>The biggest roadblock to progression isn't physical weakness; it is the ego. Beginners often paralyze themselves with frustration because they expect their body to immediately perform complex biomechanical movements. A proper Muay Thai roundhouse is a full-body whipping motion that contradicts natural human instinct. It takes thousands of repetitions to wire into your nervous system. Expect to be clumsy, and embrace the awkwardness as data you can use to correct your form.</p>

            <h2>Focus on Balance Before Power</h2>
            <p>When beginners hit the heavy bag, their instinct is to throw as hard as possible. This is a mistake. Power is the byproduct of proper technique, and proper technique is supported entirely by balance.</p>
            <p>If you fall off-center after throwing a teep, or if you have to take three stutter-steps to catch yourself after missing a hook, you are prioritizing power over structure. Slow down. Throw strikes at 40% speed and focus entirely on whether your feet are back in a solid stance afterward.</p>

            <h2>Outsource the Mental Load</h2>
            <p>When shadowing boxing or hitting the bag outside of class, beginners often "freeze up" because they simply don't know what combinations to throw. This leads to them drilling the same 1-2, 1-2 over and over, stunting their growth.</p>

            <figure class="shot">
                <img src="/assets/blog/roadmap-ladder.webp" alt="The Start Here ladder: ten levels from Stance and the Two Numbers through The Committed Shots, with a progress bar reading 0 of 32 callouts." loading="lazy" width="840" height="1800">
                <figcaption>The path decides the order, so you don&rsquo;t have to.</figcaption>
            </figure>

            <p>This is exactly why tools like <strong>Shot Caller</strong> are so effective for beginners. By using an audio callout timer in "Nak Muay Newb" mode, the app tells you exactly what to throw. You don't have to invent combinations; you simply listen to the callout (e.g., "Jab, Cross, Teep"), throw the sequence, reset your stance, and wait for the next command. It removes the paralyzing "what do I do next" anxiety.</p>

            <h2>Shadow Box in the Mirror</h2>
            <p>The heavy bag is forgiving; it stops your momentum. Shadow boxing is where true technique is forged because it forces you to control your own body weight. Spending just ten minutes a day shadow boxing in front of a mirror allows you to monitor your guard (are your hands dropping?) and your stance (are your feet too narrow?).</p>

            <div class="verdict">
                <h3>The 10,000 Rep Rule</h3>
                <p>There are no shortcuts or cheat codes in Muay Thai. The learning curve is flattened entirely by repetition. Show up to class, check your ego at the door, and use your solo training days to slowly, methodically wire the fundamentals into your muscle memory.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'getting-started-with-shot-caller-callouts.html',
        title: 'Overcoming the App Learning Curve: Mastering Thai Callouts',
        desc: 'Intimidated by true Muay Thai terminology? Here is how to use Shot Caller\'s built-in guided paths and technique library to confidently learn the callouts.',
        date: 'Aug 21, 2026',
        tag: 'App Guides',
        content: `
            <h1>Overcoming the App Learning Curve: Mastering Thai Callouts</h1>
            ${renderMeta('Shotcaller Sam', 'August 21, 2026')}

            <p>One of the most common pieces of feedback we get from new users is: <em>"This app is amazing, but I don't know what half of these words mean!"</em></p>

            <p>We purposefully built <strong>Shot Caller</strong> using authentic Thai terminology. Instead of "Front Kick," you hear <strong>"Teep."</strong> Unlike boxing apps that just use numbers, you hear commands to <strong>"Check"</strong> or <strong>"Lean Back."</strong> If you are transitioning from western boxing, or if you are entirely new to martial arts, this audio learning curve can feel intimidating. Don't worry—we built specific features into the app to help you master it.</p>

            <h2>1. Use the "Start Here" Guided Path</h2>
            <p>You don't need to learn 50 different strikes on day one. On the app's home screen, you will find a <strong>"Start Here"</strong> section containing a 10-level guided path. Level 1 starts with only the most basic punches and a standard roundhouse kick. As you complete rounds and progress through the levels, the app slowly drip-feeds new vocabulary (like elbows, checks, and parries) into your sessions.</p>

            <figure class="shot">
                <img src="/assets/blog/roadmap-ladder.webp" alt="The Start Here ladder: ten levels from Stance and the Two Numbers through The Committed Shots, with a progress bar reading 0 of 32 callouts." loading="lazy" width="840" height="1800">
                <figcaption>Ten levels, and a bar counting how much of the callout vocabulary you can answer to.</figcaption>
            </figure>


            <h2>2. Explore the Technique Library</h2>
            <p>If the app calls out a technique and you find yourself freezing because you don't know how to throw it, tap the <strong>"Learn"</strong> button in the bottom navigation bar. Our comprehensive technique library contains an entry for every single callout in the app.</p>
            <p>Tap on a technique to see exactly how it is spelled, hear its audio pronunciation in isolation, and read a breakdown of how the strike or defense should be executed.</p>

            <h2>3. Stick to "Nak Muay Newb" Mode</h2>
            <p>When you are setting up your workout, Shot Caller allows you to select your fighting style Focus. Resist the urge to jump straight into complex styles like <em>Muay Femur</em> (which is heavy on tricky counters) or <em>Muay Sok</em> (which calls endless close-range elbows).</p>
            <p>Select the <strong>"Nak Muay Newb"</strong> style. This mode restricts the combination generator to simple, 2-to-3 strike combos using foundational techniques. It gives you the space to react to basic Thai terms without getting overwhelmed by complex strings of attacks.</p>

            <div class="verdict">
                <h3>It Only Takes a Few Sessions</h3>
                <p>Learning the callouts is just like learning the physical techniques: it requires a little bit of repetition. After three or four sessions with the app, your brain will stop translating "Teep" into "Push Kick" and you will simply lift your leg and fire. Lean on the Learn tab, start at Level 1, and enjoy the process of becoming a true Nak Muay.</p>
            </div>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'muay-thai-styles-explained.html',
        title: 'The Major Muay Thai Styles Explained: Muay Mat, Muay Tae, & More',
        desc: 'Understand the different fighting styles in Muay Thai (Muay Mat, Muay Femur, Muay Khao, Muay Tae) and how to train them.',
        date: 'Aug 20, 2026',
        tag: 'Technique',
        content: `
            <h1>The Major Muay Thai Styles Explained</h1>
            ${renderMeta('Shotcaller Sam', 'August 20, 2026')}
            <p>One of the beautiful things about Muay Thai is that no two fighters look exactly the same. The sport recognizes several primary "styles" of fighting, which dictate a fighter's strategy and favored weapons.</p>
            <h2>Muay Mat (Heavy Puncher/Low Kicker)</h2>
            <p>A Muay Mat relies on forward pressure, heavy hands, and devastating low kicks. They aim to end the fight early through sheer power and volume. <strong>How to train it:</strong> Sit down on your punches, focus on boxing combinations that end in hard leg kicks, and practice cutting off the ring.</p>

            <figure class="shot">
                <img src="/assets/blog/app-setup.webp" alt="The style selection screen with Muay Mat and Muay Tae selected, above a bar setting rounds, length, rest and difficulty." loading="lazy" width="840" height="1880">
                <figcaption>Select one style or stack several &mdash; the callout pool is the union of what you pick.</figcaption>
            </figure>

            <h2>Muay Tae (The Kicker)</h2>
            <p>A Muay Tae controls the distance and scores heavily with roundhouse kicks to the body and arms. They use kicks to break an opponent's guard and drain their stamina. <strong>How to train it:</strong> Volume kicking. Drill double and triple roundhouses off the same leg, and focus on fast retractions.</p>
            <h2>Muay Khao (The Knee Fighter)</h2>
            <p>A Muay Khao excels at moving forward, absorbing or parrying strikes, and wrapping their opponent in the clinch to deliver relentless knees. <strong>How to train it:</strong> Work the heavy bag at close range, stepping straight in, establishing a collar tie, and throwing marching knees.</p>
            <h2>Muay Femur (The Technician)</h2>
            <p>A Muay Femur is a master of timing, evasion, and counters. They fight beautifully, often leaning backward to evade high kicks and returning with sharp teeps or fast strikes. <strong>How to train it:</strong> Lower your output volume but increase your precision. Drill checks, slips, and immediately returning fire.</p>
            <div class="verdict">
                <h3>Train Them All with Shot Caller</h3>
                <p>Shot Caller features dedicated style modes for all of these approaches. Select "Muay Mat" to receive boxing-heavy callouts, or "Muay Khao" to be prompted for relentless knees and clinch work.</p>
            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'dutch-kickboxing-vs-muay-thai.html',
        title: 'Dutch Kickboxing vs. Traditional Muay Thai: How They Differ',
        desc: 'What is the difference between Dutch rules kickboxing and traditional Muay Thai? Explore the rules, stances, and combo philosophy.',
        date: 'Aug 19, 2026',
        tag: 'Comparisons',
        content: `
            <h1>Dutch Kickboxing vs. Traditional Muay Thai</h1>
            ${renderMeta('Shotcaller Sam', 'August 19, 2026')}
            <p>While both are devastating striking arts, Dutch Kickboxing and Traditional Muay Thai have deeply varied philosophies developed under different rulesets and cultural influences.</p>
            <h2>The Rules Dictate the Style</h2>
            <p>Traditional Muay Thai allows elbows, extensive clinching, sweeps, and catches. This leads to a taller, more evenly weighted stance to allow for quick checks and teeps (push kicks).</p>
            <p>Dutch Kickboxing (the style popularized by legends like Ramon Dekkers and Ernesto Hoost) traditionally prohibits elbows and severely limits the clinch. Fighters stand with a heavier, more boxing-oriented base, relying on a tight guard to block kicks rather than checking them.</p>
            <h2>Combo Generation: Volume vs. Single Power Strikes</h2>
            <p>A typical Muay Thai exchange might consist of a teep to establish distance, followed by a singular, crushing body kick. Evasion is prioritized.</p>
            <p>Dutch kickboxing is built on high-pressure combinations. A fighter will throw a heavy 3-to-4 punch boxing combination specifically designed to open up the guard, finishing the sequence with a devastating low kick.</p>
            <div class="verdict">
                <h3>Drill Both on the Heavy Bag</h3>
                <p>You don't have to choose permanently. Inside Shot Caller, you can select the <strong>Dutch Kickboxing</strong> style mode to drill high-volume boxing-to-low-kick combos, or switch to traditional Thai modes to practice your teeps and checks. Being proficient in both rhythms makes you a much deadlier striker.</p>
            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'building-custom-combinations.html',
        title: 'How to Build Custom Muay Thai Combinations for the Heavy Bag',
        desc: 'Stop throwing the same 1-2-kick every round. Learn how to sequence logical, effective custom combinations for your solo workouts.',
        date: 'Aug 18, 2026',
        tag: 'App Guides',
        content: `
            <h1>How to Build Custom Muay Thai Combinations</h1>
            ${renderMeta('Shotcaller Sam', 'August 18, 2026')}
            <p>One of the easiest traps to fall into during a heavy bag session is combo stagnation. If you rely on muscle memory without actively thinking, your brain will naturally default to the path of least resistance: a jab, a cross, and a right roundhouse.</p>
            <p>To train properly, you need to sequence strikes that logically set up the next strike.</p>
            <h2>The Formula for a Good Combination</h2>
            <ul>
                <li><strong>Change Levels:</strong> Don't throw all strikes at the head. A jab (high) sets up a rear body hook (low), which in turn drops the opponent's guard for a head kick (high).</li>
                <li><strong>Alternate Sides:</strong> (Left-Right-Left-Right). If your last strike was a right cross, your weight naturally shifts over your left leg, making a left hook or a left switch-kick the fastest, most powerful follow-up.</li>
                <li><strong>Mask the Kick with Punches:</strong> Throwing a naked low kick is easily checked. Instead, throw a 3-punch combo. As the opponent raises their guard to protect their face, their vision is obscured, making the low kick invisible until it lands.</li>
            </ul>
            <div class="verdict">
                <h3>Taking Control in Shot Caller</h3>
                <p>While dynamic generation is great, sometimes you want to drill a specific fight plan. Shot Caller’s <strong>Technique Editor</strong> allows you to build completely custom combo sets. Select the exact strikes you want to chain together, uncheck the ones you don't want to drill today, and let the app cycle through your personalized playbook.</p>

            <figure class="shot">
                <img src="/assets/blog/app-manage.webp" alt="The Technique Manager screen, where technique sets can be edited, favourited, or built into a new custom style." loading="lazy" width="840" height="1800">
                <figcaption>Technique Manager: edit a set, star favourites, or build a style of your own.</figcaption>
            </figure>

            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'gamifying-the-grind-workout-logs.html',
        title: 'Gamifying the Grind: Why Tracking Training Streaks Matters',
        desc: 'Consistency beats intensity every time. Discover how logging workouts and hitting streak goals can keep you showing up to the bag.',
        date: 'Aug 17, 2026',
        tag: 'Behind The Scenes',
        content: `
            <h1>Gamifying the Grind: Why Tracking Training Streaks Matters</h1>
            ${renderMeta('Shotcaller Sam', 'August 17, 2026')}
            <p>In combat sports, the most dangerous fighter isn't the most talented one; it's the one who shows up every single day. A thirty-minute heavy bag session done five days a week will absolutely eclipse a single, grueling three-hour session done once a month.</p>
            <p>But building that daily habit is incredibly difficult, especially when you are training alone without a coach holding you accountable.</p>
            <h2>The Psychology of the Streak</h2>
            <p>This is where gamification becomes a valid psychological tool. By tracking your training days and forcing yourself not to "break the streak," you shift your goal from an arbitrary performance metric to a simple binary outcome: <em>Did I show up today? Yes or no.</em></p>
            <h2>Tracking with Charms and Logs</h2>
            <p>We purposefully built a <strong>Workout Log</strong> and a <strong>Charm (Achievement) System</strong> into Shot Caller for exactly this reason.</p>

            <figure class="shot">
                <img src="/assets/blog/app-loglist.webp" alt="The Workout Logs summary: current and best streak, earned and locked charms, and a recent workouts list with one logged session." loading="lazy" width="840" height="1280">
                <figcaption>Streaks, charms and the session list &mdash; all written the moment a workout completes.</figcaption>
            </figure>

            <ul>
                <li><strong>Visual Accountability:</strong> After every round you complete via the app timer, the session is logged. You can review your history to ensure your volume isn't dropping off over the month.</li>
                <li><strong>Earning Charms:</strong> As you hit escalating round counts (10, 50, 100, 500 rounds), you earn digital charms. It sounds trivial, but that tiny hit of dopamine can be exactly the push you need to put your wraps on when you don't feel like training.</li>
            </ul>
            <div class="verdict">
                <h3>Focus on Volume</h3>
                <p>Stop worrying about whether your strikes feel perfect every session. Focus purely on putting time on the clock. Open Shot Caller, commit to just three rounds, log the session, and keep the streak alive. The technique will follow.</p>
            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'solo-drills-muay-khao.html',
        title: 'Solo Heavy Bag Drills for the Muay Khao (Knee Fighter)',
        desc: 'How to utilize the heavy bag when you favor the clinch and knees over long-range striking.',
        date: 'Aug 16, 2026',
        tag: 'Technique',
        content: `
            <h1>Solo Heavy Bag Drills for the Muay Khao</h1>
            ${renderMeta('Shotcaller Sam', 'August 16, 2026')}
            <p>A Muay Khao is a fighter who thrives in the clinch, relentlessly marching forward to deliver devastating knees. But training the clinch is difficult when you are hitting a heavy bag alone in your garage. How do you simulate an opponent pulling you down?</p>
            <h2>Working the Bag for the Clinch</h2>
            <ul>
                <li><strong>Establishing the Collar Tie:</strong> Instead of standing back and throwing punches, march into the bag, reach your hands high on the leather (or around the top straps), and anchor your elbows down. Clinch the bag tightly to your chest.</li>
                <li><strong>Marching Knees:</strong> While maintaining the collar tie, drive your hip into the bag, lift your knee straight up and spear the bag. Alternate legs, using the bag's swing to time your steps forward.</li>
                <li><strong>The Skip-Knee (Khao Loi):</strong> From outside step range, drive off your rear foot, jump into the air, and spear the bag with your rear knee, landing directly into a clinch tie-up.</li>
            </ul>
            <div class="verdict">
                <h3>Using the Muay Khao Mode</h3>
                <p>Shot Caller has a dedicated <strong>Muay Khao</strong> style focus. By selecting it, the audio engine will heavily bias its combinations toward closing the distance with punches and ending with clinch tie-ups, marching knees, and skip-knees. It's the perfect digital coach for the relentless pressure fighter.</p>

            <figure class="shot">
                <img src="/assets/blog/lesson-knee.webp" alt="The Straight Knee lesson page, showing the technique figure above its written description." loading="lazy" width="840" height="1800">
                <figcaption>The Straight Knee lesson, with the figure you can step through frame by frame.</figcaption>
            </figure>

            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'shadow-boxing-defense-drills.html',
        title: 'Stop Forgetting Defense: How to Drill Checks and Parries Solo',
        desc: 'A heavy bag doesn\'t hit back. Here is how to maintain a defensive mindset through automated audio callouts.',
        date: 'Aug 15, 2026',
        tag: 'Technique',
        content: `
            <h1>Stop Forgetting Defense: Drilling Checks and Parries Solo</h1>
            ${renderMeta('Shotcaller Sam', 'August 15, 2026')}
            <p>The single biggest flaw of solo heavy bag training is that the bag doesn't hit back. When there is no physical consequence for dropping your hands or standing completely square, your brain subconsciously stops dedicating resources to defense.</p>
            <p>This is how fighters develop beautiful, powerful striking combinations that leave them completely exposed to a counter-hook.</p>
            <h2>Simulating Threats with Audio Callouts</h2>
            <p>You have to force your brain to react defensively. If you are shadow boxing, you need an external trigger to tell you when a strike is coming. This is why a digital pad-holder app is practically mandatory for solo work.</p>

            <figure class="shot">
                <img src="/assets/blog/shelf-defense.webp" alt="The Defense and Movement shelf: eleven technique figures including slips, rolls, checks, guards, duck, lean back and pivot." loading="lazy" width="840" height="1800">
                <figcaption>All eleven defensive figures in one place &mdash; slips, rolls, checks, guards.</figcaption>
            </figure>

            <p>In <strong>Shot Caller</strong>, defense is baked into the combat algorithm. The app doesn't just call out punches; it regularly commands defensive actions mid-combo.</p>
            <ul>
                <li>When the app calls <strong>"Check"</strong>, elevate your knee to your elbow with a strong frame, hold for a split second, and look for a counter strike.</li>
                <li>When the app calls <strong>"Slip"</strong>, dip your shoulder and take your head off the centerline, setting yourself up for an immediate hook.</li>
                <li>When the app calls <strong>"Parry"</strong>, execute a tight, controlled slap on an imaginary incoming jab before returning fire.</li>
            </ul>
            <div class="verdict">
                <h3>Treat the Audio as Gospel</h3>
                <p>If the app tells you to check, do not ignore it. Your goal is to map the audio cue to your muscles instantly. By reacting to random defensive callouts on the bag, you wire your brain to keep your guard active when returning to sparring.</p>
            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'structuring-5-round-heavy-bag-workout.html',
        title: 'The Ultimate 5-Round Heavy Bag Workout Structure',
        desc: 'A complete round-by-round layout for a 15-minute heavy bag session that builds cardio, power, and technique.',
        date: 'Aug 14, 2026',
        tag: 'Training Plans',
        content: `
            <h1>The Ultimate 5-Round Heavy Bag Workout Structure</h1>
            ${renderMeta('Shotcaller Sam', 'August 14, 2026')}
            <p>Walking up to the heavy bag and blindly striking for 15 minutes is a recipe for fatigue and poor form. A structured session with specific goals for each round maximizes your cardio output while keeping the brain engaged.</p>
            <p>Fire up the <strong>Shot Caller</strong> timer, set it for 3-minute rounds with 1-minute rests, and follow this 5-round layout.</p>
            
            <h2>Round 1: The Warmup (Nak Muay Newb)</h2>
            <p>Set the app focus to <em>Nak Muay Newb</em>. Throw strikes at 30% power. The goal here is solely to establish rhythm, get a sweat going, and ensure you are exhaling sharply on every strike and returning to your guard.</p>

            <figure class="shot">
                <img src="/assets/blog/app-setup.webp" alt="The style selection screen with Muay Mat and Muay Tae selected, above a bar setting rounds, length, rest and difficulty." loading="lazy" width="840" height="1880">
                <figcaption>Rounds, length and rest sit on one bar; difficulty sets how dense the callouts get.</figcaption>
            </figure>

            
            <h2>Round 2: Teeps and Distance (Muay Femur)</h2>
            <p>Set the app focus to <em>Muay Femur</em>. Try to stay entirely out of punch range. When the app calls a combination, step in quickly, execute it, and immediately step out or teep the bag away. Focus entirely on footwork and range management.</p>
            
            <h2>Round 3: Inside Pressure (Muay Khao)</h2>
            <p>Set the focus to <em>Muay Khao</em>. Stay close to the bag. Smother the leather and focus on heavy knees, tight elbows (sok), and short, thudding hooks. Do not back up.</p>
            
            <h2>Round 4: Heavy Hands (Muay Mat)</h2>
            <p>Set the focus to <em>Muay Mat</em>. Plant your feet and throw your punches with 80% to 90% power, finishing combinations with crushing low kicks. This is your power and conditioning round.</p>
            
            <h2>Round 5: Freestyle Flow (Meat & Potatoes)</h2>
            <p>Set the focus to <em>Meat & Potatoes</em> for classic, high-percentage combos. You are fatigued now—the goal of round 5 is strictly maintaining good form while exhausted. Keep your hands high, bite down on your mouthpiece, and react to the commands until the bell rings.</p>

            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'mastering-the-teep.html',
        title: 'Mastering the Teep: The Most Important Strike in Muay Thai',
        desc: 'A breakdown of the Teep (push kick). How to throw it, when to throw it, and why it is the jab of Muay Thai.',
        date: 'Aug 12, 2026',
        tag: 'Technique',
        content: `
            <h1>Mastering the Teep: The Most Important Strike in Muay Thai</h1>
            ${renderMeta('Shotcaller Sam', 'August 12, 2026')}
            <p>If boxing relies on the jab to measure distance, blind the opponent, and dictate the pace, Muay Thai relies on the <strong>Teep</strong> (the push kick) to do the exact same thing at a much longer range.</p>
            <p>A fighter with a fast, heavy, and highly accurate front teep can completely shut down an aggressive puncher by off-balancing them every time they attempt to step forward.</p>
            <h2>How to Execute the Teep</h2>
            <p>Unlike a karate push kick, the Muay Thai teep is heavily reliant on the hips.</p>

            <figure class="shot">
                <img src="/assets/blog/lesson-teep.webp" alt="The Lead Teep lesson page, showing the technique figure held at extension above the written description and key points." loading="lazy" width="840" height="1800">
                <figcaption>The Lead Teep, held on its extension frame.</figcaption>
            </figure>

            <ul>
                <li><strong>The Chamber:</strong> Lift your lead knee straight up to your chest. Your foot should remain flexed.</li>
                <li><strong>The Drive:</strong> Extend your leg directly into the opponent's solar plexus or beltline. As you extend, thrust your hips forward, leaning your torso slightly back to counterbalance the momentum.</li>
                <li><strong>The Target:</strong> Strike with the ball of the foot, not the entire flat sole. This concentrates the force into a smaller surface area, causing a sharper impact.</li>
            </ul>
            <div class="verdict">
                <h3>Drill It Relentlessly</h3>
                <p>When you are using Shot Caller, the app will constantly command you to <strong>"Teep."</strong> Do not throw it softly. Treat the heavy bag as an encroaching opponent. Jab it with your foot, stop the bag's swing entirely, and re-establish your stance immediately.</p>
            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    },
    {
        filename: 'shadow-boxing-vs-heavy-bag.html',
        title: 'Shadow Boxing vs Heavy Bag: Where Should You Spend Your Time?',
        desc: 'Analyzing the different benefits of shadow boxing in the mirror versus conditioning strikes on the heavy bag.',
        date: 'Aug 11, 2026',
        tag: 'Training Plans',
        content: `
            <h1>Shadow Boxing vs Heavy Bag: Where Should You Spend Your Time?</h1>
            ${renderMeta('Shotcaller Sam', 'August 11, 2026')}
            <p>A frequent question among beginners is whether they should focus their solo training days on the heavy bag or on shadow boxing. The answer is that both are absolute necessities, as they train completely different aspects of striking.</p>
            <h2>The Role of the Heavy Bag</h2>
            <p>The heavy bag is your resistance tool. You cannot build genuine knockout power without an object returning force against your shins and knuckles. Generating deep, structural power requires you to feel the impact, condition your bones, and learn how to snap a strike through a solid object rather than just stopping at the surface.</p>
            <h2>The Role of Shadow Boxing</h2>
            <p>The heavy bag tells a lie: it stops your momentum. If you throw yourself off-balance with a wild hook, the bag holds you up. Shadow boxing strips this away.</p>
            <p>When you shadow box (ideally in front of a mirror), your body is forced to control its own inertia. A missed roundhouse requires core strength to pull back into a stance. Shadow boxing hones your center of gravity, refines your guard, and builds the fluid footwork that the heavy bag naturally restricts.</p>
            <div class="verdict">
                <h3>Combine Both with Audio Callouts</h3>
                <p>Shot Caller is designed for both tools. Use the app timer for 2 rounds of pure shadow boxing to warm up your nervous system and check your balance, then put on your gloves and hit the bag for the next 3 rounds to put that technique into practice under resistance.</p>
            </div>
            <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        `
    }
];

// Generate index.html: magazine-style masthead, category filter pills, a
// featured story (the newest post), then a responsive grid of the rest.
const [featuredPost, ...restPosts] = posts;
const categories = [...new Set(posts.map(p => p.tag))];

const filterBar = `
    <div class="filter-bar">
        <button class="filter-pill active" data-filter="all">All Articles</button>
        ${categories.map(tag => `<button class="filter-pill" data-filter="${tag}">${tag}</button>`).join('')}
    </div>
`;

const indexContent = `
    ${renderHead('Muay Thai Training Blog - Shot Caller', 'Guides on shadow boxing, heavy bag drills, and combo-calling timers.', 'https://shotcallermuaythai.app/blog/', 'container--wide')}
    <div class="masthead">
        <span class="masthead-kicker">Shot Caller</span>
        <h1>The Fight <em>IQ</em> Journal</h1>
        <p>Training breakdowns, app guides, and behind-the-scenes notes for solo Nak Muays.</p>
    </div>
    ${filterBar}
    ${renderFeatured(featuredPost)}
    <div class="post-grid">
        ${restPosts.map(renderPostCard).join('')}
    </div>
    ${renderStoreCta('blog-index')}
    <script>
    (function () {
        var pills = document.querySelectorAll('.filter-pill');
        var cards = document.querySelectorAll('[data-tag]');
        pills.forEach(function (pill) {
            pill.addEventListener('click', function () {
                pills.forEach(function (p) { p.classList.remove('active'); });
                pill.classList.add('active');
                var filter = pill.getAttribute('data-filter');
                cards.forEach(function (card) {
                    var show = filter === 'all' || card.getAttribute('data-tag') === filter;
                    card.style.display = show ? '' : 'none';
                });
            });
        });
    })();
    </script>
    ${renderFoot()}
`;

fs.writeFileSync(path.join(outDir, 'index.html'), indexContent, 'utf-8');

// Generate all posts: strip each post's hardcoded back-link, and append a
// category eyebrow, related-articles grid, and prev/next navigation instead.
posts.forEach((post, i) => {
    const prev = posts[i - 1] || null;
    const next = posts[i + 1] || null;
    const related = posts
        .filter(p => p.filename !== post.filename && p.tag === post.tag)
        .slice(0, 3);

    const body = post.content.replace(
        /<a href="\/blog\/index\.html" class="back-link">[\s\S]*?<\/a>\s*$/,
        ''
    );

    const html = `
        ${renderHead(post.title, post.desc, `https://shotcallermuaythai.app/blog/${post.filename}`, '', post.image)}
        <a href="/blog/index.html" class="back-link-top">&larr; All Articles</a>
        ${renderArticleEyebrow(post)}
        ${body}
        ${renderStoreCta(post.filename.replace(/\.html$/, ''))}
        ${renderRelated(related)}
        ${renderPrevNext(prev, next)}
        <a href="/blog/index.html" class="back-link">&larr; Back to all posts</a>
        ${renderFoot()}
    `;
    fs.writeFileSync(path.join(outDir, post.filename), html, 'utf-8');
});

// The sitemap, written here so it can never fall behind the posts again: it
// was hand-kept, and by 2026-12-11 listed 9 of 29 posts — none of the ones
// written for search. `lastmod` is the post's own date.
const isoDate = (d) => {
    const t = new Date(`${d} 12:00:00 UTC`);
    return Number.isNaN(t.getTime()) ? null : t.toISOString().slice(0, 10);
};
const sitemapUrl = (loc, changefreq, priority, lastmod) => `  <url>
    <loc>${SITE}${loc}</loc>${lastmod ? `
    <lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
    sitemapUrl('/', 'weekly', '1.0'),
    sitemapUrl('/app', 'weekly', '0.9'),
    sitemapUrl('/blog/', 'weekly', '0.8', isoDate(posts[0].date)),
    ...posts.map(p => sitemapUrl(`/blog/${p.filename}`, 'monthly', '0.7', isoDate(p.date))),
    sitemapUrl('/privacy-policy.html', 'yearly', '0.3'),
    sitemapUrl('/terms.html', 'yearly', '0.3'),
].join('\n')}
</urlset>
`;
fs.writeFileSync(path.resolve('public/sitemap.xml'), sitemap, 'utf-8');

console.log('Blog site successfully generated!');
