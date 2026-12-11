import { describe, expect, it } from "vitest";

import { paywallPitch } from "@/features/paywall/paywallCopy";

describe("paywallPitch", () => {
  it("names the locked style that was tapped", () => {
    const pitch = paywallPitch(
      "style_tile",
      { styleName: "Muay Khao", lockedStyleCount: 12 },
      true
    );
    expect(pitch.title).toBe("Unlock Muay Khao");
    expect(pitch.subtitle).toContain("11 more fighting styles");
  });

  it("does not claim a count it does not have", () => {
    const pitch = paywallPitch("style_tile", { styleName: "Muay Mat" }, false);
    expect(pitch.subtitle).toContain("every other fighting style");
  });

  it("falls back when the tile sent no name", () => {
    expect(paywallPitch("style_tile", undefined, true).title).toBe(
      "Unlock every fighting style"
    );
  });

  it("speaks to the roadmap from roadmap triggers", () => {
    expect(paywallPitch("roadmap_next_level", undefined, true).title).toBe(
      "Keep climbing"
    );
  });

  it("uses the general pitch, with the trial, for unknown sources", () => {
    expect(paywallPitch("workout_complete", undefined, true).title).toBe(
      "Try Shot Caller Pro free"
    );
    expect(paywallPitch(undefined, undefined, false).title).toBe(
      "Unlock Shot Caller Pro"
    );
  });
});
