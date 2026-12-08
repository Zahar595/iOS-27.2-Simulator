# iOS 27.2 Simulator

**Free, ad-free iPhone 18 simulator that runs entirely in your browser.**

Open the site, watch the Apple boot screen, the **Downloading iPhone 27.2** update screen, and land on the **Start Screen** — then use **Safari** and a complete **Settings** app modelled after iPhone 18 / iOS 27.2.

> Unofficial fan-made simulator for education and demo purposes. Not affiliated with, endorsed by, or connected to Apple Inc. iPhone and iOS are trademarks of Apple Inc.

## Features

- **Boot screen** — Apple logo with progress bar
- **Update screen** — *Downloading iPhone 27.2* (4.81 GB), then *Preparing* and *Verifying* phases; tap to skip
- **Start Screen** — clock widget, live status bar (signal / Wi-Fi / battery), wallpapers
- **Safari** — bottom address bar, favorites, tabs overview, back/forward, privacy report, share sheet; real sites load in an embedded frame with a friendly fallback + “Open in New Tab” when a site refuses to be embedded
- **Settings** — the complete iPhone 18 (iOS 27.2) settings tree: Airplane Mode, Wi-Fi, Bluetooth, Cellular, Personal Hotspot, Notifications, Sounds & Haptics, Focus, Screen Time, General (About / Software Update / iPhone Storage / Date & Time / Keyboard / Language & Region / Reset), Control Center, Display & Brightness (Light/Dark/Auto appearance + brightness slider), Home Screen & App Library, Accessibility, Wallpaper (6 live wallpapers), Apple Intelligence & Siri, Face ID & Passcode, Emergency SOS, Battery (Low Power Mode), Privacy & Security, and Safari settings — all interactive and persisted locally
- **Fullscreen** — ⛶ button or the `F` key fills the screen with the iPhone (native Fullscreen API on desktop/Android, CSS fullscreen fallback on iPhone Safari), Esc / ✕ to exit
- **Side button** — tap = lock, hold = slide-to-power-off, then power on again to replay the boot
- **No App Store** — intentionally excluded; only Safari and Settings are installed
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
| `app.js` | Store/persistence, boot & update sequence, status bar, UI sheets, power |
| `test/smoke.mjs` | jsdom smoke test (`npm test`) |
