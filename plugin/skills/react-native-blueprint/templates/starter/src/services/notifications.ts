import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
// Import nomeado: o eslint-plugin-import não segue o enum pelo `export *` do namespace.
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Chame depois de uma ação do usuário que deixe a notificação claramente útil
// (nunca na primeira abertura). Devolve o Expo push token para enviar à API, ou null.
export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null; // simulador e emulador não recebem push

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "General",
      importance: AndroidImportance.DEFAULT,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) throw new Error("EAS projectId missing: run `eas init` and set EAS_PROJECT_ID");
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}
