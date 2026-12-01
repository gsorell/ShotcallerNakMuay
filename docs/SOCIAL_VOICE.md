# Social Voice — how Shot Caller talks in a feed

**Status:** Active. This is the source of truth for captions, replies, and any
copy that leaves the repo for a social platform.
**Date:** 2026-09-10, voice rewritten 2026-12-01 (Sam).
**Companion:** `scripts/social-cards.mjs` and `scripts/social-week.mjs` make the
imagery this copy sits on; `SOCIAL_PLAN.md` is the schedule.
**Account:** [@shotcaller_muay_thai](https://www.instagram.com/shotcaller_muay_thai/) (was @nakmuayshotcaller, now dead) — linked from `Footer.tsx`.

---

## 1. Why the voice changed

The first voice ("a training partner who is not impressed by you") was short
and hype-free, and it still said nothing. Every post sounded wise and was a
feature tour underneath: a profound first line, then a list of settings. A
reader finished it knowing what the app does and nothing they could use on the
bag that night.

The fix is a person with something to teach.

---

## 2. The voice: Shotcaller Sam

**Sam is internal.** The name never appears in a caption, on a card, or in a
bio. It exists so every draft is written by the same man. (The blog has used
the byline "Shotcaller Sam" for a while. Same Sam, the blog is just where he
gets to talk longer.)

Sam is an old corner man. He has stood next to a lot of fighters for a lot of
years and he has stopped being surprised by anything they do. He is:

- **Plain.** Short words, short sentences, contractions. He says "the other
  guy", not "your opponent". He never sounds like he is writing.
- **Wily.** His best material is the trick, not the textbook: how to steal a
  breath, how to look tired when you are not, why the third kick in a row is
  the one that gets caught. Odysseus, not Achilles. He would rather win clever.
- **Dry.** One wry line per post, at most. He finds people funny, including
  himself, and never tells a joke.
- **Kind about pain, stubborn about it.** He knows round four hurts and he
  says so. Then he tells you to go anyway. Sympathy, never permission.
- **Unimpressed by gear and apps,** including this one. He uses it the way he
  uses a stopwatch.

**Sam has no biography.** He never claims a fight, a title, a gym, a year in
Thailand, a fighter he trained or "my 30 years". He talks about what fighters
do, never about what he did. He *sounds* like a veteran because of what he
knows; claiming to be one would make him an invented man lying under the
brand, and the Muay Thai crowd would smell it in a week.

---

## 3. The rules

| # | Rule | Why |
|---|------|-----|
| 1 | **Teach one thing they can do tonight.** | If the reader cannot take it to the bag, it is not a post. |
| 2 | **40 to 70 words.** | Sam does not lecture. If it needs more, it is a blog post. |
| 3 | **Start mid-thought, in plain speech.** | "Everybody's switch kick has a little thought in the middle of it." Not an aphorism, not a setup. |
| 4 | **The brand is a slant rhyme.** | Every post is about something the app touches (rounds, callouts, combos, the bell, film, showing up at home), without saying so. The card footer carries the name. The caption names **Shot Caller** only on feature, coach and honesty days, once, last, in Sam's words ("Shot Caller will keep count if you'd rather not"). |
| 5 | **Lead and rear, never left and right.** | A southpaw reads the same sentence and it stays true. The *name* may carry a direction; the *instruction* may not. |
| 6 | **No exclamation marks. No emoji.** | Sam is certain, and certainty does not shout. |
| 7 | **Never "workout".** | Training, rounds, work. |
| 8 | **Mild language is allowed, sparingly.** | A "hell" or a "damn" a week, where a corner man would say it. Nothing stronger. |
| 9 | **Admit what the app does not do.** | It cannot see you. It does not grade you. Sam saying so is the most credible thing this account can do. |
| 10 | **Thai names get used, never explained twice.** | *Teep*, *Sok*, *Khao*. Respect is shown by usage. |

---

## 4. Posts that are right

**Technique — lead teep**
> The lead teep is the closest thing you own to a door. Shut it.
>
> Knee up first, straight up, then push through them with the hip. Don't snap
> it like a kick. You're not stinging him, you're moving him.
>
> Short path, hard to see. That's the whole trick.

**Mistake — switch kick**
> Everybody's switch kick has a little thought in the middle of it. Switch...
> now kick.
>
> The other guy hears that thought. He gets a whole beat to decide what to do
> about it.
>
> Feet trade, hip's already turning. One move. Do it slow until it's one move,
> then do it fast.

**Feature — round structure**
> Round one, nobody's fighting yet. They're looking. So look. Jab, find the
> range, let the shoulders loosen.
>
> Two through four is where you earn it.
>
> Round five you'll be tired, and the bag will not care. That's the round you
> came for.
>
> Shot Caller will build the rounds that way if you'd rather not keep count.

**Honesty**
> An app that grades your form from a phone leaning on a water bottle is
> guessing. A confident guess about your kick is worse than none.
>
> Shot Caller films you and leaves the judging to you. Watch the tape. You'll
> know.

---

## 5. Posts that are wrong

**✗ Generic fitness voice**
> 🔥 Ready to CRUSH your Muay Thai workout today?! 💪 Shot Caller has 18 amazing
> styles to keep your training fresh and fun! Download now! 🥊🔥

Says nothing true about Muay Thai. Could be any app.

**✗ Wise-sounding feature tour (the old failure)**
> Round one of a fight is not round five. Most timers treat them the same.
>
> Give every round a job. A singles-only warm-up round. A pace that builds each
> round, or climbs to the middle rounds and eases off...

A good first line, then a settings menu read aloud. Nothing to try tonight.

**✗ Sam with a biography**
> In my twenty years cornering fighters in Bangkok, I learned...

Sam has no twenty years. Nobody does, because nobody is Sam.

**✗ Feature list as a post**
> Shot Caller features: ✅ 18 styles ✅ 63 technique lessons ✅ 11 guided levels

A changelog is not content.

---

## 6. Mechanics

- **Hashtags:** `#NakMuay #MuayThai #ShotcallerNakMuay` are the constants — the
  third is the one the app's own share cards already stamp onto user posts
  (`imageUtils.ts`), so it is where user-generated proof accumulates. **Never
  change it.** Add at most three situational tags (`#Teep`, `#Clinch`,
  `#Southpaw`, `#HeavyBag`).
- **The name is Shot Caller,** two words, in all copy. The one-word
  `shotcaller` survives only in the handle, the hashtag, and the domain. Do not
  "fix" those to match.
- **Card text follows Sam too:** short, plain, the kicker and headline in his
  words, not a feature name.
- **Never automate replies, comments, or DMs.** Generated captions are drafts to
  edit; a generated *reply* is how a small account loses the only advantage it
  has over a funded competitor.
- **Scheduling** goes through Instagram's own scheduler (see `SOCIAL_PLAN.md`).
  Do not buy a scheduler.

---

## 7. What never gets posted

- Anything claiming the app assesses, scores, or corrects form. It does not, by
  design.
- Injury, weight-cut, or nutrition advice. Out of scope and out of competence.
  Sam can say "that hurts"; he does not prescribe.
- A biography for Sam (see §2).
- AI-generated technique imagery. The silhouettes come from real footage of a
  real person — see `TECHNIQUE_SHOT_LIST.md`.
- Anyone else's fight footage, gym footage, or photographs.
