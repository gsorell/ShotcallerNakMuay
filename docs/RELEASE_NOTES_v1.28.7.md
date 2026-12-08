# Release Notes — v1.28.7

**Date:** 2026-12-08
**versionCode:** 127
**Type:** Patch, both stores. A filmed session always gets a reel if the
fighter is in shot at all; the Buakaw's Corner style is now White Lotus.

---

## Reel fallback when no clip is fully in shot (`reelPlan.ts`, `reelRecorder.ts`, `2b65e68`)

On 2026-12-07 two sessions on 1.28.6 (one Android, one iPhone) were filmed in
full and saved to the gallery, but the completion screen said "Couldn't make
your reel this time". GA4 `session_reel_error` gave the same reason for both:
**"no clip had the whole of you in shot"**. `applyFraming` drops any
shortlisted clip with a probed frame showing under 70% of the body
(`MIN_VISIBLE`), so a phone propped a little close or at an angle dropped
every clip, and no reel came out.

Now, when `applyFraming` leaves nothing but the shortlist isn't empty,
`framingFallback` re-ranks the shortlist by how much of the fighter its probed
frames showed (`score * (0.3 + 0.7 * mean visibility)`). Clips with nobody in
any probed frame are still dropped, and fallback clips are never cropped (a
crop centred on half a person cuts the rest off). The trace logs
`framing fallback: N of M show the fighter at all` when it is used.

Test: unit test in `reelPlan.test.ts` for a session where every clip is below
`MIN_VISIBLE`. **Not exercised on a device**: released on the user's call
(2026-12-08).

## Buakaw's Corner renamed White Lotus (`aad4e08`)

Already on main since 1.28.6 was built; first release to carry it. Saved
selections under the old name are migrated (`styleRenames.ts`).

## Submitted

2026-12-08: Play production 127 (full rollout) and the listing description
(reel section, White Lotus) in one review; App Store version "120" with build
120 (iOS CI run 120, `1f72723`), description updated to `STORE_LISTING.md`.

## Store "What's new"

App Store: Highlight reels now come out even when the camera only caught part
of you, instead of no reel at all. The Buakaw's Corner style is now called
White Lotus.

Play: Highlight reels now come out even when the camera only caught part of
you, instead of no reel at all. The Buakaw's Corner style is now called White
Lotus.
