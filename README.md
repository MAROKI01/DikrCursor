<p align="center">
  <img src="public/wainqall.svg" width="96" height="96" alt="WaInQall Qalam Q logo">
</p>

<h1 align="center">WaInQall</h1>

<h2 align="center" dir="rtl" lang="ar">وَإِنْ قَلَّ</h2>
<p align="center">A little, every day. · <a href="https://sunnah.com/bukhari:6464">Sahih al-Bukhari 6464</a></p>

<p align="center">
  Dhikr, prayer times and Quran verses beside your cursor.<br>
  <strong>WaInQall 1.1.0 · Previously DikrCursor</strong><br>
  <a href="https://github.com/MAROKI01/DikrCursor/releases/download/v1.0.10/dikrcursor-1.0.10-chrome.zip"><strong>Previous release · v1.0.10</strong></a> ·
  <a href="#install-in-chrome">Installation</a> ·
  <a href="#themes">Screenshots</a> ·
  <a href="https://github.com/MAROKI01/DikrCursor/releases/tag/v1.0.10">Previous release notes</a> ·
  <a href="https://github.com/MAROKI01/DikrCursor/issues/new?template=feedback.yml">Send feedback</a>
</p>

## Install in Chrome

1. For WaInQall, build the ZIP using the development instructions below. For the previously published release, download [dikrcursor-1.0.10-chrome.zip](https://github.com/MAROKI01/DikrCursor/releases/download/v1.0.10/dikrcursor-1.0.10-chrome.zip) from the release assets. The **Source code** archives require a separate build.
2. Extract the ZIP into a folder you plan to keep.
3. Open `chrome://extensions` in desktop Chrome and turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
5. Choose your reminders, set your prayer location if using Salah, and finish setup. Pin WaInQall from Chrome’s **Extensions** menu for quick access.

**Try it now.** Open a regular website, refresh it if it was already open, and press **Alt + Shift + Y** to request a reminder. Chrome’s internal pages and the Chrome Web Store restrict extensions. If the shortcut is unavailable, check `chrome://extensions/shortcuts`.

To update, replace the files in the same folder with the new release and click **Reload** on WaInQall’s extension card.

## Floating reminders

Open **Settings → Reminders**, choose **Dhikr**, **Salah** or **Ayah**, then open **Floating card**. Each reminder remembers its own countdown style, color, thickness, direction and position.

| Dhikr · Tasbih beads | Salah · Crescent trail | Ayah · Frame trace |
| :---: | :---: | :---: |
| ![Dhikr with Tasbih beads in Mint Valley](docs/screenshots/dhikr-beads.png) | ![Salah with Crescent trail in Midnight Gold](docs/screenshots/salah-crescent.png) | ![Ayah with Frame trace in Atlas Clay](docs/screenshots/ayah-trace.png) |

These are the three defaults. You can also choose **Silk line**, **Prayer arches** or **Corner ring** for any reminder. Move your pointer over the live preview and use **Replay** to watch the countdown. It appears on timed reminders with motion enabled. For Dhikr, choose a random or fixed interval.

The **cursor** is shared across reminders. Keep your system pointer or try Olive, Crescent or Star. The preview lets you compare the default, hover, click and loading states. Text fields and resizing controls retain their native cursors.

## Themes

| Mint Valley | Midnight Gold | Atlas Clay |
| :---: | :---: | :---: |
| ![Mint Valley prayer times](docs/screenshots/mint-valley-popup.png) | ![Midnight Gold prayer times](docs/screenshots/midnight-gold-popup.png) | ![Atlas Clay prayer times](docs/screenshots/atlas-clay-popup.png) |
| [Mobile companion](docs/screenshots/light-mobile.png) | [Mobile companion](docs/screenshots/dark-mobile.png) | [Mobile companion](docs/screenshots/clay-mobile.png) |
| [Dhikr card design](docs/screenshots/mint-valley.png) | [Salah settings](docs/screenshots/midnight-gold.png) | [Ayah timing](docs/screenshots/atlas-clay.png) |

[Watch the 18-second introduction](landing/WaInQall.mp4)

## What you can do

- **Dhikr** — Choose adhkar or add your own. Show them at random, on a schedule, when the cursor pauses, or continuously.
- **Salah** — Configure your city, calculation method, individual prayer alerts and advance reminders.
- **Ayah** — Select surahs or individual verses from the full Quran. Read Arabic with an optional English translation and verse references.
- **Customize each reminder** — Adjust its frame, colors, size, opacity and cursor position in the live preview. Copy a design across reminders while keeping their schedules separate.
- **Control interruptions** — Exclude websites, snooze alerts, or pause reminders while typing, sharing your screen or watching video.
- **Daily tools** — Set a Tasbih goal and keep a reflection journal. These tools are also available in the standalone mobile companion.

The interface supports English, Arabic, French and Indonesian.

![Dhikr settings with a floating reminder preview in Mint Valley](docs/screenshots/mint-valley.png)

## Feedback

[Open the feedback form](https://github.com/MAROKI01/DikrCursor/issues/new?template=feedback.yml) to report a bug, suggest a feature or request a content correction. You need a GitHub account to submit a report. [Browse existing reports](https://github.com/MAROKI01/DikrCursor/issues) to follow progress.

Reports are public. Please omit personal details, precise locations, private notes and settings backups.

## Privacy and permissions

WaInQall uses website access to display the floating card on supported pages. You can enter a city manually instead of granting location access. Journal entries and counts stay in the local browser profile. Anyone with access to that profile can read them.

## Development

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run check
node tests/snapshot.test.mjs
npm run zip
npm run landing
```

The WaInQall ZIP is in `.output/`. Open `.output/landing/index.html` for the landing page.

Load `.output/chrome-mv3` using **Load unpacked**. Use `npm run zip`, `npm run edge` or `npm run firefox` to package the extension. For the mobile companion, run `npm run mobile` and serve `.output/mobile` over localhost or HTTPS for offline support.

## Project structure

| Directory | Contents |
| --- | --- |
| `entrypoints/` | WXT background worker, content scripts and browser pages |
| `src/ui/` | React views, reminder controls and SVG illustrations |
| `src/core/` | Settings, scheduling, reminder queue and backups |
| `src/data/` | Quran, translations, adhkar and interface strings |
| `src/styles/` | Shared styles, themes and settings layouts |
| `public/` | Logo, extension icons and city database |
| `landing/` | Product page, interactive demo and reel |
| `mobile/` | Offline mobile companion and build script |
| `tests/` | Automated checks |

## Credits

See the in-app credits and the notice in [the Quran dataset](src/data/quran.json) for text and translation attribution. City data includes GeoNames information under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
