# Release Notes — v1.28.6

**Date:** 2026-12-04
**versionCode:** 126
**Type:** Patch, both stores. Busy rounds get reel clips; Instagram link fixed;
difficulty changes reach GA4. iOS also carries the new captioned store
screenshots (App Store screenshots can only change with a new version).

---

## Busy rounds get their own reel clips (`reelPlan.ts`, `3da6fcf`)

A round that never stopped moving produced no clips. Flurries were measured
against the round's median motion, so constant work raised the bar out of
reach. Each round is now measured against its quiet level (10th percentile),
and the bar steps down by 0.2, never below 1.8x, until the round has at
least four flurries.

Test: re-planned the 2026-12-03 Pixel session (5 x 3 min, 414 calls) from its
saved `reel-replay.json`, old planner against new:

| | Flurries per round (1-5) | Picks | Rounds picked |
|---|---|---|---|
| 1.28.5 | 3 / 2 / 1 / 0 / 0 | 6 | 1-3 |
| 1.28.6 | 23 / 16 / 10 / 5 / 6 | 14 | all five |

The fixed build is on the Pixel (debug, installed 2026-12-03 16:04) but no
session has run on it yet, so on-device framing and an export of ~14 clips
are not yet exercised. Released on the user's call (2026-12-04).

Round 1 still takes 6 of the 14 picks; later rounds get one each. Worth a
look if reels still feel front-loaded.

The planner is shared JavaScript, so this reaches **iOS too**: the iPhone has cut a
reel natively since 1.28.0 (`REEL_ON_IOS = true`). Corrected 2026-12-04; an
earlier draft of these notes, and the 1.28.5 notes, said the iPhone makes no reel.

## Instagram link (`8b88829`)

The in-app footer pointed at the dead @nakmuayshotcaller handle; it now
opens @shotcaller_muay_thai.

## `difficulty_change` analytics event (`4816283`)

Declared but never sent. Now fires from the start-screen difficulty buttons
with the new and previous level. No backfill.

## Store "What's new"

App Store: Fixes the Instagram link in the app's footer, plus small
improvements under the hood.

Play: Highlight reels now pick clips from every round, including the busiest
ones, which used to come out with none. Also fixes the Instagram link in the
app's footer.
