import { beforeEach, describe, expect, it } from "vitest";

import {
  REMINDER_STORAGE_KEY,
  defaultReminder,
  describeReminder,
  markReminderOffered,
  readReminderSettings,
  shouldOfferReminders,
  toPluginWeekday,
  writeReminderSettings,
} from "@/features/reminders/reminderSchedule";

// The runner has no browser storage; the schedule only reads and writes one key.
function installLocalStorage() {
  const store = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  };
}

describe("reminder schedule", () => {
  beforeEach(() => installLocalStorage());

  it("starts from today plus two spaced days, at the half hour", () => {
    // Wednesday 2026-12-09, 18:40 local
    const d = defaultReminder(new Date(2026, 11, 9, 18, 40));
    expect(d.days).toEqual([0, 3, 5]); // Sun, Wed, Fri
    expect(d.hour).toBe(18);
    expect(d.minute).toBe(30);
  });

  it("rounds a late minute up to the next hour", () => {
    const d = defaultReminder(new Date(2026, 11, 9, 23, 50));
    expect(d.hour).toBe(0);
    expect(d.minute).toBe(0);
  });

  it("describes the schedule in words", () => {
    expect(describeReminder({ days: [5, 1, 3], hour: 18, minute: 30 })).toBe(
      "Mon, Wed and Fri at 6:30 pm"
    );
    expect(
      describeReminder({ days: [0, 1, 2, 3, 4, 5, 6], hour: 7, minute: 0 })
    ).toBe("every day at 7:00 am");
  });

  it("converts to the plugin's Sunday-is-1 weekdays", () => {
    expect(toPluginWeekday(0)).toBe(1);
    expect(toPluginWeekday(6)).toBe(7);
  });

  it("offers once, after a finished workout", () => {
    expect(shouldOfferReminders(0)).toBe(false);
    expect(shouldOfferReminders(1)).toBe(true);
    markReminderOffered();
    expect(shouldOfferReminders(2)).toBe(false);
  });

  it("does not offer to someone who already has reminders on", () => {
    writeReminderSettings({ enabled: true, days: [1], hour: 7, minute: 0 });
    expect(shouldOfferReminders(3)).toBe(false);
  });

  it("survives garbage in storage", () => {
    localStorage.setItem(REMINDER_STORAGE_KEY, "{not json");
    expect(readReminderSettings()).toBeNull();
    localStorage.setItem(
      REMINDER_STORAGE_KEY,
      JSON.stringify({ enabled: true, days: [9, "x"], hour: 99 })
    );
    const s = readReminderSettings();
    expect(s?.enabled).toBe(false); // no valid days left
    expect(s?.hour).toBe(18);
  });
});
