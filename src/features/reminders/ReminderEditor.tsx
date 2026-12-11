import { useState } from "react";

import { AnalyticsEvents, trackEvent } from "@/utils/analytics";
import {
  DAY_INITIAL,
  defaultReminder,
  describeReminder,
  normaliseDays,
  readReminderSettings,
} from "./reminderSchedule";
import { disableReminders, enableReminders } from "./reminders";
import "./reminders.css";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

interface ReminderEditorProps {
  /** Where it is shown, for analytics: "workout_complete" or "menu". */
  from: string;
  title: string;
  subtitle: string;
  /** Label of the secondary button: "Not now" on the card, "Close" in the sheet. */
  dismissLabel: string;
  onDismiss: () => void;
  /** Called after reminders are switched on or off. */
  onSaved?: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Pick days and a time, then one tap to schedule. The defaults come from the
 * existing schedule if there is one, otherwise from right now — the time of
 * the workout just finished is the best guess at when this person trains.
 */
export default function ReminderEditor({
  from,
  title,
  subtitle,
  dismissLabel,
  onDismiss,
  onSaved,
}: ReminderEditorProps) {
  const existing = readReminderSettings();
  const seed =
    existing?.enabled ? existing : defaultReminder(new Date());
  const [days, setDays] = useState<number[]>(seed.days);
  const [time, setTime] = useState(`${pad(seed.hour)}:${pad(seed.minute)}`);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; ok: boolean } | null>(null);
  const isOn = !!existing?.enabled;

  const toggleDay = (d: number) =>
    setDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : normaliseDays([...prev, d])
    );

  const save = async () => {
    const [h, m] = time.split(":").map(Number);
    const hour = h !== undefined && Number.isInteger(h) ? h : 18;
    const minute = m !== undefined && Number.isInteger(m) ? m : 0;
    setBusy(true);
    const result = await enableReminders(days, hour, minute);
    setBusy(false);
    try {
      trackEvent(AnalyticsEvents.ReminderEnable, {
        from,
        result,
        days_per_week: days.length,
        hour,
      });
    } catch { /* analytics must never break the tap it measures */ }
    if (result === "enabled") {
      setNote({
        text:
          days.length === 0
            ? "Reminders are off."
            : `Set. We'll nudge you ${describeReminder({ days, hour, minute })}.`,
        ok: true,
      });
      onSaved?.();
    } else if (result === "denied") {
      setNote({
        text: "Notifications are off for Shot Caller. Turn them on in your phone's Settings, then try again.",
        ok: false,
      });
    } else {
      setNote({ text: "Couldn't set the reminder. Try again.", ok: false });
    }
  };

  const turnOff = async () => {
    setBusy(true);
    await disableReminders();
    setBusy(false);
    try {
      trackEvent(AnalyticsEvents.ReminderDisable, { from });
    } catch { /* analytics must never break the tap it measures */ }
    setNote({ text: "Reminders are off.", ok: true });
    onSaved?.();
  };

  return (
    <div className="reminder-card">
      <p className="reminder-title">{title}</p>
      <p className="reminder-sub">{subtitle}</p>

      <div className="reminder-days" role="group" aria-label="Training days">
        {DAY_INITIAL.map((initial, d) => (
          <button
            key={d}
            type="button"
            className="reminder-day"
            aria-pressed={days.includes(d)}
            aria-label={DAY_NAMES[d]}
            onClick={() => toggleDay(d)}
          >
            {initial}
          </button>
        ))}
      </div>

      <label className="reminder-time-row">
        <span>At</span>
        <input
          className="reminder-time"
          type="time"
          value={time}
          step={300}
          onChange={(e) => setTime(e.target.value)}
        />
      </label>

      <div className="reminder-actions">
        <button
          type="button"
          className="reminder-btn reminder-btn--primary"
          disabled={busy || days.length === 0}
          onClick={save}
        >
          {busy ? "…" : isOn ? "Save" : "Remind me"}
        </button>
        {isOn ? (
          <button
            type="button"
            className="reminder-btn reminder-btn--quiet"
            disabled={busy}
            onClick={turnOff}
          >
            Turn off
          </button>
        ) : (
          <button
            type="button"
            className="reminder-btn reminder-btn--quiet"
            onClick={onDismiss}
          >
            {dismissLabel}
          </button>
        )}
      </div>

      {note && (
        <p
          className={`reminder-note ${note.ok ? "reminder-note--ok" : ""}`}
          role="status"
        >
          {note.text}
        </p>
      )}
    </div>
  );
}
