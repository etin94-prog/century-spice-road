// TV mode for the 51 Worldwide tables: the PC shows the table and runs the game, each phone (tv-pad.html) holds one
// seat's hand and its buttons. This file knows rooms, the lobby, sending views and taking taps (tv-room.js); a game
// module hands it hooks:
//   { id, name, most, least,          seats the phones may take (most ≤ 4)
//     begin(phones, names),           start a new game with these phone seats (the rest are computer seats)
//     resume(state, phones, names),   continue from state() (true when it worked)
//     actor(),                        the phone seat that must answer now, or -1
//     view(seat),                     { turn, prompt, hand, info, moves:[{label, group}], log, over }
//     answer(seat, i),                play choice i of that seat's moves
//     aim(seat, shot),                optional: a swipe from the phone's aim pad (view.kind "aim", view.aim set),
//                                     shot = { s, d, p, h } start -1..1, slope, power 0..1, hook -1..1
//     computers,                      false when empty seats are not filled by the computer (the lobby says so)
//     state(), done() }               a JSON string to resume from, and whether the game is over
// and calls wwTv.changed() whenever the table moved.
const supported = new Set([20, 33]);
// globalThis.location: the rule checks import the game modules in Node, where there is no page.
const params = new URLSearchParams(globalThis.location?.search || "");
const saveKey = "ww-tv-room";
let hooks = null, room = null, publishing = false, again = false, lastSent = "", installed = false;

async function publish(force = false) {
  if (!room?.started || !hooks) return;
  if (publishing) { again = true; return; }
  const who = hooks.done() ? -1 : hooks.actor();
  const views = {};
  for (let seat = 0; seat < room.phones; seat++) views[seat] = hooks.view(seat);
  const sign = JSON.stringify(views) + "|" + who;
  if (!force && sign === lastSent) return;
  publishing = true;
  try {
    room.revision += 1;
    for (let seat = 0; seat < room.phones; seat++) {
      const v = views[seat];
      Object.assign(v, {
        v: 1, title: hooks.name, seat, name: room.names[seat], rev: room.revision, mine: who === seat,
        moves: who === seat ? (v.moves || []).map((m, i) => ({ i, label: m.label, group: m.group || "선택", l: String(m.label).slice(0, 60) })) : [],
        info: v.info || [], log: v.log || [],
      });
    }
    await TvRoom.publish(room.id, room.revision, who, views, hooks.state() || "");
    lastSent = sign;
    remember();
  } catch (e) {
    status("폰에 화면을 보내지 못했습니다. " + e.message);
  } finally {
    publishing = false;
    if (again) { again = false; publish(); }
  }
}
function remember() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({ id: room.id, game: hooks.id, phones: room.phones, names: room.names, revision: room.revision, done: hooks.done() }));
  } catch {}
}
function onRequest(request) {
  if (!request || request.revision !== room.revision || room.handled === request.revision) return;
  room.handled = request.revision;
  let action;
  try { action = JSON.parse(request.action); } catch {}
  const who = hooks.done() ? -1 : hooks.actor();
  if (action?.aim && hooks.aim) {
    const shot = action.aim, nums = ["s", "d", "p", "h"].map((k) => Number(shot[k]));
    if (who === request.seat && hooks.view(request.seat).aim && nums.every(Number.isFinite)) {
      const [s, d, p, h] = nums;
      hooks.aim(request.seat, { s, d, p, h });
    }
    publish(true);
    return;
  }
  const list = who === request.seat ? hooks.view(request.seat).moves || [] : [];
  const m = Number.isInteger(action?.i) ? list[action.i] : null;
  if (!m || (action.l && String(m.label).slice(0, 60) !== action.l)) { publish(true); return; }
  hooks.answer(request.seat, action.i);
  publish(true);
}

const $ = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const button = (text, onclick, cls = "") => {
  const b = $("button", cls, text);
  b.type = "button";
  b.onclick = onclick;
  return b;
};
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = src;
    tag.onload = resolve;
    tag.onerror = () => reject(Error(src + "를 불러오지 못했습니다."));
    document.head.append(tag);
  });
}
let lobby, statusLine;
function status(text) { if (statusLine) statusLine.textContent = text; }
function styles() {
  const css = $("style");
  css.textContent = `
  .tv-lobby{max-width:min(920px,94vw);border:0;border-radius:18px;padding:28px;background:#14201c;color:#f3ead6;box-shadow:0 20px 60px #0009}
  .tv-lobby::backdrop{background:#0a110fcc}
  .tv-lobby h2{margin:0 0 8px;font-size:28px}.tv-lobby p{margin:6px 0;line-height:1.5}
  .tv-lobby label{display:flex;gap:10px;align-items:center;margin:10px 0;font-size:18px}
  .tv-lobby select,.tv-lobby button{font:inherit;font-size:18px;min-height:48px;padding:0 16px;border-radius:10px}
  .tv-lobby .tv-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
  .tv-lobby .tv-join{display:grid;grid-template-columns:minmax(220px,320px) 1fr;gap:24px;align-items:center}
  .tv-lobby .tv-join svg{width:100%;height:auto;background:#fff;border-radius:12px;padding:10px;box-sizing:border-box}
  .tv-lobby ol{padding-left:22px;font-size:20px}.tv-lobby li.joined{color:#9fe3b8;font-weight:700}
  .tv-lobby .tv-url{font-size:13px;opacity:.75;word-break:break-all}
  body[data-tv] #restart,body[data-tv] #wwUndo,body[data-tv] #wwHint,body[data-tv] .result-again,body[data-tv] .pv-shot,body[data-tv] .pv-again,body[data-tv] #surface .force{display:none!important}
  .tv-bar{position:fixed;right:12px;bottom:12px;z-index:50;display:flex;gap:8px;align-items:center;background:#14201ce6;color:#f3ead6;padding:8px 12px;border-radius:12px;font-size:14px}
  .tv-bar button{font:inherit;min-height:36px;border-radius:8px}
  @media (max-width:640px){.tv-lobby .tv-join{grid-template-columns:1fr}}`;
  document.head.append(css);
}
function setupScreen() {
  const phones = $("select");
  for (let n = hooks.least; n <= hooks.most; n++) phones.add(new Option(n + "대" + (n < 4 && hooks.computers !== false ? " · AI " + (4 - n) + "명" : ""), n));
  phones.value = String(Math.min(hooks.most, Math.max(hooks.least, 2)));
  const saved = (() => { try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; } })();
  const resume = saved && saved.game === hooks.id && !saved.done ? button("하던 대국 이어 하기", () => resumeRoom(saved)) : null;
  const field = $("label", "", "참가할 폰");
  field.append(phones);
  statusLine = $("p", "tv-status");
  lobby.replaceChildren(
    $("h2", "", hooks.name + " · TV 모드"),
    $("p", "", "이 화면은 TV에 띄워 두는 테이블입니다. 손패와 선택은 각자 폰에서 합니다."),
    $("p", "", "폰은 같은 와이파이가 아니어도 됩니다. QR 코드를 찍으면 바로 참가합니다." + (hooks.computers === false ? "" : " 빈자리는 AI가 앉습니다.")),
    field,
    $("div", "tv-row"),
    statusLine,
  );
  lobby.querySelector(".tv-row").append(
    button("TV 방 만들기", () => createRoom(Number(phones.value)), "primary"),
    ...(resume ? [resume] : []),
    button("일반 모드로", leave),
  );
  if (!lobby.open) lobby.showModal();
}
function leave() {
  const url = new URL(location.href);
  url.searchParams.delete("tv");
  location.assign(url);
}
function padUrl(id) {
  const url = new URL("tv-pad.html", location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("room", id);
  if (TvRoom.local) url.searchParams.set("emulator", TvRoom.emulator);
  return url.href;
}
async function createRoom(phones) {
  status("방을 만드는 중…");
  try {
    const id = await TvRoom.create("ww:" + hooks.id, phones);
    room = { id, phones, names: [], revision: 0, started: false };
    waitScreen();
    await TvRoom.watch(id, onRoom, (e) => status("연결이 끊겼습니다. " + e.message));
  } catch (e) {
    status("방을 만들지 못했습니다. " + e.message);
  }
}
async function resumeRoom(saved) {
  status("이전 방에 다시 연결하는 중…");
  try {
    await TvRoom.connect();
    let first = true;
    room = { id: saved.id, phones: saved.phones, names: saved.names, revision: saved.revision, started: false };
    await TvRoom.watch(saved.id, (r) => {
      if (first) {
        first = false;
        let ok = false;
        try { ok = !!r?.state && r.views && hooks.resume(r.state, room.phones, room.names); } catch (e) { console.error(e); }
        if (!ok) { status("이어 할 대국을 찾지 못했습니다."); room = null; return; }
        room.revision = r.revision;
        begin(true);
      }
      onRoom(r);
    }, (e) => status("연결이 끊겼습니다. " + e.message));
  } catch (e) {
    status("다시 연결하지 못했습니다. " + e.message);
  }
}
function waitScreen() {
  const url = padUrl(room.id), seats = $("ol");
  for (let i = 0; i < room.phones; i++) seats.append($("li", room.names[i] ? "joined" : "", room.names[i] || "기다리는 중"));
  const joined = room.names.filter(Boolean).length;
  const text = $("div"), row = $("div", "tv-row");
  const copy = button("참가 주소 복사", async () => {
    try { await navigator.clipboard.writeText(url); copy.textContent = "복사됨"; } catch { copy.textContent = url; }
  });
  copy.dataset.url = url;
  row.append(copy);
  if (joined && joined < room.phones && joined >= hooks.least) row.append(button(joined + "명으로 시작", () => { room.phones = joined; begin(false); }));
  row.append(button("취소", () => { TvRoom.drop(room.id); room = null; setupScreen(); }));
  statusLine = $("p", "tv-status");
  text.append($("h2", "", "폰으로 참가하세요"), $("p", "", "폰 카메라로 QR 코드를 찍고 이름을 적으면 됩니다."), seats,
    $("p", "", joined + " / " + room.phones + "대 · 다 모이면 바로 시작합니다."), row, $("p", "tv-url", url), statusLine);
  const grid = $("div", "tv-join");
  grid.append(CepterQR.svg(url), text);
  lobby.replaceChildren(grid);
  if (!lobby.open) lobby.showModal();
}
function onRoom(r) {
  if (!room || !r) return;
  if (!room.started) {
    const names = [];
    for (let i = 0; i < room.phones; i++) names[i] = r.seats?.["s" + i] ? r.names?.["s" + i] || i + 1 + "번" : null;
    const changed = names.join("|") !== room.names.join("|");
    room.names = names;
    if (names.every(Boolean)) begin(false);
    else if (changed) waitScreen();
    return;
  }
  if (r.pending) onRequest(r.pending);
}
function begin(resumed) {
  room.started = true;
  room.names = room.names.slice(0, room.phones).map((n, i) => n || i + 1 + "번");
  if (lobby.open) lobby.close();
  bar();
  if (!resumed) hooks.begin(room.phones, room.names.slice());
  publish(true);
}
function bar() {
  document.querySelector(".tv-bar")?.remove();
  const box = $("div", "tv-bar");
  box.append($("span", "", "TV 모드 · 폰 " + room.phones + "대"),
    button("QR 다시 보기", showQR),
    button("끝내기", () => {
      if (!hooks.done() && !confirm("대국을 끝낼까요? 모든 폰의 게임이 멈춥니다.")) return;
      TvRoom.drop(room.id);
      try { localStorage.removeItem(saveKey); } catch {}
      leave();
    }));
  document.body.append(box);
}
function showQR() {
  const url = padUrl(room.id), grid = $("div", "tv-join"), text = $("div");
  text.append($("h2", "", "폰 다시 연결"), $("p", "", "같은 폰으로 다시 찍으면 원래 자리로 돌아갑니다."), $("p", "tv-url", url),
    button("닫기", () => lobby.close()));
  grid.append(CepterQR.svg(url), text);
  lobby.replaceChildren(grid);
  lobby.showModal();
}
// The ordinary page: a "TV 모드" key in the header for the tables that have one.
function offer() {
  const id = Number(params.get("game"));
  if (!supported.has(id) || params.has("tv")) return;
  const place = document.querySelector("#guide");
  if (!place || document.getElementById("tvEntry")) return;
  const b = button("TV 모드", () => {
    const url = new URL(location.href);
    url.searchParams.set("tv", "1");
    location.assign(url);
  });
  b.id = "tvEntry";
  b.title = "PC를 TV에 띄우고 각자 폰으로 손패를 들고 합니다";
  place.after(b);
}

export const wwTv = {
  supported: (id) => supported.has(id),
  active: (id) => supported.has(id) && params.has("tv"),
  started: () => !!room?.started,
  changed: () => { queueMicrotask(() => publish()); },
  offer,
  async install(h) {
    hooks = h;
    if (installed) return;
    installed = true;
    styles();
    document.body.dataset.tv = "";
    lobby = $("dialog", "tv-lobby");
    lobby.addEventListener("cancel", (e) => { if (!room?.started) e.preventDefault(); });
    document.body.append(lobby);
    try {
      await Promise.all([loadScript("tv-room.js?v=1"), loadScript("cept-qr.js")]);
    } catch (e) {
      lobby.replaceChildren($("p", "", e.message));
      lobby.showModal();
      return;
    }
    setupScreen();
  },
};
