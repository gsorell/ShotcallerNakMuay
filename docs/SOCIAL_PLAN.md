# Social Plan — what goes out, when, and how it gets approved

**Status:** Active from 2026-12-01.
**Voice:** `SOCIAL_VOICE.md` governs every word. This file governs the schedule.
**Accounts:** Instagram [@shotcaller_muay_thai](https://www.instagram.com/shotcaller_muay_thai/), cross-posted to the Facebook Page.

---

## 1. The loop

1. **Draft** — once a week, seven posts for the coming Monday to Sunday,
   in `assets-src/social/weeks/<monday>/posts.json`, rendered by
   `npm run social:week -- <monday>`.
2. **Review** — one page shows all seven: image, caption, who it is for.
   The owner approves or edits in one sitting.
3. **Schedule** — approved posts go into Meta Business Suite's composer
   (business.facebook.com → Create post), which posts to the Instagram account
   and the Facebook Page together, one a day at the slot below. Leave "Share to
   Facebook Story" on (the owner wants the Story too) and decline the boost
   offer (no ad spend). Check the week in the Planner afterwards.
   Nothing is posted without that week's approval.
4. **Read** — the next week's draft starts from last week's numbers (reach,
   saves, shares, profile visits), not from likes.

No replies, comments or DMs are ever automated (`SOCIAL_VOICE.md` §6).

## 2. Who it is for

| Cohort | What they want | What the app gives them |
|---|---|---|
| **Hobbyist** — trains at home, often alone, maybe never been to a gym | to know what to do, and to keep showing up | Start Here path, Learn lessons, streaks, small-space sessions |
| **Athlete** — has a gym, trains for fights or for the grind | rounds that feel like a corner, conditioning, film | round structure, pace, between-callouts, Record My Session, Pro difficulty |
| **Coach** — runs classes or privates | to hand students homework that is theirs | custom styles, style sharing links, Timer Only, Freestyle |

Every week touches all three. No post is for all three at once.

## 3. The week

| Day | Pillar | Default cohort | Format |
|---|---|---|---|
| Mon | **Technique** — one cue | Hobbyist | technique card (`social-cards.mjs`) |
| Tue | **Feature, shown working** | Athlete | feature card or carousel with a real screen |
| Wed | **Mistake** — the thing they were caught doing | Hobbyist | mistake card |
| Thu | **Coach** | Coach | feature card or carousel |
| Fri | **Footage** — a real session | Athlete | Reel from the app's own session reel |
| Sat | **Session to try tonight** — a recipe | Hobbyist or athlete | recipe card |
| Sun | **Honesty / build in public** | All | text card, voice guide ③ ⑤ |

Slot: **12:00 pm Eastern, every day** (from 2026-12-01). Business Suite's
"Active times" showed the Instagram audience peaking at noon, not the 6:30 pm
first guessed. Keep one slot so reach numbers compare; after a few weeks, test
one week at 6:30 pm against it. Per-cohort timing is not worth it until the
account is in the thousands.

**Footage rule:** the owner appears in some posts, never in most. At most two
of seven posts show the owner; Friday is the regular slot.

**Feature rule:** a feature is never listed (`SOCIAL_VOICE.md` §5, "Feature
list as a post"). It is shown solving one problem for one cohort.

## 4. What counts

Reach and **saves** are the signal for technique and mistake posts; **shares**
and **profile visits** for feature and coach posts. Likes are not tracked.
A pillar that loses for four weeks running gets replaced, not repeated.
