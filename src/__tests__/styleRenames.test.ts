import { describe, expect, it } from "vitest";
import {
  TECHNIQUES_BASELINE_KEY,
  TECHNIQUES_STORAGE_KEY,
  WORKOUTS_STORAGE_KEY,
} from "@/constants/storage";
import { INITIAL_TECHNIQUES } from "@/constants/techniques";
import { BASE_EMPHASIS_CONFIG as emphasisConfig } from "@/emphasisConfig";
import { currentStyleLabel, migrateStyleNames } from "@/utils/styleRenames";

const OLD_DESC = "Aggressive clinch, knees, and sweeps inspired by Buakaw";

const memoryStorage = (init: Record<string, unknown>): Storage => {
  const m = new Map(Object.entries(init).map(([k, v]) => [k, JSON.stringify(v)]));
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: (i) => [...m.keys()][i] ?? null,
    get length() {
      return m.size;
    },
  };
};

const read = (s: Storage, k: string) => JSON.parse(s.getItem(k)!);

describe("style renames", () => {
  it("ships no fighter's name in any style label or description", () => {
    const shipped = [
      ...Object.values(INITIAL_TECHNIQUES as Record<string, any>).flatMap((g) => [g.title, g.description]),
      ...Object.values(emphasisConfig as Record<string, any>).flatMap((c) => [c.label, c.desc]),
    ].filter((s): s is string => typeof s === "string");
    expect(shipped.filter((s) => /buakaw/i.test(s))).toEqual([]);
  });

  it("renames a stored, unedited group and its baseline, keeping the techniques", () => {
    const group = { label: "buakaw", title: "Buakaws Corner", description: OLD_DESC, singles: ["Jab", "My Own Combo"] };
    const s = memoryStorage({
      [TECHNIQUES_STORAGE_KEY]: { buakaw: group },
      [TECHNIQUES_BASELINE_KEY]: { buakaw: { ...group, singles: ["Jab"] } },
    });
    migrateStyleNames(s);
    const stored = read(s, TECHNIQUES_STORAGE_KEY).buakaw;
    expect(stored.title).toBe("White Lotus");
    expect(stored.description).not.toMatch(/buakaw/i);
    expect(stored.singles).toEqual(["Jab", "My Own Combo"]);
    expect(read(s, TECHNIQUES_BASELINE_KEY).buakaw.title).toBe("White Lotus");
  });

  it("leaves a name the user typed themselves", () => {
    const s = memoryStorage({
      [TECHNIQUES_STORAGE_KEY]: { buakaw: { title: "My Clinch Day", description: "mine" } },
    });
    migrateStyleNames(s);
    expect(read(s, TECHNIQUES_STORAGE_KEY).buakaw).toEqual({ title: "My Clinch Day", description: "mine" });
  });

  it("renames the style in logged workouts, both old spellings, and nothing else", () => {
    const s = memoryStorage({
      [WORKOUTS_STORAGE_KEY]: [
        { emphases: ["Meat & Potatoes", "Buakaws Corner"] },
        { emphases: ["Buakaw's Corner"] },
        { emphases: ["Muay Tae"] },
      ],
    });
    migrateStyleNames(s);
    expect(read(s, WORKOUTS_STORAGE_KEY).map((l: any) => l.emphases)).toEqual([
      ["Meat & Potatoes", "White Lotus"],
      ["White Lotus"],
      ["Muay Tae"],
    ]);
  });

  it("is idempotent and survives junk", () => {
    const s = memoryStorage({ [WORKOUTS_STORAGE_KEY]: "not an array" });
    s.setItem(TECHNIQUES_STORAGE_KEY, "{not json");
    migrateStyleNames(s);
    migrateStyleNames(s);
    expect(s.getItem(TECHNIQUES_STORAGE_KEY)).toBe("{not json");
    expect(currentStyleLabel("White Lotus")).toBe("White Lotus");
    expect(currentStyleLabel("Buakaws Corner")).toBe("White Lotus");
  });
});
