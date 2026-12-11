# Growth Playbook — December 2026

What came out of the 2026-12-11 sales review, and how to carry out the parts
that need a person: store consoles, accounts, and sending things. The code and
site changes are on branch `feat/sales-growth`.

**Constraints that still hold:** no paid ads, English only, mascots stay out of
the app, the web app stays up, no covert Reddit posts.

---

## 0. Where things stood (RevenueCat, 2026-12-11)

- MRR **$90.72**, 23 active subscriptions + 1 trial (22 iOS, 3 Android). It was
  $49 on 2026-10-14.
- Trials in 2026: 36 started, 19 converted (**53%**). App Store 17/30 (57%),
  **Play 2/6 (33%)**.
- Purchases start at a locked style tile (17 of 29), then onboarding (6). Payers
  are the people who finish rounds (63% vs 19%).

The paywall converts. The constraint is how many people reach it.

---

## 1. Price change: first readout

Prices went to $5.99 / $39.99 / $79.99 on 2026-11-24 (iOS subscriptions
2026-11-26). This compares the 17.5 days after the change with the 17.5 days
before it, using new customers' first purchase or trial start.

| | Before (Nov 6–23) | After (Nov 24–Dec 11) |
|---|---|---|
| New trials or purchases | 12 | 7 |
| Paid so far | 8 | 4 (+1 still in trial) |
| First-payment net, total | $62.70 | $99.39 |
| First-payment net, per payer | $7.84 | $24.85 |

**Read with care.**
- The numbers are tiny, and one $79.99 lifetime ($67.99 net) is most of the
  "after" revenue.
- The "before" window includes the tail of the Apple Search Ads test (ended
  Nov 11), which brought traffic.
- December is usually slow for fitness apps until the new year.
- The Nov 25 annual at $21.24 net was still the old price; iOS subscriptions
  changed on Nov 26.

**Decision: hold the prices.** Read it again in mid-January with the GA4
funnel: `paywall_open` → `paywall_plan_tap` → `paywall_purchase_success`,
split by `source`. Volume down and revenue per payer up is what a price rise
should look like. Watch whether the volume recovers after New Year.

---

## 2. Shipped on the branch (needs a release)

| Change | What it does | Measure it by |
|---|---|---|
| Paywall headline by trigger | "Unlock Muay Khao" (plus the count of other locked styles) instead of a generic list. Roadmap, Learn and editor triggers get their own lines. | `paywall_plan_tap ÷ paywall_open` for `source = style_tile`, before vs after |
| Training reminders | Offered once under a finished workout. The user picks days and a time, and the app schedules local notifications. Can be changed from the menu as **Training reminders**. | `reminder_offer` → `reminder_enable` (`result`), then 7- and 30-day retention of enablers vs others |
| Tagged store links | Homepage `ct=home-<section>` / `utm_campaign=home-<section>`; web app `web-app` | App Store Connect → App Analytics → Sources; Play Console → Acquisition |
| 3 search posts, full sitemap, brand name | How to shadow box, 12 beginner combos, 30-minute home workout. The sitemap now lists all 32 posts (it listed 9). The blog said "Shot Caller Nak Muay" 40 times. | Search Console impressions per page |

**Before releasing, test the reminders on a device:**
1. Finish a workout. The card appears under the result (not on top of the
   paywall).
2. Tap Remind me → the OS asks for notification permission → allow →
   "Set. We'll nudge you …".
3. Set a reminder 2–3 minutes ahead from Menu → Training reminders, then lock
   the phone and wait.
4. On Android, check the bell icon in the status bar is the bell (not a white
   square).
5. Deny permission on a second try. The card should say how to turn
   notifications on.

Per the release rules, build TestFlight from the branch (`--ref
feat/sales-growth`) and don't merge to main until it is verified on device.

---

## 3. Two-minute fixes in the consoles

1. **Apple provider token (`pt`).** App Store Connect → App Analytics →
   Acquisition → Campaigns → generate any campaign link → copy the `pt=`
   number. Put it in `APPLE_PROVIDER_TOKEN` in `scripts/generate_blog.mjs`
   and on the homepage and web-app links (`ct` is already on all of them).
   Until then, Apple can't group the clicks into campaigns.
   (`docs/CONVERSION_INSTRUMENTATION.md` §2.)
2. **Google Search Console.**
   - Confirm `shotcallermuaythai.app` is a verified property. Use the Domain
     property type, verified by a DNS TXT record.
   - Submit `https://shotcallermuaythai.app/sitemap.xml`.
   - Request indexing for the three new posts and the homepage.
   - Add a change of address from the old netlify.app host only if it was
     ever verified. The `/s/` and `/.well-known/` paths stay on the old host
     on purpose.
3. **Bing Webmaster Tools.** Import from Search Console with one click. Bing's
   index also feeds other search engines such as DuckDuckGo, and a web search on 2026-12-11
   didn't return the site at all, even for its own domain.

---

## 4. Store page A/B tests (free, no ad spend)

**Apple — Product Page Optimization** (App Store Connect → the app → Product
Page Optimization):
- **Test 1: screenshots.** The captioned panels (`store-screenshot-panels`)
  against a set that leads with *styles*: "Muay Khao. Muay Mat. Dutch
  Kickboxing. 16 more." Payers buy for styles, so say it in the first frame.
- Run 50/50 for at least 2 weeks. Apple reports conversion with confidence.

**Google Play — Store listing experiments** (Play Console → Grow → Store
listing experiments):
- **Test 1: short description.** Current text against "Real Muay Thai styles
  called out loud — shadow box, bag or pads." Text tests reach significance
  fastest.
- **Test 2: feature graphic**, after Test 1.

One test per store at a time. Write the result here when it ends.

---

## 5. Win-back offers for lapsed subscribers

- **App Store:** Subscriptions → the group → each subscription → Win-Back
  Offers. Suggested: annual at 50% off for the first year, eligible 1–12
  months after a subscription lapsed, shown by Apple in the App Store. No code
  is needed; Apple shows it in its own surfaces.
- **Play:** Subscriptions → base plan → Offers → eligibility "Last
  subscribed" (win-back). The same 50%-off first year on `yearly-trial`.
- At this size it is a handful of people a month, but it costs nothing and
  only ever sells to someone who already chose to pay once.

---

## 6. YouTube follow-along workouts (the biggest new channel)

The app's output, a called round, is exactly what people search YouTube for:
"muay thai shadow boxing workout follow along", "20 minute muay thai
workout". Those videos keep getting found for years.

**Format**
- 15–25 minutes, real-time, a timer and the current call on screen, with the
  app's own voice calling.
- On camera: the Goat or the capybara mascot, matching the style each one
  already owns (the capybara is Muay Khao). Per the mascot rules, never a
  reveal of the real person.
- No music under the calls. The calls *are* the content.

**First three (one per style payers pick)**
1. *20-Minute Muay Khao Shadow Boxing Workout — Knees & Clinch (Follow Along)*
2. *Dutch Kickboxing Combos — 15-Minute Follow-Along Bag Workout*
3. *Beginner Muay Thai Shadow Boxing — 5 Rounds, Every Strike Called*

**Description template**
```
Every combination in this workout is called by Shot Caller, a Muay Thai
round timer that calls real styles out loud. Train to it yourself:
iPhone: https://apps.apple.com/us/app/shot-caller-nak-muay/id6757487630?ct=yt-<video-slug>&mt=8
Android: https://play.google.com/store/apps/details?id=com.shotcallernakmuay.app&referrer=utm_source%3Dyoutube%26utm_medium%3Dorganic%26utm_campaign%3D<video-slug>

0:00 Warm-up · 3:00 Round 1 … (chapters for every round)
```

**Recording:** record the screen while the app runs a session at the chosen
style and difficulty, and use that audio track as the spine of the edit.

Also embed each video in its matching blog post (posts 1–3 above are the
written versions).

---

## 7. Shorts and TikTok cross-posting

Every Friday Reel (SOCIAL_PLAN.md §3) also goes to YouTube Shorts and TikTok:
- Same file, no new production.
- Use the platform's own caption. Keep the bare-URL rule from the challenge
  cards.
- Add these two accounts to SOCIAL_PLAN.md when that file is next edited. It
  has uncommitted edits of yours, so this branch leaves it alone.

---

## 8. Outreach: get listed where people compare

The search for "best Muay Thai apps" returned app directories (appshunter.io)
and one competitor's own blog. There are no independent editorial round-ups
to join, so the angle is the Muay Thai sites that already rank for *styles*,
because styles are what Shot Caller does differently:

| Site | Page that ranks | Why they'd care |
|---|---|---|
| Evolve MMA | evolve-mma.com/blog/which-muay-thai-style-is-for-you | "Which style is for you", and the app trains each one |
| Yokkao | yokkao.com/blogs/news/different-styles-muay-thai | Their readers train at home with Yokkao gear |
| Fighters Vault | fightersvault.com/blog/muay-thai-fighting-styles-explained | Gear/review site; app round-ups fit their format |
| Low Kick MMA | lowkickmma.com/muay-thai-styles | Covers training tools |
| MMASucka | mmasucka.com/what-are-the-styles-in-muay-thai | News site that does feature pieces |

**Pitch (send yourself, from your own address; adjust the first line per site)**

> Subject: An app that trains the styles in your Muay Thai styles guide
>
> Hi —
>
> Your piece on [Muay Thai styles] is one of the clearest explanations out
> there. I built Shot Caller, a round timer that calls combinations out loud
> for solo training, and its sessions are organised by those same styles:
> Muay Khao calls knees and clinch, Muay Tae calls kicks, Muay Mat calls
> heavy hands.
>
> If it would help your readers who train at home, I'd be glad to send a
> free Pro code so you can try it, with no expectation of coverage. It's on
> iPhone and Android, and there's a free version in the browser at
> shotcallermuaythai.app/app.
>
> [Your name]

Pro codes: App Store Connect offer codes / Play promo codes. Track who got one
here.

---

## 9. Android: why only 3 of 25 subscribers

Play trials convert at 33% against Apple's 57%, and Play brings far fewer
trials. To find out where it breaks, in GA4 Explore (the platform split exists
from 2026-09-08):
1. Funnel `workout_complete` → `paywall_open` → `paywall_plan_tap` →
   `paywall_purchase_success`, broken down by platform.
2. `paywall_plans_error` by platform. A store or billing fault shows up here,
   not in the funnel.
3. If Android drops at `paywall_open`, it is reach (listing and installs). If
   it drops at `plan_tap`, it is the price or the sheet.

---

## 10. Checked and left alone

- **Review prompt:** it asks after 5 finished workouts on 2+ days, then again
  at 20, 60 days apart. That is sound. Few users reach 5, which is a
  retention problem (§2, reminders), not a prompt problem.
