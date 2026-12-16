import { Capacitor } from "@capacitor/core";
import { FirebaseMessaging } from "@capacitor-firebase/messaging";

export type NotificationPreferences = {
  enabled: boolean;
  news: boolean;
  funding: boolean;
  deadlines: boolean;
};

const TOPICS = {
  news: "gazdagrow_news",
  funding: "gazdagrow_funding",
  deadlines: "gazdagrow_deadlines"
} as const;

export async function syncGazdaGrowPush(
  preferences: NotificationPreferences,
  onStatus: (message: string) => void
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    onStatus("A telefonos push értesítések az Android alkalmazásban érhetők el.");
    return;
  }

  const supported = await FirebaseMessaging.isSupported();
  if (!supported.isSupported) {
    throw new Error("A telefon nem támogatja a Firebase üzenetküldést.");
  }

  if (!preferences.enabled) {
    await Promise.all(Object.values(TOPICS).map(topic =>
      FirebaseMessaging.unsubscribeFromTopic({ topic })
    ));
    onStatus("A GazdaGrow telefonos értesítései ki vannak kapcsolva ezen a készüléken.");
    return;
  }

  let permission = await FirebaseMessaging.checkPermissions();
  if (permission.receive !== "granted") {
    permission = await FirebaseMessaging.requestPermissions();
  }
  if (permission.receive !== "granted") {
    onStatus("Az értesítési engedélyt nem adtad meg. A telefon beállításaiban később engedélyezheted.");
    throw new Error("Notification permission denied.");
  }

  await FirebaseMessaging.getToken();
  for (const [key, topic] of Object.entries(TOPICS) as Array<[keyof typeof TOPICS, string]>) {
    if (preferences[key]) await FirebaseMessaging.subscribeToTopic({ topic });
    else await FirebaseMessaging.unsubscribeFromTopic({ topic });
  }
  onStatus("Az értesítések beállításai szinkronizálva vannak a Firebase rendszerével.");
}

export async function addGazdaGrowNotificationListener(
  onNotification: (message: string) => void
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await FirebaseMessaging.addListener("notificationReceived", event => {
    onNotification(event.notification?.title
      ? `Új GazdaGrow értesítés: ${event.notification.title}`
      : "Új GazdaGrow értesítés érkezett.");
  });
}
