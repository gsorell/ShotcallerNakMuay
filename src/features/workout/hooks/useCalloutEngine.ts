import { useCallback, useEffect, useRef, useState } from "react";
import type { TechniqueWithStyle } from "@/types";
import { mirrorTechnique } from "@/utils/textUtils";
import {
  CADENCE_PER_MIN,
  MIN_REST_AFTER_SPEECH_MS,
  SLOWEST_INTERVAL_MS,
  betweenBeatMs,
  rampedIntervalMs,
  restAfterBetweenMs,
  restAfterCalloutMs,
  voiceTailMs,
} from "../utils/cadence";
import {
  bankSegment,
  createRoundStopwatch,
  elapsedMs,
  resetRound,
  startSegment,
} from "../utils/roundStopwatch";
import { pickFromShares, type PoolShare } from "../utils/roundPlan";
import {
  notifyCallout,
  notifyCalloutScheduled,
  notifyCalloutSpoken,
} from "@/features/session-video/calloutSignal";

type SpeakWithDurationFn = (
  text: string,
  speed: number,
  onEnd: (duration: number) => void
) => void;

/** How long to hold a callout back while the last is still being spoken. */
const SPEECH_DEFERRAL_MS = 150;
/** ...and how many times, before speaking anyway (about four seconds). */
const MAX_SPEECH_DEFERRALS = 26;

interface UseCalloutEngineProps {
  timer: {
    running: boolean;
    paused: boolean;
    isResting: boolean;
    isPreRound: boolean;
  };
  settings: any; // We accept the full settings object to access refs like voiceSpeedRef
  speakWithDuration: SpeakWithDurationFn;
}

export function useCalloutEngine({
  timer,
  settings,
  speakWithDuration,
}: UseCalloutEngineProps) {
  const [currentCallout, setCurrentCallout] = useState<string>("");

  // Refs needed for logic
  const calloutRef = useRef<number | null>(null);
  const shotsCalledOutRef = useRef<number>(0);
  const orderedIndexRef = useRef<number>(0);
  const currentPoolRef = useRef<TechniqueWithStyle[]>([]);
  // Set when several styles share a round: a random pick then goes by share
  // rather than straight off the pool. Null everywhere else, including every
  // guided level. See utils/roundPlan.
  const poolSharesRef = useRef<PoolShare[] | null>(null);
  // A technique called after every combination from the pool — "Jab", say — or
  // null for none. Set per round alongside the pool; see utils/roundPlan.
  const betweenCalloutRef = useRef<readonly string[] | null>(null);
  const betweenDueRef = useRef(false);
  // The shortest single-word callout the voice has said this session — the
  // measure of how long it trails on after speaking. See utils/cadence.
  const shortestWordMsRef = useRef<number | null>(null);
  const ttsGuardRef = useRef(false);

  // Watchdog state. The scheduling loop is a chain: each callout schedules the
  // next one from its `onend`. That makes a single lost `onend` fatal — the
  // chain simply stops while the round timer keeps counting down, which is what
  // a backgrounded PWA does when the OS tears down speech mid-utterance.
  const lastCalloutAtRef = useRef<number>(0);
  const baseDelayRef = useRef<number>(2500);
  // Work done in the current round, excluding time spent paused — this is what
  // the pace ramp reads. Reset per round, so each round runs its own arc.
  const stopwatchRef = useRef(createRoundStopwatch());
  const startCalloutsRef = useRef<((delay?: number) => void) | null>(null);

  // Helper refs to avoid dependency cycles in the timeout loop
  const runningRef = useRef(timer.running);
  const pausedRef = useRef(timer.paused);
  const isRestingRef = useRef(timer.isResting);

  // Sync refs with state
  useEffect(() => {
    runningRef.current = timer.running;
    pausedRef.current = timer.paused;
    isRestingRef.current = timer.isResting;
    // The voice or its speed can change between sessions, never inside one.
    if (!timer.running) shortestWordMsRef.current = null;

    // Guard: If we shouldn't be speaking, clean up
    ttsGuardRef.current = !timer.running || timer.paused || timer.isResting;
    if (ttsGuardRef.current) {
      stopTechniqueCallouts();
      setCurrentCallout("");
    }
  }, [timer.running, timer.paused, timer.isResting]);

  const stopTechniqueCallouts = useCallback(() => {
    if (calloutRef.current) {
      clearTimeout(calloutRef.current);
      calloutRef.current = null;
    }
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch { /* a throwing speechSynthesis must not kill the round */ }
  }, []);

  const stopAllNarration = useCallback(() => {
    stopTechniqueCallouts();
    try {
      window.speechSynthesis.cancel();
    } catch { /* a throwing speechSynthesis must not kill the round */ }
  }, [stopTechniqueCallouts]);

  const startTechniqueCallouts = useCallback(
    (initialDelay = 800) => {
      // Calculate delays based on difficulty
      const cadencePerMin =
        settings.difficulty === "easy"
          ? CADENCE_PER_MIN.easy
          : settings.difficulty === "hard"
          ? CADENCE_PER_MIN.hard
          : CADENCE_PER_MIN.medium;
      const baseDelayMs = Math.round(60000 / cadencePerMin);
      const minDelayMultiplier = settings.difficulty === "hard" ? 0.35 : 0.5;
      const minDelayMs = Math.round(baseDelayMs * minDelayMultiplier);
      baseDelayRef.current = baseDelayMs;

      let deferrals = 0;
      // While a between-callout is pending: when its combination's slot ends,
      // which is when the next callout from the pool is due. See utils/cadence.
      let slotEndsAt = 0;

      const scheduleNext = (delay: number) => {
        if (calloutRef.current) {
          clearTimeout(calloutRef.current);
          calloutRef.current = null;
        }
        calloutRef.current = window.setTimeout(
          doCallout,
          Math.max(0, delay)
        ) as unknown as number;
        // The session reel starts filming a beat before the call lands —
        // unless it's a between-call, which joins the combination's clip.
        notifyCalloutScheduled(
          Math.max(0, delay),
          Boolean(betweenDueRef.current && betweenCalloutRef.current?.length)
        );
      };

      const doCallout = () => {
        // Immediate guards
        if (
          ttsGuardRef.current ||
          !runningRef.current ||
          pausedRef.current ||
          isRestingRef.current
        ) {
          stopTechniqueCallouts();
          return;
        }

        const pool = currentPoolRef.current;
        if (!pool.length) {
          stopTechniqueCallouts();
          return;
        }

        // Never talk over the callout before. Each one is scheduled from the
        // end of the last, so this should not arise — but the browser's
        // `onend` can fire early (iOS Safari does), and speaking then would
        // cancel what is still being said. Wait it out instead. Bounded,
        // because a `speaking` flag that sticks must not silence the round.
        try {
          if (
            deferrals < MAX_SPEECH_DEFERRALS &&
            typeof window !== "undefined" &&
            "speechSynthesis" in window &&
            window.speechSynthesis.speaking
          ) {
            deferrals += 1;
            scheduleNext(SPEECH_DEFERRAL_MS);
            return;
          }
        } catch { /* a throwing speechSynthesis must not kill the round */ }
        deferrals = 0;

        // Select Technique. Ordering is read through a ref so a caller can
        // switch between sequential and random at a round boundary without
        // restarting the callout loop — see useWorkoutSettings.
        let selectedTechnique: TechniqueWithStyle;
        const between = betweenCalloutRef.current;
        const isBetween = Boolean(between?.length && betweenDueRef.current);
        if (between && isBetween) {
          // Slipped in after a callout, without touching the pool or an
          // in-order walk's place in it.
          betweenDueRef.current = false;
          selectedTechnique = {
            text: between[Math.floor(Math.random() * between.length)]!,
            style: "",
          };
        } else if (settings.readInOrderRef.current) {
          selectedTechnique = pool[orderedIndexRef.current % pool.length]!;
          orderedIndexRef.current += 1;
        } else {
          selectedTechnique =
            (poolSharesRef.current &&
              pickFromShares(poolSharesRef.current)) ||
            pool[Math.floor(Math.random() * pool.length)]!;
        }
        // Only after a combination. Behind a single shot it doubled the
        // singles in a round and buried the combinations among them.
        if (!isBetween && selectedTechnique.combo) {
          betweenDueRef.current = true;
        }

        shotsCalledOutRef.current += 1;
        lastCalloutAtRef.current = Date.now();
        // The session reel's clip is already rolling; this says what's in it.
        notifyCallout({
          text: selectedTechnique.text || "",
          between: isBetween,
          combo: Boolean(selectedTechnique.combo),
        });

        // Determine Text
        let finalPhrase = "";
        try {
          finalPhrase = settings.southpawModeRef.current
            ? mirrorTechnique(selectedTechnique.text, selectedTechnique.style)
            : selectedTechnique.text;
        } catch {
          finalPhrase = selectedTechnique.text || "";
        }

        if (!finalPhrase || finalPhrase.trim() === "") {
          setCurrentCallout(selectedTechnique.text || "");
          return;
        }

        // The screen can carry more than the voice does — the guided path shows
        // "1 · Jab" while calling just one of the two.
        let displayPhrase = finalPhrase;
        if (selectedTechnique.display) {
          try {
            displayPhrase = settings.southpawModeRef.current
              ? mirrorTechnique(
                  selectedTechnique.display,
                  selectedTechnique.style
                )
              : selectedTechnique.display;
          } catch {
            displayPhrase = selectedTechnique.display;
          }
        }
        setCurrentCallout(displayPhrase);

        // Speak
        speakWithDuration(
          finalPhrase,
          settings.voiceSpeedRef.current,
          (actualDurationMs: number) => {
            // The session reel stops discounting what it hears as the voice.
            notifyCalloutSpoken();
            // A single word is almost all voice tail; the shortest one said is
            // the best measure of it. See utils/cadence.
            if (/^\S+$/.test(finalPhrase.trim())) {
              const shortest = shortestWordMsRef.current;
              shortestWordMsRef.current =
                shortest == null
                  ? actualDurationMs
                  : Math.min(shortest, actualDurationMs);
            }
            const tailMs = voiceTailMs(shortestWordMsRef.current);

            // Calculate Wait Time for Next Shot
            const isPro = settings.difficulty === "hard";
            const bufferMultiplier = isPro ? 0.12 : 0.2;
            const bufferTime = Math.max(
              isPro ? 120 : 200,
              Math.min(isPro ? 500 : 800, baseDelayMs * bufferMultiplier)
            );
            const jitterMultiplier = isPro ? 0.05 : 0.08;
            const jitter = Math.floor(
              baseDelayMs * jitterMultiplier * (Math.random() - 0.5)
            );
            let nextDelayMs = Math.max(
              MIN_REST_AFTER_SPEECH_MS,
              restAfterCalloutMs({
                durationMs: actualDurationMs,
                tailMs,
                baseDelayMs,
                // A round can be set easier or faster than the difficulty's
                // own pace — see `paceFactors` in utils/roundPlan.
                pace: Number(settings.paceFactorRef?.current),
              }) + jitter
            );

            // Phrasing, not noise. An earlier attempt multiplied the gap by a
            // wide uniform random factor, which read as broken rather than
            // human — uncorrelated gaps have no musical logic, and it threw
            // away the duration-responsive timing that was already right.
            //
            // Instead: rest after a call in proportion to how much it asked
            // for (speech duration tracks combination length), plus a small
            // wobble, plus the occasional held beat to reset stance. The cap
            // is skipped deliberately — clamping every gap to it is what
            // flattens a four-punch combination into the same space as a jab.
            if (settings.variedCadenceRef?.current) {
              // The round picks up pace as it goes: novice at the bell,
              // near amateur by the end. See utils/cadence.
              const roundMs = Math.max(
                1,
                Math.round((settings.roundMin || 1) * 60000)
              );
              const worked = elapsedMs(stopwatchRef.current, Date.now());
              const rampedBase = rampedIntervalMs(worked / roundMs);

              const workRest = rampedBase * 0.6;
              const wobble = 1 + (Math.random() - 0.5) * 0.24; // ±12%
              let gap = workRest * wobble;
              // A smaller held beat than before, because the ceiling below now
              // absorbs most of it anyway.
              if (Math.random() < 0.16) gap += 250 + Math.random() * 350;
              nextDelayMs = Math.min(
                SLOWEST_INTERVAL_MS,
                Math.max(minDelayMs, actualDurationMs + bufferTime + gap)
              );
            }

            // A between-callout adds no rest to the round. It is said a beat
            // after its combination, as that combination's last strike, and
            // the rest the combination would have had comes after it.
            if (isBetween) {
              // No slot on record — keep the rest just worked out for it.
              if (slotEndsAt) {
                nextDelayMs = restAfterBetweenMs(slotEndsAt - Date.now());
              }
              slotEndsAt = 0;
            } else if (
              betweenDueRef.current &&
              betweenCalloutRef.current?.length
            ) {
              slotEndsAt = Date.now() + nextDelayMs;
              nextDelayMs = betweenBeatMs(tailMs, nextDelayMs);
            }

            scheduleNext(nextDelayMs);
          }
        );
      };

      // A round, or a resume, opens on a callout from the pool.
      betweenDueRef.current = false;
      scheduleNext(initialDelay);
    },
    [
      settings.difficulty,
      settings.readInOrderRef,
      settings.variedCadenceRef,
      settings.paceFactorRef,
      settings.southpawModeRef,
      settings.voiceSpeedRef,
      stopTechniqueCallouts,
      speakWithDuration,
    ]
  );

  // Keep a stable handle for the watchdog, which must not re-subscribe every
  // time the callback identity changes.
  useEffect(() => {
    startCalloutsRef.current = startTechniqueCallouts;
  }, [startTechniqueCallouts]);

  /**
   * Restart the chain if callouts have gone quiet while the round is still
   * live. Without this a single dropped `onend` — a backgrounded tab, an OS
   * that kills speech, an interrupted utterance — leaves the timer running
   * against silence until the user notices and pauses/resumes by hand.
   */
  useEffect(() => {
    if (!timer.running || timer.paused || timer.isResting || timer.isPreRound) {
      return;
    }
    const id = window.setInterval(() => {
      if (
        ttsGuardRef.current ||
        !runningRef.current ||
        pausedRef.current ||
        isRestingRef.current ||
        !currentPoolRef.current.length
      ) {
        return;
      }
      const silentFor = Date.now() - lastCalloutAtRef.current;
      // Generous: three times the expected gap, floor of six seconds, so a
      // long utterance or a held beat never trips it.
      const limit = Math.max(6000, baseDelayRef.current * 3);
      if (silentFor <= limit) return;

      try {
        window.speechSynthesis.resume();
      } catch { /* a throwing speechSynthesis must not kill the round */ }
      lastCalloutAtRef.current = Date.now();
      startCalloutsRef.current?.(0);
    }, 2000);
    return () => window.clearInterval(id);
  }, [timer.running, timer.paused, timer.isResting, timer.isPreRound]);

  // Auto-start effect
  useEffect(() => {
    if (!timer.running || timer.paused || timer.isResting) {
      // Stopping for any reason — pause, rest, end of round. Bank the work so
      // far so that resuming picks the ramp up where it left off instead of
      // restarting it or jumping to whatever the clock says.
      bankSegment(stopwatchRef.current, Date.now());
      return;
    }
    lastCalloutAtRef.current = Date.now();
    startSegment(stopwatchRef.current, Date.now());
    startTechniqueCallouts(800);
    return () => {
      stopTechniqueCallouts();
    };
  }, [
    timer.running,
    timer.paused,
    timer.isResting,
    startTechniqueCallouts,
    stopTechniqueCallouts,
  ]);

  // Visibility Change (Pause audio when tab hidden)
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isHidden = document.hidden || document.visibilityState === "hidden";
      if (
        isHidden &&
        timer.running &&
        !timer.paused &&
        !timer.isResting &&
        !timer.isPreRound
      ) {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          try {
            window.speechSynthesis.pause();
          } catch { /* a throwing speechSynthesis must not kill the round */ }
        }
        return;
      }

      // Coming back into view. speechSynthesis is paused per-engine, not
      // per-utterance, so a pause that is never undone silences every later
      // round: the next callout is spoken into a paused engine, its `onend`
      // never fires, and the loop — which schedules the next callout from that
      // callback — stops dead while the clock keeps running. Resuming here is
      // what keeps the session alive after a tab switch or screen blank.
      if (!isHidden && typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.resume();
        } catch { /* a throwing speechSynthesis must not kill the round */ }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [timer.running, timer.paused, timer.isResting, timer.isPreRound]);

  /** Start the pace ramp over. Called at a genuine round boundary, not a resume. */
  const resetRoundPace = useCallback(() => {
    resetRound(stopwatchRef.current, Date.now());
  }, []);

  return {
    currentCallout,
    setCurrentCallout,
    resetRoundPace,
    startTechniqueCallouts,
    stopTechniqueCallouts,
    stopAllNarration,
    shotsCalledOutRef,
    orderedIndexRef,
    currentPoolRef,
    poolSharesRef,
    betweenCalloutRef,
  };
}
