# iOS 27.2 Simulator

**Free, ad-free iPhone 18 simulator that runs entirely in your browser.**

Open the site, watch the Apple boot screen, the **Downloading iPhone 27.2** update screen, and land on the **Start Screen** — a two-page Home Screen with **31 fully interactive apps** (including a real, browsable **App Store**), a **glass dock**, plus full **Safari**, **Settings**, **Calculator** and **Apple Account** (create your own — no account is pre-made) modelled after iPhone 18 / iOS 27.2.

> Unofficial fan-made simulator for education and demo purposes. Not affiliated with, endorsed by, or connected to Apple Inc. iPhone and iOS are trademarks of Apple Inc.

## Download

- **Android app (Kotlin, APK 0.0.1):** grab `ios-27.2-simulator-0.0.1.apk` from the
  [**v0.0.1 release**](https://github.com/Zahar595/iOS-27.2-Simulator/releases/tag/v0.0.1) —
  download it on your phone, allow *install from unknown sources*, open it. Full-screen WebView shell
  around this same simulator (minSdk 21 / Android 5.0+). The APK is also committed at
  [`android/releases/ios-27-2-simulator-0.0.1.apk`](android/releases/ios-27.2-simulator-0.0.1.apk).
- **Whole project:** press **Code → Download ZIP** on this repository, or grab the source zip from
  the [release page](https://github.com/Zahar595/iOS-27.2-Simulator/releases/tag/v0.0.1).
- **Web app (no install):** https://ios-27-2-simulator.vercel.app

## Features

- **Boot screen** — Apple logo with progress bar
- **Update screen** — *Downloading iPhone 27.2* (4.81 GB), then *Preparing* and *Verifying* phases; tap to skip
- **Start Screen** — two swipeable Home Screen pages with all 31 apps, page dots, clock widget, live status bar (signal / Wi-Fi / battery), 6 wallpapers
- **Glass dock** — real optical glass: multi-stop refraction, specular sheen, bright top rim / dim bottom edge and contact shadow (no flat glassmorphism)
- **App Store** — full mock store: Today / Games / Apps / Arcade / Search tabs, product cards, working GET buttons
- **Calculator** — functional four-function calculator with AC / ± / % and orange operator keys
- **Safari** — bottom address bar, favorites, tabs overview, back/forward, privacy report, share sheet; real sites load in an embedded frame with a friendly fallback + “Open in New Tab” when a site refuses to be embedded
- **Settings** — the complete iPhone 18 (iOS 27.2) settings tree: Airplane Mode, Wi-Fi, Bluetooth, Cellular, Personal Hotspot, Notifications, Sounds & Haptics, Focus, Screen Time, General (About / Software Update / iPhone Storage / Date & Time / Keyboard / Language & Region / Reset), Control Center, Display & Brightness (Light/Dark/Auto appearance + brightness slider), Home Screen & App Library, Accessibility, Wallpaper (6 live wallpapers), Apple Intelligence & Siri, Face ID & Passcode, Emergency SOS, Battery (Low Power Mode), Privacy & Security, and Safari settings — all interactive and persisted locally
- **Fullscreen** — ⛶ button or the `F` key fills the screen with the iPhone (native Fullscreen API on desktop/Android, CSS fullscreen fallback on iPhone Safari), Esc / ✕ to exit
- **Side button** — tap = lock, hold = slide-to-power-off, then power on again to replay the boot
- **Every app works** — all 31 icons open real, interactive apps: Calendar (events), Notes (autosaved), Reminders, Clock (world/alarms/stopwatch/timer), Weather (city switching), Stocks, Files, Shortcuts (they actually change settings), Tips, Translate (with speech), Photos, Camera (shutter saves photos), Music (player), Podcasts, TV, Voice Memos, Books (reader), News, Maps, Phone (keypad + calls), Messages (chat with auto-replies), Mail, FaceTime, Health, Fitness, Wallet (cards) and Home (accessories & scenes)
- **Apple Account — your own** — no account ships with the simulator: Settings ▸ Sign in lets you create your account (name, email, password) or sign in with any Apple ID; it is stored locally and you can sign out anytime
- Works offline after first load; no ads, no accounts, no tracking

## Run locally

Any static file server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

Or connect the GitHub repository in the Vercel dashboard — the project is a plain static site (`vercel.json` sets clean URLs).

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, device frame, screen layers |
| `styles.css` | Device, boot/update/home, Settings, Safari, sheets |
| `icons.js` | SVG icon library + app glyphs + Apple logo |
| `settings.js` | Settings data (full iOS 27.2 tree) + navigation renderer |
| `safari.js` | Safari tabs, navigation, favorites |
| `apps.js` | shared mini-app toolkit + App Store & Calculator |
| `apps-life.js` | Calendar, Notes, Reminders, Clock, Weather, Stocks, Files, Shortcuts, Tips, Translate |
| `apps-media.js` | Photos, Camera, Music, Podcasts, TV, Voice Memos, Books, News, Maps |
| `apps-people.js` | Phone, Messages, Mail, FaceTime, Health, Fitness, Wallet, Home |
| `app.js` | Store/persistence, boot & update sequence, status bar, UI sheets, power |
| `test/smoke.mjs` | jsdom smoke test (`npm test`) |
