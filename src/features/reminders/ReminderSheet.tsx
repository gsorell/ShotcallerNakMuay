import { useEffect } from "react";
import { createPortal } from "react-dom";

import ReminderEditor from "./ReminderEditor";
import { readReminderSettings } from "./reminderSchedule";

/** The same editor, from the menu, for changing or switching reminders off. */
export default function ReminderSheet({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  const on = !!readReminderSettings()?.enabled;

  return createPortal(
    <div
      className="reminder-sheet-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="reminder-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Training reminders"
        onClick={(e) => e.stopPropagation()}
      >
        <ReminderEditor
          from="menu"
          title="Training reminders"
          subtitle={
            on
              ? "Change your days or time, or turn reminders off."
              : "Pick your training days and we'll nudge you to get a round in."
          }
          dismissLabel="Close"
          onDismiss={onClose}
        />
      </div>
    </div>,
    document.body
  );
}
