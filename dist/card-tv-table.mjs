// The shared screen of the popular card games in TV mode. It is the original game's own page: its markup, stylesheets,
// card and chip art, card motion, sounds and music are loaded from blackjack.html, card-table.html, tichu.html or
// gostop.html as they are, so a change there shows here too. Only the seating differs: nobody sits at the screen, every
// seat is drawn alike under its phone's name, and there are no choice buttons. card-tv.mjs runs the game and calls
// paint(session, the session before, the action between them); the promise settles when the motion is over.
import * as T from "./card-tv-rules.mjs?v=2";

const $ = (id) => document.getElementById(id);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const signed = (n) => (n > 0 ? "+" : "") + n.toLocaleString("ko-KR");
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
// What the original page loads that also makes sense without a player: looks, cards, motion, sound. Left out are the
// wallet, the records, the lessons and the solo game itself.
const SCRIPTS = /^(game-speed|ww-component-art|worldwide-cards|chamber-sampler|ww-music|game-bgm|card-audio|blackjack-voice-samples|table-touch|card-motion|card-display)\.js/;
const NOT_STYLES = /^(table-header|lesson|table-notes|match-history|table-angle)\.css/;

async function loadPage(home) {
  const file = home.split("?")[0], reply = await fetch(file);
  if (!reply.ok) throw Error("게임 화면을 불러오지 못했습니다.");
  const page = new DOMParser().parseFromString(await reply.text(), "text/html"), own = $("tvStyle");
  Object.assign(document.documentElement.dataset, page.documentElement.dataset);
  await Promise.all([...page.querySelectorAll("link[rel=stylesheet]")].map((l) => l.getAttribute("href")).filter((h) => !NOT_STYLES.test(h)).map((href) => new Promise((ok) => {
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href, onload: ok, onerror: ok });
    own.before(link);
  })));
  document.body.prepend(document.adoptNode(page.querySelector("main")));
  for (const id of ["cardAudioDialog", "info"]) { const d = page.getElementById(id); if (d) document.body.append(document.adoptNode(d)); }
  // The shared scripts choose the music, the card backs and the touch material by the page's address.
  const here = location.href;
  history.replaceState(null, "", home);
  try {
    for (const src of [...page.scripts].map((x) => x.getAttribute("src") || "").filter((x) => SCRIPTS.test(x))) await new Promise((ok, bad) => {
      const tag = Object.assign(document.createElement("script"), { src, onload: ok, onerror: () => bad(Error(src + " 파일을 불러오지 못했습니다.")) });
      document.body.append(tag);
    });
  } finally {
    history.replaceState(null, "", here);
  }
}

// name(i): who sits there. fast: no waiting for motion (tests).
export async function openTable(game, { home, title }, { name, fast }) {
  if (game === "gostop") globalThis.cardTvStage = true;
  await loadPage(home);
  document.body.dataset.tv = game;
  const header = document.querySelector("main > header"), keys = document.createElement("div");
  // Hidden, not removed: the original scripts still look their buttons up.
  for (const e of [...header.children]) if (!e.matches("h1, strong, .balance, .card-screen-controls, #audio, #full")) e.hidden = true;
  keys.id = "tvKeys";
  header.append(keys);
  const round = document.createElement("span");
  round.id = "tvRound";
  if (game === "gostop") { header.querySelector("strong").after(round); return gostop(await import("./gostop.mjs?v=tv-2"), { name, fast }); }

  document.body.classList.add({ blackjack: "blackjack", poker: "poker", hula: "hula", tichu: "tichu" }[game]);
  header.querySelector("h1").textContent = title;
  header.querySelector(".balance").hidden = true;
  header.querySelector("h1").after(round);
  document.querySelector(".localSeat")?.remove();
  const felt = document.querySelector(".felt"), message = $("message") || $("msg");
  let drawn = new Map(), ranks = 0;

  const cue = (...a) => { if (!fast) cardAudio.cue(...a); };
  const wait = (ms) => (fast ? Promise.resolve() : sleep(ms));
  const face = (c) => (c >= 52 ? special(c) : card(c));
  const special = (c) => '<span class="card tSpecial s' + c + '" role="img" aria-label="' + T.cardWord(c) + '"><b>' + ["雀", "犬", "鳳", "龍"][c - 52] + "</b><small>" + T.cardWord(c) + "</small></span>";
  const back = () => card(null, false, "덮인 카드");
  const fan = (n) => { const m = Math.min(n, 14); return '<span class="fanBacks" aria-hidden="true">' + range(m).map((k) => '<span class="card back" style="--o:' + (k - (m - 1) / 2) * (m > 8 ? 0.6 : 1) + '"></span>').join("") + "</span>"; };
  const chips = (n, cap) => TvPadCards.chips(n, cap).outerHTML;
  const seatOf = (i) => felt.querySelector('[data-seat="' + i + '"]');
  const settle = (ms) => wait(ms || 0);
  // Counts and totals that change give the original's small hop.
  function bump() {
    for (const el of felt.querySelectorAll("[data-count]")) {
      const key = el.dataset.count, v = el.textContent;
      if (drawn.has(key) && drawn.get(key) !== v) el.classList.add("tableBump");
      drawn.set(key, v);
    }
  }
  function texts(s) {
    round.textContent = T.lengthWord(s);
    $("round").textContent = "ROUND " + T.roundOf(s);
    const last = s.log[0] ? name(s.log[0].i) + " · " + T.names(s.log[0].text, name) : "";
    message.textContent = s.scores ? "대국 종료 · 최종 순위" : T.waiting(s) ? T.roundTitle(s, name) : T.turnWord(s, name) + (last ? "　" + last : "");
  }
  // Seats go round the table the way they play: 0 at the near side, then left, far side, right.
  const place = (n, i) => ({ 2: ["bottom", "top"], 3: ["bottom", "left", "right"], 4: ["bottom", "left", "top", "right"] })[n][i];
  const around = (s, i, x) => '<div class="opponent ' + place(s.n, i) + (x.active ? " active" : "") + (x.win ? " winner" : "") + (x.out ? " out" : "") + '" data-seat="' + i + '"><b class="tvName"><span>' + esc(name(i)) + "</span>" + (x.tags || []).filter(Boolean).map((t) => '<i class="seatStyle">' + t + "</i>").join("") + "</b>" + x.body + "</div>";
  const money = (i, n) => '<div class="tvMoney">' + chips(n, 5) + '<strong data-count="chips' + i + '">' + n.toLocaleString("ko-KR") + "<small>칩</small></strong></div>";
  const turn = (s) => (s.queue.length ? -1 : T.actor(s));

  // ---- Blackjack ----------------------------------------------------------------------------------------------------
  let painted = new Map();
  function drawBlackjack(s, { open, dealer, hush }) {
    const g = s.g, bet = g.phase === "bet", next = new Map(), at = turn(s), won = hush ? [] : T.winners(s);
    const spread = (key, ids) => { const old = painted.get(key) || []; next.set(key, ids); return ids.map((c, i) => card(c, i >= old.length)).join(""); };
    document.body.dataset.phase = hush ? "dealer" : g.phase;
    const list = bet ? [] : dealer;
    $("dealer").innerHTML = spread("house", list.map((c, i) => (i === 1 && !open ? null : c)));
    const left = g.shoe.length || g.round ? g.shoe.length : Blackjack.shoeSize, toCut = left === Blackjack.shoeSize ? left - Blackjack.defaultCut : Blackjack.remainingToCut(g);
    $("shoePile").innerHTML = cardPile(left, "딜러 슈");
    $("shoeLeft").textContent = left + "장 남음";
    $("cutLeft").textContent = toCut ? "셔플까지 " + toCut + "장" : "다음 판 셔플";
    $("shoe").classList.toggle("cutReached", !toCut);
    const lying = bet ? 0 : g.dealer.length + g.seats.reduce((n, p) => n + p.hands.reduce((m, h) => m + h.cards.length, 0), 0);
    const gone = Math.max(0, Blackjack.shoeSize - left - lying);
    $("discard").hidden = !gone;
    $("discard").innerHTML = gone ? cardPile(gone, "버린 카드") + "<small>버린 카드</small>" : "";
    const house = Blackjack.score(open ? list : list.slice(0, 1));
    $("dealerScore").textContent = list.length ? (house.soft && house.total < 21 ? "소프트 " : "") + house.total : "";
    $("hands").innerHTML = range(s.n).map((i) => {
      const p = g.seats?.[i], stake = s.bets[i];
      // Until the dealer has shown the last card, the stacks must not tell how it ends.
      const own = hush && p.hands.length ? p.before - p.insurance - p.hands.reduce((n, h) => n + h.bet, 0) : p?.chips ?? 500;
      const body = bet
        ? '<div class="tvBet">' + (stake ? chips(stake, 6) + "<b>" + stake + "칩 베팅</b>" : own < 2 && !s.hold.rounds ? "<span>쉬는 중</span>" : "<span>" + (at === i ? "베팅 중…" : "대기") + "</span>") + "</div>"
        : p.hands.length ? p.hands.map((h, k) => {
          const v = Blackjack.score(h.cards), on = !hush && g.phase === "play" && g.active === i && g.index === k, result = hush ? "" : h.result;
          return '<div class="hand' + (on ? " selected" : "") + (["승리", "블랙잭"].includes(result) ? " winner" : "") + '"><div class="handTitle"><strong data-count="h' + i + "-" + k + '">' + (v.soft && v.total < 21 ? "<small>소프트 </small>" : "") + v.total + "<small>점</small></strong></div><div class=\"cards\">" + spread("s" + i + "-" + k, h.cards) + '</div><div class="handMeta"><span class="tvStake">' + chips(h.bet, 4) + h.bet + "칩</span>" + (result ? "<b>" + result + "</b>" : "") + "</div></div>";
        }).join("") : '<div class="tvBet"><span>쉬는 중</span></div>';
      return '<div class="tvSeat' + (at === i && !hush ? " active" : "") + (won.includes(i) ? " winner" : "") + (!bet && !p.hands.length ? " out" : "") + '" data-seat="' + i + '"><b class="tvName"><span>' + esc(name(i)) + "</span></b>" + '<div class="tvHands">' + body + "</div>" + money(i, own) + "</div>";
    }).join("");
    painted = next;
    bump();
    texts(s);
    if (hush) message.textContent = "딜러 차례";
  }
  async function blackjack(s, prev, a) {
    const g = s.g, was = prev?.g, bet = g.phase === "bet", end = g.phase === "result";
    const dealt = was?.phase === "bet" && !bet, closing = end && prev && was.phase !== "result" && !fast;
    if (bet && was?.phase === "result") {
      const old = cardMotion.capture(document.querySelectorAll("#dealer .card, .players .card"));
      painted = new Map();
      drawBlackjack(s, { dealer: [] });
      return settle(cardMotion.collect(old, $("discard"), $("shoePile").firstElementChild));
    }
    if (dealt) painted = new Map();
    const shuffled = prev && (g.shuffleCount || 0) > (was.shuffleCount || 0);
    drawBlackjack(s, closing ? { dealer: g.dealer.slice(0, 2), hush: true } : { dealer: g.dealer, open: end });
    if (!prev) return;
    if (dealt) {
      const rows = [...range(s.n).map((i) => seatOf(i).querySelector(".cards")).filter(Boolean), $("dealer")];
      if (typeof a === "number") cue("chip");
      const pause = shuffled ? cardMotion.shuffle($("shoePile").firstElementChild) : 0;
      if (shuffled) { $("shoeNotice").textContent = "6덱 다시 섞는 중"; $("shoeNotice").hidden = false; setTimeout(() => { $("shoeNotice").hidden = true; }, GameSpeed.ms(900) + pause); }
      const time = cardMotion.deal([0, 1].flatMap((k) => rows.map((r) => r.children[k]).filter(Boolean)), { from: $("shoePile"), delay: pause + 120 });
      if (g.seats.some((p) => p.hands[0] && Blackjack.score(p.hands[0].cards).total === 21)) cue("crown", { delay: time / 1000 });
      await settle(time);
    } else {
      const total = (x) => x.seats.reduce((n, p) => n + p.hands.reduce((m, h) => m + h.cards.length, 0), 0), bust = (x) => x.seats.flatMap((p) => p.hands).filter((h) => Blackjack.score(h.cards).total > 21).length;
      if (bet) cue("chip", { gain: 0.9 });
      else if (bust(g) > bust(was)) cue("miss");
      else if (a === "double") cue("chip", { count: 2 });
      else if (a === "split") cue("slide", { count: 2 });
      else if (a === "insure") cue("chip");
      else if (total(g) === total(was)) cue("knock", { gain: 0.8 });
      if (!bet && total(g) > total(was)) await settle(cardMotion.deal(document.querySelectorAll(".players .dealIn"), { from: $("shoePile") }));
    }
    if (!end) return;
    if (closing) {
      // The rules play the dealer out at once; the table shows it card by card, as the original does.
      await wait(GameSpeed.ms(450));
      drawBlackjack(s, { open: true, dealer: g.dealer.slice(0, 2), hush: true });
      cue("flick");
      cardMotion.reveal($("dealer").children[1]);
      for (let k = 3; k <= g.dealer.length; k++) {
        await wait(GameSpeed.ms(600));
        drawBlackjack(s, { open: true, dealer: g.dealer.slice(0, k), hush: true });
        cardMotion.deal($("dealer").querySelectorAll(".dealIn"), { from: $("shoePile") });
      }
      await wait(GameSpeed.ms(550));
      drawBlackjack(s, { open: true, dealer: g.dealer });
    }
    const nets = g.seats.map((p) => p.chips - p.before);
    if (nets.some((n) => n > 0)) cue("coins", { delay: 0.12 });
    if (!fast) cardAudio.result(nets.some((n) => n > 0) ? "win" : nets.some((n) => n < 0) ? "loss" : "draw");
  }

  // ---- Hold'em ------------------------------------------------------------------------------------------------------
  let raises = 0;
  function poker(s, prev, a) {
    const g = s.g, was = prev?.g, end = g.phase === "result", at = turn(s), won = T.winners(s), fresh = !prev || was.round !== g.round;
    const pot = g.players.reduce((n, p) => n + p.paid, 0);
    $("opponents").innerHTML = g.players.map((p, i) => {
      const open = end && g.showdown && !p.fold, idle = p.fold && !p.cards.length;
      return around(s, i, {
        active: at === i, win: won.includes(i), out: p.fold, tags: [g.button === i && "D", open && g.board.length && Poker.evaluate([...p.cards, ...g.board]).category],
        body: '<div class="miniCards">' + (idle ? "" : p.fold ? '<span class="tvFold">폴드</span>' : p.cards.map((c) => (open ? card(c) : back())).join("")) + "</div>" + money(i, p.chips) +
          '<div class="tvStake">' + (p.bet && !end ? chips(p.bet, 4) + p.bet + "칩" : esc(idle ? "쉬는 중" : p.fold ? "" : p.last || "")) + "</div>",
      });
    }).join("");
    $("street").textContent = end ? (g.showdown ? "쇼다운" : "핸드 종료") : Poker.streets[g.street];
    $("pot").innerHTML = chips(pot, 6) + '팟 <b data-count="pot">' + pot.toLocaleString("ko-KR") + "</b>칩";
    $("boardCards").innerHTML = cardPile(g.deck.length, "덱") + g.board.map((c) => card(c)).join("") + '<span class="slot" aria-hidden="true"></span>'.repeat(5 - g.board.length);
    bump();
    texts(s);
    const pile = $("boardCards").firstElementChild;
    if (fresh) { raises = 0; return prev || !fast ? settle(cardMotion.deal($("opponents").querySelectorAll(".card"), { from: pile, delay: cardMotion.shuffle(pile) })) : 0; }
    const act = a?.act || a, i = T.actor(prev), p = g.players[i], added = g.board.length - was.board.length, n = s.n, seat = { pan: n > 2 ? [0, -0.5, 0, 0.5][i] : 0 };
    if (g.street !== was.street) raises = 0;
    if (act === "fold") cue("slide", seat);
    else if (!p.chips) cue("chipStack", { ...seat, gain: 1.3 });
    else if (act === "raise") cue("chip", { ...seat, count: 2, pitch: Math.min(raises++, 4) * 2 });
    else cue(act === "call" ? "chip" : "knock", seat);
    let time = 0;
    if (added) time = cardMotion.deal([...$("boardCards").querySelectorAll(":scope > .card")].slice(-added), { from: pile, delay: GameSpeed.ms(160) });
    if (end && g.showdown) $("opponents").querySelectorAll(".card:not(.back)").forEach((c) => cardMotion.reveal(c));
    if (end) { cue("coins", { delay: 0.2 + time / 1000 }); if (!fast) setTimeout(() => cardAudio.result("win"), time); }
    return settle(time + (end ? GameSpeed.ms(500) : 0));
  }

  // ---- Hula ---------------------------------------------------------------------------------------------------------
  let melds = 0;
  function hula(s, prev, a) {
    const g = s.g, was = prev?.g, end = g.phase === "result", at = turn(s), won = T.winners(s), fresh = !prev || was.round !== g.round, top = g.discard.at(-1);
    $("opponents").innerHTML = g.players.map((p, i) => around(s, i, {
      active: at === i, win: won.includes(i), tags: [p.wins + "승"],
      body: '<div class="miniCards">' + (end ? p.cards.slice().sort((x, y) => x - y).map((c) => card(c)).join("") : fan(p.cards.length)) + "</div><small>" + (end ? "남은 패 " + Hula.points(p.cards) + "점" : p.cards.length + "장 · " + (p.open ? "등록함" : "미등록")) + "</small>",
    })).join("");
    $("street").textContent = end ? g.reason : s.queue.length ? "땡큐 확인 중" : name(g.turn) + (g.phase === "draw" ? " · 받기" : " · 등록 / 버리기");
    $("pot").textContent = "더미 " + g.deck.length + "장";
    const known = new Set(fresh ? [] : was.groups.flatMap((m) => m.cards));
    $("boardCards").innerHTML = '<div class="discardPile">' + (g.deck.length ? cardPile(g.deck.length, "더미") : "") + (top === undefined ? '<span class="slot" aria-hidden="true"></span>' : '<span class="discardStack' + (g.discard.length > 1 ? " deep" : "") + '">' + card(top) + "</span>") + "</div>" +
      '<div class="tvMelds">' + g.groups.map((m) => '<div class="groupCard"><small>' + esc(name(m.owner)) + '</small><div class="cards">' + m.cards.slice().sort((x, y) => CardTable.rank(x) - CardTable.rank(y)).map((c) => '<span class="tvMeld' + (known.has(c) ? "" : " new") + '">' + card(c) + "</span>").join("") + "</div></div>").join("") + "</div>";
    texts(s);
    const pile = $("boardCards").querySelector(".cardPile");
    if (fresh) { melds = 0; return settle(cardMotion.deal($("opponents").querySelectorAll(".card"), { from: pile, delay: cardMotion.shuffle(pile) })); }
    const i = T.actor(prev), kind = a?.kind, from = seatOf(i), lay = [...document.querySelectorAll(".tvMeld.new .card")];
    if (end && g.reason === "훌라") cue("crown");
    else if (kind === "draw") cue("slide");
    else if (kind === "thanks") cue("pair", { gain: 1.2 });
    else if (kind === "meld" || kind === "attach") cue(kind === "meld" ? "chime" : "line", { pitch: Math.min(melds++, 4) * 2 });
    else if (kind === "stop") cue("whistle");
    else if (kind === "discard") cue("slap");
    if (kind === "discard" || kind === "draw") melds = 0;
    if (!kind) return 0;
    if (kind === "draw") return settle(cardMotion.deal([...from.querySelectorAll(".card")].slice(-1), { from: pile, sound: false }));
    const moved = kind === "discard" ? $("boardCards").querySelectorAll(".discardStack .card") : lay;
    const time = cardMotion.deal(moved, { from, sound: false });
    if (end && !fast) setTimeout(() => cardAudio.result("win"), time);
    return settle(time + (end ? GameSpeed.ms(400) : 0));
  }

  // ---- Tichu --------------------------------------------------------------------------------------------------------
  const team = (t) => esc(name(t)) + "·" + esc(name(t + 2));
  function tichu(s, prev, a) {
    const g = s.g, was = prev?.g, end = g.phase === "result", at = turn(s), won = T.winners(s), fresh = !prev || was.round !== g.round;
    const oldTop = [...$("boardCards").querySelectorAll(".card")], old = !fresh && was.top && !g.top ? cardMotion.capture(oldTop) : [];
    $("opponents").innerHTML = g.p.map((p, i) => {
      const out = g.order.indexOf(i);
      return around(s, i, {
        active: at === i, win: won.includes(i), tags: [(i % 2 ? "주황" : "파랑") + " 팀", p.call && (p.call > 100 ? "그랜드 티츄" : "티츄")],
        body: '<div class="miniCards">' + (out >= 0 ? '<span class="tvPlace">' + (out + 1) + "등</span>" : fan(p.hand.length)) + "</div><small>" + (out >= 0 ? "손을 비웠습니다" : p.hand.length + "장" + (g.passed.includes(i) ? " · 패스" : "")) + "</small>",
      }).replace('class="opponent ', 'class="opponent team' + (i % 2) + " ");
    }).join("");
    $("street").textContent = { grand: "그랜드 티츄 선언 시간", exchange: "카드 교환", play: s.queue.length ? "폭탄 확인 중" : g.top ? name(g.leader) + " · " + Tichu.labels[g.top.type] : name(g.turn) + " 선", dragon: "용 트릭 전달", result: "라운드 정산" }[g.phase];
    $("pot").textContent = g.wish ? "소원 " + T.rankWord(g.wish) : g.top ? "쌓인 점수 " + Tichu.points(g.pile) + "점" : "";
    $("boardCards").innerHTML = end ? "<strong>" + team(0) + " " + signed(g.delta[0]) + "점　" + team(1) + " " + signed(g.delta[1]) + "점</strong>" : g.phase === "grand" ? "<p>처음 8장을 보고 차례로 정합니다</p>" : g.phase === "exchange" ? "<p>세 사람에게 한 장씩 건넬 카드를 고릅니다</p>" : g.top ? g.top.cards.map(face).join("") : "";
    $("detail").innerHTML = "<b>" + team(0) + "</b> <span data-count=\"t0\">" + g.totals[0] + "점</span>　:　<span data-count=\"t1\">" + g.totals[1] + "점</span> <b>" + team(1) + "</b>";
    bump();
    texts(s);
    if (fresh) return settle(cardMotion.deal($("opponents").querySelectorAll(".card"), { delay: cardMotion.shuffle(), sound: false }));
    const i = T.actor(prev), taker = g.p.findIndex((p, k) => p.won.length > was.p[k].won.length), type = a?.type || a?.t, cards = a?.cards || a?.c || [];
    if (a === "grand" || a === "small") cue("bell", a === "grand" ? { gain: 1.2, pitch: -3 } : {});
    else if (type === "dog") cue("silkFan");
    else if (type === "bomb") cue("thud", { gain: 1.4 });
    else if (cards.includes(55)) cue("thock", { pitch: -3 });
    else if (cards.includes(54)) cue("silkFan", { pitch: 4 });
    else if (type) cue("slap", { count: Math.min(cards.length, 4) });
    else if (a === "pass" && !prev.queue.length) cue(taker >= 0 ? "slide" : "knock", { gain: 0.8 });
    else if (Array.isArray(a) || typeof a === "number") cue("slide", { gain: 0.8 });
    let time = 0;
    if (g.phase === "play" && was.phase === "exchange") time = cardMotion.deal($("opponents").querySelectorAll(".card"), { sound: false });
    else if (type && g.top) time = cardMotion.deal($("boardCards").querySelectorAll(".card"), { from: seatOf(i), sound: false });
    if (old.length && taker >= 0) time = Math.max(time, cardMotion.collect(old, seatOf(taker)));
    if (end) {
      const caller = g.p.findIndex((p) => p.call);
      if (caller >= 0) cue(g.order[0] === caller ? "crown" : "miss");
      if (!fast) cardAudio.result("win");
    }
    return settle(time + (end ? GameSpeed.ms(400) : 0));
  }

  const draw = { blackjack, poker, hula, tichu }[game];
  return {
    keys, actions: $("controls"),
    async paint(s, prev, a) {
      if (ranks) { ranks = 0; $("tvRanks").hidden = true; }
      if (prev && (T.waiting(prev) || prev.scores)) cardAudio.stopVoice();
      document.body.dataset.n = s.n;
      await draw(s, prev, a);
      if (s.scores) { ranks = 1; await wait(GameSpeed.ms(1600)); showRanks(s, name); }
    },
    reset() { painted = new Map(); drawn = new Map(); },
  };
}

function showRanks(s, name) {
  const e = $("tvRanks"), money = s.id !== "hula" && s.id !== "tichu";
  e.innerHTML = "<h2>최종 순위</h2><ol>" + T.finalRanks(s).map((r) => "<li" + (r.rank === 1 ? ' class="first"' : "") + "><b>" + r.rank + "위</b><span>" + esc(name(r.i)) + "</span>" + (money ? TvPadCards.chips(Math.max(0, T.chipsOf(s, r.i) ?? 0), 5).outerHTML : "") + "<strong>" + T.scoreWord(s, r.score) + "</strong></li>").join("") + "</ol>";
  e.hidden = false;
}

// GoStop draws itself: its own module lays out the field, throws the cards and calls the moves; the screen only watches.
function gostop(page, { name, fast }) {
  const { tv } = page;
  return {
    keys: $("tvKeys"), actions: $("actions"),
    async paint(s, prev, a) {
      $("tvRanks").hidden = true;
      const names = range(s.n).map(name), info = { names: names.map(esc), money: s.totals.map((t, i) => (T.chipsOf(s, i) == null ? signed(t) : T.chipsOf(s, i).toLocaleString("ko-KR")) + "칩"), title: T.lengthWord(s) };
      if (prev && prev.round === s.round && a && !fast) await tv.play(prev.g, s.g, info);
      $("tvRound").textContent = info.title;
      tv.show(s.g, info);
      if (s.scores) { if (!fast) await sleep(GameSpeed.ms(1600)); showRanks(s, name); }
    },
    reset() {},
  };
}
