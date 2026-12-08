/* DuoMAXXX — jembatan setelan hati ke localStorage (isolated world) */
"use strict";

const apply = (off) => {
  try {
    localStorage.setItem("dm_hearts_off", off ? "1" : "0");
  } catch (_) {}
};

chrome.storage.sync
  .get({ dm_hearts: true })
  .then((d) => apply(d.dm_hearts === false))
  .catch(() => apply(false));
chrome.storage.onChanged.addListener((ch) => {
  if (ch.dm_hearts) apply(ch.dm_hearts.newValue === false);
});
