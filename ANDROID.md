# Android alkalmazás build

A GazdaGrow webes felülete Capacitor segítségével Android alkalmazásként csomagolható.

## Automatikus APK készítés

A GitHub Actions `GazdaGrow Android APK` workflow-ja manuálisan indítható a **Actions** fülön, illetve automatikusan elindul a konfigurált fejlesztési ágakra történő push esetén.

A sikeres futás végén a `gazdagrow-android-debug` artifact tartalmazza az installálható debug APK-t.

## Alkalmazásazonosító

- Név: GazdaGrow
- Application ID: `hu.gazdagrow.app`

## Megjegyzés

Ez jelenleg fejlesztői/debug APK. Google Play kiadáshoz külön aláírókulcs, release build, adatvédelmi dokumentáció és áruházi beállítások szükségesek. A regisztráció és a tartalmak szerveroldali szolgáltatásai még nincsenek bekötve.