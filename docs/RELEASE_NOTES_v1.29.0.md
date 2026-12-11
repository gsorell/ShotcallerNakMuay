# Release Notes — v1.29.0

**Date:** 2026-12-11 (TestFlight build from branch `feat/sales-growth`)
**versionCode:** 129
**Type:** Minor, both stores. Training reminders and a paywall headline that
names what was tapped. Device-tested on TestFlight, merged to `main` as
`6334bc5`.

**Submitted 2026-12-11:** App Store version "122" (build 122, 1.29.0) →
Waiting for Review. Play production release 129 (1.29.0), 100% rollout →
In review (managed publishing off, so it goes live on approval).

---

## Training reminders (`76a9e43`)

Offered once, under a finished workout, after any upsell or charm
celebration: pick training days and a time, and the app schedules one
repeating local notification per day (`@capacitor/local-notifications`
8.3.1). Change or switch off from Menu → Training reminders. Native only.
Inexact on purpose; the manifest removes `SCHEDULE_EXACT_ALARM`.

New GA4 events: `reminder_offer`, `reminder_enable` (`result`, `from`,
`days_per_week`, `hour`), `reminder_dismiss`, `reminder_disable`.

## Paywall headline by trigger (`6866954`)

A locked style tile opens on "Unlock <style>" with the count of other locked
styles; roadmap, Learn, editor, shared-style and charm triggers have their
own lines. Product name is spelled Shot Caller Pro.

## Also on the branch (web, ships with the merge)

Tagged store links (`f09101e`), three search blog posts, a generated sitemap
and the blog rebrand (`8add765`), `docs/GROWTH_PLAYBOOK.md` (`1d3e21c`).

## Device test (from GROWTH_PLAYBOOK §2)

1. Finish a workout: the reminder card appears under the result.
2. Remind me → OS permission → allow → "Set. We'll nudge you …".
3. Menu → Training reminders, set 2–3 minutes ahead, lock the phone, wait.
4. Android: the status-bar icon is a bell, not a white square.
5. Deny permission: the card says how to turn notifications on.
6. Tap a locked style: headline names it.

## Store "What's new" (draft)

App Store: Build a habit: Shot Caller can now remind you on your training
days. Pick your days and time after a workout, or from the menu.

Play: Build a habit: Shot Caller can now remind you on your training days.
Pick your days and time after a workout, or from the menu.
