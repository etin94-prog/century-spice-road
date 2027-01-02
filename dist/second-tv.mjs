// TV mode for the Second hidden-hand duels (3-14) and the open two-player boards (15-32). The PC runs the same-device pair table (second-duo.js) with no
// curtain: the TV shows only what both players know, and each phone (tv-pad.html) gets its own seat's cards and, on
// its turn, the buttons. Rooms and phones go through tv-room.js, the same as the popular board tables.
import { view, scene, moves as pairMoves, prompt as pairPrompt, seatText } from "./second-duo.js?v=ladder-1";
import { instruction, isCard, legal, faces } from "./second-engine.js?v=p6";
import { standIn } from "./second-away.mjs?v=1";
import { keepAwake, awayKeys, awayText, awayStyles } from "./tv-away.mjs?v=1";

const supported = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
  // Open boards (step 6): the board is on the TV; a phone picks its squares on a grid, one part of the move at a time.
  15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]);
const params = new URLSearchParams(location.search);
const saveKey = "second-tv-room";
let hooks = null, room = null, keys = null, ticker = 0, publishing = false, again = false, lastSent = "";
const label = ["1P", "2P"];

// One seat's table: the state seen from that chair (second-duo view), whoever's turn it is.
function seated(s, seat) {
  const t = structuredClone(s);
  t.turn = seat;
  return t;
}
// Card names are written from the holder's side ("내 이마", "상대 패 A"). Name them by seat so two sides can be compared.
const absolute = (name, seat) => String(name || "")
  .replace(/(^|[\s·(])(내|나)(?=$|[\s·)])/g, "$1" + label[seat])
  .replace(/상대/g, label[1 - seat]);
// 기억 포커 marks the squares this seat has picked: those marks are secret until the reveal.
const unmarked = (name) => name.replace(/ (?:나|상대)(?= |$)/g, "");
function sideList(s, seat) {
  const t = seated(s, seat);
  return scene(t).map((c) => ({ ...c, name: absolute(s.memory ? unmarked(c.name) : c.name, seat) }));
}
// What the TV may show: a card both seats see with the same value, and the face-down cards of either side.
export function tableScene(s) {
  if (s.end || s.phase === "reveal" || s.phase === "memorize") return scene(seated(s, 0));
  // 흑과 백: the first tile's colour is open once it is down; the numbers never are.
  if (s.id === 9) return [0, 1].map((i) => ({ name: label[i] + " 패", value: s.pair.picks[i] === undefined ? (s.turn === i ? "고르는 중" : "대기") : s.pair.picks[i] % 2 ? "백" : "흑" }));
  const sides = [sideList(s, 0), sideList(s, 1)];
  const count = (list) => {
    const m = new Map();
    for (const c of list) { const k = c.name + "|" + c.value; m.set(k, (m.get(k) || 0) + 1); }
    return m;
  };
  const [a, b] = sides.map(count), out = [], used = new Map();
  for (const c of [...sides[0], ...sides[1]]) {
    const k = c.name + "|" + c.value;
    const allowed = c.value === "?" ? Math.max(a.get(k) || 0, b.get(k) || 0) : Math.min(a.get(k) || 0, b.get(k) || 0);
    if ((used.get(k) || 0) >= allowed) continue;
    used.set(k, (used.get(k) || 0) + 1);
    out.push({ ...c, key: null });
  }
  return out;
}
const nameOf = (i) => room?.names?.[i] || label[i];
const say = (text, seat) => String(text || "")
  .replace(/1P/g, seat === 0 ? "나" : nameOf(0))
  .replace(/2P/g, seat === 1 ? "나" : nameOf(1));
function verdict(s) {
  if (!s.end) return "";
  if (s.end === "무승부") return "무승부";
  return nameOf(s.end === "승리" ? 0 : 1) + " 승리";
}
// Who presses next: the seat to move, and in a reveal or a memorising pause the seat whose turn it is.
// No curtain at a TV table: each phone is already private.
const open = (s) => { if (s?.pair) s.pair.veil = false; return s; };
const actor = (s) => (s.end ? -1 : s.turn);
function seatMoves(s, seat) {
  if (s.end || s.turn !== seat) return [];
  if (!isCard(s.id)) return boardSteps(s);
  return pairMoves(s).filter((m) => m.key !== "ready");
}
// ---- Open boards (15-32) ------------------------------------------------------------------------------------------------
// A move key is a path ("c31/c32/c33", "c0/한 개"). The phone picks one part at a time; the parts picked so far stay on
// the PC (room.prefix) and the next view offers the parts that can follow. A square "c12" is named like the TV's board
// (A1 at the top left, s.n squares a row); 심 삼각형 names its lines (A—B) and the heaps their takes.
const BACK = "← 다시 고르기";
const squareName = (s, k) => String.fromCharCode(65 + (k % s.n)) + (1 + Math.floor(k / s.n));
function partLabel(s, part, m, single) {
  const cell = /^c(\d+)$/.exec(part);
  if (cell && s.id !== 30 && s.n) return squareName(s, Number(cell[1]));
  return single ? String(m.label) : part;
}
function boardSteps(s) {
  const prefix = room?.prefix || [], out = [], seen = new Set();
  for (const m of legal(s)) {
    const parts = String(m.key).split("/");
    if (!prefix.every((p, i) => parts[i] === p) || parts.length <= prefix.length) continue;
    const part = parts[prefix.length];
    if (seen.has(part)) continue;
    seen.add(part);
    out.push({ part, label: partLabel(s, part, m, parts.length === 1), group: "고르기" });
  }
  if (prefix.length) out.push({ part: null, label: BACK, group: "다시" });
  return out;
}
// What stands on each square, for the phone's grid (the TV shows the same board).
function boardCells(s) {
  if (s.id === 30 || !s.n || !Array.isArray(s.b)) return null;
  const cells = {};
  faces(s).forEach((f, k) => { if (f?.text) cells[squareName(s, k)] = String(f.text); });
  return cells;
}
// The page's own words for the second player where the engine's prompt is written for the first (second-ui paint).
function boardPrompt(s) {
  const depth = (room?.prefix || []).length;
  if (s.turn && s.id === 21) return depth ? "도미노의 끝 칸을 고르세요" : "가로 도미노를 놓으세요";
  if (s.turn && s.id === 26) return depth ? "놓을 돌 모양을 고르세요" : "다섯 돌의 줄을 막으세요";
  const picked = (room?.prefix || []).map((p) => partLabel(s, p, { label: p }, false));
  return String(instruction(s, depth, room?.prefix || [])) + (picked.length ? " (고른 것: " + picked.join(" → ") + ")" : "");
}
// Boards the phone cannot draw in the TV's shape (a row of 12, three boards side by side): the phone folds them, and
// says how its rows match the TV.
const shapeNote = {
  19: " · 윗줄이 TV 왼쪽부터 1~6번, 아랫줄이 7~12번",
  20: " · 윗줄이 TV 왼쪽부터 1~6번, 아랫줄이 7~12번",
  28: " · 윗줄이 TV 왼쪽부터 1~6칸, 아랫줄이 7~12칸",
  27: " · 1~3줄 왼쪽 판, 4~6줄 가운데 판, 7~9줄 오른쪽 판",
};
function boardView(seat, s) {
  const mine = actor(s) === seat, marks = ["●", "◆"];
  const v = {
    v: 1,
    title: hooks.name,
    seat,
    name: room.names[seat],
    rev: room.revision,
    mine,
    turn: s.end ? "대국 종료" : mine ? "내 차례" : nameOf(s.turn) + "의 차례",
    prompt: s.end ? verdict(s) : mine ? boardPrompt(s).replace(/상대/g, nameOf(1 - seat)) + (shapeNote[s.id] || "") : nameOf(s.turn) + "님이 고르는 중입니다.",
    hand: null,
    info: [{ label: "내 표시", secret: false, items: [marks[seat] + " " + (seat ? "두 번째" : "첫 번째") + " 차례"] }],
    moves: seatMoves(s, seat).map((m, i) => ({ i, label: m.label, group: m.group, l: m.label.slice(0, 60), ...(m.part === null ? { back: true } : {}) })),
    // The page names the side the engine calls "상대" the same way (second-ui paint).
    log: s.note ? [String(s.note).replace("상대가", nameOf(s.end === "승리" ? 1 : 0) + "가")] : [],
  };
  if (s.id === 29) v.info.push({ label: "점수", secret: false, items: [0, 1].map((i) => nameOf(i) + " " + s.score[i]) });
  if (s.heaps) v.info.push({ label: "더미", secret: false, items: s.heaps.map((h, i) => i + 1 + "더미 " + h + "개") });
  const cells = boardCells(s);
  if (cells) { v.cells = cells; v.size = { cols: s.n, rows: Math.ceil(s.b.length / s.n) }; }
  if (s.end) {
    const winner = s.end === "무승부" ? -1 : s.end === "승리" ? 0 : 1;
    v.over = { title: winner === seat ? "승리" : winner < 0 ? "무승부" : nameOf(winner) + " 승리", win: winner === seat,
      lines: s.id === 29 ? [0, 1].map((i) => nameOf(i) + " · " + s.score[i] + "점") : [verdict(s)] };
  }
  return v;
}
function viewFor(seat, s) {
  if (!isCard(s.id)) return boardView(seat, s);
  const t = seated(s, seat), mine = actor(s) === seat;
  const own = s.phase === "choose" && !s.end;
  const shown = scene(t).map((c) => ({ ...c, name: s.phase === "reveal" || s.end ? seatText(c.name) : absolute(c.name, seat) }));
  const cards = shown.map((c) => c.name + " " + c.value);
  const moves = seatMoves(s, seat);
  const ask = pairPrompt(t) || instruction(view(t), 0, []);
  const v = {
    v: 1,
    title: hooks.name,
    seat,
    name: room.names[seat],
    rev: room.revision,
    mine,
    turn: s.end ? "대국 종료" : mine ? "내 차례" : nameOf(s.turn) + "의 차례",
    prompt: s.end ? verdict(s) : mine ? String(ask).replace(/상대/g, nameOf(1 - seat)) : nameOf(s.turn) + "님이 고르는 중입니다.",
    art: "second",
    // faces (contract: optional, one per item): the playing card the table draws (small name, large value), see tv-pad.js.
    hand: { label: own ? "내 자리에서 보이는 카드" : "카드", items: cards.map((x) => say(x, seat)),
      faces: shown.map((c) => ({ n: say(c.name, seat), v: String(c.value ?? ""), ...(c.red ? { r: 1 } : {}) })) },
    info: [
      { label: "점수", secret: false, items: [0, 1].map((i) => nameOf(i) + " " + s.score[i]) },
      { label: "라운드", secret: false, items: [String(s.round)] },
    ],
    moves: moves.map((m, i) => ({ i, label: say(m.label, seat), group: groupOf(s, m), l: String(m.label).slice(0, 60) })),
    log: (s.ledger || []).slice(-4).reverse().map((x) => x.round + "회 " + say(seatText(x.note), seat)),
  };
  if (s.note && s.phase === "reveal") v.info.unshift({ label: "공개", secret: false, items: [say(seatText(s.note), seat)] });
  if (s.end) {
    const winner = s.end === "무승부" ? -1 : s.end === "승리" ? 0 : 1;
    v.over = { title: winner === seat ? "승리" : winner < 0 ? "무승부" : nameOf(winner) + " 승리", win: winner === seat,
      lines: [0, 1].map((i) => nameOf(i) + " · " + s.score[i] + "점") };
  }
  return v;
}
// 무거운 13 asks for a stone and a stand together (21 buttons): the phone opens them by stand.
const groupOf = (s, m) => (s.id === 13 && String(m.key).includes("/") ? String(m.key).split("/")[1] : "선택");

// The phone that must answer now: none while the computer plays for it (tv-away.mjs).
const asked = (s) => (room?.away?.has(actor(s)) ? -1 : actor(s));
async function publish(force = false) {
  if (!room?.started) return;
  if (publishing) { again = true; return; }
  const s = open(hooks.s), who = asked(s);
  const sign = JSON.stringify(s) + "|" + who + "|" + (room.prefix || []).join("/") + "|" + [...room.away].join();
  keys?.draw();
  if (!force && sign === lastSent) return;
  publishing = true;
  try {
    room.revision += 1;
    const views = { 0: viewFor(0, s), 1: viewFor(1, s) };
    if (!s.end) for (const seat of room.away) Object.assign(views[seat], { mine: false, moves: [], turn: awayText, prompt: "" });
    await TvRoom.publish(room.id, room.revision, who, views, JSON.stringify(s));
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
    localStorage.setItem(saveKey, JSON.stringify({ id: room.id, game: hooks.id, names: room.names, revision: room.revision, away: [...room.away], done: !!hooks.s.end }));
  } catch {}
}
function onRequest(request) {
  const s = open(hooks.s);
  if (!request || request.revision !== room.revision || room.handled === request.revision) return;
  room.handled = request.revision;
  let action;
  try { action = JSON.parse(request.action); } catch {}
  const list = seatMoves(s, request.seat);
  const m = request.seat === asked(s) && Number.isInteger(action?.i) ? list[action.i] : null;
  if (!m || (action.l && String(m.label).slice(0, 60) !== action.l)) { publish(true); return; }
  if (!isCard(s.id)) {
    // One part of a board move: go back, wait for the next part, or play the whole move.
    if (m.part === null) room.prefix = [];
    else {
      const path = [...(room.prefix || []), m.part], key = path.join("/");
      const whole = legal(s).find((x) => x.key === key);
      if (whole) { room.prefix = []; hooks.play(whole); }
      else room.prefix = path;
    }
    publish(true);
    return;
  }
  hooks.play(m);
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
  .tv-lobby button{font:inherit;font-size:18px;min-height:48px;padding:0 16px;border-radius:10px}
  .tv-lobby .tv-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
  .tv-lobby .tv-join{display:grid;grid-template-columns:minmax(220px,320px) 1fr;gap:24px;align-items:center}
  .tv-lobby .tv-join svg{width:100%;height:auto;background:#fff;border-radius:12px;padding:10px;box-sizing:border-box}
  .tv-lobby ol{padding-left:22px;font-size:20px}.tv-lobby li.joined{color:#9fe3b8;font-weight:700}
  .tv-lobby .tv-url{font-size:13px;opacity:.75;word-break:break-all}
  body[data-tv] #reset,body[data-tv] #undo,body[data-tv] #moves{display:none!important}
  .tv-bar{position:fixed;right:12px;bottom:12px;z-index:50;display:flex;gap:8px;align-items:center;background:#14201ce6;color:#f3ead6;padding:8px 12px;border-radius:12px;font-size:14px}
  .tv-bar button{font:inherit;min-height:36px;border-radius:8px}
  @media (max-width:640px){.tv-lobby .tv-join{grid-template-columns:1fr}}` + awayStyles;
  document.head.append(css);
}
function setupScreen() {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; } })();
  const resume = saved && saved.game === hooks.id && !saved.done ? button("하던 대국 이어 하기", () => resumeRoom(saved)) : null;
  statusLine = $("p", "tv-status");
  lobby.replaceChildren(
    $("h2", "", hooks.name + " · TV 모드"),
    $("p", "", "이 화면은 TV에 띄워 두는 테이블입니다. 두 사람 모두 아는 카드만 TV에 나옵니다."),
    $("p", "", "내 카드와 선택은 각자 폰에서 합니다. 가림막 없이 동시에 고릅니다. 폰 2대가 필요합니다."),
    $("div", "tv-row"),
    statusLine,
  );
  lobby.querySelector(".tv-row").append(
    button("TV 방 만들기", createRoom, "primary"),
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
async function createRoom() {
  status("방을 만드는 중…");
  try {
    const id = await TvRoom.create("second:" + hooks.id, 2);
    room = { id, names: [], revision: 0, started: false, away: new Set() };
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
    room = { id: saved.id, names: saved.names, revision: saved.revision, started: false, away: new Set(saved.away || []) };
    await TvRoom.watch(saved.id, (r) => {
      if (first) {
        first = false;
        if (!r?.state || !r.views) { status("이어 할 대국을 찾지 못했습니다."); room = null; return; }
        room.revision = r.revision;
        hooks.s = JSON.parse(r.state);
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
  for (let i = 0; i < 2; i++) seats.append($("li", room.names[i] ? "joined" : "", room.names[i] || "기다리는 중"));
  const text = $("div"), row = $("div", "tv-row");
  const copy = button("참가 주소 복사", async () => {
    try { await navigator.clipboard.writeText(url); copy.textContent = "복사됨"; } catch { copy.textContent = url; }
  });
  copy.dataset.url = url;
  row.append(copy, button("취소", () => { TvRoom.drop(room.id); room = null; setupScreen(); }));
  statusLine = $("p", "tv-status");
  text.append($("h2", "", "폰으로 참가하세요"), $("p", "", "폰 카메라로 QR 코드를 찍고 이름을 적으면 됩니다."), seats,
    $("p", "", room.names.filter(Boolean).length + " / 2대 · 다 모이면 바로 시작합니다."), row, $("p", "tv-url", url), statusLine);
  const grid = $("div", "tv-join");
  grid.append(CepterQR.svg(url), text);
  lobby.replaceChildren(grid);
  if (!lobby.open) lobby.showModal();
}
function onRoom(r) {
  if (!room || !r) return;
  if (!room.started) {
    const names = [0, 1].map((i) => (r.seats?.["s" + i] ? r.names?.["s" + i] || i + 1 + "번" : null));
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
  if (!resumed) hooks.s = hooks.newState();
  if (lobby.open) lobby.close();
  keepAwake();
  bar();
  hooks.render();
  publish(true);
}
function bar() {
  document.querySelector(".tv-bar")?.remove();
  const box = $("div", "tv-bar");
  keys = awayKeys({
    away: room.away,
    name: nameOf,
    waiting: () => asked(hooks.s),
    done: () => !!hooks.s.end,
    // A half-picked board move of the one who left is dropped.
    changed() { room.prefix = []; opened = performance.now(); hooks.render(); publish(true); },
  });
  // The computer plays for a seat whose player has left; an opened round stays to be read for a moment.
  clearInterval(ticker);
  let phase = "", opened = 0;
  ticker = setInterval(() => {
    const s = open(hooks.s), at = s.phase + "|" + s.round;
    if (at !== phase) { phase = at; opened = performance.now(); }
    if (!room?.started || s.end || !room.away.has(actor(s)) || performance.now() - opened < (s.phase === "reveal" ? 4200 : 900)) return;
    const m = standIn(s);
    if (m) hooks.play(m);
  }, 1100);
  box.append($("span", "", "TV 모드 · " + nameOf(0) + " 대 " + nameOf(1)),
    keys.el,
    button("QR 다시 보기", showQR),
    button("끝내기", () => {
      if (!hooks.s.end && !confirm("대국을 끝낼까요? 두 폰의 게임이 멈춥니다.")) return;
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

export const secondTv = {
  supported: (id) => supported.has(id),
  active: (id) => supported.has(id) && params.has("tv"),
  scene: (s) => tableScene(open(s)).map((c) => (room?.started ? { ...c, name: say(c.name, -1) } : c)),
  open,
  // The seat names the TV writes for 1P and 2P, once the phones have joined.
  seats: () => (room?.started ? [nameOf(0), nameOf(1)] : label),
  stage(s) {
    if (s.end) return "대국 결과 · " + verdict(s);
    if (!room?.started) return "폰 2대가 모이면 시작합니다";
    if (room.away.has(s.turn) && s.phase !== "memorize") return nameOf(s.turn) + " 자리는 AI가 대신 두는 중입니다";
    if (s.phase === "reveal") return "패 공개 · " + nameOf(s.turn) + "님이 폰에서 다음으로 넘깁니다";
    if (s.phase === "memorize") return "두 사람이 함께 기억하세요 · " + nameOf(s.turn) + "님이 폰에서 덮습니다";
    return nameOf(s.turn) + "님이 폰에서 고르는 중입니다";
  },
  note: (s) => (s.phase === "reveal" || s.end ? say(seatText(s.note), -1) : ""),
  changed: () => { queueMicrotask(() => publish()); },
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
