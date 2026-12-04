import {
  TECHNIQUES_BASELINE_KEY,
  TECHNIQUES_STORAGE_KEY,
  WORKOUTS_STORAGE_KEY,
} from "@/constants/storage";

/**
 * Shipped styles whose display name changed after users had already saved it.
 *
 * The key never changes (saved selections, shared-style links and GA4 all use
 * it), but the name is stored by value in two places: each install's copy of
 * the technique groups (`title`, `description`), and every logged workout
 * (`emphases` holds display labels). Without this, existing users would keep
 * seeing the old name in the picker and in their history, and "Go again" on
 * an old session would silently drop the style, since it matches by label.
 *
 * buakaw -> White Lotus (2026-12-04): the old name used a real fighter's name,
 * which reads as an endorsement he never gave. "White Lotus" is what
 * "Buakaw" means in Thai, so the inspiration stays obvious without his name.
 */
export const STYLE_RENAMES = [
  {
    key: "buakaw",
    oldLabels: ["Buakaws Corner", "Buakaw's Corner"],
    label: "White Lotus",
    oldDescriptions: ["Aggressive clinch, knees, and sweeps inspired by Buakaw"],
    description: "Pressure, a heavy left kick, clinch and knees, in the mold of a K-1 legend",
  },
] as const;

const LABEL_MAP: Record<string, string> = Object.fromEntries(
  STYLE_RENAMES.flatMap((r) => r.oldLabels.map((old) => [old, r.label]))
);

/** The current display name for a label that may have been logged under an old one. */
export const currentStyleLabel = (label: string): string => LABEL_MAP[label] ?? label;

type Group = { title?: unknown; description?: unknown };

/**
 * Rename in one stored technique map. Only an unchanged old title or
 * description is replaced: a name the user typed themselves is theirs.
 * Returns whether anything changed.
 */
const renameGroups = (groups: Record<string, Group>): boolean => {
  let changed = false;
  for (const r of STYLE_RENAMES) {
    const g = groups[r.key];
    if (!g || typeof g !== "object") continue;
    if (typeof g.title === "string" && (r.oldLabels as readonly string[]).includes(g.title)) {
      g.title = r.label;
      changed = true;
    }
    if (
      typeof g.description === "string" &&
      (r.oldDescriptions as readonly string[]).includes(g.description)
    ) {
      g.description = r.description;
      changed = true;
    }
  }
  return changed;
};

const rewrite = (storage: Storage, key: string, edit: (value: any) => boolean) => {
  const raw = storage.getItem(key);
  if (!raw) return;
  try {
    const value = JSON.parse(raw);
    if (edit(value)) storage.setItem(key, JSON.stringify(value));
  } catch {
    /* unreadable data is left exactly as it was */
  }
};

/**
 * Bring stored data up to the current style names. Idempotent and cheap, so
 * it runs on every start, before anything reads storage. The baseline is
 * renamed too: mergeTechniques treats a group equal to the baseline as
 * untouched, and a renamed group compared against an old-name baseline would
 * look customised and stop receiving content updates.
 */
export const migrateStyleNames = (storage: Storage = localStorage): void => {
  try {
    rewrite(storage, TECHNIQUES_STORAGE_KEY, (v) => v && typeof v === "object" && renameGroups(v));
    rewrite(storage, TECHNIQUES_BASELINE_KEY, (v) => v && typeof v === "object" && renameGroups(v));
    rewrite(storage, WORKOUTS_STORAGE_KEY, (logs) => {
      if (!Array.isArray(logs)) return false;
      let changed = false;
      for (const log of logs) {
        if (!log || !Array.isArray(log.emphases)) continue;
        log.emphases = log.emphases.map((e: unknown) => {
          const next = typeof e === "string" ? currentStyleLabel(e) : e;
          if (next !== e) changed = true;
          return next;
        });
      }
      return changed;
    });
  } catch {
    /* storage unavailable: nothing to migrate */
  }
};
