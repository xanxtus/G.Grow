# GazdaGrow hírlevél-integráció

Az alkalmazás hírlevélképernyője közvetlenül egy HTTPS végpontnak küldi el a feliratkozási kérelmet. A kliens nem tartalmazhat hírlevél-szolgáltatói API-kulcsot.

## Végpont beállítása

A statikus Next.js/Capacitor build miatt a feliratkozó végpontnak külön, nyilvánosan elérhető HTTPS backendben kell futnia (például a GazdaGrow weboldal szerverén vagy egy erre kijelölt serverless szolgáltatásban).

A build környezetben állítsd be:

- `NEXT_PUBLIC_NEWSLETTER_API_URL`: a feliratkozó backend teljes HTTPS URL-je.

A változó build-time érték, ezért minden új APK/AAB build előtt elérhetőnek kell lennie a GitHub Actions build környezetében. Ez az URL nem tartalmazhat titkos kulcsot.

## Kérés

```json
{
  "email": "feliratkozo@example.com",
  "consent": true,
  "source": "gazdagrow-android-app"
}
```

## Válasz

Sikeres kérés esetén a backend HTTP 200 vagy 201 státusszal és például ezzel válaszoljon:

```json
{ "ok": true }
```

Hiba esetén 4xx/5xx státusz és felhasználó számára érthető `message` mező adható vissza.

## Kötelező backend-feladatok

1. E-mail-cím szerveroldali ellenőrzése.
2. A hozzájárulás meglétének ellenőrzése; hozzájárulás nélkül tilos felvenni a címet.
3. A címet a GazdaGrow által jóváhagyott hírlevél-listába kell felvenni.
4. Kettős megerősítés (double opt-in) indítása; a feliratkozás csak a megerősítő hivatkozás használata után legyen aktív.
5. A megerősítő levélben legyen egyértelmű feladó, GazdaGrow-adatkezelési hivatkozás és leiratkozási lehetőség.
6. Titkos API-kulcs kizárólag a backend titkos környezeti változójában tárolható. Ne kerüljön a mobilalkalmazásba, GitHub-kódba vagy kliensoldali változóba.
7. A backend ne naplózza az e-mail-címet, és alkalmazzon spamvédelmet/korlátozást.

## Jelenlegi állapot

A mobilalkalmazás felülete és a backenddel való kommunikációs szerződés elkészült. A tényleges feliratkozás csak a GazdaGrow által használt szolgáltató és a hozzá tartozó backend URL megadása, valamint a szerveroldali titkok beállítása után aktiválható. A képernyő konfiguráció hiányában nem jelez hamis sikert, hanem tájékoztatja a felhasználót.
