import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// The refresh token lives in the Keychain / Keystore. The access token stays in memory only.
const KEY = "auth.refreshToken";

// shortcut: web has no secure storage, so the web build keeps the session in memory only
// (sign in again after reload). Upgrade to an httpOnly cookie session if web becomes a real target.
let webFallback: string | null = null;

export const tokenStorage = {
  async getRefreshToken(): Promise<string | null> {
    if (Platform.OS === "web") return webFallback;
    return SecureStore.getItemAsync(KEY);
  },
  async setRefreshToken(token: string): Promise<void> {
    if (Platform.OS === "web") {
      webFallback = token;
      return;
    }
    await SecureStore.setItemAsync(KEY, token, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  },
  async clear(): Promise<void> {
    if (Platform.OS === "web") {
      webFallback = null;
      return;
    }
    await SecureStore.deleteItemAsync(KEY);
  },
};
