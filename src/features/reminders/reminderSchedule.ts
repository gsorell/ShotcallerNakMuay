/**
 * Training reminders: the plain data side, with no plugin in it, so it can be
 * tested and reasoned about apart from the OS.
 *
 * Why reminders at all: in the 2026-12-03 RevenueCat × GA4 join, 63% of payers
 * had finished a round against 19% of everyone else. People buy once training
 * is a habit, and until this the app had nothing that brought anyone back the
 * next day. The offer comes after a finished workout — the moment the app has
 * just earned it — and only once per install unless the user opens it from
 * the menu themselves.
 *
 * Days use the JS convention, 0 = Sunday … 6 = Saturday. The notifications
 * plugin counts 1 = Sunday … 7 = Saturday; `toPluginWeekday` converts.
 */

export const REMINDER_STORAGE_KEY = "shotcaller_training_reminders";

export interface ReminderSettings {
  enabled: boolean;
  /** 0 = Sunday … 6 = Saturday, ascending, no repeats. */
  days: number[];
  hour: number;
  minute: number;
  /** When the post-workout card was first shown, ms. Once is enough. */
  offeredAt?: number;
}

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_INITIAL = ["S", "M", "T", "W", "T", "F", "S"];

export function readReminderSettings(): ReminderSettings | null {
  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    const days = Array.isArray(p?.days)
      ? normaliseDays(p.days.filter((d: unknown) => Number.isInteger(d)))
      : [];
    return {
      enabled: p?.enabled === true && days.length > 0,
      days,
      hour: clampInt(p?.hour, 0, 23, 18),
      minute: clampInt(p?.minute, 0, 59, 0),
      offeredAt: Number.isFinite(p?.offeredAt) ? p.offeredAt : undefined,
    };
  } catch {
    return null;
  }
}

export function writeReminderSettings(s: ReminderSettings): void {
  try {
    localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(s));
  } catch { /* the schedule is with the OS either way; only the UI forgets */ }
}

export function markReminderOffered(now: number = Date.now()): void {
  const current = readReminderSettings();
  if (current?.offeredAt) return;
  writeReminderSettings({
    ...(current ?? { enabled: false, ...defaultReminder(new Date(now)) }),
    offeredAt: now,
  });
}

/**
 * Whether the post-workout card should appear: never offered, not already
 * on, and at least one workout finished (this one counts).
 */
export function shouldOfferReminders(finishedWorkouts: number): boolean {
  if (finishedWorkouts < 1) return false;
  const s = readReminderSettings();
  if (!s) return true;
  return !s.enabled && !s.offeredAt;
}

/**
 * A starting schedule built from the workout just finished: the same time of
 * day, on today plus two more days spaced through the week (today, +2, +4).
 * Three days a week is a plan most people can keep.
 */
export function defaultReminder(now: Date): Pick<
  ReminderSettings,
  "days" | "hour" | "minute"
> {
  const today = now.getDay();
  const days = normaliseDays([today, (today + 2) % 7, (today + 4) % 7]);
  // Round to the half hour: "6:30 pm" reads as a plan, "6:47 pm" as a log.
  let hour = now.getHours();
  let minute = now.getMinutes() < 15 ? 0 : now.getMinutes() < 45 ? 30 : 0;
  if (now.getMinutes() >= 45) hour = (hour + 1) % 24;
  return { days, hour, minute };
}

export function normaliseDays(days: number[]): number[] {
  return [...new Set(days.filter((d) => d >= 0 && d <= 6))].sort(
    (a, b) => a - b
  );
}

export function toPluginWeekday(jsDay: number): number {
  return jsDay + 1;
}

/** "Mon, Wed and Fri at 6:30 pm". */
export function describeReminder(
  s: Pick<ReminderSettings, "days" | "hour" | "minute">
): string {
  const names = normaliseDays(s.days).map((d) => DAY_SHORT[d]);
  const dayText =
    names.length === 7
      ? "every day"
      : names.length <= 1
        ? names.join("")
        : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `${dayText} at ${formatTime(s.hour, s.minute)}`;
}

export function formatTime(hour: number, minute: number): string {
  const suffix = hour < 12 ? "am" : "pm";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

/** What the notification says, varied by day so it is not wallpaper. */
export const REMINDER_LINES: { title: string; body: string }[] = [
  { title: "Round 1 is waiting", body: "Three minutes is enough to keep it going." },
  { title: "Time to train", body: "Your corner's ready when you are." },
  { title: "Gloves on?", body: "One round. Then decide if you want another." },
  { title: "Training day", body: "Pick a style and let it call the shots." },
  { title: "Keep the streak honest", body: "Shadow box a round before the day gets away." },
  { title: "Your corner's calling", body: "Short on time? Run a single round." },
  { title: "Round bell in 3…", body: "Stance up. Today's session starts with one round." },
];

function clampInt(v: unknown, min: number, max: number, fallback: number) {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
