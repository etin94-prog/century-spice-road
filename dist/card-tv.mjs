// The popular card games in TV mode: this page is the shared screen. It takes no seat, runs the game and the computer
// players, shows only what everyone at the table may see, and sends each phone (tv-pad.html) its own hand and choices
// through tv-room.js. The rules, the phones' views and all wording about a move come from card-tv-rules.mjs.
import * as T from "./card-tv-rules.mjs?v=1";
import { month, score } from "./gostop-engine.mjs?v=eight-rooms-1";
import { unlock, sound, throwSound } from "./gostop-sound.mjs";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search), game = T.games[params.get("game")] ? params.get("game") : null;
const spec = T.games[game], saveKey = "card-tv-room:" + game;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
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
let room = null, s = null, timer, publishing = false, again = false, seen = new Set(), said = "", statusLine;
const status = (text) => { if (statusLine) statusLine.textContent = text; };
const phoneOf = (seat) => room.order.indexOf(seat);
const ais = () => range(s.n).filter((i) => phoneOf(i) < 0);
const nameOf = (seat) => (phoneOf(seat) >= 0 ? room.names[phoneOf(seat)] : "AI " + (ais().indexOf(seat) + 1));

// ---- Shared screen --------------------------------------------------------------------------------------------------
// A card new to the table since the last picture lands with a short motion; each place keeps its own memory.
let now;
const fresh = (place, c) => { const key = place + ":" + c; now.add(key); return seen.size && !seen.has(key) ? " in" : ""; };
const special = ["雀", "犬", "鳳", "龍"], specialName = ["마작", "개", "봉황", "용"];
function card(c, place = "") {
  if (c == null) return '<span class="card back" role="img" aria-label="뒷면"></span>';
  const cls = place ? fresh(place, c) : "";
  if (c >= 52) return '<span class="card sp s' + c + cls + '"><b>' + special[c - 52] + "</b><small>" + specialName[c - 52] + "</small></span>";
  const suit = Math.floor(c / 13);
  return '<span class="card' + (suit % 2 ? " red" : "") + cls + '"><b>' + T.rankWord((c % 13) + 1) + "</b><i>" + "♠♥♣♦"[suit] + "</i></span>";
}
const cards = (list, place) => list.map((c) => card(c, place)).join("");
const hwatu = (c, cls = "") => c == null ? '<span class="hw back" role="img" aria-label="뒷면"></span>' : '<img class="hw ' + cls + '" src="' + (c < 0 ? "art/worldwide/hwatu-classic/57.webp" : c >= 48 ? "art/worldwide/hwatu-classic/" + (c === 50 ? 48 : c) + ".webp" : "rh-hwatu-korean/" + c + ".webp?v=sheet-1") + '" alt="' + (c < 0 ? "뒤집기" : month(c) ? month(c) + "월" : "보너스") + '">';
const backs = (n) => '<span class="fan">' + '<span class="card back"></span>'.repeat(Math.min(n, 14)) + "</span>";

const felt = {
  poker(g) {
    const pot = g.players.reduce((n, p) => n + p.paid, 0);
    return "<h2>" + (g.phase === "result" ? (g.showdown ? "쇼다운" : "핸드 종료") : Poker.streets[g.street]) + '</h2><div class="row big">' + cards(g.board, "board") + '<span class="slot"></span>'.repeat(5 - g.board.length) + '</div><p class="money">팟 ' + pot + "칩" + (g.phase === "bet" && g.price ? " · 현재 베팅 " + g.price : "") + "</p>";
  },
  blackjack(g) {
    if (g.phase === "bet") return "<h2>베팅 시간</h2><p class='money'>폰에서 이번 판에 걸 칩을 고르세요</p>";
    const open = !g.holeDown, v = Blackjack.score(open ? g.dealer : g.dealer.slice(0, 1));
    return "<h2>딜러 " + (v.soft && v.total < 21 ? "소프트 " : "") + v.total + '</h2><div class="row big">' + g.dealer.map((c, i) => (i === 1 && !open ? card(null) : card(c, "dealer" + i))).join("") + "</div>";
  },
  hula(g) {
    const top = g.discard.at(-1);
    return '<div class="row piles"><figure><span class="card back pile"></span><figcaption>더미 ' + g.deck.length + "장</figcaption></figure><figure>" + (top === undefined ? '<span class="slot"></span>' : card(top, "discard")) + "<figcaption>버린 카드</figcaption></figure></div><div class='melds'>" +
      (g.groups.map((m) => '<div class="meld"><small>' + esc(nameOf(m.owner)) + '</small><div class="row">' + cards(m.cards.slice().sort((a, b) => a - b), "meld") + "</div></div>").join("") || "<p class='money'>아직 등록한 조합이 없습니다</p>") + "</div>";
  },
  tichu(g) {
    const wish = g.wish ? '<p class="wish">소원 ' + T.rankWord(g.wish) + "</p>" : "";
    if (g.phase === "grand") return "<h2>처음 8장</h2><p class='money'>그랜드 티츄를 선언할지 차례로 정합니다</p>";
    if (g.phase === "exchange") return "<h2>카드 교환</h2><p class='money'>세 사람에게 한 장씩 건넬 카드를 차례로 고릅니다</p>";
    if (g.phase === "result") return "<h2>라운드 결과</h2><p class='money'>" + teamName(0) + " " + signed(g.delta[0]) + " · " + teamName(1) + " " + signed(g.delta[1]) + "</p>";
    if (!g.top) return "<h2>" + esc(nameOf(g.turn)) + " 선</h2>" + wish;
    return "<h2>" + esc(nameOf(g.leader)) + " · " + Tichu.labels[g.top.type] + '</h2><div class="row big">' + cards(g.top.cards, "top") + "</div>" + wish + "<p class='money'>쌓인 점수 " + Tichu.points(g.pile) + "점</p>";
  },
  gostop(g) {
    if (g.phase === "lead") return "<h2>선 고르기</h2><p class='money'>가장 높은 월을 뒤집은 사람이 먼저 냅니다</p><div class='lead'>" + g.draw.map((c, i) => {
      const k = g.picks.indexOf(i);
      return "<figure>" + hwatu(k < 0 ? null : c) + "<figcaption>" + (k < 0 ? i + 1 + "번" : esc(nameOf(k)) + " " + month(c) + "월") + "</figcaption></figure>";
    }).join("") + "</div>";
    const placed = g.events.filter((e) => e.c != null), took = g.events.find((e) => e.take);
    const strip = placed.length ? '<div class="strip">' + placed.map((e) => "<span>" + (e.from === "hand" ? "낸 패" : "뒤집은 패") + hwatu(e.c) + "</span>").join("") + (took ? "<span>먹은 패" + took.take.map((c) => hwatu(c)).join("") + "</span>" : "") + "</div>" : "";
    return '<div class="field">' + g.board.map((pile) => (pile.length ? '<div class="stack" style="--n:' + pile.length + '">' + pile.map((c) => hwatu(c, fresh("field", c))).join("") + "<small>" + month(pile[0]) + "월</small></div>" : "")).join("") +
      '<div class="stack deck">' + hwatu(g.phase === "pick" ? g.flip : null) + "<small>" + (g.phase === "pick" ? "뒤집은 패" : "더미 " + g.deck.length) + "</small></div></div>" + strip;
  },
};
const signed = (n) => (n > 0 ? "+" : "") + n;
const teamName = (t) => esc(nameOf(t)) + "·" + esc(nameOf(t + 2));
const seat = {
  poker(g, i) {
    const p = g.players[i], open = g.phase === "result" && g.showdown && !p.fold;
    return { cls: p.fold ? "out" : "", tag: g.button === i ? "D" : "", body: '<div class="row">' + (p.fold ? "" : open ? cards(p.cards) : p.cards.map(() => card(null)).join("")) + "</div>", line: p.chips + "칩" + (p.bet && g.phase === "bet" ? " · 베팅 " + p.bet : "") + (p.fold ? (p.cards.length ? " · 폴드" : " · 쉬는 중") : open && g.board.length ? " · " + Poker.evaluate([...p.cards, ...g.board]).category : p.last ? " · " + p.last : "") };
  },
  blackjack(g, i) {
    const p = g.seats?.[i], bet = g.phase === "bet";
    if (!p || bet) return { body: "", line: (p?.chips ?? 500) + "칩" + (s.bets[i] ? " · 베팅 " + s.bets[i] + "칩" : "") };
    return { body: p.hands.map((h, k) => '<div class="hand' + (g.phase === "play" && g.active === i && g.index === k ? " on" : "") + '"><div class="row">' + cards(h.cards, "s" + i + k) + "</div><b>" + Blackjack.score(h.cards).total + (h.result ? " · " + h.result : "") + "</b><small>" + h.bet + "칩</small></div>").join(""), line: p.chips + "칩" };
  },
  hula(g, i) {
    const p = g.players[i], end = g.phase === "result";
    return { body: '<div class="row">' + (end ? cards(p.cards.slice().sort((a, b) => a - b)) : backs(p.cards.length)) + "</div>", line: end ? "남은 패 " + Hula.points(p.cards) + "점" : p.cards.length + "장 · " + (p.open ? "등록함" : "미등록") };
  },
  tichu(g, i) {
    const p = g.p[i], at = g.order.indexOf(i);
    return { cls: "team" + (i % 2), tag: p.call ? (p.call > 100 ? "그랜드" : "티츄") : "", body: '<div class="row">' + (at >= 0 ? "<b class='place'>" + (at + 1) + "등</b>" : backs(p.hand.length)) + "</div>", line: p.hand.length + "장 · " + (i % 2 ? "주황 팀" : "파랑 팀") + (g.passed.includes(i) ? " · 패스" : "") };
  },
  gostop(g, i) {
    const p = g.players[i], v = score(p);
    if (g.phase === "lead") return { body: "", line: "" };
    return { cls: "wide", tag: g.lead === i ? "선" : "", body: '<div class="won">' + v.groups.map((list, k) => "<div><small>" + ["광", "열", "띠", "피"][k] + " " + [v.b, v.a, v.r, v.pi][k] + "</small><span>" + list.map((c) => hwatu(c)).join("") + "</span></div>").join("") + "</div>", line: "<b>" + v.points + "점</b> · 손패 " + p.hand.length + "장" + (p.go ? " · " + p.go + "고" : "") + (p.shake ? " · 흔들기 ×" + 2 ** p.shake : "") + (p.bust ? " · " + p.bust + "뻑" : "") + (v.labels.length ? " · " + v.labels.join(" ") : "") };
  },
};
function render() {
  const g = s.g, at = s.queue.length ? -1 : T.actor(s), won = T.winners(s), totals = T.standing(s);
  now = new Set();
  $("round").textContent = game === "tichu" ? g.round + "라운드" + (s.hold.target ? " · " + s.hold.target + "점 먼저" : "") : T.roundOf(s) + " / " + s.hold.rounds + "판";
  $("turn").textContent = T.turnWord(s, nameOf);
  let html = felt[game](g);
  if (s.scores) html = "<h2>최종 순위</h2><ol class='ranks'>" + T.finalRanks(s).map((r) => "<li" + (r.rank === 1 ? " class='first'" : "") + "><b>" + r.rank + "위</b> " + esc(nameOf(r.i)) + "<span>" + T.scoreWord(s, r.score) + "</span></li>").join("") + "</ol>" + (game === "poker" || game === "blackjack" ? '<div class="small">' + html + "</div>" : "");
  else if (T.waiting(s)) html = '<p class="result">' + esc(T.roundTitle(s, nameOf)) + "</p>" + html;
  $("felt").innerHTML = html;
  $("seats").innerHTML = range(s.n).map((i) => {
    const x = seat[game](g, i);
    return '<article class="seat ' + (x.cls || "") + (i === at ? " turn" : "") + (won.includes(i) ? " win" : "") + '"><header><b>' + esc(nameOf(i)) + "</b>" + (x.tag ? "<i>" + x.tag + "</i>" : "") + "<strong>" + T.scoreWord(s, totals[i]) + "</strong></header>" + x.body + "<p>" + x.line + "</p></article>";
  }).join("");
  $("log").replaceChildren(...s.log.slice(0, 3).map((x) => el("li", "", nameOf(x.i) + " · " + T.names(x.text, nameOf))));
  seen = now;
  bar();
  announce();
}
// One sound for each new move, and big words for the moments the whole room should notice.
function announce() {
  const mark = s.round + ":" + s.steps;
  if (mark === said) return;
  const first = !said;
  said = mark;
  if (first) return;
  if (s.scores || T.waiting(s)) sound(s.scores || T.winners(s).length ? "win" : "lose");
  else if (s.call) sound(/고$/.test(s.call.text) ? "go" : "combo");
  else if (game === "gostop") s.g.events.filter((e) => e.sound).forEach((e, k) => setTimeout(() => throwSound(e.sound), k * 180));
  else sound(/베팅|콜|레이즈|베트/.test(s.log[0]?.text || "") ? "coin" : "flip");
  if (!s.call) return;
  const box = $("call"), text = el("div", "", nameOf(s.call.i));
  text.append(el("strong", "", s.call.text));
  box.replaceChildren(text);
}
document.addEventListener("pointerdown", () => unlock(80));
document.addEventListener("keydown", () => unlock(80));

// ---- Game flow ------------------------------------------------------------------------------------------------------
const pause = () => {
  if (TvRoom.local && params.has("fast")) return 15;
  if (s.queue.length) return 350;
  // GoStop's move is a throw, a flip and a capture at once: leave time to read it.
  return GameSpeed.ms(game === "gostop" ? 1300 : 700);
};
function changed() {
  render();
  publish(true);
  clearTimeout(timer);
  const at = T.actor(s);
  if (at < 0 || phoneOf(at) >= 0) return;
  timer = setTimeout(() => take(T.auto(s, room.level)), pause());
}
function take(action) {
  const after = T.apply(s, action);
  if (!after) return false;
  s = after;
  changed();
  return true;
}
function forward() {
  $("call").replaceChildren();
  if (s.scores) begin(false);
  else if (T.waiting(s) && T.next(s)) changed();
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
  if (T.actor(s) < 0) return a === "next" || a === "again" ? forward() : publish();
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
function begin(resumed) {
  room.started = true;
  room.order = room.order.slice(0, room.phones);
  if (!resumed) s = T.create(game, { ...room.opts, seed: crypto.getRandomValues(new Uint32Array(1))[0] });
  seen = new Set();
  said = "";
  $("call").replaceChildren();
  if ($("lobby").open) $("lobby").close();
  document.body.dataset.game = game;
  document.body.dataset.n = s.n;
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
  document.body.append(e);
  toast = setTimeout(() => e.remove(), 6000);
}
function bar() {
  const at = T.actor(s), keys = [];
  if (at < 0) keys.push(button(s.scores ? "한 번 더" : "다음 판", forward, "main"));
  // For a phone that has gone away: the computer plays this one choice.
  else if (phoneOf(at) >= 0) keys.push(button("AI가 대신 두기", () => { if (T.actor(s) === at) take(T.auto(s, "Medium")); }));
  keys.push(button("QR 다시 보기", showQR), button("전체화면", () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())), button("끝내기", quit));
  $("bar").replaceChildren(...keys);
}
function quit() {
  if (!s.scores && !confirm("대국을 끝낼까요? 모든 폰의 게임이 멈춥니다.")) return;
  TvRoom.drop(room.id);
  clearTimeout(timer);
  try { localStorage.removeItem(saveKey); } catch {}
  room = null;
  setup();
}
function select(options, value) {
  const e = el("select");
  for (const [v, text] of options) e.add(new Option(text, v));
  if (value != null) e.value = value;
  return e;
}
function setup() {
  const lobby = $("lobby"), max = Math.min(4, Math.max(...spec.totals));
  const phones = select(range(max).map((i) => [i + 1, i + 1 + "대"]), Math.min(2, max)), total = el("select");
  const team = select([["with", "같은 팀"], ["against", "상대 팀"]]), length = select(spec.length[1], game === "tichu" ? 500 : 5);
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
  lobby.replaceChildren(el("h2", "", spec.name + " · TV 모드"),
    el("p", "", "이 화면을 TV에 띄우세요. 패와 선택은 각자 폰에서 합니다. 폰은 같은 와이파이가 아니어도 됩니다."),
    field("참가할 폰", phones), field("전체 인원", total), teamField, ...(game === "poker" ? [field("베팅", betting)] : []),
    field(spec.length[0], length), field("AI 수준", level), row, statusLine);
  if (game === "poker" || game === "blackjack" || game === "gostop") statusLine.before(el("p", "soft", "TV 방 전용 칩으로 겨룹니다. 내 지갑의 칩은 바뀌지 않습니다."));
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
  document.querySelectorAll("#lobby button").forEach((b) => { b.disabled = true; });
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
  $("lobby").replaceChildren(grid);
  if (!$("lobby").open) $("lobby").showModal();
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
  join("폰 다시 연결", [el("p", "", "같은 폰으로 다시 찍으면 원래 자리로 돌아갑니다.")], [button("닫기", () => $("lobby").close())]);
}
$("lobby").addEventListener("cancel", (e) => { if (!room?.started) e.preventDefault(); });

if (spec) {
  $("name").textContent = spec.name;
  document.title = spec.name + " · TV 모드";
  setup();
} else {
  const list = el("div", "keys");
  for (const [id, x] of Object.entries(T.games)) list.append(button(x.name, () => { location.search = "?game=" + id; }));
  $("lobby").replaceChildren(el("h2", "", "TV 모드로 할 게임"), list);
  $("lobby").showModal();
}
if (TvRoom.local) window.cardTvQA = { get state() { return s; }, get room() { return room; } };
