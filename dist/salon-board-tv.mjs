// TV mode of the popular board games, inside the game's own page (salon.html). It runs in a frame of
//   board-tv.html (?tv=1) - the shared screen: it plays every move on the original table and sits nowhere, or
//   tv-pad.html   (?pad)  - one player's phone: the own cards or pieces and the choices, nothing of the others.
// Rules are the salon engines, drawing is salon-ui.mjs; here are who may see and do what, the pace of the shared screen,
// and the phone's hand. Opened as an ordinary page this file does nothing.
import { pawn, tile } from "./salon-core.mjs";
import { newTables } from "./salon-new-data.mjs";
import { privateCards } from "./salon-private.mjs?v=1";
import { browserAction, setPace } from "./salon-room-engine.mjs?v=tv-1";
import { callSet, findSet, isSet } from "./salon-risk.mjs?v=tv-1";

const query = new URLSearchParams(location.search), game = query.get("game"), root = document.documentElement;
const framed = window.parent !== window;
const MODE = framed && query.has("tv") ? "tv" : framed && query.has("pad") ? "pad" : null;
// The old address of TV mode: the room now lives on the shared screen's own page.
if (!framed && query.has("tv") && game && game !== "go") {
  const to = new URL("board-tv.html", location.href);
  to.searchParams.set("game", "salon-" + game);
  if (query.has("emulator")) to.searchParams.set("emulator", query.get("emulator"));
  location.replace(to);
}
if (MODE) { root.dataset[MODE] = ""; root.dataset.ownTouch = ""; }
// The ordinary page rearranges itself for a phone held sideways. A TV frame is as low as one and a phone here has its
// own layout, so those rules are switched off; only salon-board-tv.css speaks about the shape of the screen.
function oneShape() {
  for (const sheet of document.styleSheets) {
    if (!sheet.href || sheet.href.includes("salon-board-tv")) continue;
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules) {
      const shape = r.media?.mediaText || "";
      if (/max-height|orientation: *landscape/.test(shape)) r.media.mediaText = "not all";
      else if (/orientation: *portrait/.test(shape)) r.media.mediaText = "all";
    }
  }
}
if (MODE) { oneShape(); addEventListener("load", oneShape); }
const tv = MODE === "tv", pad = MODE === "pad";
const family = newTables.find((t) => t[0] === game)?.[6];
const make = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const range = (n) => Array.from({ length: n }, (_, i) => i);
const speed = () => globalThis.GameSpeed?.factor ?? 1;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const seatColors = ["#2f8fd0", "#dd5145", "#e8b02f", "#9a63cf", "#3fae6c", "#e07fb0"];
const ROLLS = new Set(["stop", "worms", "comet-vault", "tea-train", "wind-pearl", "volcano-post"]);
const rolling = ROLLS.has(game);

let hooks = null, plan = null, live = false, count = 0, latest = "", choosing = false, stand = -1, thrown = null, lastBust = "";
let picks = {}, timer = 0, raceTimer = 0, quietUntil = 0, wrong = {};
const human = (p) => !!plan && p >= 0 && p < plan.phones;
const nameOf = (i) => plan?.names[i] ?? (i ? "AI " + i : "1번");
const state = () => hooks.s;
const over = () => !!hooks && !!plan && !!state()?.done;

// ---- Names ----------------------------------------------------------------------------------------------------------
// The engines call seat 0 "나" and the others "AI n": every screen reads its own seat as "나" and the others by name.
const TOKEN = /AI [1-9]|(?<![가-힣])나(?= ·|의 |$| |이)/g;
const present = (label, viewer = pad ? plan?.seat ?? 0 : -1) =>
  typeof label !== "string" ? label : label.replace(TOKEN, (token) => {
    const i = token === "나" ? 0 : Number(token.slice(3));
    return i === viewer ? "나" : nameOf(i);
  });

// ---- Who chooses ----------------------------------------------------------------------------------------------------
// In these games everybody chooses at the same time and the choices are turned over together. The engine asks one seat
// after the other; the phones may answer in any order, and an answer waits here until the engine comes to that seat.
const together = {
  six: (s) => (s.queue ? null : range(s.n).filter((p) => p >= s.p)),
  inca: (s) => (s.active || []).filter((p) => s.decisions?.[p] === undefined),
  sale: (s) => (s.buy ? null : range(s.n).filter((p) => s.offers?.[p] === undefined)),
};
if (family === "contest") together[game] = (s) => range(s.n).filter((p) => s.bids?.[p] == null);
const waitingSeats = (s) => (s.done || !together[game] ? null : together[game](s));
function legal(seat) {
  const s = state();
  if (!live || s.done || !human(seat) || game === "set" || diceBox?.keep) return null;
  const group = waitingSeats(s);
  if (!group) return s.p === seat && !choosing ? { s, v: hooks.engine(s) } : null;
  if (!group.includes(seat) || picks[seat]) return null;
  if (s.p === seat) return { s, v: hooks.engine(s) };
  const copy = structuredClone(s);
  copy.p = seat;
  return { s: copy, v: hooks.engine(copy) };
}
// Heckmeck rolls for the next player at once: until that player has thrown them, the dice are still in the hand.
const veiled = (s) => game === "worms" && !!s.roll && (pad ? !!view?.veil : thrown !== throwKey(s));
const throwKey = (s) => s.round + "/" + s.ply + "/" + s.p + "/" + (s.held?.length ?? 0) + "/" + (s.roll || []).join("");

// ---- What a seat may know ---------------------------------------------------------------------------------------------
const CUPS = "art/components/salon/gobble/gobbler-";
const SECRET = new Set(["내 패", "내 카드", "선택한 카드", "내 보유 카드"]);
// Of the state itself a phone gets only what the page draws from it, and nothing that is face down.
const OPEN = ["id", "n", "round", "done", "values", "tie", "excluded", "detail", "reason", "canvas", "pen", "lastBids", "chosen", "from",
  "grill", "stacks", "tracks", "closed", "temp", "dice", "held", "draw", "open", "buy", "rule", "take", "called", "ply", "bag", "bank", "active", "pot", "score", "money", "pick"];
const STOCK = { set: "deck", lost: "deck", six: "deck", thanks: "deck", schotten: "deck", coloretto: "deck", society: "deck", lama: "deck", red: "deck", lucky: "bag", inca: "deck" };
function openState(s, seat) {
  const out = {};
  for (const k of OPEN) if (s[k] !== undefined) out[k] = s[k];
  const pile = game === "sale" ? (s.buy ? "houses" : "checks") : STOCK[game];
  if (pile) out.stock = s[pile]?.length ?? 0;
  if (pile === "bag") delete out.bag;
  if (game === "azul") delete out.bag;
  if (game === "set") delete out.pick;
  if (s.chips) out.chips = s.chips.map((n, i) => (i === seat || s.done ? n : null));
  if (s.roll && !veiled(s)) out.roll = s.roll;
  if (s.p === seat && s.card != null) out.card = s.card;
  if (s.p === seat && s.extra) out.extra = s.extra;
  out.p = s.p;
  out.log = s.log.slice(-4);
  return structuredClone(out);
}
// No Thanks: the engine writes the chips of the player to move into the label.
const mask = (label, seat, s) => {
  if (game !== "thanks") return label;
  const m = /^(나|AI [1-9]) · 칩 /.exec(label), owner = m && (m[1] === "나" ? 0 : Number(m[1].slice(3)));
  return !m ? label : m[1] + " · 칩 " + (owner === seat || s.done ? s.chips[owner] : "비공개");
};
function viewFor(seat) {
  const real = state(), base = { plan: { names: plan.names, phones: plan.phones, total: plan.total, seat }, latest };
  const choice = legal(seat), s = choice?.s ?? real, mine = !!choice;
  if (real.done) return { ...base, mine: !seat, over: true, s: openState(real, seat), finale: standings(real) };
  const view = { ...base, mine, s: openState(s, seat), hand: privateCards(real, seat) ?? null, picked: picks[seat]?.say ?? null };
  if (game === "set") {
    const resting = (wrong[seat] ?? 0) > Date.now();
    return { ...view, mine: !real.called && !resting, cards: real.table, resting, note: notes[seat] || "", v: { groups: [], moves: [], prompt: "" } };
  }
  // The card in question is enough while its place is chosen.
  if (game === "schotten" && mine && s.card != null) view.hand = privateCards({ ...real, hands: { [seat]: [s.card] } }, seat);
  const v = choice?.v ?? hooks.engine(structuredClone(real));
  const veil = mine && veiled(s);
  view.veil = veil;
  view.v = {
    prompt: mine ? v.prompt : "",
    groups: v.groups.filter((g) => mine || !SECRET.has(g.label)).map((g) => ({ ...g, label: mask(g.label, seat, real), items: veil && g.label === "주사위" ? [] : g.items })),
    moves: mine && !veil ? v.moves.map((m) => ({ label: m.label, group: m.group, tone: m.tone, motion: m.motion })) : [],
  };
  if (!mine) view.wait = waitText(seat);
  if (diceBox?.keep && seat === diceBox.seat) view.bust = diceBox.values;
  if (rolling && view.s.dice === undefined) delete view.s.dice;
  return view;
}
function waitText(seat) {
  const s = state(), group = waitingSeats(s);
  if (diceBox?.keep) return seat === diceBox.seat ? "실패! 이번에 모은 것을 잃습니다." : "TV를 봐 주세요.";
  if (group) {
    if (game === "inca" && !s.active.includes(seat)) return "귀환했습니다. 이번 사원이 끝날 때까지 TV를 봐 주세요.";
    return picks[seat] ? "골랐습니다. 모두 고르면 TV에서 공개합니다." : "TV를 봐 주세요.";
  }
  if (s.out?.includes?.(seat) && ["lama", "coloretto", "society", "sale", "red"].includes(game)) return game === "red" ? "탈락했습니다. TV에서 끝까지 지켜봐 주세요." : "이번에는 끝났습니다. 다음 판을 기다려 주세요.";
  return nameOf(s.p) + " 차례입니다. TV를 봐 주세요.";
}

// ---- The end ----------------------------------------------------------------------------------------------------------
function standings(s) {
  const rows = s.values.map((score, i) => ({ i, score, t: s.tie?.[i] ?? 0, out: !!s.excluded?.[i], note: s.detail?.[i] || "" }))
    .sort((a, b) => a.out - b.out || b.score - a.score || b.t - a.t);
  for (const r of rows) r.rank = r.out ? 0 : 1 + rows.findIndex((x) => x.score === r.score && x.t === r.t && !x.out);
  const first = rows.filter((r) => r.rank === 1);
  // Duels end with a winner, not with points.
  const duel = s.values.every((x) => x === 0 || x === 1);
  const title = game === "thegame" ? s.reason : !first.length ? "전원 탈락" : first.length === s.n ? "무승부" : first.map((r) => nameOf(r.i)).join(", ") + (first.length > 1 ? " 공동 1위" : " 승리");
  return { title, reason: s.reason || "", duel, rows, won: game === "thegame" ? (s.values[0] ? rows.map((r) => r.i) : []) : first.map((r) => r.i) };
}
let closing = 0;
function finale(end) {
  document.getElementById("finale")?.remove();
  const box = make("section"), list = make("ol");
  box.id = "finale";
  box.setAttribute("aria-label", "대국 결과");
  box.append(make("h2", "", end.title), make("p", "", end.reason === end.title ? "" : end.reason));
  for (const r of end.rows) {
    const li = make("li", end.won.includes(r.i) ? "first" : ""), who = make("strong", "", nameOf(r.i));
    li.style.setProperty("--seat", seatColors[r.i]);
    li.append(make("b", "rank", game === "thegame" ? "" : r.out ? "탈락" : end.duel ? (r.rank === 1 ? (end.won.length > 1 ? "무" : "승") : "패") : r.rank + "위"), who);
    if (!end.duel) li.append(make("em", "", (game === "six" || game === "lama" ? "벌점 " + -r.score : r.score + "점")));
    if (r.note) li.append(make("small", "", r.note));
    list.append(li);
  }
  const mine = tv || plan.seat === 0, again = make("button", "", mine ? "같은 멤버로 한 번 더" : nameOf(0) + " 님이 다시 시작할 수 있습니다");
  again.id = "again";
  again.type = "button";
  again.disabled = !mine;
  again.onclick = () => (tv ? api.onAgain?.() : send({ again: true }));
  box.append(list, again);
  document.body.append(box);
}

// ---- The shared screen: pace -------------------------------------------------------------------------------------------
const emit = () => api.onStatus?.(status());
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
// Set by the last drawing: nothing follows before the pieces lie still.
function begin(next, saved) {
  clearTimeout(timer);
  clearTimeout(raceTimer);
  plan = next;
  picks = saved?.picks || {};
  thrown = saved?.thrown ?? null;
  choosing = false;
  stand = -1;
  latest = lastBust = "";
  wrong = {};
  notes = {};
  raceKey = "";
  quietUntil = 0;
  document.getElementById("finale")?.remove();
  clearTimeout(closing);
  diceBox = null;
  live = true;
  document.body.style.setProperty("--total", plan.total);
  hooks.level(plan.level);
  hooks.s = saved?.s || hooks.newState(plan.total);
  height = LEAST;
  api.onFit?.();
  count++;
  hooks.render();
  paintSeats();
}
const PRIVATE = (m) => family === "contest" || game === "inca" || (game === "six" && m.group === "내 카드") || (game === "sale" && m.group === "팔 건물") || (game === "schotten" && m.group === "내 카드") || (game === "society" && m.group === "추가할 지폐");
const describe = (who, m) => nameOf(who) + " · " + (PRIVATE(m) ? "골랐습니다" : present((m.group === "선택" ? "" : m.group + " · ") + m.label));
// Stages that only lift a piece are followed by the real move: they are shown, but nobody waits long for them.
const LIFT = (m) => (game === "azul" && /^(공방|중앙)/.test(m.group)) || (game === "quixo" && state().from == null) || (game === "schotten" && m.group === "내 카드") || (game === "society" && m.group === "추가할 지폐") || PRIVATE(m);
async function perform(m) {
  if (choosing || !live) return false;
  const who = state().p, s = state();
  choosing = true;
  const isRoll = rolling && /굴리기/.test(m.label);
  if (!api.fast && !isRoll) {
    const marks = PRIVATE(m) ? [] : hooks.spots(m);
    latest = describe(who, m);
    emit();
    marks.forEach((n) => n.classList.add("tv-chosen"));
    const spots = rolling && diceBox?.values ? markDice(m) : null;
    await wait(speed() * (spots ? 800 : LIFT(m) ? 260 : marks.length ? 700 : 350));
    marks.forEach((n) => n.classList.remove("tv-chosen"));
  } else latest = describe(who, m);
  choosing = false;
  if (!live || s !== state()) return false;
  count++;
  stand = -1;
  const before = { p: s.p, round: s.round };
  if (isRoll) throwDice(() => hooks.play(m, null, true), before);
  else hooks.play(m, seatBadge(who));
  api.onChange?.();
  return true;
}
const seatBadge = (i) => document.querySelector('#seats [data-piece-key="seat-' + i + '"]');
function paintSeats() {
  if (!plan) return;
  const s = state(), group = waitingSeats(s);
  document.querySelectorAll("#seats .seat").forEach((b, i) => {
    b.style.setProperty("--seat", seatColors[i]);
    const ready = !!group && !s.done && (!group.includes(i) || !!picks[i]) && !(game === "inca" && !s.active.includes(i));
    b.classList.toggle("ready", ready);
    b.classList.toggle("active", !s.done && game !== "set" && (group ? group.includes(i) && !picks[i] && human(i) : s.p === i));
    b.classList.toggle("gone", (game === "inca" && !s.active?.includes(i)) || (["lama", "red", "coloretto", "society", "sale"].includes(game) && !!s.out?.includes?.(i)));
  });
}
// Called by salon-ui.mjs at the end of every drawing on the shared screen.
function drawn(motionTime = 0) {
  if (!tv || !live) return;
  clearTimeout(timer);
  quietUntil = Math.max(quietUntil, performance.now() + motionTime);
  paintSeats();
  paintPrompt();
  emit();
  // Azul: the market keeps a line of its own, the players start below it.
  if (game === "gobble") document.querySelectorAll('#board>[data-label*="손안의 말"] .piece').forEach((n) => {
    const size = ["small", "medium", "large"]["소중대".indexOf(n.textContent.trim().at(-1))];
    if (!size) return;
    const face = make("i", "tv-cup " + size); // not a ".piece": those are given a form of their own
    face.style.setProperty("--cup", "url(" + CUPS + (n.closest("[data-label]").dataset.label.startsWith(pawn(0)) ? "p0-" : "p1-") + size[0] + ".webp)");
    n.replaceWith(face);
  });
  if (game === "azul") {
    const walls = [...document.querySelectorAll('#board>[data-label*="· 벽면"]')];
    // The floor of the player to move lies beside the middle, not as a row of its own between the boards.
    const floor = document.querySelector('#board>[data-label="바닥"]'), middle = document.querySelector('#board>[data-label="중앙"]');
    if (floor) middle ? middle.after(floor) : walls[0]?.before(floor);
    for (const i of walls.length > 3 ? [0, 2] : [0]) walls[i]?.before(make("i", "tv-break"));
  }
  room();
  follow();
  const s = state();
  if (s.done) {
    clearTimeout(closing);
    closing = setTimeout(() => { if (live && over()) finale(standings(state())); }, api.fast ? 0 : Math.max(0, quietUntil - performance.now()) + 1600 * speed());
    return;
  }
  if (game === "set") return race();
  schedule();
}
function schedule() {
  clearTimeout(timer);
  const s = state();
  if (!live || s.done || choosing) return;
  const pick = picks[s.p];
  if (human(s.p) && !pick && stand !== s.p) return;
  const rest = Math.max(0, quietUntil - performance.now());
  timer = setTimeout(step, api.fast ? 5 : rest + (pick ? 160 : 620) * speed());
}
let worker;
// Strong computer players think ahead for up to a second: beside the page, so the table never stops moving.
function think(s) {
  if (api.fast) return browserAction({ board: s, turn: s.p, players: Array(s.n).fill({ level: "Easy" }) });
  const job = { board: s, turn: s.p, players: Array(s.n).fill({ level: plan.level }) };
  return new Promise((ok) => {
    const here = () => ok(browserAction(job));
    try {
      worker ??= new Worker(new URL("./salon-ai-worker.mjs?v=1", import.meta.url), { type: "module" });
      const late = setTimeout(() => { worker.terminate(); worker = null; here(); }, 6000);
      worker.onmessage = (e) => { clearTimeout(late); ok(e.data); };
      worker.onerror = () => { clearTimeout(late); worker = null; here(); };
      worker.postMessage(job);
    } catch { here(); }
  });
}
async function step() {
  const s = state(), at = count;
  if (!live || s.done || choosing) return;
  if (veiled(s)) return throwVeiled();
  const v = hooks.engine(s), ready = picks[s.p];
  let m;
  if (ready) {
    delete picks[s.p];
    m = v.moves.find((x) => x.group === ready.group && x.label === ready.label);
  }
  if (!m) {
    const action = await think(s);
    if (!live || s !== state() || at !== count || choosing) return;
    m = v.moves[action.i] ?? v.moves[0];
  }
  perform(m);
}
function act(seat, a) {
  if (!live || !a) return false;
  if (a.set) return trySet(seat, a.set);
  if (diceBox?.busy && performance.now() < quietUntil - 300) return false;
  const choice = legal(seat);
  if (!choice) return false;
  if (a.b) return back(seat);
  if (a.roll) {
    if (veiled(choice.s)) return throwVeiled();
    const m = choice.v.moves.find((x) => /굴리기/.test(x.label));
    if (m) perform(m);
    return !!m;
  }
  if (veiled(choice.s)) return false;
  const m = choice.v.moves[a.i];
  if (!m || m.label.slice(0, 30) !== a.l) return false;
  if (waitingSeats(state())) {
    picks[seat] = { group: m.group, label: m.label, say: m.label };
    hooks.cue("chip");
    count++;
    paintSeats();
    paintPrompt();
    emit();
    api.onChange?.();
    schedule();
    return true;
  }
  perform(m);
  return true;
}
// Putting a lifted piece back.
const REVERSIBLE = { azul: "pick", quixo: "from", schotten: "card" }[game];
function back(seat) {
  const s = state();
  if (!REVERSIBLE || s.p !== seat || s[REVERSIBLE] == null) return false;
  s[REVERSIBLE] = null;
  latest = nameOf(seat) + " · 다시 고르는 중";
  count++;
  hooks.render();
  api.onChange?.();
  return true;
}
function waiting(s) {
  const group = waitingSeats(s);
  if (game === "set") return s.called ? present(pawn(s.called.p)) + "님이 세트를 찾았습니다" : "먼저 찾은 사람이 폰에서 세 장을 누르세요";
  if (group) {
    const left = group.filter((p) => human(p) && !picks[p]);
    return left.length ? "폰에서 고르는 중 · " + left.map(nameOf).join(", ") : "모두 골랐습니다";
  }
  return human(s.p) ? nameOf(s.p) + "님, 폰에서 골라 주세요" : nameOf(s.p) + "이(가) 고르는 중";
}
function paintPrompt() {
  const s = state();
  if (!plan || s.done) return;
  document.getElementById("prompt").textContent = lastBust || waiting(s);
}

// ---- Set: everybody hunts at once ----------------------------------------------------------------------------------------
let raceKey = "", raceAt = 0, notes = {};
function trySet(seat, at) {
  const s = state();
  if (game !== "set" || s.done || s.called || !human(seat) || (wrong[seat] ?? 0) > Date.now()) return false;
  const cards = Array.isArray(at) && at.length === 3 && new Set(at).size === 3 ? at.map((i) => s.table[i]) : [];
  if (cards.length !== 3 || cards.some((x) => x == null)) return false;
  count++;
  notes = {};
  if (isSet(cards)) {
    s.called = { p: seat, cards };
    s.p = seat;
    latest = nameOf(seat) + " · 세트!";
    s.log.push(pawn(seat) + " · 세트 +1");
    hooks.cue("pair");
  } else {
    s.score[seat]--;
    s.log.push(pawn(seat) + " · 세트가 아닙니다 −1");
    latest = nameOf(seat) + " · 세트가 아닙니다 −1";
    notes[seat] = "세트가 아닙니다. −1점, 3초 뒤에 다시 고를 수 있습니다.";
    const rest = api.fast ? 30 : 3000;
    wrong[seat] = Date.now() + rest;
    setTimeout(() => { if (live && s === state()) { notes[seat] = ""; count++; api.onChange?.(); } }, rest + 20);
  }
  hooks.render();
  api.onChange?.();
  return true;
}
function race() {
  clearTimeout(raceTimer);
  const s = state();
  if (!live || s.done) return;
  if (s.called) {
    timer = setTimeout(() => {
      if (!live || s !== state() || !s.called) return;
      count++;
      hooks.play(hooks.engine(s).moves[0]);
      api.onChange?.();
    }, api.fast ? 10 : 2200 * speed());
    return;
  }
  if (plan.phones >= plan.total) return;
  const key = s.table.join();
  if (key !== raceKey) {
    raceKey = key;
    const [lo, hi] = setPace[plan.level] ?? setPace.Medium;
    raceAt = Date.now() + (api.fast ? 400 : 1000 * (lo + Math.random() * (hi - lo)));
  }
  raceTimer = setTimeout(() => {
    const who = plan.phones + Math.floor(Math.random() * (plan.total - plan.phones));
    if (s !== state() || !live || !callSet(s, who)) return;
    count++;
    latest = nameOf(who) + " · 세트!";
    s.log.push(pawn(who) + " · 세트!");
    hooks.cue("pair");
    hooks.render();
    api.onChange?.();
  }, Math.max(0, raceAt - Date.now()));
}

// ---- Dice (dice-kit.js) ------------------------------------------------------------------------------------------------
// diceBox: what lies on the felt now: {values, seat, key, busy}. The felt is rebuilt by every drawing of the table.
let diceBox = null;
const DIE_MAX = tv ? 92 : 78;
const diceOf = (s) => (game === "stop" ? s.dice : game === "worms" ? (veiled(s) ? null : s.roll) : s.roll) || null;
const handSize = (s) => (game === "stop" ? 4 : game === "worms" ? 8 - (s.held?.length ?? 0) : 2);
function felt() { return document.querySelector("#board .tv-felt"); }
function paintDice() {
  if (!rolling || !plan) return;
  const s = state(), box = document.querySelector('#board [data-key="주사위"], #board [data-key="dice-tray"]') || (() => {
    const e = make("section", "boardgroup");
    e.dataset.key = "주사위";
    e.append(make("h3", "", "주사위"), make("div", "row"));
    document.getElementById("board").prepend(e);
    return e;
  })();
  box.classList.add("dice-group");
  const area = make("div", "tv-felt"), values = diceOf(s);
  box.querySelector(".row").replaceWith(area);
  if (pad && view.bust) {
    diceBox = { values: view.bust, seat: plan.seat, key: "bust" + view.bust.join("") + still };
    lay(diceBox);
  } else if (values) {
    diceBox = { values, seat: s.p, key: throwKey(s) };
    lay(diceBox);
  } else {
    diceBox = null;
    area.append(DiceKit.hand(handSize(s), s.p, (tv ? [64, 52] : innerWidth > innerHeight ? [62, 46] : [66, 58])[handSize(s) > 5 ? 1 : 0] + "px"));
  }
}
function lay(d) {
  const mine = pad && hooks.padMoves;
  return DiceKit.lay(felt(), { values: d.values, player: d.seat, key: d.key, max: DIE_MAX, wrap: !mine ? undefined : (v) => {
    const m = hooks.padMoves.find((x) => dieOf(x) === v);
    if (!m) return make("span");
    const b = make("button");
    b.type = "button";
    b.setAttribute("aria-label", v === 6 && game === "worms" ? "벌레 고르기" : v + " 고르기");
    b.onclick = () => choose(m, b);
    return b;
  } });
}
const dieOf = (m) => {
  const hit = /^(\d|벌레) (×|선택)/.exec(m.label);
  return hit ? (hit[1] === "벌레" ? 6 : Number(hit[1])) : 0;
};
function markDice(m) {
  const v = dieOf(m), box = felt();
  if (!box) return null;
  if (v) {
    DiceKit.mark(box, v);
    DiceKit.sound("chosen");
    return [...box.querySelectorAll(".chosen")];
  }
  if (game === "stop" && diceBox) { DiceKit.sound("chosen"); return [box]; }
  return null;
}
function throwVeiled() {
  const s = state();
  latest = nameOf(s.p) + " · 주사위를 굴립니다";
  count++;
  stand = stand === s.p ? s.p : -1;
  throwDice(() => { thrown = throwKey(s); }, { p: s.p, round: s.round, first: true });
  api.onChange?.();
  return true;
}
// The engine rolls first and the table shows these numbers coming to rest; only then is the rest of it drawn again, so
// nothing on it tells the result while the dice still roll.
function throwDice(run, before) {
  const hand = [...document.querySelectorAll("#board .vdHand .vd")].map((d) => d.getBoundingClientRect()), s = state();
  delete s.lastRoll;
  lastBust = "";
  run();
  const bust = !before.first && (game === "worms" ? !s.held.length : !diceOf(s));
  if (game === "worms" && !bust) thrown = throwKey(s);
  const values = (before.first ? s.roll : s.lastRoll) || [];
  if (api.fast || !values.length) { diceBox = null; return hooks.render(); }
  clearTimeout(timer);
  const ms = 1750 * speed(), box = diceBox = { values, seat: before.p, key: before.first || !bust ? throwKey(s) : "bust" + count, busy: true, keep: bust };
  if (!felt()) paintDice();
  const spots = lay(box), area = document.getElementById("board").getBoundingClientRect(), cloth = felt();
  cloth.classList.add("rolling");
  quietUntil = performance.now() + ms + 200;
  latest = nameOf(before.p) + " · 주사위 " + values.length + "개";
  emit();
  document.getElementById("prompt").textContent = nameOf(before.p) + "의 주사위가 굴러갑니다";
  DiceKit.roll({ spots, area, from: hand.length === spots.length ? hand : area, ms }).done.then(() => {
    if (diceBox !== box || !live) return;
    box.busy = false;
    cloth.classList.remove("rolling");
    quietUntil = performance.now();
    if (!bust) return hooks.render();
    // A failed roll stays on the table long enough to be believed.
    lastBust = nameOf(before.p) + " · 실패! 이번에 모은 것을 잃습니다";
    latest = nameOf(before.p) + " · 실패";
    hooks.cue("loss");
    cloth.classList.add("bust");
    document.getElementById("prompt").textContent = lastBust;
    emit();
    setTimeout(() => {
      if (diceBox !== box || !live) return;
      diceBox = null;
      lastBust = "";
      hooks.render();
      api.onChange?.();
    }, 2100 * speed());
  });
}

// ---- The shared screen: size ------------------------------------------------------------------------------------------------
// The frame is enlarged as a whole (board-tv.mjs). A table that grows past the screen asks for a taller one; it never
// shrinks again in the same game, so the pieces do not change their size back and forth.
const START = {}, LEAST = START[game] ?? 290;
let height = LEAST;
function tableFits() {
  const board = document.getElementById("board"), b = board.getBoundingClientRect(), t = 2;
  return board.scrollWidth <= board.clientWidth + 3 && ![...board.querySelectorAll(":scope>.boardgroup,.lineMap,.grid,.row")].some((n) => {
    const r = n.getBoundingClientRect();
    return r.width && (r.top < b.top - t || r.bottom > b.bottom + t || r.left < b.left - t || r.right > b.right + t);
  });
}
function room() {
  for (let i = 0; i < 40 && height < 980 && !tableFits(); i++) {
    height = Math.ceil(height * 1.04);
    api.onFit?.();
  }
}

// ---- The phone ----------------------------------------------------------------------------------------------------------------
let view = null, sending = false, lifted = null, sure = null, still = 0, landing = false, seen = "";
async function send(message, quiet) {
  if (sending || !api.send) return false;
  sending = true;
  root.dataset.sending = "";
  const done = await api.send(message, quiet);
  if (!done) {
    sending = false;
    delete root.dataset.sending;
    drop();
    hooks.render();
  }
  return done;
}
// A hand card stands for all moves it can make: which card, and what the choice then is called.
const CARD = {
  lost: (m) => (/놓기|버리기/.test(m.group) ? [m.label, m.group] : null),
  six: (m) => (m.group === "내 카드" ? [m.label, "이 카드 내기"] : null),
  sale: (m) => (m.group === "팔 건물" ? [m.label.replace("건물 ", ""), "이 건물 팔기"] : null),
  schotten: (m) => (m.group === "내 카드" ? [m.label, "경계석 고르기"] : null),
  lama: (m) => (m.group === "카드 내기" ? [m.label.replace(" 내기", ""), "이 카드 내기"] : null),
  thegame: (m) => (/더미 [↑↓]/.test(m.group) ? [m.label, m.group] : null),
  society: (m) => (m.group === "추가할 지폐" ? [m.label.slice(1), "지폐 더하기"] : null),
  red: (m) => {
    const own = / 놓기$/.test(m.group) && m.group.slice(0, -3), by = /\(([^()]+)\)$/.exec(m.label)?.[1];
    return own ? [own, m.label === "팔레트에 놓기" ? "팔레트에 놓기" : "놓고 " + m.label] : by ? [by, "놓지 않고 " + m.label.replace(/ \([^()]+\)$/, "")] : null;
  },
};
if (family === "contest") CARD[game] = (m) => [m.label.replace(" 제출", ""), "비공개로 내기"];
const cardOf = (m) => CARD[game]?.(m) ?? null;
// Lifting a card or a piece can be taken back, so the tap itself is enough.
const INSTANT = (m) => (game === "azul" && /^(공방|중앙)/.test(m.group)) || (game === "quixo" && view.s.from == null) || (game === "schotten" && m.group === "내 카드") || (game === "society" && m.group === "추가할 지폐");
// The groups of the table a phone needs for its own choice; the rest is on the shared screen.
const own = (g) => g.label.startsWith(pawn(plan.seat) + " ·");
const KEEP = {
  azul: (g) => own(g) || (view.mine && !view.s.pick && /^(공방|중앙)/.test(g.label)),
  six: (g) => !!view.mine && !view.hand?.length ? true : /열/.test(g.label) && view.v.moves.some((m) => m.group === "줄 선택"),
  sale: (g) => /매물|공개 수표/.test(g.label),
  thanks: (g) => own(g) || g.label === "경매 카드",
  schotten: (g) => view.mine && view.s.card != null && /번 돌/.test(g.label),
  coloretto: (g) => own(g) || (view.mine && /^\d열$/.test(g.label)),
  society: (g) => own(g) || (view.mine && g.label === "오늘의 경매"),
  lama: (g) => view.mine && g.label === "버림 더미",
  red: (g) => own(g) || g.label === "현재 규칙",
  worms: (g) => own(g) || (view.mine && /^(주사위|확보)/.test(g.label)),
  stop: (g) => false,
  thegame: () => false,
  inca: () => false,
  quarto: () => view.mine, quixo: () => view.mine, gobble: () => view.mine, santorini: () => view.mine,
};
const FAMILY_KEEP = {
  tiles: (g) => g.key === "plot-" + plan.seat || (view.mine && g.key === "offers"),
  routes: (g) => view.mine && g.key === "routes",
  market: (g) => g.key === "wallet-" + plan.seat || (view.mine && (g.key === "orders" || g.key === "supply")),
  dice: (g) => view.mine && (g.key === "banked-dice" || g.key === "dice-tray"),
  contest: (g) => g.key === "lot",
};
function padGroups() {
  const keep = KEEP[game] || FAMILY_KEEP[family] || own;
  return view.v.groups.filter((g) => !SECRET.has(g.label) && keep(g));
}
// One line of numbers about me, where the table names them for everybody.
function facts() {
  const s = view.s, me = plan.seat, out = [];
  if (game === "six" || game === "lama") out.push(["내 벌점", s.pen?.[me] ?? 0]);
  if (game === "sale") out.push(["내 현금", s.money?.[me]], ["받은 수표", s.bank?.[me]]);
  if (game === "thanks") out.push(["내 칩", s.chips?.[me]], ["쌓인 칩", s.pot]);
  if (game === "inca") out.push(["가방", s.bag?.[me]], ["캠프에 둔 점수", s.bank?.[me]]);
  if (game === "set") out.push(["내 점수", s.score?.[me]]);
  if (game === "society") out.push(["남은 지폐 합", (view.hand || []).reduce((t, x) => t + Number(x.v), 0)]);
  if (game === "stop") out.push(["정복한 봉우리", Object.values(s.closed || {}).filter((p) => p === me).length + " / 3"]);
  if (family === "routes" || family === "dice" || family === "contest") {
    const item = view.v.groups.find((g) => /점수$/.test(g.label))?.items[me];
    const n = /(-?\d+)점?( · 제출)?$/.exec(item?.v ?? "")?.[1];
    if (n) out.push(["내 점수", n]);
  }
  return out.filter((x) => x[1] != null);
}
function show(next) {
  const was = view;
  view = next;
  plan = next.plan;
  latest = next.latest;
  hooks.s = { log: [], ...next.s };
  sending = false;
  delete root.dataset.sending;
  live = true;
  drop();
  if (grip) {
    if (view.veil || view.v?.moves.some((m) => /굴리기/.test(m.label))) return answered();
    clearTimeout(grip.timer);
    clearTimeout(grip.late);
    grip = null;
  }
  still = next.still || 0;
  root.style.setProperty("--seat", seatColors[plan.seat]);
  if (next.over) {
    drawRest();
    finale(next.finale);
    return emit();
  }
  document.getElementById("finale")?.remove();
  document.body.dataset.stage = view.mine ? "mine" : "wait";
  if (!was || was.mine !== view.mine) window.scrollTo(0, 0);
  hooks.render();
  emit();
}
const drop = () => { lifted = sure = null; document.querySelectorAll(".pad-lifted").forEach((n) => n.classList.remove("pad-lifted")); document.getElementById("padSure")?.remove(); };
// What the page asks instead of the engine, while it draws a phone.
function padView() {
  return { prompt: view.mine ? view.v.prompt : view.wait || "", groups: padGroups(), moves: view.v.moves.filter((m) => !cardOf(m)) };
}
function index(m) { return view.v.moves.findIndex((x) => x.label === m.label && x.group === m.group); }
function commit(m) {
  const i = index(m);
  if (i < 0 || sending) return;
  document.getElementById("padSure")?.remove();
  send({ a: { i, l: m.label.slice(0, 30) } }, false);
}
// A tap on a piece lifts it and says what it will do; the key below, or the same tap again, plays it.
function choose(m, node) {
  if (sending || !view.mine) return;
  if (/굴리기/.test(m.label) && rolling) return rollNow();
  const few = view.v.moves.length <= 3 && !node?.classList.contains("piece");
  if (INSTANT(m) || few) { node?.classList.add("pad-lifted"); return commit(m); }
  if (sure && index(sure) === index(m)) return commit(m);
  drop();
  sure = m;
  node?.classList.add("pad-lifted");
  TvFeel("tap");
  ask((m.group === "선택" || m.group === "이동" ? "" : m.group + " · ") + m.label, [[dieOf(m) ? "이 눈 고르기" : "결정", m]], m.motion?.forecast);
}
function ask(title, keys, note) {
  document.getElementById("padSure")?.remove();
  const bar = make("section");
  bar.id = "padSure";
  const say = make("div", "say"), row = make("div", "keys"), no = make("button", "no", "취소");
  say.append(make("b", "", present(title)));
  if (note) say.append(make("small", "", note));
  no.type = "button";
  no.onclick = drop;
  row.dataset.n = keys.length;
  for (const [text, m] of keys) {
    const b = make("button", "yes", present(text));
    b.type = "button";
    const more = m.motion?.forecast;
    if (more && keys.length > 1) b.append(make("small", "", more));
    armed(b, () => commit(m));
    row.append(b);
  }
  bar.append(say, no, row);
  document.querySelector(".play-area").append(bar);
}
// The touch that brought a key must not press it as well.
function armed(b, run) {
  let pressed = false;
  b.onpointerdown = () => { pressed = true; };
  b.onclick = (e) => { if (!pressed && e.detail) return; run(); };
}
const TvFeel = (...a) => { if (!api.fast) try { parent.TvPadOptions?.feel(...a); } catch {} };
// The own hand, always open: playable cards can be tapped in my turn.
function drawHand(into) {
  const contest = family === "contest", hand = contest ? [...new Set(view.v.moves.map((m) => cardOf(m)?.[0]).filter(Boolean))].map((v) => tile(v)) : view.hand;
  const box = make("section", "pad-hand");
  if (!hand?.length) return;
  const options = new Map();
  view.v.moves.forEach((m) => { const c = cardOf(m); if (c) (options.get(c[0]) ?? options.set(c[0], []).get(c[0])).push([c[1], m]); });
  box.append(make("h3", "", contest ? "낼 숫자" : game === "sale" ? "내 건물 " + hand.length + "채" : game === "society" ? "내 지폐" : "내 카드 " + hand.length + "장"));
  const row = make("div", "row");
  row.style.setProperty("--cards", hand.length);
  const extra = (view.s.extra || []).map(String);
  hand.forEach((x, i) => {
    const label = String(x.v), list = view.mine && options.get(label), node = hooks.piece(x, !!list, contest);
    node.dataset.card = label;
    // A banknote is its amount; the page prints it too small for a hand held open.
    if (game === "society") node.append(make("b", "pad-sum", label));
    if (extra.includes(label)) node.classList.add("pad-paid");
    if (list) node.onclick = () => {
      if (sending) return;
      if (list.length === 1 && INSTANT(list[0][1])) { node.classList.add("pad-lifted"); TvFeel("tap"); return commit(list[0][1]); }
      if (lifted === i) { if (list.length === 1) commit(list[0][1]); else drop(); return; }
      drop();
      lifted = i;
      node.classList.add("pad-lifted");
      TvFeel("tap");
      ask(label, list, list.length === 1 ? list[0][1].motion?.forecast : "");
    };
    else if (view.mine && options.size) node.classList.add("pad-dim");
    row.append(node);
  });
  box.append(row);
  into.append(box);
}
// Called by salon-ui.mjs at the end of every drawing on a phone.
function padDrawn() {
  const board = document.getElementById("board"), actions = document.getElementById("actions");
  document.querySelectorAll(".pad-hand,.pad-facts,.pad-roll,.pad-wait").forEach((n) => n.remove());
  const line = make("section", "pad-facts");
  for (const [name, value] of facts()) { const e = make("span", "", name + " "); e.append(make("b", "", value)); line.append(e); }
  if (line.children.length) board.before(line);
  if (game === "set") drawSet(board);
  wholeGroups(board);
  const area = make("div");
  drawHand(area);
  if (area.firstChild) actions.before(area.firstChild);
  hooks.padMoves = view.v.moves;
  document.body.classList.toggle("pad-many", view.mine && actions.querySelectorAll(".move").length > 5);
  // Keys that explain themselves in a sentence (the gods of Santorini) are read line by line.
  document.body.classList.toggle("pad-long", view.mine && [...actions.querySelectorAll(".move")].filter((b) => b.textContent.trim().length > 18).length > 1);
  if (rolling && (view.mine || view.bust)) {
    paintDice();
    const roll = view.veil || view.v.moves.find((m) => /굴리기/.test(m.label));
    actions.querySelectorAll(".move").forEach((b) => { if (/굴리기/.test(b.dataset.craftLabel || "")) (b.closest(".movegroup")?.querySelectorAll(".move").length > 1 ? b : b.closest(".movegroup"))?.remove(); });
    if (roll) {
      const key = make("button", "pad-roll rollKey", "주사위 굴리기");
      key.type = "button";
      key.append(make("small", "", "꾹 눌러 흔들고, 손을 떼면 굴러갑니다"));
      key.onclick = rollNow;
      actions.prepend(key);
    }
    if (!roll && view.v.moves.some(dieOf)) felt()?.after(make("small", "pad-tip", "고를 주사위를 누르세요"));
    arrive();
  }
  if (view.mine && REVERSIBLE && view.s[REVERSIBLE] != null) {
    const b = make("button", "pad-back", "다시 고르기");
    b.type = "button";
    armed(b, () => send({ a: { b: 1 } }));
    actions.append(b);
  }
  if (!view.mine && view.picked != null) {
    const e = make("section", "pad-wait");
    e.append(make("small", "", "내가 고른 것"), make("b", "", view.picked));
    board.before(e);
  }
  fitPad();
  follow();
  const waitingFor = !view.mine && view.hand == null && !board.children.length;
  document.body.classList.toggle("pad-empty", waitingFor);
}
// The pieces grow until the page is full: a hand of two cards and a hand of eleven both use the whole phone.
function padFits() {
  const area = document.querySelector(".play-area"), board = document.getElementById("board"), keys = document.getElementById("actions");
  const wide = innerWidth > innerHeight, seen = (n) => n.getClientRects().length > 0;
    const a = area.getBoundingClientRect(), side = wide && keys.children.length ? keys.getBoundingClientRect().left : a.right;
    const bands = [".pad-facts", ".pad-wait", "#board>*,#board .lineMap,#board .grid", ".pad-hand>h3", ".pad-hand .row>*", "#actions>*"].filter((q) => !wide || !q.startsWith("#actions"))
      .map((q) => [...area.querySelectorAll(q)].filter(seen).map((n) => n.getBoundingClientRect())).filter((b) => b.length);
    // The board cuts off what stands out of it.
    const b = board.getBoundingClientRect();
    if ([...board.children].some((n) => { const r = n.getBoundingClientRect(); return r.height && (r.top < b.top - 2 || r.bottom > b.bottom + 2); })) return false;
    let edge = a.top;
    for (const b of bands) {
      if (Math.min(...b.map((r) => r.top)) < edge - 2) return false;
      if (b.some((r) => r.left < a.left - 2 || r.right > side + 2)) return false;
      edge = Math.max(...b.map((r) => r.bottom));
    }
    return edge <= a.bottom + 2 && (family === "routes" || [...board.querySelectorAll(".boardgroup,.row,.grid")].filter((e) => !e.closest(".dice-group")).every((e) => e.scrollWidth <= e.clientWidth + 8));
}
// On its side the phone has the keys in a column of their own, which the size of the board does not change.
function keysFit() {
  const foot = document.querySelector(".play-area").getBoundingClientRect().bottom + 2;
  return [...document.querySelectorAll("#actions>*")].every((n) => n.getBoundingClientRect().bottom <= foot);
}
// Every try is a layout of the whole page (about 8 ms), so the largest size that fits is looked for by halves, starting
// from the size of the last drawing, which is usually right again.
const SIZES = Array.from({ length: 28 }, (_, i) => (2.6 - i * 0.08).toFixed(2));
let sized = 0;
function fitPad() {
  const area = document.querySelector(".play-area").style, first = game === "set" ? 16 : 0, last = SIZES.length - 1;
  const fits = (i) => { area.setProperty("--z", SIZES[i]); return padFits(); };
  let low = first, high = last, i = Math.max(first, sized);
  if (fits(i)) { if (i === first || !fits(i - 1)) low = high = i; else high = i - 1; } else low = Math.min(last, i + 1);
  while (low < high) { const mid = (low + high) >> 1; if (fits(mid)) high = mid; else low = mid + 1; }
  sized = low;
  area.setProperty("--z", SIZES[low]);
}
// The drawn pieces arrive a moment after the drawing and may be larger than their place was. Only a drawing starts to
// follow: an observer reports every node it is given, so following from its own report would never end.
const grown = globalThis.ResizeObserver && new ResizeObserver(() => { if (!live) return; if (tv) room(); else if (!view?.over && !padFits()) fitPad(); });
let again = [];
function follow() {
  grown?.disconnect();
  document.querySelectorAll("#board>*,#board .row,#board .row>*,#board .grid,#board .lineMap,.pad-hand .row,.pad-hand .row>*,#actions>*").forEach((n) => grown?.observe(n));
  // Spacing that arrives late (the game's own style sheet, margins of drawn pieces) changes no size an observer reports.
  again.forEach(clearTimeout);
  again = [80, 200, 500, 1200].map((ms) => setTimeout(() => { if (!live) return; if (tv) room(); else if (!view?.over && !padFits()) fitPad(); }, ms));
}
addEventListener("resize", () => { if (pad && live && view && !view.over) fitPad(); });
const drawRest = () => { document.querySelectorAll(".pad-hand,.pad-facts,.pad-wait").forEach((n) => n.remove()); document.getElementById("board").replaceChildren(); document.getElementById("actions").replaceChildren(); document.getElementById("prompt").textContent = ""; };
// "3번 돌", "2열 받기": the whole row or stone on the phone is the key for it.
function wholeGroups(board) {
  const taken = [];
  for (const box of board.querySelectorAll(":scope > .boardgroup")) {
    const head = /^(\d+(?:번 돌|열))/.exec(box.dataset.label || "")?.[1];
    if (!head) continue;
    const m = view.v.moves.find((x) => x.label === head || x.label.startsWith(head + " ") || x.label.startsWith(head + "에 "));
    box.classList.toggle("pad-off", !m);
    if (!m) continue;
    box.classList.add("pad-target");
    box.tabIndex = 0;
    box.setAttribute("role", "button");
    box.onclick = () => choose(m, box);
    taken.push(m.label);
  }
  if (!taken.length) return;
  document.querySelectorAll("#actions .move").forEach((b) => { if (taken.some((l) => (b.dataset.craftLabel || "").endsWith(" · " + l))) b.remove(); });
  document.querySelectorAll("#actions .movegroup").forEach((g) => { if (!g.querySelector(".move")) g.remove(); });
}
// Set on a phone: the cards that lie on the table, three taps are the answer.
function drawSet(board) {
  const row = make("div", "row pad-set"), chosen = new Set();
  view.cards.forEach((x, i) => {
    const node = hooks.setCard(x);
    node.disabled = !view.mine;
    node.onclick = () => {
      if (sending) return;
      if (chosen.has(i)) chosen.delete(i); else chosen.add(i);
      node.classList.toggle("pad-lifted", chosen.has(i));
      if (chosen.size === 3) send({ a: { set: [...chosen] } });
    };
    row.append(node);
  });
  board.replaceChildren(row);
  document.getElementById("prompt").textContent = view.note || (view.s.called ? nameOf(view.s.called.p) + "님이 세트를 찾았습니다" : "세트를 찾으면 세 장을 누르세요");
}
// While the key is held the dice shake on the shared screen as well; it answers with the same view, and only then can the
// roll follow: a room takes one request at a time.
let grip = null;
function hold() {
  const mine = grip = { sent: false, open: true, end: "" };
  mine.timer = setTimeout(async () => { mine.sent = true; mine.open = false; if (!(await api.send({ shake: 1 }, true)) && grip === mine) answered(); }, 160);
}
function release(end) {
  if (!grip) return;
  clearTimeout(grip.timer);
  grip.end = end;
  if (grip.open) letGo(); else grip.late = setTimeout(answered, 2500);
}
function letGo() {
  const { end, sent, late } = grip;
  clearTimeout(late);
  grip = null;
  if (end === "roll") send({ a: { roll: 1 } }, true); else if (sent) api.send({ shake: 0 }, true);
}
function answered() { if (!grip) return; grip.open = true; if (grip.end) letGo(); }
const canRoll = () => pad && !!view?.mine && !sending && !landing && !grip?.end && (view.veil || view.v.moves.some((m) => /굴리기/.test(m.label)));
function rollNow() {
  if (!canRoll()) return;
  DiceKit.shake(document.querySelector("#board .vdHand"));
  send({ a: { roll: 1 } }, true);
}
// My own roll comes to rest here at the same time as on the shared screen.
function arrive() {
  const box = felt(), dice = box?.querySelectorAll(".vdSpot");
  const key = diceBox?.key;
  if (!dice?.length || still < 250 || api.fast || seen === key) { seen = key || seen; return; }
  seen = key;
  landing = true;
  document.body.classList.add("pad-landing");
  box.classList.add("rolling");
  const area = box.getBoundingClientRect(), mine = diceBox;
  DiceKit.roll({ spots: [...dice], area, from: area, ms: Math.min(6000, Math.max(900, still)), landed: (last) => TvFeel(last ? "commit" : "tap") }).done.then(() => {
    landing = false;
    document.body.classList.remove("pad-landing");
    if (diceBox === mine) felt()?.classList.remove("rolling");
  });
  still = 0;
}

// ---- The frame's interface ---------------------------------------------------------------------------------------------------------
function actor() {
  if (!hooks || !live || state().done) return -1;
  const s = state(), group = waitingSeats(s);
  if (game === "set") return -1;
  if (pad) return view.mine ? plan.seat : group ? -1 : s.p;
  return group ? group.find((p) => human(p) && !picks[p]) ?? s.p : s.p;
}
function status() {
  const s = hooks?.s, at = actor(), mine = pad && !!view?.mine && !over();
  const all = !!s && !over() && (game === "set" || !!waitingSeats(s));
  return {
    actor: at, over: over(), mine,
    turn: over() ? "대국 종료" : pad && game === "set" ? "세트 찾기" : mine ? (all ? "모두 고르는 중" : "내 차례") : all ? (pad ? "골랐습니다" : "모두 고르는 중") : plan ? nameOf(at) + " 차례" : "",
    round: s && (family || ["lost", "six", "sale", "society", "coloretto", "lama", "inca", "azul"].includes(game)) ? "라운드 " + s.round : "",
    latest: latest,
  };
}
const api = MODE ? (window.BoardTv = {
  mode: MODE, game: "salon", each: true, fast: query.has("fast"),
  begin, show, actor, over, status, act,
  views: () => range(plan.phones).map((seat) => {
    const v = viewFor(seat);
    // How long the dice still roll here: the phone of this turn lets its own ones stop with them.
    if (rolling && diceBox?.busy) v.still = Math.max(0, Math.round(quietUntil - performance.now() - 200));
    return v;
  }),
  moving: () => choosing || performance.now() < quietUntil || (!!over() && !document.getElementById("finale")),
  save: () => JSON.stringify({ plan, s: { s: state(), picks, thrown } }),
  refresh: () => false,
  shake(seat, on) {
    const hand = document.querySelector("#board .vdHand");
    clearTimeout(api.late);
    if (!on || api.fast || !live || !hand || state().p !== seat || choosing) return void globalThis.DiceKit?.rest();
    DiceKit.shake(hand, 0.55);
    api.late = setTimeout(() => DiceKit.rest(), 30000);
  },
  // For a phone that has gone away: the computer chooses for it once.
  auto() {
    const s = state();
    if (!live || s.done || choosing) return;
    const group = waitingSeats(s);
    if (group) {
      const seat = group.find((p) => human(p) && !picks[p]);
      if (seat == null) return;
      const { v } = legal(seat), best = v.moves.reduce((a, m) => (m.weight > a.weight ? m : a));
      picks[seat] = { group: best.group, label: best.label, say: best.label };
      count++;
      paintSeats();
      paintPrompt();
      api.onChange?.();
      return schedule();
    }
    stand = s.p;
    step();
  },
  stop() { live = false; clearTimeout(timer); clearTimeout(raceTimer); clearTimeout(closing); globalThis.DiceKit?.cut(); },
  won: (seat) => !!view?.finale?.won.includes(seat),
  unlock() {},
  sound: () => document.getElementById("cardAudioSettings").click(),
  get height() { return height; },
  get count() { return count; },
  get plan() { return plan; },
  get view() { return view; },
  // Nothing of the table, or of the phone, is outside the screen.
  get fits() { return tv ? tableFits() : padFits() && keysFit(); },
  // A phone that is asked must have something to press.
  get stuck() { return pad && !!view?.mine && !view.over && ![...document.querySelectorAll(".play-area :is(button,[role=button],.pad-target,.pad-set .piece)")].some((b) => !b.disabled && b.getClientRects().length); },
  get test() { return { legal, viewFor, waitingSeats, get picks() { return picks; }, get s() { return hooks.s; }, findSet }; },
}) : {};
if (rolling && MODE) addEventListener("load", () => {
  DiceKit.colors(seatColors.map((ink, i) => ({ ink, dots: i === 2 ? "#291a12" : "#fff5de" })));
  if (!pad) return;
  DiceKit.holdToShake(document.querySelector(".play-area"), canRoll, () => document.querySelector("#board .vdHand"), () => release("roll"), { start: hold, drop: () => release("drop") });
});
if (pad) addEventListener("load", () => { try { cardAudio.cue = () => false; cardAudio.buzz = () => {}; } catch {} });
else if (tv) addEventListener("load", () => { const music = api.unlock; api.unlock = () => { music?.(); try { cardAudio.warm?.(); } catch {} }; });

if (tv) document.querySelector(".status").append(document.getElementById("seats"));

export const boardTv = {
  tv, pad, present, waiting, padView, drawn, padDrawn, paintDice, choose,
  get seat() { return pad ? plan?.seat ?? 0 : -1; },
  get mine() { return !!view?.mine; },
  get started() { return live; },
  get rolling() { return rolling; },
  install(h) { hooks = h; },
  // The ordinary page: a button that opens the shared screen.
  offer(id, beside) {
    if (id === "go") return;
    const b = make("button", "", "TV 모드");
    b.type = "button";
    b.id = "tvMode";
    b.onclick = () => location.assign("board-tv.html?game=salon-" + id);
    beside.after(b);
  },
};
