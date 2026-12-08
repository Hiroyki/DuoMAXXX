# DuoMAXXX

Chrome extension (Manifest V3) that turns on two premium features inside Duolingo:

- **Unlimited hearts** — a wrong answer does not use a heart and the lesson does not stop.
- **Legendary unlocked** — the Legendary button starts the lesson instead of opening the paywall.

No subscription, no account, no API key.

<p align="center">
  <img src="docs/popup-on.png" width="250" alt="Popup with MAXXX mode on">
  &nbsp;&nbsp;
  <img src="docs/popup-off.png" width="250" alt="Popup with MAXXX mode off">
</p>

## Install

1. [Download the ZIP](https://github.com/Hiroyki/DuoMAXXX/archive/refs/heads/main.zip) and extract it.
2. Open `chrome://extensions` (or the equivalent page in Edge/Brave).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and choose the extracted folder that contains `manifest.json`.
5. Open `duolingo.com` and reload the page once.

To update, replace the files in the loaded folder and press **↻ Reload** on the extension card.

## Use

MAXXX mode is on when you install. To switch it off, open the popup, press **On** so it becomes **Off**, then press **Reload tab**.

Duo also reacts to the popup: he jumps when the popup opens, wiggles when clicked, and droops when the mode is off.

## How it works

Duolingo decides premium access on the client from two things: a `premium_subscription` item in the inventory and the `hasPlus` flag on the user record. Without them, hearts decrease and Legendary asks for money.

`hearts.js` runs in the page's own JS context at `document_start` and wraps `fetch` and `XMLHttpRequest`. Every Duolingo JSON response is passed through a patch that:

- adds the missing `premium_subscription` item to `shopItems`, whatever the shape (array, map, `null`, missing),
- forces `hasPlus` to `true`,
- pins heart counters to the maximum and `heartsType` to `unlimitedHearts` in session payloads, so the mode survives the end of a lesson.

`bridge.js` copies the on/off switch from `chrome.storage` into `localStorage`, and `hearts.js` reads that on every response, so the toggle applies without touching any network code.

```
bridge.js  (isolated world)  chrome.storage ──▶ localStorage  dm_hearts_off
hearts.js  (MAIN world)      reads dm_hearts_off ──▶ patches fetch/XHR JSON
```

## Limits

- Client-side only. The server still sees a free account, so server-side heart counts still drop and nothing is actually purchased.
- Features that require a real server-side check, such as a live free trial, still behave like a free account.
- A Duolingo API change can break the patch until it is updated.

## Troubleshooting

- Reload the Duolingo tab after installing or after switching the mode.
- Make sure you are signed in and the popup shows **On**.
- If Legendary still opens the offer, reload the page and open the learning path again.
- On Chrome 111+ (`world: "MAIN"` is required, hence the minimum version).

## Project layout

| Path | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest, permissions, content-script registration |
| `hearts.js` | Page-world `fetch`/XHR wrapper and the JSON patch |
| `bridge.js` | Copies the toggle from `chrome.storage` to `localStorage` |
| `popup.html`, `popup.js` | Popup UI, mode switch, reload and open-tab actions |
| `icons/`, `fonts/` | Icon set and bundled Nunito (OFL) |

## Credits

Nunito is licensed under the SIL Open Font License; see `fonts/OFL.txt`.

The bird icon is Duolingo's mascot (Duo). It is used as a fan-made icon and is not covered by this project's MIT license; the Duolingo name and mascot belong to Duolingo, Inc.

## License

MIT — see [LICENSE](LICENSE). The license covers the code only.
