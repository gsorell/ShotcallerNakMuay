# Release Notes — v1.30.0

**Date:** 2026-12-29
**versionCode:** 131
**Type:** Minor, both stores and web. A new Pro style, Cooksey's Corner.

---

## Cooksey's Corner (`techniques.ts`, `emphasisConfig.ts`)

The signature combos of a fighter who used the app in his title camp: 21
combos and 8 singles he sent in, tidied so each call is clear when spoken
("Body 3" → "3 to the Body", "Low" → "Low Kick"). His own singles were all
kicks and teeps, so eight conventional ones lead the list: Jab, Cross, Left
Hook, Left Hook to the Body, both body kicks and both checks.

Left in his wording, pending his answer: "Yoza Kick", "1, Switch 1, Left Body
Kick" and "1, Switch Body 1, Left High Kick".

- Key `cookseys_corner`, first below the fold in `CORE_ORDER`, Pro.
- `TECHNIQUES_VERSION` v41 delivers it to existing installs.
- Its new calls map to existing Learn lessons (`learnCoverage.test.ts`), and
  the Low Kick lesson gains a line on the calf kick.
- Website: style list and counts updated (21 in all, 18 behind Pro).
- Store descriptions still say "eighteen styles"; there are now nineteen.

Test: 487 unit tests, typecheck, production build.

## Store "What's new" (both stores)

New style: Cooksey's Corner. Signature combos from a fighter who trained with
Shot Caller in his title camp: body hooks, calf kicks, Superman punches, and
fakes that set up the spin. Find it with the other Pro styles.

The App Store text adds: "Also, highlight reels now come out even when the
camera can't make you out clearly." Build 123 (1.29.1) was never submitted, so
iPhone users get that fix here.

## Submitted 2026-12-29

- App Store: version 124 (build 124), Waiting for Review.
- Google Play: production, 131 (1.30.0), 100% rollout, sent for review.
- Website: live from `c34413b`.
