/**
 * The OS side of training reminders: one repeating local notification per
 * chosen weekday. Nothing leaves the device.
 *
 * Scheduled as inexact on purpose (`isExactNotification: false`). A training
 * nudge a few minutes late is fine; an exact alarm on Android 12+ needs a
 * special permission, and asking for it sends the user to a system settings
 * page — the opposite of a light touch. The app's manifest removes that
 * permission so the plugin cannot ask.
 */

import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";

import {
  REMINDER_LINES,
  normaliseDays,
  readReminderSettings,
  toPluginWeekday,
  writeReminderSettings,
  type ReminderSettings,
} from "./reminderSchedule";

/** Ids 7100–7106, one per weekday (Sunday = 7100). */
const ID_BASE = 7100;
const ALL_IDS = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ id: ID_BASE + d }));

export function isRemindersSupported(): boolean {
  return Capacitor.isNativePlatform();
}

export type EnableResult = "enabled" | "denied" | "unsupported" | "error";

export async function enableReminders(
  days: number[],
  hour: number,
  minute: number
): Promise<EnableResult> {
  if (!isRemindersSupported()) return "unsupported";
  const chosen = normaliseDays(days);
  if (chosen.length === 0) {
    await disableReminders();
    return "enabled";
  }
  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== "granted") return "denied";

    await LocalNotifications.cancel({ notifications: ALL_IDS });
    await LocalNotifications.schedule({
      notifications: chosen.map((day) => {
        const line =
          REMINDER_LINES[day % REMINDER_LINES.length] ?? REMINDER_LINES[0]!;
        return {
          id: ID_BASE + day,
          title: line.title,
          body: line.body,
          schedule: {
            on: { weekday: toPluginWeekday(day), hour, minute },
            allowWhileIdle: true,
          },
          isExactNotification: false,
          smallIcon: "ic_stat_reminder",
          iconColor: "#ff5fb0",
          extra: { kind: "training_reminder" },
        };
      }),
    });

    const prev = readReminderSettings();
    const next: ReminderSettings = {
      enabled: true,
      days: chosen,
      hour,
      minute,
      offeredAt: prev?.offeredAt ?? Date.now(),
    };
    writeReminderSettings(next);
    return "enabled";
  } catch {
    return "error";
  }
}

export async function disableReminders(): Promise<void> {
  const prev = readReminderSettings();
  if (prev) writeReminderSettings({ ...prev, enabled: false });
  if (!isRemindersSupported()) return;
  try {
    await LocalNotifications.cancel({ notifications: ALL_IDS });
  } catch { /* nothing scheduled is the state we wanted */ }
}
