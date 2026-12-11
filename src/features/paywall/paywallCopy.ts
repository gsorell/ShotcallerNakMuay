/**
 * What the paywall says, chosen by what the person just tried to open.
 *
 * Purchases mostly start from a locked style tile (17 of 29 in the
 * 2026-12-03 RevenueCat × GA4 join), so the headline should name the thing
 * they reached for — "Unlock Muay Khao" — instead of a generic feature list
 * that makes them find their reason in it. Sources without a specific object
 * fall back to the general pitch.
 *
 * Pure, so it is tested without rendering the sheet.
 */

export interface PaywallDetail {
  /** The display name of the locked style that was tapped. */
  styleName?: string;
  /** How many styles are locked for this user, including `styleName`. */
  lockedStyleCount?: number;
}

export interface PaywallPitch {
  title: string;
  subtitle: string;
}

export const PRODUCT_NAME = "Shot Caller Pro";

const GENERAL_SUBTITLE =
  "Every fighting style, the full Start Here path, the technique editor, and the full charm progression.";

function otherStyles(detail?: PaywallDetail): string {
  const others = (detail?.lockedStyleCount ?? 0) - 1;
  if (others >= 2) return `${others} more fighting styles`;
  return "every other fighting style";
}

export function paywallPitch(
  source: string | undefined,
  detail: PaywallDetail | undefined,
  hasTrial: boolean
): PaywallPitch {
  const general: PaywallPitch = {
    title: hasTrial ? `Try ${PRODUCT_NAME} free` : `Unlock ${PRODUCT_NAME}`,
    subtitle: GENERAL_SUBTITLE,
  };

  switch (source) {
    case "style_tile": {
      const name = detail?.styleName?.trim();
      if (!name) {
        return {
          title: "Unlock every fighting style",
          subtitle:
            "Each style calls its own combinations. Pro also opens the full Start Here path and the technique editor.",
        };
      }
      return {
        title: `Unlock ${name}`,
        subtitle: `Plus ${otherStyles(detail)}, the full Start Here path, and the technique editor.`,
      };
    }
    case "roadmap_level":
    case "roadmap_next_level":
    case "roadmap_header":
      return {
        title: "Keep climbing",
        subtitle:
          "Unlock every Start Here level, plus every fighting style and the technique library.",
      };
    case "learn_lesson":
    case "learn_combo":
    case "learn_drill":
    case "learn_header":
      return {
        title: "Unlock the technique library",
        subtitle:
          "Every lesson and drill, plus every fighting style and the full Start Here path.",
      };
    case "technique_editor":
    case "style_reorder":
    case "style_share":
      return {
        title: "Make the styles yours",
        subtitle:
          "Edit techniques, build and share your own styles, and unlock every fighting style.",
      };
    case "shared_style_import":
      return {
        title: "Train the style you were sent",
        subtitle:
          "Pro opens shared styles, plus every fighting style and the full Start Here path.",
      };
    case "charm_ladder":
      return {
        title: "Earn the whole charm ladder",
        subtitle:
          "Keep collecting as you train, with every fighting style and the full Start Here path.",
      };
    default:
      return general;
  }
}
