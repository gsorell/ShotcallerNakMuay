import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';
import { CapacitorHttp } from '@capacitor/core';

import { INITIAL_TECHNIQUES } from "@/constants/techniques";

// Analytics event names
export const AnalyticsEvents = {
  // Timer events
  WorkoutStart: "workout_start",
  WorkoutComplete: "workout_complete",
  WorkoutPause: "workout_pause",
  WorkoutResume: "workout_resume",
  WorkoutStop: "workout_stop",

  // Settings events
  SettingToggle: "setting_toggle",
  EmphasisSelect: "emphasis_select",
  EmphasisDeselect: "emphasis_deselect",
  EmphasisListToggle: "emphasis_list_toggle",
  DifficultyChange: "difficulty_change",

  // Navigation events
  PageChange: "page_change",
  TechniqueEditorOpen: "technique_editor_open",
  WorkoutLogsOpen: "workout_logs_open",
  CustomGroupCreated: "custom_group_created",

  // Guided path ("Start Here") events
  RoadmapOpen: "roadmap_open",
  RoadmapLevelStart: "roadmap_level_start",
  RoadmapLevelComplete: "roadmap_level_complete",
  RoadmapGraduate: "roadmap_graduate",

  // Paywall funnel. `paywall_open` alone cannot tell "nobody reaches the
  // paywall" apart from "everybody closes it" apart from "the store call
  // fails", so every exit from the sheet reports itself. Each carries the
  // `source` that opened it, which is what makes a gate's worth measurable.
  PaywallOpen: "paywall_open",
  PaywallDismiss: "paywall_dismiss",
  PaywallPlanTap: "paywall_plan_tap",
  PaywallPurchaseSuccess: "paywall_purchase_success",
  PaywallPurchaseCancelled: "paywall_purchase_cancelled",
  PaywallPurchaseError: "paywall_purchase_error",
  PaywallRestore: "paywall_restore",
  PaywallLegacyClaim: "paywall_legacy_claim",
  // The sheet opened and no plans came back — carries `stage`, the store's
  // error `code`/`error`, and `attempts`. Before this, a failed plan load was
  // only visible as `plans_loaded = false` on the dismissal, with no cause.
  PaywallPlansError: "paywall_plans_error",
  PaywallPlansRetry: "paywall_plans_retry",

  // Store rating. `review_requested` is the app asking the OS for its rating
  // sheet, which the OS may decline to show without saying so — it counts
  // asks, not sheets and not ratings. `review_store_open` is the menu row.
  ReviewRequested: "review_requested",
  ReviewStoreOpen: "review_store_open",

  // Training reminders. `reminder_enable` carries `result` (enabled, denied,
  // error), `from` (workout_complete, menu), `days_per_week` and `hour`.
  ReminderOffer: "reminder_offer",
  ReminderEnable: "reminder_enable",
  ReminderDismiss: "reminder_dismiss",
  ReminderDisable: "reminder_disable",

  // PWA events
  PWAInstallPrompt: "pwa_install_prompt",
  PWAInstallAccept: "pwa_install_accept",
  PWAInstallDecline: "pwa_install_decline",
} as const;

// The style key as analytics may see it. A style the user made is keyed by the
// name they typed, so sending the key sent their free text to GA4 — real names
// among it, and a new dimension row for every style anyone invented. Shipped
// keys pass through; everything else is reported as "custom", which still
// answers how often people train on their own styles. The two modes are listed
// by hand because they have tiles but no entry in INITIAL_TECHNIQUES.
const CUSTOM_EMPHASIS = "custom";
const MODE_KEYS = ["timer_only", "freestyle"];

export const analyticsEmphasis = (key: string): string =>
  MODE_KEYS.includes(key) ||
  Object.prototype.hasOwnProperty.call(INITIAL_TECHNIQUES, key)
    ? key
    : CUSTOM_EMPHASIS;

// Google Analytics 4 (GA4) implementation
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

// GA4 Measurement ID and API Secret (for Measurement Protocol)
export const GA_MEASUREMENT_ID = "G-5GY5JTX5KZ";
// API Secret from GA4 Admin > Data Streams > Measurement Protocol API secrets
// This is safe to include in client code - it only allows sending data, not reading
const GA_API_SECRET = "GYagL3PhQGa2d8daPA6hJg";

// Enable debug mode to see events in GA4 DebugView
// Set to false for production - debug endpoint validates but doesn't send to GA4
const GA_DEBUG_MODE = false;

// App version - injected from package.json at build time by vite.config.ts.
// Was a hand-maintained literal and sat at "1.5.0" through eight releases, so
// every event since reported a version the user was not running.
const APP_VERSION = __APP_VERSION__;

// Check if running in Capacitor native app
const isCapacitorNative = () => {
  return Capacitor.isNativePlatform();
};

// Check if running on iOS native
const isIOSNative = () => {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";
};

// Generate or retrieve a client ID for Measurement Protocol.
//
// Exported because it is also the join key between GA4 and RevenueCat: the
// entitlement layer hands this same value to RevenueCat as a subscriber
// attribute, which is the only way a purchase in the RevenueCat dashboard can
// be traced back to the session (and therefore the campaign) that produced it.
export const getClientId = async (): Promise<string> => {
  const storageKey = "ga_client_id";
  
  try {
    // Use Capacitor Preferences for native apps (more reliable on iOS)
    if (isCapacitorNative()) {
      const { value } = await Preferences.get({ key: storageKey });
      if (value) {
        return value;
      }
      // Generate new client ID
      const clientId = `${Date.now()}.${Math.random().toString(36).substring(2)}`;
      await Preferences.set({ key: storageKey, value: clientId });
      return clientId;
    }
    
    // Fallback to localStorage for web
    let clientId = localStorage.getItem(storageKey);
    if (!clientId) {
      clientId = `${Date.now()}.${Math.random().toString(36).substring(2)}`;
      localStorage.setItem(storageKey, clientId);
    }
    return clientId;
  } catch (error) {
    console.error("[GA4] Error managing client ID:", error);
    // Fallback to a temporary client ID
    return `${Date.now()}.${Math.random().toString(36).substring(2)}`;
  }
};

// Get or create session ID with timeout (30 minutes)
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const getSessionId = async (): Promise<string> => {
  const storageKey = "ga_session_id";
  const timestampKey = "ga_session_timestamp";
  
  try {
    // Use Capacitor Preferences for native apps
    if (isCapacitorNative()) {
      const { value: sessionId } = await Preferences.get({ key: storageKey });
      const { value: timestamp } = await Preferences.get({ key: timestampKey });
      
      const now = Date.now();
      
      // Check if session is still valid
      if (sessionId && timestamp) {
        const lastActivity = parseInt(timestamp, 10);
        if (now - lastActivity < SESSION_TIMEOUT_MS) {
          // Update timestamp
          await Preferences.set({ key: timestampKey, value: now.toString() });
          return sessionId;
        }
      }
      
      // Create new session
      const newSessionId = now.toString();
      await Preferences.set({ key: storageKey, value: newSessionId });
      await Preferences.set({ key: timestampKey, value: now.toString() });
      return newSessionId;
    }
    
    // Fallback to sessionStorage for web
    let sessionId = sessionStorage.getItem(storageKey);
    if (!sessionId) {
      sessionId = Date.now().toString();
      sessionStorage.setItem(storageKey, sessionId);
    }
    return sessionId;
  } catch (error) {
    console.error("[GA4] Error managing session ID:", error);
    return Date.now().toString();
  }
};

// Send event via GA4 Measurement Protocol (for iOS native)
const sendMeasurementProtocolEvent = async (
  eventName: string,
  params?: Record<string, any>
) => {
  // Measurement Protocol requires an API secret
  if (!GA_API_SECRET) {
    return;
  }

  try {
    // Get IDs asynchronously
    const clientId = await getClientId();
    const sessionId = await getSessionId();

    const payload = {
      client_id: clientId,
      user_id: clientId,
      timestamp_micros: Date.now() * 1000,
      non_personalized_ads: false,
      // User properties for device identification
      user_properties: {
        device_category: { value: "mobile" },
        app_platform: { value: "ios" },
        app_version: { value: APP_VERSION },
      },
      events: [
        {
          name: eventName,
          params: {
            engagement_time_msec: 100,
            session_id: sessionId,
            // Device and app info
            platform: Capacitor.getPlatform(),
            device_category: "mobile",
            app_version: APP_VERSION,
            debug_mode: GA_DEBUG_MODE ? 1 : 0,
            ...params,
          },
        },
      ],
    };

    // Use debug endpoint if debug mode is enabled
    const endpoint = GA_DEBUG_MODE
      ? "https://www.google-analytics.com/debug/mp/collect"
      : "https://www.google-analytics.com/mp/collect";
    const url = `${endpoint}?measurement_id=${GA_MEASUREMENT_ID}&api_secret=${GA_API_SECRET}`;

    // Use CapacitorHttp for native iOS to bypass WKWebView CORS restrictions
    if (isIOSNative()) {
      await CapacitorHttp.post({
        url,
        headers: {
          "Content-Type": "application/json",
          "User-Agent": navigator.userAgent || "ShotcallerNakMuay/iOS",
        },
        data: payload,
      });
    } else {
      // Fallback to fetch for web
      await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    }
  } catch (error) {
    console.error("[GA4] Error sending event:", error);
  }
};

// Track if we're using Measurement Protocol
let usingMeasurementProtocol = false;

// RevenueCat's id for this install, once the entitlement layer has resolved
// it. Stamped onto every event so a GA4 funnel can be joined to the purchase
// records in RevenueCat — the other half of the `ga_client_id` subscriber
// attribute set in EntitlementProvider. Undefined on web and until RevenueCat
// finishes configuring, which is why it is spread conditionally rather than
// sent as an empty string GA4 would have to store.
let revenueCatUserId: string | undefined;

export const setRevenueCatUserId = (id: string | undefined) => {
  revenueCatUserId = id;
};

// Initialize GA4
export const initializeGA4 = () => {
  // Skip if no window
  if (typeof window === "undefined") {
    return;
  }

  // Allow on native apps OR non-localhost web
  const isNative = isCapacitorNative();
  const isIOS = isIOSNative();
  const isLocalhost = window.location.hostname === "localhost";

  if (!isNative && isLocalhost) {
    return;
  }

  // For iOS native, use Measurement Protocol (fetch-based)
  // because WKWebView blocks external scripts and has ITP restrictions
  if (isIOS) {
    usingMeasurementProtocol = true;

    // Send initial page_view (required for realtime to work)
    // Use setTimeout to ensure storage is initialized
    setTimeout(async () => {
      try {
        await sendMeasurementProtocolEvent("page_view", {
          page_title: "Nak Muay Shot Caller",
          page_location: "app://shotcallernakmuay/home",
          engagement_time_msec: 100,
        });
      } catch (error) {
        console.error("[GA4] Initialization error:", error);
      }
    }, 100);
    return;
  }

  // For web and Android, use standard gtag.js
  // Initialize dataLayer and gtag BEFORE loading script
  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: any[]) {
    window.dataLayer.push(arguments);
  };

  // Load the Google Analytics script
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

  script.onload = () => {
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID, {
      page_title: "Nak Muay Shot Caller",
      page_location: window.location.href,
    });
  };

  script.onerror = () => {
    usingMeasurementProtocol = true;
    sendMeasurementProtocolEvent("page_view", {
      page_title: "Nak Muay Shot Caller",
      page_location: window.location.href,
    });
  };

  document.head.appendChild(script);
};

// Track events
export const trackEvent = (
  eventName: string,
  parameters?: Record<string, any>
) => {
  if (typeof window === "undefined") return;

  const identified = revenueCatUserId
    ? { ...parameters, rc_user_id: revenueCatUserId }
    : parameters;

  // Use Measurement Protocol for iOS native
  if (usingMeasurementProtocol) {
    sendMeasurementProtocolEvent(eventName, {
      event_category: parameters?.["category"] || "engagement",
      event_label: parameters?.["label"] || "",
      value: parameters?.["value"] || 0,
      ...identified,
    });
    return;
  }

  // Use gtag for web/Android.
  //
  // `platform` has to be stamped here, not just on the Measurement Protocol
  // path above. The Android app is a Capacitor webview reporting to the same
  // measurement ID as the website, so without this every Android session is
  // indistinguishable from a browser session in GA4 — which made "how do web
  // visitors compare to app users" an unanswerable question, and quietly
  // inflated every web number with app traffic. Capacitor returns "web",
  // "android" or "ios", so the browser labels itself too.
  if (window.gtag) {
    window.gtag("event", eventName, {
      event_category: "engagement",
      event_label: parameters?.["label"] || "",
      value: parameters?.["value"] || 0,
      platform: Capacitor.getPlatform(),
      app_version: APP_VERSION,
      ...identified,
    });
  }
};
