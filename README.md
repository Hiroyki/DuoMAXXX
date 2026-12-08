# DuoMAXXX

A small Chrome extension that turns on two Duolingo premium features:

- **Unlimited hearts** — a wrong answer no longer uses a heart, and the lesson does not end.
- **Legendary unlocked** — the Legendary button starts the lesson instead of opening the paywall.

There is no subscription, no login of its own, and no API key. Everything happens in your browser, on your own Duolingo account.

<p align="center">
  <img src="docs/popup-on.png" width="250" alt="Popup with MAXXX mode on">
  &nbsp;&nbsp;
  <img src="docs/popup-off.png" width="250" alt="Popup with MAXXX mode off">
</p>

## Cara pakai singkat (Bahasa Indonesia)

1. Unduh [ZIP ini](https://github.com/Hiroyki/DuoMAXXX/archive/refs/heads/main.zip), lalu ekstrak ke folder tetap. Jangan dihapus setelahnya.
2. Buka `chrome://extensions`, nyalakan **Developer mode** di kanan atas.
3. Klik **Load unpacked**, pilih folder hasil ekstrak (yang ada `manifest.json`).
4. Buka `duolingo.com`, lalu muat ulang halamannya sekali.
5. Klik ikon DuoMAXXX di toolbar, pastikan tulisannya **On**. Kalau **Off**, tekan **On** lalu **Reload tab**.

Setelah itu hati tidak berkurang saat salah, dan tombol Legendary langsung membuka pelajaran. Untuk mematikan, tekan **On** sampai jadi **Off**, lalu **Reload tab**.

Versi bahasa Inggris yang lebih lengkap ada di bawah, termasuk solusi kalau macet.

## What you need

- Google Chrome (or another Chromium browser: Edge, Brave, Opera) version **111 or newer**.
- A Duolingo account that is already signed in in that browser.
- About one minute.

This is a manual install, so Chrome will warn that the extension is not from the Web Store. That is normal and expected.

## Install

Use **Method 1**. It works on every Chrome version. Method 2 is only a shortcut.

### Method 1 — load the folder (recommended)

1. Open the [main branch download](https://github.com/Hiroyki/DuoMAXXX/archive/refs/heads/main.zip) and save the ZIP.
2. Extract the ZIP into a folder you will keep. Do not delete or move that folder later — Chrome reads the extension from it every time the browser starts.
3. Type `chrome://extensions` in the address bar and press Enter.
4. Turn on **Developer mode** in the top-right corner.
5. Click **Load unpacked** and choose the extracted folder (the one that contains `manifest.json`).
6. Pin the extension: click the puzzle-piece icon in the toolbar and press the pin next to **DuoMAXXX**.

### Method 2 — drag the `.crx` file (faster, but some Chrome builds block it)

1. Download the `.crx` file from the [latest release](https://github.com/Hiroyki/DuoMAXXX/releases/latest).
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Drag the file from your Downloads folder onto the page.
4. Click **Add extension**.

If Chrome says the file can't be added, use Method 1 instead. The `.crx` is the same extension, so you do not need both.

### After install

1. Open `duolingo.com` and reload the page once.
2. Click the DuoMAXXX icon in the toolbar. The popup should say **On**.
3. If it says **Off**, press **On**, then press **Reload tab**.
4. Start a lesson. A wrong answer should not use a heart. The Legendary button on a level should open the lesson, not the offer.

## Turn it off

Click the icon, press **On** so it changes to **Off**, then press **Reload tab**. Hearts and Legendary behave like a free account again. Press **On** and **Reload tab** to bring the features back.

## Update

- **Folder install:** download the new ZIP, extract it over the same folder, then press **↻ Reload** on the extension card in `chrome://extensions`.
- **`.crx` install:** download the new `.crx` and drag it onto `chrome://extensions` again. Chrome replaces the old copy.

## Common problems

| Problem | Fix |
| --- | --- |
| Popup says **Off** although you pressed On | Press **On**, then **Reload tab**; reload the Duolingo page if needed. |
| Hearts still go down | Make sure the popup says **On** and that you reloaded the Duolingo tab after installing or switching. |
| Legendary still opens the offer | Reload the Duolingo page, open the learning path again, and click the Legendary button once more. |
| "Reload tab" says no Duolingo tab is open | Open `duolingo.com` in a tab first, then press **Reload tab**. |
| The icon is missing from the toolbar | Click the puzzle-piece icon and pin **DuoMAXXX**. |
| Extension disappeared after a restart | Chrome keeps the extension only while its folder exists. Re-extract the ZIP and load it again with Method 1. |
| Chrome blocks the `.crx` | Use Method 1. Chromium browsers usually need Developer mode for manual installs. |

Still stuck? Open an [issue](https://github.com/Hiroyki/DuoMAXXX/issues) and say which step failed and what you see.

## What it does not do

- It is not a real subscription. Duolingo's servers still see a free account, so nothing is purchased and the change lasts only while the extension runs.
- Server-side checks, such as a live free trial, still treat you as a free user.
- It does not touch your account, password, or personal data.
- A Duolingo update can break it until the patch is updated.

## How it works

Duolingo decides premium access in the browser from two things: a `premium_subscription` item in the shop inventory and the `hasPlus` flag on the user record. Without them, hearts decrease and Legendary asks for money.

`hearts.js` runs in the page's own JavaScript context at `document_start` and wraps `fetch` and `XMLHttpRequest`. Every Duolingo JSON response goes through a patch that:

- adds the missing `premium_subscription` item to `shopItems`, whatever the shape (array, map, `null`, missing),
- forces `hasPlus` to `true`,
- pins heart counters to the maximum and `heartsType` to `unlimitedHearts` in session payloads, so the mode survives the end of a lesson.

`bridge.js` copies the on/off switch from `chrome.storage` into `localStorage`, and `hearts.js` reads that value on every response, so the toggle works without touching any network code.

```
bridge.js  (isolated world)  chrome.storage ──▶ localStorage  dm_hearts_off
hearts.js  (MAIN world)      reads dm_hearts_off ──▶ patches fetch/XHR JSON
```

## Project layout

| Path | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest, permissions, content-script registration |
| `hearts.js` | Page-world `fetch`/XHR wrapper and the JSON patch |
| `bridge.js` | Copies the toggle from `chrome.storage` to `localStorage` |
| `popup.html`, `popup.js` | Popup UI, mode switch, reload and open-tab actions |
| `icons/`, `fonts/` | Icon set and bundled Nunito (OFL) |
| `docs/` | Popup screenshots for this README |

## Credits

Nunito is licensed under the SIL Open Font License; see `fonts/OFL.txt`.

The bird icon is Duolingo's mascot (Duo). It is used as a fan-made icon and is not covered by this project's MIT license; the Duolingo name and mascot belong to Duolingo, Inc.

## License

MIT — see [LICENSE](LICENSE). The license covers the code only.
