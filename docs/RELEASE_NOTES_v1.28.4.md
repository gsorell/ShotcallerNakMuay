# Release Notes — v1.28.4

**Date:** 2026-11-30
**versionCode:** 124 (1.28.3 / 123 was never uploaded; its changes ship here)
**Type:** Patch. Between-callouts finish the combo; warm-up round fixed; new Switch Kick combos.

---

## Between-callouts finish the combination (`useCalloutEngine.ts`, `cadence.ts`)

The between-callout ("Jab", "Check") builds the habit of ending every
exchange on a reset instead of waiting in guard. It was spoken after the
combination's full rest and then given a rest of its own, so it sounded like
the start of the next combination and made every slot longer.

It is now said a short beat after the combination, as its last strike, and
the rest that combination would have had comes after it. No rest is added to
the round; a slot stretches only when the word itself would not fit, and the
next callout is always scheduled from the end of the between-callout, so
nothing is cut off.

Measured on a Pixel, 142 callouts, none clipped or overlapping:

| | Medium | Hard, voice 1.4 |
|---|---|---|
| Combo end → between-callout | 0.07 s | 0.03 s |
| Between-callout end → next | 0.60 s | 0.25 s (floor) |
| Whole slot after the combo | 1.56 s | 1.05 s |

## From 1.28.3 (not shipped on its own)

- **Warm-up round calls singles only.** Blended with a combo-only style (Two
  Piece, Counters), round 1 used to call that style's combinations. Combo-only
  styles now sit the warm-up out; when no selected style has singles, the
  round borrows Nak Muay Newb's. See `RELEASE_NOTES_v1.28.3.md`.
- **Combos that open on a Switch Kick** in Tae, Femur, Meat & Potatoes, Two
  Piece and Buakaw (techniques v40).

## Store "What's new"

Between-callouts now land as the last strike of the combo, with no extra rest
added to your rounds. The warm-up round calls single techniques only. Five new
combos that open on a switch kick.
