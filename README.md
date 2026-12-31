<p align="center">
  <img src="public/qalam-soft.svg" width="96" height="96" alt="DikrCursor Qalam Soft logo">
</p>

<h1 align="center">DikrCursor</h1>

<h2 align="center" dir="rtl" lang="ar">﴿ فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ ﴾</h2>
<p align="center" dir="rtl" lang="ar">سورة البقرة · الآية ١٥٢</p>

A browser extension for Dhikr, Salah and Ayah reminders beside your cursor. The settings page combines content selection, timing and a live card preview for each reminder. The standalone mobile companion includes a Tasbih counter and a reflection journal.

## Project structure

| Directory | Contents |
| --- | --- |
| `entrypoints/` | WXT background worker, content scripts and browser pages |
| `src/ui/` | React views, reminder controls and SVG illustrations |
| `src/core/` | Settings, scheduling, reminder queue and backups |
| `src/data/` | Quran, translations, adhkar and interface strings |
| `src/styles/` | Shared styles, themes and settings layouts |
| `public/` | Logo, extension icons and city database |
| `mobile/` | Offline mobile companion and build script |
| `tests/` | Automated checks |

## Development

Use Node.js 24 and npm. Run these commands from the repository root.

- `npm ci` installs the locked dependencies.
- `npm run check` generates WXT types and checks TypeScript.
- `node tests/snapshot.test.mjs` tests backup serialization.
- `npm run build` builds the unpacked Chrome extension in `.output/chrome-mv3`.

Open `chrome://extensions`, enable Developer mode, choose **Load unpacked** and select that directory. Complete onboarding and test on a regular web page.

## Packaging

Run `npm run zip`, `npm run edge` or `npm run firefox` for the corresponding extension archive. Run `npm run mobile` to build the companion and serve `.output/mobile` over localhost or HTTPS for offline support.

## Data

The extension bundles Quran text and translation, adhkar and a city database. See the in-app credits and the notice in `src/data/quran.json` for attribution. The companion stores its journal and counts locally in the browser profile.
