import type { ConfigContext, ExpoConfig } from "expo/config";

// One codebase, three installable variants side by side on the same device.
const variant = (process.env.APP_VARIANT ?? "development") as "development" | "preview" | "production";
const suffix = variant === "production" ? "" : `.${variant}`;
const projectId = process.env.EAS_PROJECT_ID; // set after `eas init`

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: variant === "production" ? "Acme" : `Acme (${variant})`,
  slug: "acme-mobile",
  scheme: `acme${variant === "production" ? "" : `-${variant}`}`,
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  ios: {
    bundleIdentifier: `com.acme.mobile${suffix}`,
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: `com.acme.mobile${suffix}`,
  },
  // Fingerprint: the runtime version changes whenever native code may have changed,
  // so an OTA update can never land on a binary that lacks its native modules.
  runtimeVersion: { policy: "fingerprint" },
  updates: projectId ? { url: `https://u.expo.dev/${projectId}` } : undefined,
  extra: projectId ? { eas: { projectId } } : undefined,
  experiments: { typedRoutes: true },
  plugins: [
    "expo-router",
    "expo-secure-store",
    ["expo-notifications", { color: "#2F5BD3" }],
  ],
});
