# iOS 27.2 Simulator — Android app (Kotlin)

Native Kotlin shell around the free web simulator:
it loads **https://ios-27-2-simulator.vercel.app** full-screen in a `WebView`
with JavaScript, DOM storage, immersive mode and hardware back navigation.

| | |
| --- | --- |
| Language | Kotlin 2.0.21 |
| minSdk / targetSdk | 21 / 34 (Android 5.0 → 14) |
| versionName / versionCode | **0.0.1** / 1 |
| Application ID | `sim.ios272.simulator` |
| Signing | demo keystore `demo.keystore` (passwords in `app/build.gradle.kts`) |

## Build yourself

```bash
cd android
gradle wrapper --gradle-version 8.9 --distribution-type bin   # or use a local Gradle 8.9
./gradlew assembleRelease
# APK: app/build/outputs/apk/release/app-release.apk
```

Requirements: JDK 17, Android SDK (platform 34, build-tools 34+).

The GitHub Actions workflow `.github/workflows/android.yml` builds this on every
push touching `android/`, commits the APK to `android/releases/` and publishes
the `v0.0.1` GitHub Release.

## Download

Grab the ready-made APK from the
[**v0.0.1 release**](https://github.com/Zahar595/iOS-27.2-Simulator/releases/tag/v0.0.1)
(`ios-27.2-simulator-0.0.1.apk`) — allow "install from unknown sources" and open it.
