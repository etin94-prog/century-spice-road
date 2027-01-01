// The popular card games in TV mode: this page is the shared screen. It takes no seat, runs the game and the computer
// players, shows only what everyone at the table may see, and sends each phone (tv-pad.html) its own hand and choices
// through tv-room.js. The rules, the phones' views and all wording about a move come from card-tv-rules.mjs; the table
// itself is the original game's page, drawn by card-tv-table.mjs.
import * as T from "./card-tv-rules.mjs?v=4";
import { openTable, speed, speeds, setSpeed } from "./card-tv-table.mjs?v=6";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search), game = T.games[params.get("game")] ? params.get("game") : null;
const spec = T.games[game], saveKey = "card-tv-room:" + game;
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
// room: {id, phones, order[phone] = seat at the table, names[phone], revision, started, level, opts}
let room = null, s = null, timer, publishing = false, again = false, statusLine, table, line = Promise.resolve();
const fast = TvRoom.local && params.has("fast");
const status = (text) => { if (statusLine) statusLine.textContent = text; };
const phoneOf = (seat) => room.order.indexOf(seat);
const ais = () => range(s.n).filter((i) => phoneOf(i) < 0);
const nameOf = (seat) => (phoneOf(seat) >= 0 ? room.names[phoneOf(seat)] : "AI " + (ais().indexOf(seat) + 1));

// Big words for the moments the whole room should notice. GoStop calls its own moves.
function announce() {
  if (!s.call || game === "gostop") return $("call").replaceChildren();
  const text = el("div", "", nameOf(s.call.i));
  text.append(el("strong", "", s.call.text));
  $("call").replaceChildren(text);
}

// ---- Game flow ------------------------------------------------------------------------------------------------------
const pause = () => {
  if (fast) return 15;
  return s.queue.length ? 350 : GameSpeed.ms(game === "gostop" ? 500 : 550);
};
// Motion on the table takes its time, so pictures wait for each other in line. The phones hear of a move when the table
// has shown it: nobody sees a card in the hand before it has been dealt, and nobody can run ahead of the table.
function changed(prev, action) {
  const now = s;
  clearTimeout(timer);
  announce();
  line = line.then(() => (room ? table.paint(now, prev, action) : 0)).catch((e) => { console.error(e); notice("화면을 그리지 못했습니다. " + e.message); }).then(() => {
    if (s !== now || !room) return;
    bar();
    publish();
    const at = T.actor(s);
    if (at >= 0 && phoneOf(at) < 0) timer = setTimeout(() => take(T.auto(s, room.level)), pause());
  });
}
function take(action) {
  const prev = s, after = T.apply(prev, action);
  if (!after) return false;
  s = after;
  changed(prev, action);
  return true;
}
// "Until the money is gone" also ends when every player holding a phone is out, even if computer players are not.
const phonesBroke = () => (game === "blackjack" || game === "poker") && !s.hold.rounds && room.order.every((at) => T.chipsOf(s, at) < 2);
function forward() {
  if (s.scores) return begin(false);
  if (!T.waiting(s)) return;
  if (phonesBroke()) return stop();
  const prev = s;
  s = structuredClone(prev);
  if (T.next(s)) changed(prev);
}
function stop() {
  if (!T.waiting(s)) return;
  s = structuredClone(s);
  T.finish(s);
  changed();
}
// Which phone may send the next request: the player to move, or the first phone once a round is over.
function actorPhone() {
  const at = T.actor(s);
  return at < 0 ? 0 : phoneOf(at);
}
async function publish() {
  if (!room?.started) return;
  if (publishing) { again = true; return; }
  publishing = true;
  try {
    room.revision += 1;
    const views = {};
    room.order.forEach((at, phone) => {
      const who = (i) => (i === at ? "나" : nameOf(i));
      views[phone] = { v: 1, title: spec.name, seat: phone, name: room.names[phone], rev: room.revision, ...T.phoneView(s, at, who, phone === 0) };
    });
    await TvRoom.publish(room.id, room.revision, actorPhone(), views, JSON.stringify(s));
    remember();
  } catch (e) {
    notice("폰에 화면을 보내지 못했습니다. " + e.message);
  } finally {
    publishing = false;
    if (again) { again = false; publish(); }
  }
}
function remember() {
  const { id, order, names, revision, level, opts } = room;
  try { localStorage.setItem(saveKey, JSON.stringify({ id, order, names, revision, level, opts, done: !!s.scores })); } catch {}
}
function onRequest(request) {
  if (request.revision !== room.revision || room.handled === request.revision) return;
  room.handled = request.revision;
  let a;
  try { a = JSON.parse(request.action).a; } catch {}
  if (request.seat !== actorPhone()) return publish();
  if (T.actor(s) < 0) return a === "next" || a === "again" ? forward() : a === "stop" ? stop() : publish();
  if (!take(a)) publish();
}
function onRoom(r) {
  if (!room) return;
  if (!r) { if (room.started) notice("방이 닫혔습니다. 새 TV 방을 만들어 주세요."); return; }
  if (room.started) { if (r.pending) onRequest(r.pending); return; }
  const names = range(room.phones).map((i) => (r.seats?.["s" + i] ? r.names?.["s" + i] || i + 1 + "번" : null));
  const same = names.join("|") === room.names.join("|");
  room.names = names;
  if (names.every(Boolean)) begin(false);
  else if (!same) waitScreen();
}
async function begin(resumed) {
  room.started = true;
  room.order = room.order.slice(0, room.phones);
  if (!resumed) s = T.create(game, { ...room.opts, seed: crypto.getRandomValues(new Uint32Array(1))[0] });
  try {
    table = await opening;
  } catch (e) {
    return notice(e.message + " 새로고침해 주세요.");
  }
  if (!room) return;
  table.reset();
  if ($("tvLobby").open) $("tvLobby").close();
  keepAwake();
  changed();
}
async function keepAwake() { try { await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { if (!document.hidden && room?.started) keepAwake(); });

// ---- Lobby ----------------------------------------------------------------------------------------------------------
let toast;
function notice(text) {
  clearTimeout(toast);
  document.querySelector(".notice")?.remove();
  const e = el("p", "notice", text);
  // An open dialog covers the page, so the message goes inside it.
  ($("tvLobby").open ? $("tvLobby") : document.body).append(e);
  toast = setTimeout(() => e.remove(), 6000);
}
function bar() {
  const at = T.actor(s), keys = [];
  if (at < 0) {
    if (!s.scores && !s.hold.rounds && game !== "tichu" && !phonesBroke()) keys.push(button("여기까지 하고 순위 보기", stop));
    keys.push(button(s.scores ? "한 번 더" : phonesBroke() ? "순위 보기" : "다음 판", forward, "primary gold"));
  } else if (phoneOf(at) >= 0) keys.push(button("AI가 대신 두기", () => { if (T.actor(s) === at) take(T.auto(s, "Medium")); })); // for a phone that has gone away
  table.actions.replaceChildren(...keys);
  table.keys.replaceChildren(button("QR", showQR), button("끝내기", quit));
}
function quit() {
  if (!s.scores && !confirm("대국을 끝낼까요? 모든 폰의 게임이 멈춥니다.")) return;
  TvRoom.drop(room.id);
  clearTimeout(timer);
  try { localStorage.removeItem(saveKey); } catch {}
  room = null;
  $("tvRanks").hidden = true;
  $("call").replaceChildren();
  setup();
}
function select(options, value) {
  const e = el("select");
  for (const [v, text] of options) e.add(new Option(text, v));
  if (value != null) e.value = value;
  return e;
}
function setup() {
  const lobby = $("tvLobby"), max = Math.min(4, Math.max(...spec.totals));
  const phones = select(range(max).map((i) => [i + 1, i + 1 + "대"]), Math.min(2, max)), total = el("select");
  const team = select([["with", "같은 팀"], ["against", "상대 팀"]]), length = select(spec.length[1], game === "tichu" ? 500 : spec.length[1][0][0]);
  const betting = select([["", "리밋 (정해진 금액)"], ["1", "노리밋 (금액 직접)"]]);
  const level = select([["Easy", "쉬움"], ["Medium", "보통"], ["Hard", "어려움"], ["Hell", "최강"]], "Medium");
  const field = (text, control) => { const l = el("label", "", text); l.append(control); return l; };
  const teamField = field("폰 두 대는", team);
  const fill = () => {
    const keep = total.value, p = Number(phones.value);
    total.replaceChildren(...spec.totals.filter((n) => n >= p).map((n) => new Option(n + "명" + (n > p ? " · AI " + (n - p) + "명" : ""), n)));
    if ([...total.options].some((o) => o.value === keep)) total.value = keep;
    teamField.hidden = game !== "tichu" || p !== 2;
  };
  phones.onchange = fill;
  fill();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(saveKey)); } catch {}
  const row = el("div", "keys");
  row.append(button("TV 방 만들기", () => createRoom({
    phones: Number(phones.value), level: level.value,
    order: game === "tichu" && phones.value === "2" && team.value === "with" ? [0, 2] : range(4),
    opts: { n: Number(total.value), length: Number(length.value), noLimit: !!betting.value },
  }), "main"));
  if (saved?.id && !saved.done) row.append(button("하던 대국 이어 하기", () => resume(saved)));
  row.append(button("일반 모드로", () => location.assign(spec.home)));
  statusLine = el("p", "status");
  const pace = select(speeds, speed());
  pace.onchange = () => setSpeed(pace.value);
  lobby.replaceChildren(el("h2", "", spec.name + " · TV 모드"),
    el("p", "", "이 화면을 모두가 보는 곳에 두세요. TV, PC, 태블릿 모두 됩니다. 패와 선택은 각자 폰에서 합니다."),
    field("참가할 폰", phones), field("전체 인원", total), teamField, ...(game === "poker" ? [field("베팅", betting)] : []),
    field(spec.length[0], length), field("AI 수준", level), field("카드 속도", pace), row, statusLine);
  if (game === "poker" || game === "blackjack" || game === "gostop") statusLine.before(el("p", "soft", { blackjack: "모두 500칩으로 시작합니다. 돈이 끝날 때까지를 고르면 칩을 잃은 사람은 빠지고 한 명이 남을 때까지 이어집니다.", poker: "모두 같은 칩으로 시작합니다. 돈이 끝날 때까지를 고르면 한 명이 남을 때까지 이어집니다.", gostop: "점당 1칩입니다. 돈이 끝날 때까지를 고르면 100칩씩 들고 시작해 누군가 다 잃으면 끝납니다." }[game] + " 내 지갑의 칩은 바뀌지 않습니다."));
  if (!lobby.open) lobby.showModal();
}
function padUrl() {
  const url = new URL("tv-pad.html", location.href);
  url.search = url.hash = "";
  url.searchParams.set("room", room.id);
  if (TvRoom.local) url.searchParams.set("emulator", TvRoom.emulator);
  return url.href;
}
async function createRoom(plan) {
  status("방을 만드는 중…");
  document.querySelectorAll("#tvLobby button").forEach((b) => { b.disabled = true; });
  try {
    const id = await TvRoom.create("cards:" + game, plan.phones);
    room = { id, names: [], revision: 0, started: false, ...plan };
    waitScreen();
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
  try {
    await TvRoom.watch(saved.id, (r) => {
      if (first) {
        first = false;
        if (!r?.state || !r.views) { status("이어 할 대국을 찾지 못했습니다."); return; }
        room = { ...saved, phones: saved.order.length, revision: r.revision, started: false };
        s = JSON.parse(r.state);
        begin(true);
        return;
      }
      if (room?.id === saved.id) onRoom(r);
    }, lost);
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
  for (const i of range(room.phones)) list.append(el("li", room.names[i] ? "joined" : "", (room.names[i] || "기다리는 중") + (game === "tichu" ? " · " + (room.order[i] % 2 ? "주황" : "파랑") + " 팀" : "")));
  const keys = [];
  if (joined && joined < room.phones) keys.push(button(joined + "명으로 시작", () => { room.phones = joined; room.names = room.names.slice(0, joined); begin(false); }));
  keys.push(button("취소", () => { TvRoom.drop(room.id); room = null; setup(); }));
  join("폰으로 참가하세요", [el("p", "", "폰 카메라로 QR 코드를 찍고 이름을 적으면 됩니다."), list, el("p", "", joined + " / " + room.phones + "대 · 다 모이면 바로 시작합니다.")], keys);
}
function showQR() {
  join("폰 다시 연결", [el("p", "", "같은 폰으로 다시 찍으면 원래 자리로 돌아갑니다.")], [button("닫기", () => $("tvLobby").close())]);
}
$("tvLobby").addEventListener("cancel", (e) => { if (!room?.started) e.preventDefault(); });

let opening;
if (spec) {
  opening = openTable(game, { home: spec.home, title: spec.name }, { name: nameOf, fast });
  opening.catch((e) => notice(e.message + " 새로고침해 주세요."));
  document.title = spec.name + " · TV 모드";
  setup();
} else {
  const list = el("div", "keys");
  for (const [id, x] of Object.entries(T.games)) list.append(button(x.name, () => { location.search = "?game=" + id; }));
  $("tvLobby").replaceChildren(el("h2", "", "TV 모드로 할 게임"), list);
  $("tvLobby").showModal();
}
if (TvRoom.local) window.cardTvQA = { get state() { return s; }, get room() { return room; } };
