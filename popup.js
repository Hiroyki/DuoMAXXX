/* DuoMAXXX — popup */
"use strict";

const $ = (id) => document.getElementById(id);
const DUO = "https://www.duolingo.com/learn";
const DUO_MATCH = ["https://*.duolingo.com/*", "http://*.duolingo.com/*"];
let on = true;

function paint() {
  document.body.classList.toggle("off", !on);
  $("hearts").setAttribute("aria-checked", String(on));
  $("btnTxt").textContent = on ? "On" : "Off";
  $("tag").textContent = on ? "MAXXX mode is on" : "Regular mode";
  $("vHearts").textContent = on ? "Unlimited" : "Normal";
  $("vLegend").textContent = on ? "Unlocked" : "Locked";
}

let toastTimer;
function say(t) {
  const m = $("msg");
  m.textContent = t;
  m.classList.remove("show");
  void m.offsetWidth;
  m.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => m.classList.remove("show"), 2600);
}

/* one-shot Duo animation; class is removed when it ends */
function play(cls) {
  const d = $("duo");
  d.classList.remove("jump", "wiggle", "droop");
  void d.offsetWidth; // restart if clicked repeatedly
  d.classList.add(cls);
}

async function duoTabs() {
  try {
    return await chrome.tabs.query({ url: DUO_MATCH });
  } catch (_) {
    return [];
  }
}

(async () => {
  try {
    const { dm_hearts = true } = await chrome.storage.sync.get({ dm_hearts: true });
    on = dm_hearts !== false;
  } catch (_) {}
  paint();
  if (on) play("jump"); // greeting when the popup opens

  const duo = $("duo");
  duo.addEventListener("animationend", (e) => {
    if (e.target === duo) duo.classList.remove("jump", "wiggle", "droop");
  });
  duo.addEventListener("click", () => play(on ? "wiggle" : "droop"));
  duo.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      play(on ? "wiggle" : "droop");
    }
  });

  $("hearts").addEventListener("click", async () => {
    on = !on;
    paint();
    play(on ? "jump" : "droop");
    try {
      await chrome.storage.sync.set({ dm_hearts: on });
      say("Reload Duolingo to apply.");
    } catch (_) {
      say("Couldn't save. Try again.");
    }
  });

  $("reload").addEventListener("click", async () => {
    const tabs = await duoTabs();
    if (!tabs.length) return say("No Duolingo tab open.");
    await Promise.all(tabs.map((t) => chrome.tabs.reload(t.id).catch(() => {})));
    say(tabs.length === 1 ? "Duolingo tab reloaded." : `${tabs.length} tabs reloaded.`);
  });

  $("open").addEventListener("click", async () => {
    const [t] = await duoTabs();
    if (t) {
      await chrome.tabs.update(t.id, { active: true });
      await chrome.windows.update(t.windowId, { focused: true }).catch(() => {});
    } else {
      await chrome.tabs.create({ url: DUO });
    }
    window.close();
  });
})();
