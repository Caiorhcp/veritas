import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
// Named import: eslint-plugin-import cannot follow the enum through `export *` on the namespace.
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

// Call after the user did something that makes notifications obviously useful
// (never on first launch). Returns the Expo push token to send to your API, or null.
export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null; // simulators and emulators cannot receive push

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
