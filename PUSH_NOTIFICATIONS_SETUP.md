# GazdaGrow push értesítések – beállítás

A mobilalkalmazásban bekerült a natív Android push-értesítési engedélykérés és az FCM-regisztrációs token kezelése. A teljes, új cikkekről automatikusan értesítő szolgáltatáshoz az alábbi külső beállítások még szükségesek.

## 1. Firebase Android alkalmazás
- Hozz létre vagy válassz egy Firebase projektet.
- Regisztráld benne az Android alkalmazást ezzel a csomagnévvel: `hu.gazdagrow.app`.
- Töltsd le a `google-services.json` fájlt.
- A fájlt biztonságosan tárold GitHub Actions secretként `GOOGLE_SERVICES_JSON_BASE64` néven (a fájl Base64 kódolt tartalmával). Ne commitold nyilvános repositoryba.

## 2. Token-regisztrációs szerver
Állíts be HTTPS végpontot, amely fogadja az alkalmazás POST kérését:
```json
{ "token": "<FCM device token>", "platform": "android", "app": "gazdagrow" }
```
A végpontnak a tokeneket felhasználóhoz vagy eszközhöz kell rendelnie, és duplikációmentesen tárolnia.

A végpont URL-jét a build során `NEXT_PUBLIC_PUSH_REGISTER_URL` környezeti változóként kell megadni.

## 3. Új cikkek figyelése és küldés
Egy szerveroldali ütemezett feladatnak rendszeresen ellenőriznie kell a GazdaGrow weboldal nyilvános RSS/WordPress hírcsatornáját, az új bejegyzéseket egyedi cikkazonosító alapján fel kell ismernie, majd Firebase Admin SDK-val FCM értesítést kell küldenie a feliratkozott eszközöknek. A Firebase Admin szolgáltatásfiók kulcsa kizárólag szerveroldali titok lehet; nem kerülhet az APK-ba vagy a klienskódba.

## Jelenlegi állapot
- Az Android kliensben az értesítési engedélykérés és FCM token-regisztrációs alap már bekerült.
- Firebase projektkonfiguráció, tokeneket tároló HTTPS végpont és a híreket figyelő/küldő háttérszolgáltatás nélkül a telefon még nem fog új cikkekről push értesítést kapni.
- A feliratkozás csak a felhasználó kifejezett engedélyével történhet.
