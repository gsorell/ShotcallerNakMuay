import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.shotcallernakmuay.app",
  appName: "Shot Caller",
  webDir: "dist",
  server: {
    // Allow loading external scripts (needed for Google Analytics on iOS)
    allowNavigation: [
      "https://*.google-analytics.com",
      "https://*.googletagmanager.com",
      "https://*.googleapis.com",
    ],
  },
  plugins: {
    StatusBar: {
      style: "dark",
      overlaysWebView: true,
    },
    // Training reminders (src/features/reminders). A monochrome status-bar
    // icon; the app icon would render as a white square there on Android.
    LocalNotifications: {
      smallIcon: "ic_stat_reminder",
      iconColor: "#ff5fb0",
    },
  },
};

export default config;
