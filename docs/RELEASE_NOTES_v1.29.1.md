# Release Notes — v1.29.1

**Date:** 2026-12-20
**versionCode:** 130
**Type:** Patch, both stores. A filmed session with movement in it always
gets a reel, even when the phone can't make out the fighter.

---

## Reel when nobody is detected (`reelPlan.ts`, `reelRecorder.ts`)

On 2026-12-20 a paying iPhone 12 mini user on 1.29.0 finished a filmed
session and got "Couldn't make your reel this time". GA4
`session_reel_error`: "no clip had the whole of you in shot", their third
since 1.28.6. The 1.28.7 fallback (`framingFallback`) keeps partly-in-shot
clips, but still dropped every clip where pose detection found nobody, so a
session where the detector saw no one in any probed frame made no reel. On
1.29.0, 3 of 8 reels due failed (2 of them this way).

Now, when no shortlisted clip shows anyone, the shortlist stands as it was
and the reel is picked on movement alone. When some clips show someone, the
rest are still dropped as before.

## Android: unreadable frames are not "nobody there" (`ReelProbe.java`)

A frame `MediaMetadataRetriever` couldn't decode came back as `person: false`
with no error, so it counted against the clip. It now carries `error`, like
iOS, and is ignored.

## Analytics: `framing` on `session_reel_created` and `session_reel_error`

One line on how the clips were judged, e.g.
`fallback people 0/36 best 0.00 unread 0 cam 1080x1920` ("full", "fallback" or
"unchecked", frames with a person of those read, most of a body seen, frames
unread, camera size). Register `framing` as a GA4 custom dimension to use it
in explorations; it does not backfill.

Test: unit tests in `reelPlan.test.ts` (nobody detected anywhere;
`framingSummary`). **Not yet exercised on a device.**

## Store "What's new"

Highlight reels now come out even when the camera can't make you out clearly,
instead of no reel at all.
