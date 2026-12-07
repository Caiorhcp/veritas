import type { ConfigContext, ExpoConfig } from "expo/config";

// Um código, três variantes instaláveis lado a lado no mesmo aparelho.
const variant = (process.env.APP_VARIANT ?? "development") as "development" | "preview" | "production";
const suffix = variant === "production" ? "" : `.${variant}`;
const projectId = process.env.EAS_PROJECT_ID; // definido depois do `eas init`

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
  // Fingerprint: a runtime version muda sempre que o código nativo pode ter mudado,
  // então um update OTA nunca cai num binário sem os módulos nativos de que precisa.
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
