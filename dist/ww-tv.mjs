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
//     total(phones),                  optional: seats at the table with that many phones (default 4)
//     computers,                      false when empty seats are not filled by the computer (the lobby says so)
//     about                           optional: the lobby's line on what the phones do
//     page                            optional: view.page (html) is the seat's own picture of the table, shown by
//                                     ww-pad.html on the phone; its choices carry data-tv = their number
//     live, signal(seat, text)        a real-time table (ww-live.mjs): its phones talk to the TV directly; the room only
//                                     carries the handshake, asked of actor() whether or not the game is over
//     auto(seat)                      optional: make that seat's move now (its player has left, see tv-away.mjs). A table
//                                     without it reads hooks.away, the Set of such seats, and plays for them itself
//     refresh()                       optional: called when a seat went to the computer or came back
//     state(), done() }               a JSON string to resume from, and whether the game is over
// and calls wwTv.changed() whenever the table moved.
// The real-time tables go through live() in ww-live.mjs. 20 and 33 bring hooks of their own; the aim tables in ww-precision.js go through sport(), the others play
// through ww-core.js (hall).
import { live, lives } from "./ww-live.mjs?v=2";
import { keepAwake, awayKeys, awayText, awayStyles } from "./tv-away.mjs?v=1";
const own = new Set([20, 33]);
const pairs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 18, 19, 27, 28, 29, 30], parties = [11, 12, 13, 21, 24, 25];
const aims = new Set([31, 32, 34, 35, 38]);
const supported = new Set([...own, ...pairs, ...parties, ...aims, ...lives]);
// globalThis.location: the rule checks import the game modules in Node, where there is no page.
const params = new URLSearchParams(globalThis.location?.search || "");
const saveKey = "ww-tv-room";
let hooks = null, room = null, keys = null, publishing = false, again = false, lastSent = "", installed = false;

// The phone seat that must answer now: none while the computer plays for it.
function asked() {
  const who = hooks.done() && !hooks.live ? -1 : hooks.actor();
  return room.away.has(who) ? -1 : who;
}
async function publish(force = false) {
  if (!room?.started || !hooks) return;
  if (publishing) { again = true; return; }
  const who = asked();
  const views = {};
  for (let seat = 0; seat < room.phones; seat++) {
    views[seat] = hooks.view(seat);
    if (!views[seat].over && room.away.has(seat)) Object.assign(views[seat], { turn: awayText, prompt: "", aim: null, sweep: false });
  }
  keys?.draw();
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
    keys?.moved();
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
    localStorage.setItem(saveKey, JSON.stringify({ id: room.id, game: hooks.id, phones: room.phones, names: room.names, revision: room.revision, away: [...room.away], done: hooks.done() }));
  } catch {}
}
function onRequest(request) {
  if (!request || request.revision !== room.revision || room.handled === request.revision) return;
  room.handled = request.revision;
  let action;
  try { action = JSON.parse(request.action); } catch {}
  const who = asked();
  if (hooks.live) {
    if (who === request.seat && action?.r) hooks.signal(request.seat, action.r);
    publish(true);
    return;
  }
  if (action?.aim && hooks.aim) {
    // the numbers each table's shot is made of
    const shot = {}, named = hooks.shot?.(action.aim) || ["s", "d", "p", "h"];
    for (const k of named) shot[k] = Number(action.aim[k]);
    if (who === request.seat && hooks.view(request.seat).aim && Object.values(shot).every(Number.isFinite)) hooks.aim(request.seat, shot);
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
function styles(more = "") {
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
  body[data-tv] #surface .ww-optrow,body[data-tv] #surface .card-actions,body[data-tv] #surface .hand,body[data-tv] #surface .hand-label,body[data-tv] #surface .hana-rail,body[data-tv] #surface .hana-guide-key,body[data-tv] #surface .hana-presentation,body[data-tv] #surface .domino-rack.mine,body[data-tv] #surface .domino-ends,body[data-tv] #surface .domino-draw,body[data-tv] .ww-options,
  body[data-tv] #restart,body[data-tv] #wwUndo,body[data-tv] #wwHint,body[data-tv] .result-again,body[data-tv] .pv-shot,body[data-tv] .pv-again,body[data-tv] #surface .force,body[data-tv] #surface :is(.ludo-pawns,.lc-colors,.move-list){display:none!important}
  body[data-tv][data-game="19"] #surface{justify-content:space-between!important}body[data-tv][data-game="19"] #surface>.hana-field{--field-card-width:min(92px,11cqh)!important;gap:10px}body[data-tv] .hana-seat{font-size:18px;grid-template-rows:auto auto!important}
  body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) #surface .arena+.row{display:none!important}
  /* an aim table is seen from the sofa: the picture takes the height of the screen */
  html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) main{max-width:min(98vw,calc((100dvh - 196px)*1.72 + 60px))}
  html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) #surface{padding-block:8px!important;min-height:0}
  html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) #surface>.arena{width:min(100%,calc((100dvh - 218px)*1.667))!important;max-width:none!important;max-height:none!important;height:auto!important;aspect-ratio:5/3;align-self:center}
  html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) #status{font-size:24px!important}html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) #score{font-size:20px!important}
  html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) #result{font-size:26px!important;line-height:1.35;padding:10px 380px 12px 20px!important}
  html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]) #result small{font-size:18px!important}
  html[data-table="world"] body[data-tv]:is([data-game="31"],[data-game="32"],[data-game="34"],[data-game="35"],[data-game="38"]):has(#result:not([hidden])) #surface>.arena{width:min(100%,calc((100dvh - 290px)*1.667))!important}
  body[data-tv] #surface button.primary{visibility:hidden}
  body[data-tv] .peg-pair{display:flex;gap:40px;justify-content:center;align-items:flex-start}body[data-tv] .peg-seat{display:block;text-align:center;font-size:20px;margin-bottom:6px}
  body[data-tv] .domino-seats{display:flex;justify-content:center;gap:28px;padding:10px 60px}body[data-tv] .domino-seats .domino-rack{flex:1;max-width:260px;padding:6px 10px;border-radius:10px;align-items:center}body[data-tv] .domino-seat{flex-basis:100%;text-align:center;font-size:18px;color:#f4e4bf}body[data-tv] .domino-rack.to-move{outline:3px solid #ffd978}
  body[data-tv] .seat-strip{gap:14px!important}body[data-tv] .seat-chip{max-width:260px!important;font-size:18px!important;padding:8px 14px 10px!important}body[data-tv][data-game="5"] #surface>.section-label{font-size:24px;text-align:center}
  .tv-bar{position:fixed;right:12px;bottom:12px;z-index:50;display:flex;gap:8px;align-items:center;background:#14201ce6;color:#f3ead6;padding:8px 12px;border-radius:12px;font-size:14px}
  .tv-bar button{font:inherit;min-height:36px;border-radius:8px}
  @media (max-width:640px){.tv-lobby .tv-join{grid-template-columns:1fr}}` + awayStyles + more;
  document.head.append(css);
}
function setupScreen() {
  const phones = $("select");
  const empty = (n) => (hooks.computers === false ? 0 : (hooks.total?.(n) ?? 4) - n);
  for (let n = hooks.least; n <= hooks.most; n++) phones.add(new Option(n + "대" + (empty(n) ? " · AI " + empty(n) + "명" : ""), n));
  phones.value = String(Math.min(hooks.most, Math.max(hooks.least, 2)));
  const saved = (() => { try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; } })();
  const resume = saved && saved.game === hooks.id && !saved.done ? button("하던 대국 이어 하기", () => resumeRoom(saved)) : null;
  const field = $("label", "", "참가할 폰");
  field.append(phones);
  statusLine = $("p", "tv-status");
  lobby.replaceChildren(
    $("h2", "", hooks.name + " · TV 모드"),
    $("p", "", hooks.about || "이 화면은 TV에 띄워 두는 테이블입니다. 손패와 선택은 각자 폰에서 합니다."),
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
    room = { id, phones, names: [], revision: 0, started: false, away: new Set() };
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
    room = { id: saved.id, phones: saved.phones, names: saved.names, revision: saved.revision, started: false, away: new Set(saved.away || []) };
    hooks.away = room.away;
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
  hooks.away = room.away;
  keepAwake();
  bar();
  if (!resumed) hooks.begin(room.phones, room.names.slice());
  publish(true);
}
let standIn = 0;
function bar() {
  document.querySelector(".tv-bar")?.remove();
  const box = $("div", "tv-bar");
  // The real-time tables know when a phone is lost and ask by themselves (ww-live.mjs).
  keys = hooks.live ? null : awayKeys({
    away: room.away,
    name: (seat) => room.names[seat],
    waiting: () => asked(),
    done: () => hooks.done(),
    changed() { hooks.refresh?.(); publish(true); },
  });
  clearInterval(standIn);
  if (hooks.auto) standIn = setInterval(() => {
    const who = room?.started && !hooks.done() ? hooks.actor() : -1;
    if (who >= 0 && room.away.has(who)) hooks.auto(who);
  }, 1100);
  box.append($("span", "", "TV 모드 · 폰 " + room.phones + "대"),
    ...(keys ? [keys.el] : []),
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

// The hooks of every table that plays through ww-core.js. run(tv) starts the game with runTable's tv option and
// returns its ui; the phones' pictures and choices come from ui.tv.
function hall(id, name, run) {
  const two = pairs.includes(id);
  const total = (n) => (two ? 2 : id === 12 ? { 1: 2, 4: 6 }[n] || n : id === 13 ? Math.max(2, n) : 4);
  let ui = null, names = [], kept = null;
  const gone = (seat) => !!hooks.away?.has(seat);
  const open = (phones, list, state) => {
    names = list;
    kept = null;
    ui = run({ people: phones, seats: total(phones), names: list, state, away: gone, changed: () => wwTv.changed() });
  };
  const turnOf = (s) => (s.actor >= 0 ? s.actor : -1);
  return {
    id, name, least: two ? 2 : 1, most: two ? 2 : 4, computers: !two, total,
    begin: (phones, list) => open(phones, list, null),
    resume(state, phones, list) {
      const saved = JSON.parse(state);
      open(phones, list, saved);
      return !!ui && ui.turn === saved.turn;
    },
    actor: () => (ui ? turnOf(ui.tv) : -1),
    view(seat) {
      const tv = ui.tv, mine = turnOf(tv) === seat, over = tv.over, seen = tv.look(seat);
      return {
        kind: "table", game: id, page: seen.html,
        turn: over ? "게임이 끝났습니다" : mine ? "내 차례" : tv.actor >= 0 ? names[tv.actor] + "의 차례" : "TV를 보세요",
        prompt: over ? "" : mine ? seen.status : tv.status,
        moves: mine ? seen.moves.map((label) => ({ label })) : [],
        info: seen.score ? [{ label: "점수", items: [seen.score] }] : [],
        over: over ? { title: over.message, win: over.winner == null ? null : over.winner < 0 ? null : over.winner === seat, lines: seen.score ? [seen.score] : [] } : undefined,
      };
    },
    answer: (seat, i) => ui.tv.play(seat, i),
    // Between two positions a table may have nothing to resume from: the last one stands.
    state() { const s = ui.tv.state(); if (s) kept = JSON.stringify(s); return kept || ""; },
    refresh: () => ui?.tv.refresh(),
    done: () => !!ui?.ended,
  };
}

// The hooks of the aim tables (ww-precision.js). The TV runs the game; a phone opens the same table at its own seat
// (ww-aim.html), aims there with the table's own controls and sends the shot's numbers. Nothing on these tables is
// hidden, so every phone gets the whole position: link.game.state(), the last one at rest while things move.
const shots = { 31: ["x", "y", "p", "c", "e"], 32: ["x", "y", "p", "cx", "cy"], 34: ["x", "y"], 35: ["x", "y", "p", "cx", "cy"], 38: ["x", "y", "p", "s"] };
function sport(id, name, run) {
  const golf = id === 31, total = (n) => (golf ? n : 2);
  let link = null, level = null;
  const open = (phones, list, state, lv) => {
    const names = Array.from({ length: total(phones) }, (_, k) => list[k] || "AI");
    wwTv.link = link = { side: "tv", people: phones, names, state, level: lv, over: null, changed: () => wwTv.changed() };
    run();
    level = link.level || link.game?.level || null;
  };
  const turnOf = () => (link?.game && !link.over ? link.game.actor() : -1);
  return {
    id, name, least: 1, most: golf ? 4 : 2, computers: !golf, total,
    about: "이 화면은 TV에 띄워 두는 테이블입니다. 조준과 샷은 각자 폰에서 합니다.",
    begin: (phones, list) => open(phones, list, null),
    resume(state, phones, list) {
      const saved = JSON.parse(state);
      open(phones, list, saved.at, saved.level);
      return !!link.game;
    },
    actor: turnOf,
    shot: (sent) => (sent.w ? ["w"] : shots[id]),
    view(seat) {
      const who = turnOf(), mine = who === seat, over = link.over, sweep = mine && !!link.game.sweep?.();
      return {
        kind: "sport", game: id, at: link.game.state(), level, people: link.people, names: link.names, sweep, aim: mine,
        turn: over ? "게임이 끝났습니다" : sweep ? "스위핑!" : mine ? "내 차례" : who >= 0 ? link.names[who] + "의 차례" : "TV를 보세요",
        prompt: "", moves: [], info: [],
        over: over ? { title: over.title, win: over.winner == null || over.winner < 0 ? null : over.winner === seat, lines: over.lines } : undefined,
      };
    },
    answer() {},
    aim: (seat, shot) => link.game.fire(shot),
    // A curling stone still sliding has its thrower's word, but nothing to throw.
    auto: () => { if (!link.game.sweep?.()) link.game.auto(); },
    state: () => (link?.game ? JSON.stringify({ level, at: link.game.state() }) : ""),
    done: () => !!link?.over,
  };
}

export const wwTv = {
  // The aim tables ask here which side of a TV table they are on (null: an ordinary page).
  link: null,
  hall: (id) => params.has("tv") && supported.has(id) && !own.has(id),
  open(id, name, run) { return this.install(lives.has(id) ? live(id, name, run, { changed: () => this.changed(), showQR }) : aims.has(id) ? sport(id, name, () => run()) : hall(id, name, run)); },
  supported: (id) => supported.has(id),
  active: (id) => supported.has(id) && params.has("tv"),
  started: () => !!room?.started,
  changed: () => { queueMicrotask(() => publish()); },
  offer,
  async install(h) {
    hooks = h;
    if (installed) return;
    installed = true;
    styles(h.styles);
    document.body.dataset.tv = "";
    lobby = $("dialog", "tv-lobby");
    lobby.addEventListener("cancel", (e) => { if (!room?.started) e.preventDefault(); });
    document.body.append(lobby);
    try {
      await Promise.all([loadScript("tv-room.js?v=1"), loadScript("cept-qr.js"), ...(h.live ? [loadScript("tv-link.js?v=1")] : [])]);
    } catch (e) {
      lobby.replaceChildren($("p", "", e.message));
      lobby.showModal();
      return;
    }
    setupScreen();
  },
};
