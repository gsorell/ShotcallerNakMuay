import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { INITIAL_TECHNIQUES, techniqueText } from "@/constants/techniques";
import { BASE_EMPHASIS_CONFIG } from "@/emphasisConfig";
import { mergeTechniques } from "@/features/technique-editor/hooks/useTechniqueData";

const style = INITIAL_TECHNIQUES.cookseys_corner!;

describe("Cooksey's Corner", () => {
  it("is anchored by conventional singles", () => {
    const singles = style.singles.map(techniqueText);
    for (const basic of ["Jab", "Cross", "Left Hook", "Right Body Kick"]) {
      expect(singles).toContain(basic);
    }
  });

  it("has a tile with artwork that exists", () => {
    const { iconPath } = BASE_EMPHASIS_CONFIG.cookseys_corner!;
    expect(existsSync(resolve(__dirname, "../../public", iconPath.slice(1)))).toBe(true);
  });

  it("reaches an existing install without disturbing its styles", () => {
    const mine = { label: "Mine", singles: ["Jab"], combos: [] };
    const merged = mergeTechniques({ mine }, {});
    expect(merged.cookseys_corner).toEqual(style);
    expect(merged.mine).toEqual(mine);
  });
});
