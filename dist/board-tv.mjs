// Splendor, Century and Catan in TV mode: this page is the shared screen (a TV, a PC or a tablet). It takes no seat. The
// table is the original game's own page in a frame, which runs the game (board-tv.js); here are only the room, the QR
// code, the phones' views (tv-room.js) and a bar with the turn.
import { games as salonGames, counts } from "./salon-core.mjs";
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const fast = TvRoom.local && params.has("fast");
// page: the original page of a variant; edition: what the phones open (tv-pad-board.js).
const GAMES = {
  splendor: { name: "스플랜더", home: "splendor.html", totals: [2, 3, 4], variants: [["base", "기본판"], ["cities", "도시"], ["posts", "교역소"], ["orient", "동방"], ["forts", "성채"]], page: () => "splendor.html", edition: () => "splendor" },
  century: { name: "센추리", home: "index.html#century", totals: [2, 3, 4], variants: [["1", "Ⅰ 향신료의 길"], ["2", "Ⅱ 동방의 바다"], ["3", "Ⅲ 신대륙의 개척자"], ["12", "Ⅰ+Ⅱ 모래에서 바다로"], ["13", "Ⅰ+Ⅲ 동쪽에서 서쪽으로"], ["123", "Ⅰ+Ⅱ+Ⅲ 세 시대의 교역"]],
    page: (v) => (v === "1" ? "spice.html" : "expedition.html?" + (v.length > 1 ? "combo=" : "edition=") + v), edition: (v) => "century" + v },
  catan: { name: "카탄", home: "index.html#catan", totals: [3, 4], variants: [["classic", "기본 카탄"], ["friendly", "친절한 도둑"], ["ports", "항구왕"], ["sea", "항해자"], ["knights", "도시와 기사"]], page: () => "catan.html", edition: () => "catan" },
  vegas: { name: "라스베가스", mine: "주사위 굴리기와 선택, 내 지폐는 각자 폰에서 합니다.", home: "vegas.html", totals: [2, 3, 4, 5], phones: 5, variants: [["base", "기본판"]], page: () => "vegas.html?tv=1", edition: () => "vegas" },
};
// The popular board games: one page for all of them (salon-board-tv.mjs). Each phone has a room of its own (each), because
// in many of them everybody chooses at the same time and a room takes one request at a time.
const HIDDEN = new Set(["lost", "six", "sale", "society", "lama", "red", "thegame", "schotten"]);
for (const [id, name, , , , usual, family] of salonGames) {
  const totals = id === "set" ? [2, 3, 4, 5] : counts[id] ?? [usual], most = Math.max(...totals);
  GAMES["salon-" + id] = { name, each: true, home: "salon.html?game=" + id, totals, phones: Math.min(6, most), variants: [["base", "기본판"]],
    page: () => "salon.html?game=" + id + (fast ? "&fast=1" : "") + "&tv=1", edition: () => "salon_" + id.replaceAll("-", "_"),
    mine: HIDDEN.has(id) ? "내 카드와 선택은 각자 폰에만 보입니다." : family === "contest" ? "낼 숫자는 각자 폰에서 몰래 고릅니다." : id === "set" ? "먼저 찾은 사람이 자기 폰에서 세 장을 누릅니다." : "판은 이 화면에서 보고, 내 차례의 선택은 각자 폰에서 합니다." };
}
const game = GAMES[params.get("game")] ? params.get("game") : null, spec = GAMES[game], saveKey = "board-tv-room:" + game;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const button = (text, onclick, cls = "") => {
  const b = el("button", cls, text);
  b.type = "button";
  b.onclick = onclick;
  return b;
};
// A room seats four phones (database.rules.json). A fifth one sits in a second room, "more", whose only seat is seat 4
// of the table; both rooms always carry the same revision.
const DESKS = spec?.each ? 1 : 4;
// room: {id, more, phones, total, level, variant, names[phone], revision, started}
// told: the views the phones have now, by seat.
let room = null, table = null, frame, told = null, publishing = false, again = false, statusLine;
const status = (text) => { if (statusLine) statusLine.textContent = text; };
// A name is written by a guest and the original pages print names as HTML.
const clean = (name) => String(name || "").replace(/[<>&"'`\\]/g, "").trim();
const seatNames = () => range(room.total).map((i) => (i < room.phones ? clean(room.names[i]) || i + 1 + "번" : "AI " + (i - room.phones + 1)));

// ---- The table ------------------------------------------------------------------------------------------------------
// The original pages have one layout made to fill a screen edge to edge: the phone held sideways. The frame gets a
// screen of that height in the shape of this one, and is then enlarged as a whole, so a TV and a tablet show the same
// full table and every measured flight of a card stays right.
const HEIGHT = { splendor: 500, spice: 500, expedition: 520, catan: 520, vegas: 560, salon: 540 };
function fit() {
  if (!frame) return;
  const W = $("stage").clientWidth, H = $("stage").clientHeight, name = frame.dataset.page;
  if (!W || !H) return;
  const upright = H > W, w = upright ? (frame.dataset.variant === "123" ? 840 : 600) : Math.max(700, (table?.height || HEIGHT[name]) * W / H), k = W / w;
  Object.assign(frame.style, { width: Math.round(w) + "px", height: Math.round(H / k) + "px", transform: "scale(" + W / Math.round(w) + ")" });
}
addEventListener("resize", fit);
new ResizeObserver(fit).observe($("stage"));
let opening = null;
function openPage(variant) {
  const page = spec.page(variant);
  if (opening?.page === page) return opening.done;
  table?.stop();
  table = null;
  frame?.remove();
  const f = frame = el("iframe");
  f.title = spec.name;
  f.dataset.page = page.split(".")[0];
  f.dataset.variant = variant;
  f.allow = "autoplay; fullscreen";
  const done = new Promise((ok, bad) => {
    f.onload = () => {
      const api = f.contentWindow.BoardTv;
      if (!api) return bad(Error("게임 화면을 열지 못했습니다. 새로고침해 주세요."));
      Object.assign(api, { onChange: changed, onStatus: paintBar, onAgain: forward, onFit: fit });
      if (fast) api.fast = true;
      table = api;
      setPip();
      ok(api);
    };
  });
  done.catch((e) => notice(e.message));
  f.src = /[?&]tv=1$/.test(page) ? page : page + (page.includes("?") ? "&" : "?") + "tv";
  $("stage").append(f);
  fit();
  opening = { page, done };
  return done;
}
document.addEventListener("click", () => table?.unlock(), true);

// Splendor: the gems printed on the cards and nobles come in five sizes; this screen remembers its own.
const PIPS = [1.6, 1.9, 2.2, 2.45, 2.7], pipKey = "board-tv-pip";
let pip = 3;
try { pip = Math.min(5, Math.max(1, Math.round(Number(localStorage.getItem(pipKey))) || 3)); } catch {}
function setPip(level = pip) {
  pip = Math.min(PIPS.length, Math.max(1, level));
  if (game === "splendor") frame?.contentDocument?.documentElement.style.setProperty("--pip", PIPS[pip - 1]);
  try { localStorage.setItem(pipKey, pip); } catch {}
  document.querySelectorAll(".pips").forEach((e) => e.paint());
}
function pipKeys() {
  const e = el("span", "pips"), less = button("−", () => setPip(pip - 1)), more = button("+", () => setPip(pip + 1)), now = el("output");
  less.setAttribute("aria-label", "카드 보석 작게");
  more.setAttribute("aria-label", "카드 보석 크게");
  e.paint = () => { now.textContent = "보석 " + pip + "/" + PIPS.length; less.disabled = pip === 1; more.disabled = pip === PIPS.length; };
  e.append(less, now, more);
  e.paint();
  return e;
}

// ---- Game flow ------------------------------------------------------------------------------------------------------
async function begin(saved) {
  told = null;
  room.started = true;
  let api;
  try { api = await openPage(room.variant); } catch { return; }
  if (!room) return;
  const plan = saved?.plan || { names: seatNames(), phones: room.phones, total: room.total, level: room.level, variant: room.variant, salt: room.id.slice(0, 8) + Date.now().toString(36) };
  if ($("tvLobby").open) $("tvLobby").close();
  $("bar").hidden = false;
  document.body.classList.add("playing");
  fit();
  api.begin(plan, saved?.s);
  fit(); // the page may ask for its own height
  keepAwake();
  publish();
}
function forward() {
  if (!room?.started || !table.over()) return;
  begin();
}
const changed = () => publish();
async function publish() {
  if (!room?.started || !table) return;
  if (spec.each) return tell();
  if (publishing) { again = true; return; }
  publishing = true;
  try {
    // A roll reaches the phones when everybody has received its cards; the page draws right after it reports the move.
    await null;
    // Dice in the air: the phones get the numbers at once, beside what they already show, and throw them along.
    const toss = table.toss?.();
    if (toss && told) {
      const revision = (room.revision += 1);
      await TvRoom.publish(room.id, revision, -1, Object.fromEntries(Object.entries(told).map(([seat, view]) => [seat, { ...view, rev: revision, mine: false, toss }])), table.save()).catch(() => {});
      if (!room || !table) return;
    }
    const hold = table.hold?.();
    if (hold) await new Promise((ok) => setTimeout(ok, Math.min(hold, 40000)));
    if (!room || !table) return;
    // The phones hear the result once the table has shown the last move.
    for (let i = 0; i < 60 && table.over() && table.moving() && !fast; i++) await new Promise((ok) => setTimeout(ok, 100));
    if (!room) return;
    room.revision += 1;
    const at = table.actor(), views = {}, revision = room.revision;
    table.views().forEach((view, seat) => {
      views[seat] = { v: 1, kind: "board", title: spec.name, seat, name: room.names[seat], rev: revision, mine: at === seat || (at < 0 && !seat), ...view };
    });
    const near = Object.entries(views).filter(([seat]) => seat < DESKS), far = Object.entries(views).filter(([seat]) => seat >= DESKS).map(([seat, view]) => [seat - DESKS, view]);
    told = Object.fromEntries(near);
    await TvRoom.publish(room.id, revision, at < 0 ? 0 : at < Math.min(DESKS, room.phones) ? at : -1, told, table.save());
    if (room?.more && far.length) await TvRoom.publish(room.more, revision, at >= DESKS && at < room.phones ? at - DESKS : -1, Object.fromEntries(far));
    remember();
  } catch (e) {
    notice("폰에 화면을 보내지 못했습니다. " + e.message);
  } finally {
    publishing = false;
    if (again) { again = false; publish(); }
  }
}
// Every phone in its own room: one is told only when its own view has changed, so a choice that is on its way from
// another phone is never overtaken. mail[seat]: {text, revision, busy, again, handled}
let mail = [];
function tell(seat) {
  const views = table.views();
  views.forEach((view, i) => {
    if (seat != null && i !== seat) return;
    const box = (mail[i] ??= { revision: room.revisions?.[i] || 0 }), text = JSON.stringify({ ...view, still: 0 });
    if (box.text === text && seat == null) return;
    box.text = text;
    box.view = view;
    post(i);
  });
  remember();
}
async function post(i) {
  const box = mail[i], here = room;
  if (box.busy) { box.again = true; return; }
  box.busy = true;
  try {
    const { view } = box, revision = (box.revision += 1);
    await TvRoom.publish(room.rooms[i], revision, view.mine ? 0 : -1, { 0: { v: 1, kind: "board", title: spec.name, seat: i, name: room.names[i], rev: revision, ...view } }, i ? undefined : "{}");
    remember();
  } catch (e) {
    notice("폰에 화면을 보내지 못했습니다. " + e.message);
  } finally {
    box.busy = false;
    if (box.again && room === here) { box.again = false; post(i); }
  }
}
function onMail(i, request) {
  const box = mail[i];
  if (!box || box.busy || request.revision !== box.revision || box.handled === request.revision) return;
  box.handled = request.revision;
  let a = {};
  try { a = JSON.parse(request.action) || {}; } catch {}
  if (table.over()) return a.again && i === 0 ? forward() : tell(i);
  if (a.shake != null) { table.shake?.(i, !!a.shake); return tell(i); } // the answer lets the phone send its roll
  // A move that is taken is shown first and answered when it is done; anything else is answered at once.
  if (!table.act(i, a.a)) tell(i);
}
function onEach(i, r) {
  if (!room) return;
  if (!r) { if (room.started) notice("방이 닫혔습니다. 새 TV 방을 만들어 주세요."); return; }
  if (room.started) { if (r.pending && table) onMail(i, r.pending); return; }
  const was = room.names[i];
  room.names[i] = r.seats?.s0 ? r.names?.s0 || i + 1 + "번" : null;
  if (range(room.phones).every((k) => room.names[k])) begin();
  else if (was !== room.names[i]) waitScreen();
}
function remember() {
  if (!room) return;
  const { id, more, phones, total, level, variant, names, revision } = room;
  const each = spec.each ? { rooms: room.rooms, revisions: mail.map((box) => box.revision), state: table.save() } : {};
  try { localStorage.setItem(saveKey, JSON.stringify({ id, more, phones, total, level, variant, names, revision, done: table.over(), ...each })); } catch {}
}
function onRequest(request) {
  if (request.revision !== room.revision || room.handled === request.revision || again) return;
  room.handled = request.revision;
  let a = {};
  try { a = JSON.parse(request.action) || {}; } catch {}
  const seat = request.seat;
  if (table.over()) return a.again && seat === 0 ? forward() : publish();
  if (a.shake != null) { table.shake?.(seat, !!a.shake); return publish(); } // the answer lets the phone send its roll
  if (seat !== table.actor() || !(a.refresh ? table.refresh(seat, a.refresh) : table.act(seat, a.a))) publish();
}
function onRoom(r, first = 0) {
  if (!room) return;
  if (!r) { if (room.started) notice("방이 닫혔습니다. 새 TV 방을 만들어 주세요."); return; }
  if (room.started) { if (r.pending && table && !busyWith(first ? room.more : room.id, r.pending, r.pending.seat + first)) onRequest({ ...r.pending, seat: r.pending.seat + first }); return; }
  const names = range(room.phones).map((i) => (i < first || i >= first + DESKS ? room.names[i] || null : r.seats?.["s" + (i - first)] ? r.names?.["s" + (i - first)] || i + 1 + "번" : null));
  const same = names.join("|") === room.names.join("|");
  room.names = names;
  if (names.every(Boolean)) begin();
  else if (!same) waitScreen();
}
// What a phone is busy with (choosing a place, trading): shown on the screen, and only the slot it came in is emptied. The
// phones hear nothing, so what somebody is choosing stays under the finger. A view that is on its way empties it as well.
function busyWith(id, request, seat) {
  let a = {};
  try { a = JSON.parse(request.action) || {}; } catch {}
  if (a.doing === undefined) return false;
  if (request.revision !== room.revision) return true;
  table.doing?.(seat, a.doing);
  if (!publishing) TvRoom.connect().then(({ db, database }) => db.remove(db.ref(database, "ceptRooms/" + id + "/pending"))).catch(() => {});
  return true;
}
const watchMore = (id) => TvRoom.watch(id, (r) => { if (room?.more === id) onRoom(r, DESKS); }, lost);
function closeRooms() {
  if (room.rooms) return room.rooms.forEach((id) => TvRoom.drop(id));
  TvRoom.drop(room.id);
  if (room.more) TvRoom.drop(room.more);
}
async function keepAwake() { try { await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { if (!document.hidden && room?.started) keepAwake(); });

// ---- The bar --------------------------------------------------------------------------------------------------------
function paintBar(now) {
  $("barTurn").textContent = now.turn;
  $("barRound").textContent = now.round;
  $("barLatest").textContent = now.latest;
  const at = now.actor, phone = room && at >= 0 && at < room.phones;
  document.body.dataset.actor = at;
  $("barKeys").replaceChildren(
    ...(now.over ? [button("한 번 더", forward, "main")] : phone ? [button("AI가 대신 두기", () => table.auto())] : []), // for a phone that has gone away
    ...(game === "splendor" ? [pipKeys()] : []), button("QR", showQR), button("소리", () => table.sound()), button("속도", showSpeed), ...(table.tools?.() || []).map(([name, run]) => button(name, () => { run(); paintBar(table.status()); })), ...(document.fullscreenEnabled || document.webkitFullscreenEnabled ? [button(fullNow() ? "창으로" : "전체화면", toggleFull)] : []), button("끝내기", quit));
}
// The pace of the dice, the cards and the computer players, also in the middle of a game.
function showSpeed() {
  const lobby = $("tvLobby"), box = el("div"), keys = el("div", "keys");
  keys.append(button("닫기", () => lobby.close(), "main"));
  GameSpeed.mount(box, { label: "속도", note: "주사위, 자원 나눠 주기, AI 차례의 속도입니다. 바로 적용됩니다." });
  const show = table?.showPace;
  if (show) {
    const label = el("label", "game-speed-option"), pick = el("select"), note = el("small");
    for (const [v, name] of show.choices) pick.append(new Option(name, v));
    pick.value = String(show.value);
    pick.onchange = () => { show.value = +pick.value; };
    note.textContent = "주사위로 나온 카드와 교환 카드를 가운데에 보여 주고 건네는 시간입니다.";
    label.append("카드 보여 주기 ", pick, note);
    box.append(label);
  }
  lobby.replaceChildren(el("h2", "", "게임 속도"), box, keys);
  if (!lobby.open) lobby.showModal();
}
const fullNow = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
async function toggleFull() {
  const root = document.documentElement;
  try { await (fullNow() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (root.requestFullscreen || root.webkitRequestFullscreen).call(root)); } catch {}
}
for (const type of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(type, () => { if (table && room?.started) paintBar(table.status()); });
let toast;
function notice(text) {
  clearTimeout(toast);
  document.querySelector(".notice")?.remove();
  const e = el("p", "notice", text);
  // An open dialog covers the page, so the message goes inside it.
  ($("tvLobby").open ? $("tvLobby") : document.body).append(e);
  toast = setTimeout(() => e.remove(), 6000);
}
function quit() {
  if (!table.over() && !confirm("대국을 끝낼까요? 모든 폰의 게임이 멈춥니다.")) return;
  closeRooms();
  try { localStorage.removeItem(saveKey); } catch {}
  location.reload();
}

// ---- Lobby ----------------------------------------------------------------------------------------------------------
function select(options, value) {
  const e = el("select");
  for (const [v, text] of options) e.add(new Option(text, v));
  if (value != null) e.value = value;
  return e;
}
function setup() {
  const lobby = $("tvLobby"), asked = params.get("mode"), known = spec.variants.some(([v]) => v === asked);
  const variant = select(spec.variants, known ? asked : spec.variants[0][0]);
  const phones = select(range(spec.phones || 4).map((i) => [i + 1, i + 1 + "대"]), 2), total = el("select");
  const level = select([["Easy", "쉬움"], ["Medium", "보통"], ["Hard", "어려움"], ["Hell", "최강"]], "Medium");
  const field = (text, control) => { const l = el("label", "", text); l.append(control); return l; };
  const fill = () => {
    const keep = total.value, p = Number(phones.value);
    total.replaceChildren(...spec.totals.filter((n) => n >= p).map((n) => new Option(n + "명" + (n > p ? " · AI " + (n - p) + "명" : ""), n)));
    if ([...total.options].some((o) => o.value === keep)) total.value = keep;
  };
  phones.onchange = fill;
  variant.onchange = () => openPage(variant.value);
  fill();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(saveKey)); } catch {}
  const row = el("div", "keys");
  row.append(button("TV 방 만들기", () => createRoom({ phones: Number(phones.value), total: Number(total.value), level: level.value, variant: variant.value }), "main"));
  if (saved?.id && !saved.done) row.append(button("하던 대국 이어 하기", () => resume(saved)));
  row.append(button("일반 모드로", () => location.assign(spec.home)));
  statusLine = el("p", "status");
  const speed = el("div");
  lobby.replaceChildren(el("h2", "", spec.name + " · TV 모드"),
    el("p", "", "이 화면을 모두가 보는 곳에 두세요. TV, PC, 태블릿 모두 됩니다. " + (spec.mine || "내 카드와 자원, 선택은 각자 폰에서 봅니다.")),
    ...(spec.variants.length > 1 ? [field("게임", variant)] : []), field("참가할 폰", phones), field("전체 인원", total), field("AI 수준", level), speed, row, statusLine);
  if (game === "splendor") {
    const size = el("div", "pipField");
    size.append(el("span", "", "카드 보석 크기"), pipKeys());
    speed.before(size);
  }
  GameSpeed.mount(speed, { note: "카드 이동과 AI 차례의 속도입니다." });
  if (!lobby.open) lobby.showModal();
  openPage(variant.value);
}
function padUrl() {
  const url = new URL("tv-pad.html", location.href);
  url.search = url.hash = "";
  url.searchParams.set("room", room.id);
  if (room.more) url.searchParams.set("more", room.more);
  if (room.rooms) { url.searchParams.set("per", 1); if (room.rooms[1]) url.searchParams.set("more", room.rooms.slice(1).join(".")); }
  if (TvRoom.local) url.searchParams.set("emulator", TvRoom.emulator);
  return url.href;
}
async function createRoom(plan) {
  status("방을 만드는 중…");
  document.querySelectorAll("#tvLobby button").forEach((b) => { b.disabled = true; });
  try {
    const kind = "board:" + spec.edition(plan.variant);
    if (spec.each) {
      const rooms = await Promise.all(range(plan.phones).map(() => TvRoom.create(kind, 1)));
      mail = [];
      const mine = room = { id: rooms[0], rooms, names: range(plan.phones).map(() => null), revision: 0, started: false, ...plan };
      waitScreen();
      await Promise.all(rooms.map((id, i) => TvRoom.watch(id, (r) => { if (room === mine && i < room.rooms.length) onEach(i, r); }, lost)));
      return;
    }
    const id = await TvRoom.create(kind, Math.min(DESKS, plan.phones));
    const more = plan.phones > DESKS ? await TvRoom.create(kind, plan.phones - DESKS) : undefined;
    room = { id, more, names: [], revision: 0, started: false, ...plan };
    waitScreen();
    if (more) await watchMore(more);
    await TvRoom.watch(id, (r) => { if (room?.id === id) onRoom(r); }, lost);
  } catch (e) {
    room = null;
    setup();
    status("방을 만들지 못했습니다. " + e.message);
  }
}
const lost = (e) => notice("연결이 끊겼습니다. " + e.message);
async function resume(saved) {
  status("이전 방에 다시 연결하는 중…");
  let first = true;
  if (spec.each) return resumeEach(saved);
  try {
    await TvRoom.watch(saved.id, (r) => {
      if (first) {
        first = false;
        if (!r?.state || !r.views) { status("이어 할 대국을 찾지 못했습니다."); return; }
        room = { ...saved, revision: r.revision, started: false };
        if (room.more) watchMore(room.more).catch(lost);
        begin(JSON.parse(r.state));
        return;
      }
      if (room?.id === saved.id) onRoom(r);
    }, lost);
  } catch (e) {
    status("다시 연결하지 못했습니다. " + e.message);
  }
}
async function resumeEach(saved) {
  let open = 0;
  const mine = { ...saved, started: false }, heard = saved.rooms.map(() => false);
  mail = saved.rooms.map((_, i) => ({ revision: saved.revisions?.[i] || 0 }));
  try {
    await Promise.all(saved.rooms.map((id, i) => TvRoom.watch(id, (r) => {
      if (heard[i]) { if (room === mine) onEach(i, r); return; }
      heard[i] = true;
      if (!r?.views) { status("이어 할 대국을 찾지 못했습니다."); return; }
      mail[i].revision = Math.max(mail[i].revision, r.revision);
      if (++open < saved.rooms.length) return;
      room = mine;
      begin(JSON.parse(saved.state));
    }, lost)));
  } catch (e) {
    status("다시 연결하지 못했습니다. " + e.message);
  }
}
function join(title, lines, keys) {
  const url = padUrl(), grid = el("div", "join"), text = el("div"), row = el("div", "keys");
  const copy = button("참가 주소 복사", async () => {
    try { await navigator.clipboard.writeText(url); copy.textContent = "복사됨"; } catch { copy.textContent = url; }
  });
  copy.dataset.url = url;
  row.append(copy, ...keys);
  text.append(el("h2", "", title), ...lines, row, el("p", "url", url));
  grid.append(CepterQR.svg(url), text);
  $("tvLobby").replaceChildren(grid);
  if (!$("tvLobby").open) $("tvLobby").showModal();
}
function waitScreen() {
  const list = el("ol"), joined = room.names.filter(Boolean).length;
  for (const i of range(room.phones)) list.append(el("li", room.names[i] ? "joined" : "", room.names[i] || "기다리는 중"));
  const keys = [];
  // Phones sit down in order, so the ones that came hold the first seats; computer players take the rest.
  if (joined && joined < room.phones && room.names.slice(0, joined).every(Boolean)) keys.push(button(joined + "명으로 시작", () => { room.phones = joined; room.names = room.names.slice(0, joined); if (room.rooms) room.rooms.splice(joined).forEach((id) => TvRoom.drop(id)); if (room.more && joined <= DESKS) { TvRoom.drop(room.more); room.more = undefined; } begin(); }));
  keys.push(button("취소", () => { closeRooms(); room = null; setup(); }));
  join("폰으로 참가하세요", [el("p", "", "폰 카메라로 QR 코드를 찍고 이름을 적으면 됩니다."), list, el("p", "", joined + " / " + room.phones + "대 · 다 모이면 바로 시작합니다.")], keys);
}
function showQR() {
  join("폰 다시 연결", [el("p", "", "같은 폰으로 다시 찍으면 원래 자리로 돌아갑니다.")], [button("닫기", () => $("tvLobby").close())]);
}
$("tvLobby").addEventListener("cancel", (e) => { if (!room?.started) e.preventDefault(); });

if (spec) {
  document.body.dataset.game = game;
  document.title = spec.name + " · TV 모드";
  setup();
} else {
  const list = el("div", "keys");
  for (const [id, x] of Object.entries(GAMES)) list.append(button(x.name, () => { location.search = "?game=" + id; }));
  $("tvLobby").replaceChildren(el("h2", "", "TV 모드로 할 게임"), list);
  $("tvLobby").showModal();
}
if (TvRoom.local) window.boardTvQA = { get table() { return table; }, get room() { return room; }, get frame() { return frame; } };
