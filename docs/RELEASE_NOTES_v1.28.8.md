# Release Notes — v1.28.8

**Date:** 2026-12-10
**versionCode:** 128
**Type:** Patch, both stores. New users who skip the Pro plans in onboarding
are now offered the free trial at the end of their first workout.

---

## First-workout trial ask after a skipped onboarding paywall (`0755c4b`)

Trials fell to one in the week of Dec 3–9 (against 3–5 a week through
November), while ~40 people a week install. Payers are about three times as
likely as non-payers to have finished a round, so the end of a first workout
is the strongest moment to offer the 7-day trial.

`postWorkoutPrompt.ts` already asks at workouts 1 and 3, but
`WorkoutCompleted` stood the ask down for the whole session whenever the
first-run onboarding had been shown (`finishedThisSession`). That covered
everyone in their first session, including people who tapped Skip and never
saw a price. They were first asked at workout 2, often days later or never.

Now `OnboardingProvider` exposes `openedPaywallThisSession`, true only when
the first-run onboarding ended on "See Pro Plans". The post-workout ask stands
down only while onboarding is on screen or when onboarding already opened the
paywall (`onboardingBlocksPostWorkoutAsk`). The install prompt still uses
`finishedThisSession`, unchanged.

How to judge it: GA4 `paywall_open` with source `workout_complete`, and new
trials per week in RevenueCat, over the next 2–3 weeks.

Test: unit tests in `postWorkoutPrompt.test.ts`; typecheck and the full
vitest suite pass. **Not exercised on a device**: released on the user's call
(2026-12-10) as low risk.

## Submitted

2026-12-10: Play production 128 (full rollout, AAB 45.4 MB) and App Store
version "121" with build 121 (iOS CI run 121, `ca49758`). Both in review.

## Store "What's new"

App Store: New to Shot Caller? If you skipped Pro during setup, you can now
start the 7-day free trial right after your first workout.

Play: New to Shot Caller? If you skipped Pro during setup, you can now start
the 7-day free trial right after your first workout.
