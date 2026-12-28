// TV mode for the popular board games: first those whose hands or choices are secret, then the open 2-4 player tables. The PC shows the table to everyone and
// plays the computer seats; each phone (tv-pad.html) holds one player's cards and buttons. Seats 0..phones-1 are
// phones, the rest are computer players. Rooms and phones go through tv-room.js; this file only knows the salon tables.
import { pawn } from "./salon-core.mjs";
import { privateCards } from "./salon-private.mjs?v=1";
import { surface } from "./salon-material.mjs?v=atelier1";

const supported = new Set([
  "lost", "six", "sale", "society", "lama", "red", "inca", "thegame", "schotten",
  "museum-auction", "signal-court", "monsoon-regatta",
  // Open tables (step 2): the board is on the TV, a phone holds the buttons for its own turn.
  "azul", "lucky", "thanks", "coloretto", "stop", "worms",
  "tidal-garden", "lantern-blocks", "ceramic-echo", "coral-terraces", "copper-lines", "postal-loop", "glacier-link",
  "tidal-bridges", "herb-consortium", "clockwork-bazaar", "cloud-kitchen", "paper-embassy", "comet-vault", "tea-train",
  "wind-pearl", "volcano-post",
  // Open two-player boards (step 6): the board is on the TV, each phone picks its own squares on a grid.
  "santorini", "quarto", "quixo", "gobble",
]);
// Counts kept secret in a game whose engine shows them to the player whose turn it is (No Thanks chips): on the TV and
// on the other phones they read "비공개", on the owner's phone always the number.
const hiddenCounts = {
  thanks: { pattern: /^(나|AI [1-9]) · 칩 (?:\d+|비공개)$/, word: "칩", value: (s, i) => s.chips?.[i] },
};
// What the engines show only to the player whose turn it is.
const secret = new Set(["내 패", "내 카드", "선택한 카드", "내 보유 카드"]);
const params = new URLSearchParams(location.search);
const saveKey = "salon-tv-room";
let hooks = null, room = null, publishing = false, again = false, lastSent = "";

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
const nameOf = (i) => (i < room.phones ? room.names[i] : "AI " + (i - room.phones + 1));
const human = (p) => !!room?.started && p >= 0 && p < room.phones;
// The engines name seat 0 "나" and the others "AI n". Each viewer reads its own seat as "나" and the others by name.
function present(label, viewer) {
  if (typeof label !== "string") return label;
  const hidden = hiddenCounts[hooks?.id]?.pattern.exec(label) && hiddenCounts[hooks.id];
  if (hidden) {
    const token = label.split(" · ")[0], owner = token === "나" ? 0 : Number(token.slice(3));
    const shown = owner === viewer && room?.started ? hidden.value(hooks.s, owner) : "비공개";
    label = token + " · " + hidden.word + " " + shown;
  }
  if (!room?.started) return label.replace(/나(?= ·|의 차례|$| )/g, "1번");
  return label.replace(/AI [1-9]|나(?= ·|의 차례|$| )/g, (token) => {
    const i = token === "나" ? 0 : Number(token.slice(3));
    return i === viewer ? "나" : nameOf(i);
  });
}
function standings(s) {
  const order = s.values
    .map((score, i) => ({ score, i, t: s.tie?.[i] ?? 0 }))
    .filter((x) => !s.excluded?.[x.i])
    .sort((a, b) => b.score - a.score || b.t - a.t);
  const winners = order.filter((x) => x.score === order[0]?.score && x.t === order[0]?.t).map((x) => x.i);
  return { winners, lines: s.values.map((x, i) => nameOf(i) + " · " + x + "점" + (s.excluded?.[i] ? " · 탈락" : "")) };
}
// Open boards (Santorini, Quixo …): when the choices are squares (A1, B3), the phone's grid also shows what stands on
// each square, taken from the engine's board of the same size. It is the board the TV shows to everyone.
function boardCells(s, v, moves, say) {
  const at = moves.map((m) => /^([A-H])([1-9])$/.exec(m.label));
  if (!moves.length || at.some((x) => !x)) return null;
  const cols = Math.max(...at.map((x) => x[1].charCodeAt(0) - 64)), rows = Math.max(...at.map((x) => Number(x[2])));
  // A full column or row leaves no choice there, so the board may be wider or longer than the choices reach.
  const fit = (v?.groups || []).filter((g) => g.cols >= cols && g.cols <= 8 && g.items?.length % g.cols === 0 && g.items.length / g.cols >= rows && g.items.length / g.cols <= 9);
  // Several grids of that size (each player's own, as in 조수 정원): the one of the player to move, named like "나 · 3점".
  const board = fit.length > 1 ? fit.find((g) => String(g.label).startsWith(pawn(s.p) + " ")) : fit[0];
  if (!board) return null;
  const cells = { size: { cols: board.cols, rows: board.items.length / board.cols }, squares: {} };
  board.items.forEach((x, i) => {
    const text = say(x?.v ?? "").trim();
    if (text && text !== "·") cells.squares[String.fromCharCode(65 + (i % board.cols)) + (1 + Math.floor(i / board.cols))] = text;
  });
  return cells;
}
const face = (x, label, cols) => ({ v: String(x?.v ?? ""), t: Number.isInteger(x?.t) ? x.t : 0, a: surface(hooks.id, label, cols) });
function viewFor(seat, s, v) {
  const mine = !s.done && s.p === seat;
  const say = (t) => present(String(t ?? ""), seat);
  const groups = (v?.groups || []).filter((g) => mine || !secret.has(g.label));
  const shownSecret = groups.some((g) => secret.has(g.label));
  const hand = privateCards(s, seat);
  const view = {
    v: 1,
    title: hooks.name,
    seat,
    name: room.names[seat],
    rev: room.revision,
    mine,
    turn: s.done ? "대국 종료" : mine ? "내 차례" : say(pawn(s.p)) + "의 차례",
    prompt: s.done ? say(s.reason || "") : mine ? say(v.prompt) : human(s.p) ? nameOf(s.p) + "님이 고르는 중입니다." : "AI가 고르는 중입니다.",
    art: "salon:" + hooks.id,
    // faces (contract: optional, one per item): the raw label, tone and surface the normal page draws the piece from,
    // so a phone shows the same printed card as the table (tv-pad.js); items stay the text fallback.
    hand: hand && !shownSecret ? { label: "내 카드", items: hand.map((t) => say(t.v)), faces: hand.map((t) => face(t, "내 보유 카드")) } : null,
    info: groups.map((g) => {
      const list = (g.items || []).filter((x) => say(x?.v ?? "")).slice(0, 30);
      const out = { label: say(g.label), secret: secret.has(g.label), items: list.map((x) => say(x.v)) };
      if (out.secret) out.faces = list.map((x) => face(x, g.label, g.cols));
      return out;
    }),
    moves: mine ? v.moves.map((m, i) => ({ i, label: say(m.label), group: say(m.group), l: m.label.slice(0, 60) })) : [],
    log: s.log.slice(-4).reverse().map(say),
  };
  const cells = boardCells(s, v, view.moves, say);
  if (cells) { view.cells = cells.squares; view.size = cells.size; }
  if (s.done) {
    const { winners, lines } = standings(s);
    view.over = {
      title: s.id === "thegame" ? s.reason : winners.length ? winners.map((i) => (i === seat ? "나" : nameOf(i))).join(" · ") + (winners.length > 1 ? " 공동 1위" : " 승리") : "전원 탈락",
      win: s.id === "thegame" ? !!s.values[0] : winners.includes(seat),
      lines,
    };
  }
  return view;
}
async function publish(force = false) {
  if (!room?.started) return;
  if (publishing) { again = true; return; }
  const s = hooks.s;
  const actor = !s.done && human(s.p) ? s.p : -1;
  const sign = JSON.stringify(s) + "|" + actor;
  if (!force && sign === lastSent) return;
  publishing = true;
  try {
    const v = s.done ? null : hooks.engines[hooks.id](s);
    room.revision += 1;
    const views = {};
    for (let seat = 0; seat < room.phones; seat++) views[seat] = viewFor(seat, s, v);
    await TvRoom.publish(room.id, room.revision, actor, views, JSON.stringify(s));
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
    localStorage.setItem(saveKey, JSON.stringify({
      id: room.id, game: hooks.id, phones: room.phones, names: room.names, revision: room.revision,
      level: hooks.soloLevel.value, done: hooks.s.done,
    }));
  } catch {}
}
// A request from a phone: answered by playing it on the table, or by sending the views again when it is stale.
function onRequest(request) {
  const s = hooks.s;
  if (!request || request.revision !== room.revision || room.handled === request.revision) return;
  room.handled = request.revision;
  let action;
  try { action = JSON.parse(request.action); } catch {}
  const m = !s.done && request.seat === s.p && human(s.p) && Number.isInteger(action?.i)
    ? hooks.engines[hooks.id](s).moves[action.i] : null;
  if (!m || (action.l && m.label.slice(0, 60) !== action.l)) { publish(true); return; }
  hooks.play(m);
  publish(true);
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
  /* the game's picture is 276-400 px: never stretched past its own pixels on a big screen */
  body[data-tv] #art{max-width:276px;height:auto}
  body[data-tv] #setupTop,body[data-tv] #restart,body[data-tv] #learn,body[data-tv] #save{display:none!important}
  .tv-bar{position:fixed;right:12px;bottom:12px;z-index:50;display:flex;gap:8px;align-items:center;background:#14201ce6;color:#f3ead6;padding:8px 12px;border-radius:12px;font-size:14px}
  .tv-bar button{font:inherit;min-height:36px;border-radius:8px}
  @media (max-width:640px){.tv-lobby .tv-join{grid-template-columns:1fr}}`;
  document.head.append(css);
}
function setupScreen() {
  const max = Math.min(4, Math.max(...hooks.allowed));
  const phones = $("select"), total = $("select"), level = $("select");
  for (let n = 1; n <= max; n++) phones.add(new Option(n + "대", n));
  phones.value = String(Math.min(2, max));
  const fillTotal = () => {
    const keep = Number(total.value);
    total.replaceChildren();
    for (const n of hooks.allowed) if (n >= Number(phones.value) && n >= 2 || (n === 1 && Number(phones.value) === 1 && hooks.id === "thegame"))
      total.add(new Option(n + "인" + (n > Number(phones.value) ? " · AI " + (n - Number(phones.value)) + "명" : ""), n));
    total.value = [...total.options].some((o) => Number(o.value) === keep) ? String(keep) : total.options[0]?.value;
  };
  phones.onchange = fillTotal;
  fillTotal();
  const korean = { Easy: "쉬움", Medium: "보통", Hard: "어려움", Hell: "최강" };
  for (const o of hooks.soloLevel.options) level.add(new Option(korean[o.textContent.trim()] ?? o.textContent, o.value));
  level.value = hooks.soloLevel.value;
  const field = (text, control) => { const l = $("label", "", text); l.append(control); return l; };
  const saved = (() => { try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; } })();
  const resume = saved && saved.game === hooks.id && !saved.done
    ? button("하던 대국 이어 하기", () => resumeRoom(saved)) : null;
  statusLine = $("p", "tv-status");
  lobby.replaceChildren(
    $("h2", "", hooks.name + " · TV 모드"),
    $("p", "", "이 화면은 TV에 띄워 두는 보드입니다. 카드와 선택은 각자 폰에서 합니다."),
    $("p", "", "폰은 같은 와이파이가 아니어도 됩니다. QR 코드를 찍으면 바로 참가합니다."),
    field("참가할 폰", phones),
    field("전체 인원", total),
    field("AI 수준", level),
    $("div", "tv-row"),
    statusLine,
  );
  lobby.querySelector(".tv-row").append(
    button("TV 방 만들기", () => createRoom(Number(phones.value), Number(total.value), level.value), "primary"),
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
async function createRoom(phones, total, level) {
  status("방을 만드는 중…");
  try {
    const id = await TvRoom.create("salon:" + hooks.id, phones);
    room = { id, phones, total, names: [], revision: 0, started: false };
    hooks.soloLevel.value = level;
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
    room = { id: saved.id, phones: saved.phones, total: 0, names: saved.names, revision: saved.revision, started: false };
    hooks.soloLevel.value = saved.level || hooks.soloLevel.value;
    await TvRoom.watch(saved.id, (r) => {
      if (first) {
        first = false;
        if (!r?.state || !r.views) { status("이어 할 대국을 찾지 못했습니다."); room = null; return; }
        room.revision = r.revision;
        hooks.s = JSON.parse(r.state);
        room.total = hooks.s.n;
        begin(true);
      }
      onRoom(r);
    }, (e) => status("연결이 끊겼습니다. " + e.message));
  } catch (e) {
    status("다시 연결하지 못했습니다. " + e.message);
  }
}
function waitScreen() {
  const url = padUrl(room.id);
  const seats = $("ol");
  for (let i = 0; i < room.phones; i++) seats.append($("li", room.names[i] ? "joined" : "", room.names[i] || "기다리는 중"));
  const joined = room.names.filter(Boolean).length;
  const text = $("div");
  const copy = button("참가 주소 복사", async () => {
    try { await navigator.clipboard.writeText(url); copy.textContent = "복사됨"; } catch { copy.textContent = url; }
  });
  copy.dataset.url = url;
  const row = $("div", "tv-row");
  row.append(copy);
  if (joined && joined < room.phones) row.append(button(joined + "명으로 시작", () => { room.phones = joined; begin(false); }));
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
  if (!resumed) hooks.s = hooks.newState(room.total);
  if (lobby.open) lobby.close();
  bar();
  hooks.render();
  publish(true);
}
function bar() {
  document.querySelector(".tv-bar")?.remove();
  const box = $("div", "tv-bar");
  box.append($("span", "", "TV 모드 · 폰 " + room.phones + "대"),
    button("QR 다시 보기", () => showQR()),
    button("끝내기", () => {
      if (!hooks.s.done && !confirm("대국을 끝낼까요? 모든 폰의 게임이 멈춥니다.")) return;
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

export const tvTable = {
  supported: (id) => supported.has(id),
  active: (id) => supported.has(id) && params.has("tv"),
  present,
  human,
  // Whether the table must wait instead of letting the computer move: for a phone's seat, and for everyone before the start.
  holds: (p) => !room?.started || human(p),
  waiting: (s) => (human(s.p) ? nameOf(s.p) + "님이 폰에서 고르는 중입니다." : "AI가 수를 고르고 있습니다."),
  changed: () => { queueMicrotask(() => publish()); },
  // On the ordinary page: a way in, for the tables that have a TV mode.
  offer(id, place) {
    if (!supported.has(id) || !place) return;
    const b = button("TV 모드", () => {
      const url = new URL(location.href);
      url.searchParams.set("tv", "1");
      location.assign(url);
    });
    b.id = "tvEntry";
    b.title = "PC를 TV에 띄우고 각자 폰으로 카드를 들고 합니다";
    place.after(" ", b);
  },
  async install(h) {
    hooks = h;
    styles();
    document.body.dataset.tv = "";
    for (const id of ["setupTop", "restart", "learn", "save"]) { const e = document.getElementById(id); if (e) e.hidden = true; }
    lobby = $("dialog", "tv-lobby");
    lobby.addEventListener("cancel", (e) => { if (!room?.started) e.preventDefault(); });
    document.body.append(lobby);
    hooks.s = hooks.newState(Math.min(4, Math.max(...hooks.allowed)));
    hooks.render();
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
