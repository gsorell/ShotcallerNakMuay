// Public store listings for the native apps. Shared by every web-only surface
// that needs to send a browser visitor to a real install (the PWA install
// prompt, the onboarding's final step), so the IDs live in exactly one place.
/**
 * The site itself, which is where a shared card sends a reader.
 *
 * The root rather than `/app`: it is the sales page (see the forced redirect
 * in `netlify.toml`), and someone arriving from a friend's post has no idea
 * what this is yet. The card already spells the setup out in words, so nothing
 * needs to be carried in the address.
 */
export const SITE_URL = "https://shotcallermuaythai.app/";

/** The app's Apple ID — the number in the listing URL below. */
export const APP_STORE_ID = "6757487630";

// Tagged so installs that start in the browser app show up as their own
// source: `ct` in App Store Connect's App Analytics (grouped into a campaign
// once a provider token `pt` is added, see docs/CONVERSION_INSTRUMENTATION.md),
// and the install referrer in Play Console's acquisition reports.
export const APP_STORE_URL =
  "https://apps.apple.com/us/app/shot-caller-nak-muay/id6757487630?ct=web-app&mt=8";
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.shotcallernakmuay.app&referrer=utm_source%3Dwebsite%26utm_medium%3Dorganic%26utm_campaign%3Dweb-app";
