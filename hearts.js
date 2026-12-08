/* DuoMAXXX — hati tak terbatas (MAIN world, document_start)
 *
 * Duolingo memutuskan mode hati dari grup langganan:
 * "free"  -> hati berkurang per salah, pelajaran bisa berhenti
 * "premium" -> mode "unlimitedHearts", salah tidak memakai hati
 * Grup itu dihitung dari item `premium_subscription` di inventory,
 * dan inventory diambil dari GET /users/{id} (field shopItems).
 * Jadi respons JSON-nya kita tambahi item premium tiruan.
 */
"use strict";

(() => {
  if (window.__dmHeartsPatched) return;
  window.__dmHeartsPatched = true;

  const FAKE_ITEM = {
    itemName: "premium_subscription",
    purchaseDate: Date.now(),
    purchaseId: "duomax-premium",
    purchasePrice: 0,
    quantity: 1,
    subscriptionInfo: {
      currency: "USD",
      expectedExpiration: Math.floor(Date.now() / 1000) + 10 * 365 * 86400,
      extendedFreeTrialLength: 0,
      isFreeTrialPeriod: false,
      periodLength: 12,
      renewing: true,
      renewer: "Stripe"
    }
  };

  const enabled = () => {
    try {
      return localStorage.getItem("dm_hearts_off") !== "1";
    } catch (_) {
      return true;
    }
  };
  window.__dmHeartsEnabled = enabled;

  const ASSET = /\.(js|css|png|jpe?g|svg|gif|webp|avif|ico|woff2?|ttf|otf|mp3|m4a|ogg|wav|map)$/i;

  /* semua respons JSON milik Duolingo ikut diperiksa: premium bisa datang
   * dari endpoint user, inventory, maupun akhir sesi, bukan cuma /users/id */
  const isUserUrl = (url) => {
    if (window.__dmTestMode) return !ASSET.test(String(url));
    try {
      const u = new URL(url, location.href);
      if (!/(^|\.)duolingo\.com$/i.test(u.hostname)) return false;
      return !ASSET.test(u.pathname);
    } catch (_) {
      return false;
    }
  };

  const PREMIUM = [
    "premium_subscription",
    "gold_subscription",
    "immersive_subscription"
  ];
  const isPremiumName = (n) => PREMIUM.includes(n);

  const hasPremium = (items) =>
    (items || []).some((i) => i && isPremiumName(i.itemName));

  function addInventory(inv) {
    if (!inv || typeof inv !== "object") return false;
    if (Array.isArray(inv)) {
      if (hasPremium(inv)) return false;
      inv.push({ ...FAKE_ITEM });
      return true;
    }
    if (Object.keys(inv).some((k) => isPremiumName(k) || isPremiumName(inv[k]?.itemName)))
      return false;
    inv.premium_subscription = { ...FAKE_ITEM };
    return true;
  }

  function patchHealth(h) {
    if (!h || typeof h !== "object") return false;
    let changed = false;
    const max = Number(h.maxHearts) || 5;
    if (h.hearts !== max) {
      h.hearts = max;
      changed = true;
    }
    if (!h.unlimitedHeartsAvailable) {
      h.unlimitedHeartsAvailable = true;
      changed = true;
    }
    if (h.unlimitedHeartsShieldIsOff) {
      h.unlimitedHeartsShieldIsOff = false;
      changed = true;
    }
    return changed;
  }

  function patchUser(u) {
    let changed = false;
    if (!Array.isArray(u.shopItems)) {
      if (u.shopItems && typeof u.shopItems === "object")
        u.shopItems = Object.values(u.shopItems);
      else if (u.shopItems !== undefined || u.id !== undefined || u.username !== undefined)
        u.shopItems = [];
    }
    if (Array.isArray(u.shopItems) && !hasPremium(u.shopItems)) {
      u.shopItems.push({ ...FAKE_ITEM });
      changed = true;
    }
    if (u.hasPlus !== true) {
      /* membuka level Legendary & fitur Super lain di sisi klien */
      u.hasPlus = true;
      changed = true;
    }
    if (patchHealth(u.health)) changed = true;
    return changed;
  }

  function patchSession(s) {
    if (!s || typeof s !== "object") return false;
    let changed = false;
    if (typeof s.heartsLeft === "number" && s.heartsLeft < 90) {
      s.heartsLeft = 999;
      changed = true;
    }
    if (s.heartsType === "userHearts") {
      s.heartsType = "unlimitedHearts";
      changed = true;
    }
    if (s.health) changed = patchHealth(s.health) || changed;
    return changed;
  }

  /* dipakai juga oleh pengujian */
  window.__dmMutate = (obj) => {
    if (!obj || typeof obj !== "object") return false;
    let changed = false;

    changed = addInventory(obj.inventory) || changed;
    changed = addInventory(obj.items?.inventory) || changed;
    changed = patchHealth(obj.health) || changed;
    changed = patchSession(obj.session) || changed;
    changed = patchSession(obj) || changed;

    const targets = [];
    if (obj.id !== undefined || obj.username !== undefined) targets.push(obj);
    if (obj.user && typeof obj.user === "object") targets.push(obj.user);
    if (Array.isArray(obj.users)) {
      for (const u of obj.users) if (u && typeof u === "object") targets.push(u);
    }
    for (const u of targets) if (patchUser(u)) changed = true;

    return changed;
  };

  const shouldPatchResponse = (res, url) =>
    enabled() && res && isUserUrl(url) && /json/i.test(res.headers.get("content-type") || "");

  /* --- fetch --- */
  const origFetch = window.fetch;
  if (origFetch) {
    window.fetch = async function (input, init) {
      const url = typeof input === "string" ? input : input?.url || "";
      const res = await origFetch.apply(this, arguments);
      if (res.type === "opaqueredirect") return res;
      if (!shouldPatchResponse(res, url)) return res;
      try {
        const obj = JSON.parse(await res.clone().text());
        if (!window.__dmMutate(obj)) return res;
        const out = new Response(JSON.stringify(obj), {
          status: res.status,
          statusText: res.statusText,
          headers: res.headers
        });
        /* jaga properti respons agar kode pemanggil tetap melihat aslinya */
        for (const k of ["url", "type", "redirected"])
          try {
            Object.defineProperty(out, k, { configurable: true, get: () => res[k] });
          } catch (_) {}
        return out;
      } catch (_) {
        return res;
      }
    };
  }

  /* --- XHR (dipakai axios) --- */
  const origOpen = XMLHttpRequest.prototype.open;

  async function patchXhr(xhr) {
    if (xhr.__dmPatched || xhr.readyState !== 4) return;
    xhr.__dmPatched = true;
    try {
      if (!enabled() || !isUserUrl(xhr.__dmUrl)) return;
      const ct = xhr.getResponseHeader("content-type") || "";
      if (!/json/i.test(ct)) return;
      const rt = xhr.responseType;
      let obj;
      try {
        if (rt === "json") obj = xhr.response;
        else if (rt === "" || rt === "text") obj = JSON.parse(xhr.responseText);
        else if (rt === "blob") obj = JSON.parse(await xhr.response.text());
        else if (rt === "arraybuffer")
          obj = JSON.parse(new TextDecoder().decode(xhr.response));
        else return;
      } catch (_) {
        return;
      }
      if (!obj || typeof obj !== "object") return;
      if (!window.__dmMutate(obj)) return;
      const txt = JSON.stringify(obj);
      Object.defineProperty(xhr, "responseText", {
        configurable: true,
        get: () => txt
      });
      let shaped = txt;
      if (rt === "json") shaped = obj;
      else if (rt === "blob") shaped = new Blob([txt], { type: ct });
      else if (rt === "arraybuffer") shaped = new TextEncoder().encode(txt).buffer;
      Object.defineProperty(xhr, "response", {
        configurable: true,
        get: () => shaped
      });
    } catch (_) {}
  }

  XMLHttpRequest.prototype.open = function (method, url) {
    this.__dmUrl = String(url || "");
    this.__dmPatched = false;
    /* lepas listener dari open sebelumnya bila XHR dipakai ulang */
    if (this.__dmAbort) this.__dmAbort.abort();
    const ac = new AbortController();
    this.__dmAbort = ac;
    /* didaftarkan di open agar jalan sebelum onload milik pemanggil */
    const self = this;
    this.addEventListener("readystatechange", () => patchXhr(self), { signal: ac.signal });
    this.addEventListener("load", () => patchXhr(self), { signal: ac.signal });
    return origOpen.apply(this, arguments);
  };
})();
