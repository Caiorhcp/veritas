import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// O refresh token fica no Keychain / Keystore. O access token fica só em memória.
const KEY = "auth.refreshToken";

// atalho: a web não tem armazenamento seguro, então o build web guarda a sessão só em memória
// (novo login após recarregar). Troque por sessão em cookie httpOnly se a web virar alvo de verdade.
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
