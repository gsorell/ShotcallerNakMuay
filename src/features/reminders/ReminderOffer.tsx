import { useEffect, useRef, useState } from "react";

import { AnalyticsEvents, trackEvent } from "@/utils/analytics";
import ReminderEditor from "./ReminderEditor";
import { markReminderOffered, shouldOfferReminders } from "./reminderSchedule";
import { isRemindersSupported } from "./reminders";

interface ReminderOfferProps {
  /** Finished workouts including the one just done. */
  finishedWorkouts: number;
  /**
   * False while something else has the moment (the paywall, a charm
   * celebration). The card waits rather than competing for it.
   */
  momentIsRight: boolean;
}

/**
 * The once-per-install offer under a finished workout. Inline rather than a
 * modal: the upsell may already have been shown at this moment, and a second
 * sheet on top would spend the moment twice. A card can simply be scrolled
 * past.
 */
export default function ReminderOffer({
  finishedWorkouts,
  momentIsRight,
}: ReminderOfferProps) {
  // Decided once, on mount, so the card does not vanish the moment it is
  // marked as offered or switched on.
  const [eligible] = useState(
    () => isRemindersSupported() && shouldOfferReminders(finishedWorkouts)
  );
  const [dismissed, setDismissed] = useState(false);
  const shownRef = useRef(false);

  const visible = eligible && momentIsRight && !dismissed;

  useEffect(() => {
    if (!visible || shownRef.current) return;
    shownRef.current = true;
    markReminderOffered();
    try {
      trackEvent(AnalyticsEvents.ReminderOffer, {
        from: "workout_complete",
        finished_workouts: finishedWorkouts,
      });
    } catch { /* analytics must never break the screen it measures */ }
  }, [visible, finishedWorkouts]);

  if (!visible) return null;

  return (
    <ReminderEditor
      from="workout_complete"
      title="Make it a habit"
      subtitle="Pick your training days and we'll nudge you to get a round in."
      dismissLabel="Not now"
      onDismiss={() => {
        try {
          trackEvent(AnalyticsEvents.ReminderDismiss, { from: "workout_complete" });
        } catch { /* analytics must never break the tap it measures */ }
        setDismissed(true);
      }}
    />
  );
}
