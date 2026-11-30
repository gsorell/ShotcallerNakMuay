# Release Notes — v1.28.3

**Date:** 2026-11-30
**versionCode:** 123
**Type:** Patch. The warm-up round calls singles only again; five new Switch Kick combos.

---

## Warm-up round called combinations (`roundPlan.ts`)

A 6-round session on 2026-11-29 (all styles blended, seven styles, warm-up on)
called combinations in round 1. In a blended round every style gets an equal
share of the callouts, and a style with no singles (Two Piece, Counters) fell
back to its full combo list, so two of the seven shares were combinations:
about 29% of the round.

The warm-up now:

1. Calls the singles of every selected style that has some; combo-only styles
   sit round 1 out and come back from round 2.
2. When no selected style has singles, borrows Nak Muay Newb's.
3. Only if Newb has none either (emptied in the editor), uses the full pools
   so the round is never silent.

## Combos that open on a Switch Kick (techniques v40)

| Style | Combo |
|---|---|
| Tae | Switch Kick, Right High Kick |
| Femur | Switch Kick, Lean Back, Right Kick |
| Meat & Potatoes | Switch Kick, 1 2, Right Kick |
| Two Piece | Switch Kick, 2 |
| Buakaw | Switch Kick, Clinch, Double Knees |

Installs that never edited these styles pick the combos up on update. A
customized style keeps the user's version and does not get them.

## Test plan

Pick a combo-only style (Two Piece) alongside a style with singles, blend,
turn the warm-up round on: round 1 should call single techniques only.
