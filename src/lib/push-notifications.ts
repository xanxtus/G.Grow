import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";

export type PushSetupResult = "permission-denied" | "web-only" | "registered" | "server-not-configured";

export async function enableGazdaGrowPush(
  onStatus: (message: string) => void
): Promise<PushSetupResult> {
  if (!Capacitor.isNativePlatform()) {
    onStatus("A telefonos push értesítés az Android alkalmazásban érhető el.");
    return "web-only";
  }

  let permission = await PushNotifications.checkPermissions();
  if (permission.receive !== "granted") {
    permission = await PushNotifications.requestPermissions();
  }
  if (permission.receive !== "granted") {
    onStatus("Az értesítési engedélyt nem adtad meg. A telefon beállításaiban később engedélyezheted.");
    return "permission-denied";
  }

  await PushNotifications.addListener("registration", async ({ value: token }) => {
    const endpoint = process.env.NEXT_PUBLIC_PUSH_REGISTER_URL;
    if (!endpoint) {
      onStatus("Az értesítési engedély aktív, de a szerverkapcsolat még nincs beállítva.");
      return;
    }
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, platform: "android", app: "gazdagrow" })
      });
      if (!response.ok) throw new Error("Token registration failed");
      onStatus("Sikeresen feliratkoztál a GazdaGrow értesítéseire.");
    } catch {
      onStatus("A telefon engedélyezte az értesítéseket, de a feliratkozás mentése nem sikerült.");
    }
  });

  await PushNotifications.addListener("registrationError", () => {
    onStatus("Nem sikerült regisztrálni a telefonos értesítéseket. Ellenőrizd a Firebase beállításokat.");
  });

  await PushNotifications.addListener("pushNotificationReceived", notification => {
    onStatus(notification.title ? `Új GazdaGrow értesítés: ${notification.title}` : "Új GazdaGrow értesítés érkezett.");
  });

  await PushNotifications.register();
  onStatus("Értesítési engedély megadva. A telefon regisztrációja folyamatban van.");
  return "registered";
}
