# GazdaGrow automatikus push értesítések

## Hogyan működik?

1. A GazdaGrow WordPress-oldal nyilvános RSS-hírcsatornája: `https://gazdagrow.hu/feed/`.
2. A GitHub Actions háttérfeladata 15 percenként ellenőrzi a hírcsatornát.
3. Az új cikkeket egyedi RSS-azonosító alapján megjegyzi, így a már feldolgozott cikket nem küldi ki újra.
4. A Firebase Cloud Messaging (FCM) a megfelelő témára küldi a push értesítést.
5. Az alkalmazás a felhasználó választása szerint iratkozik fel a hírek, pályázatok és határidők témáira.

A Firebase nem figyeli önmagában a weboldalt. A figyelést a GitHub Actions ütemezett háttérfeladata végzi, az FCM pedig kézbesíti az üzenetet. WordPress admin hozzáférés nem szükséges, amennyiben a nyilvános RSS-hírcsatorna elérhető.

## Már elkészült a GitHubon

- Android Firebase-konfiguráció a `GOOGLE_SERVICES_JSON_BASE64` secretből.
- Firebase Messaging natív Android plugin, témákra történő feliratkozással.
- Alkalmazáson belüli teljes értesítéskapcsoló.
- Külön témaválasztás: agrárhírek, pályázatok, határidők.
- GitHub Actions RSS-figyelő 15 perces ütemezéssel.
- Cikkazonosító-alapú duplikációszűrés.
- FCM topic küldés Firebase Admin SDK-val.

## Még szükséges egyszeri Firebase-beállítás

A `google-services.json` nem szerveroldali kulcs. A küldő háttérfeladatnak külön, titkos Firebase szolgáltatásfiók-kulcs kell.

1. Nyisd meg a Firebase Console-t: https://console.firebase.google.com/
2. Válaszd ki a **GazdaGrow** projektet.
3. Nyisd meg a Project settings / Projektbeállítások részt.
4. A Service accounts / Szolgáltatásfiókok fülön válaszd a Firebase Admin SDK részt.
5. Készíts új privát kulcsot, és töltsd le a JSON fájlt. Ezt a fájlt ne küldd el senkinek, ne töltsd fel a repositoryba, és ne tedd az alkalmazásba.
6. GitHubon nyisd meg a repositoryt: Settings → Secrets and variables → Actions → New repository secret.
7. A secret neve pontosan legyen: `FIREBASE_SERVICE_ACCOUNT_JSON`.
8. A Secret mezőbe a letöltött JSON fájl teljes tartalmát másold be, majd mentsd el.

A Firebase Console-ban ellenőrizd, hogy a Cloud Messaging API (V1) engedélyezett a projekthez.

## Indítás és ellenőrzés

- A WordPress RSS-hírcsatorna elérhetőségét az első ütemezett futás fogja ténylegesen ellenőrizni.
- A watcher első futása csak eltárolja a már létező cikkek azonosítóit, régi hírekről nem küld értesítést.
- Ezután az új cikkeket 15 percenként ellenőrzi.
- A GitHub Actions → GazdaGrow WordPress news push workflow kézzel is elindítható.
- Az ütemezett futtatás a repository alapértelmezett ágán működik; a fejlesztési ágat tartalmazó pull requestet előbb be kell olvasztani a main ágba.
- A felhasználóknak az alkalmazásban engedélyezniük kell az értesítéseket. Android 13 vagy újabb rendszeren az operációs rendszer külön engedélyt is kér.

## Fontos korlátok

- Ha a GazdaGrow weboldal RSS-hírcsatornája le van tiltva, jelszóval védett vagy blokkolja a GitHub szervereit, a figyelő nem fogja tudni lekérni a híreket. Ilyenkor a weboldal üzemeltetőjének kell engedélyeznie a publikus RSS-t, vagy más nyilvános feed URL-t kell megadnia.
- A témákba sorolás az RSS-kategóriák és a cikk címének/szövegének kulcsszavai alapján történik. A pontosabb besoroláshoz egységes WordPress kategóriák ajánlottak.
- Az értesítésküldéshez a Firebase Admin SDK titkos kulcsa kizárólag GitHub Actions secretben maradhat.
- A Firebase Cloud Messaging kézbesítése internetkapcsolattól, Android értesítési engedélyektől és a Google Play szolgáltatások elérhetőségétől függ.
