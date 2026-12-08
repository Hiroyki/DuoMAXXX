# DuoMAXXX — Unlimited Hearts & Legendary

A Chrome extension (Manifest V3) that makes your account look like a premium subscriber inside the Duolingo page:

- **Unlimited hearts** — wrong answers don't use up hearts, and lessons don't stop.
- **Legendary unlocked** — the Legendary button starts the lesson without a subscription or gems.

No subscription, no API key.

## Install (manual)

1. Download and extract `DuoMAXXX.zip`.
2. Open `chrome://extensions` (Edge/Brave: their own extensions page).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and pick the extracted folder (the one with `manifest.json`).
5. Open `duolingo.com` and reload it once.

## Use

MAXXX mode is on by default. To turn it off, click the DuoMAXXX icon, press **On** to switch it to **Off**, then press **Reload tab**.

## How it works

Duolingo decides premium access from two places: the subscription item in the inventory (`premium_subscription`) and the `hasPlus` flag on the user data. Without them, hearts go down and Legendary asks you to pay.

The extension adds both to every Duolingo JSON response (a `fetch`/XHR wrapper in the page), including inventory, user and session data. Because the page thinks you are a subscriber, the heart mode becomes `unlimitedHearts` and the Legendary button starts the lesson instead of opening the subscription offer.

## Limits

- Client-side only, not a real subscription. The server still sees a free account, so the server-side heart count still drops and no real purchase happens.
- Features that need strict server checks, such as an actually active free trial, won't work.
- If Duolingo changes its API, features can stop working until the patch is updated.

## Troubleshooting

- Reload the Duolingo tab after installing or switching the mode.
- Make sure you're signed in and the popup shows **On**.
- If Legendary still opens the offer, reload the page and go back to the learning path.
