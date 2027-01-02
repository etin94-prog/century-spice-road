"use strict";
// The whole screen and the long side: two keys over the map. A phone that cannot turn the picture by itself is told to
// be turned by hand; one without a full screen (Safari on iPhone) is told what to do instead.
(() => {
  const bar = document.querySelector(".mapViewBar"), root = document.documentElement;
  if (!bar) return;
  const make = (tag, id, text) => Object.assign(document.createElement(tag), { id, textContent: text });
  const full = make("button", "catanFull", "전체 화면"), wide = make("button", "catanWide", "가로 모드"), note = make("p", "catanDisplayNote", "");
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  let turned = false, busy = false, timer = 0;
  note.setAttribute("role", "status"); note.hidden = true;
  const say = (text) => { clearTimeout(timer); note.textContent = text; note.hidden = !text; if (text) timer = setTimeout(() => { note.hidden = true; }, 6000); };
  const paint = () => {
    full.setAttribute("aria-pressed", String(isFull())); full.textContent = isFull() ? "전체 화면 끝" : "전체 화면";
    wide.setAttribute("aria-pressed", String(turned));
  };
  const open = async () => {
    if (isFull()) return true;
    try { await (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: "hide" }); } catch { /* refused, or not on this device */ }
    return isFull();
  };
  const close = async () => { try { screen.orientation?.unlock?.(); } catch { /* was not held */ } turned = false; if (isFull()) try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* stays */ } };
  const once = (work) => async () => { if (busy) return; busy = true; say(""); try { await work(); } finally { busy = false; paint(); } };
  full.onclick = once(async () => {
    if (isFull()) return close();
    if (!(await open())) say("이 브라우저는 전체 화면을 지원하지 않습니다. 공유 메뉴에서 홈 화면에 추가한 뒤 열어 보세요.");
  });
  wide.onclick = once(async () => {
    if (turned) return close();
    // Only a full screen may be held on its long side.
    await open();
    try { await screen.orientation.lock("landscape"); turned = true; } catch { if (innerWidth < innerHeight) say("폰을 옆으로 돌려 주세요. 화면 회전 잠금이 켜져 있으면 꺼 주세요."); }
  });
  for (const e of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(e, () => { if (!isFull()) turned = false; paint(); });
  full.type = wide.type = "button";
  bar.prepend(full, wide); bar.after(note); paint();
  // On its long side a phone has no height to spare: the name of the game and the keys of the map join the one line on top.
  if (window.parent !== window && /[?&](tv|pad)\b/.test(location.search)) return;
  const header = document.querySelector("main > header"), low = matchMedia("(orientation: landscape) and (max-height: 600px)");
  const guests = [document.querySelector(".heading"), document.getElementById("expansion"), bar].map((e) => { const home = document.createComment(""); e.before(home); return [e, home]; });
  const settle = () => { const first = header.querySelector("a").nextSibling; for (const [e, home] of guests) low.matches ? header.insertBefore(e, first) : home.after(e); };
  low.addEventListener("change", settle); settle();
})();
