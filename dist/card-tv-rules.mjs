// The popular card games at a TV table, without any screen: one session shape for all five, what each phone may see
// and do, and the public words for what just happened. Poker, hula, Tichu and blackjack run on the friend-room rules
// (friends-engine.js, with its hold option so a result stays on the TV until someone asks for the next deal); GoStop
// runs on its own engine. card-tv.mjs draws the shared screen from the same session and must only show public parts.
import { start, drawLead, play, choices, score, month, kind, ai, mission } from "./gostop-engine.mjs?v=eight-rooms-1";

const rounds = [[5, "5판"], [10, "10판"], [20, "20판"]], broke = [0, "돈이 끝날 때까지"];
export const games = {
  blackjack: { name: "블랙잭", totals: [2, 3, 4], length: ["판 수", [broke, ...rounds]], home: "blackjack.html" },
  poker: { name: "텍사스 홀덤", totals: [2, 3, 4], length: ["판 수", [broke, ...rounds]], home: "card-table.html?game=poker" },
  hula: { name: "훌라", totals: [2, 3, 4], length: ["판 수", [...rounds, [0, "그만할 때까지"]]], home: "card-table.html?game=hula" },
  gostop: { name: "고스톱", totals: [2, 3], length: ["판 수", [broke, [3, "3판"], [5, "5판"], [10, "10판"]]], home: "gostop.html" },
  tichu: { name: "티츄", totals: [4], length: ["승부", [[0, "한 라운드"], [500, "500점 먼저"], [1000, "1,000점 먼저"]]], home: "tichu.html" },
};
// GoStop to the last chip: everyone sits down with this many (one point is one chip).
const BANK = 100;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const special = ["마작", "개", "봉황", "용"];
export const rankWord = (n) => ({ 1: "A", 11: "J", 12: "Q", 13: "K", 14: "A" })[n] || String(n);
export const cardWord = (c) => (c >= 52 ? special[c - 52] : ["♠", "♥", "♣", "♦"][Math.floor(c / 13)] + rankWord((c % 13) + 1));
const words = (cards) => cards.map(cardWord).join(" ");
const kinds = ["광", "열끗", "띠", "피"];

// game: a key of games. length: rounds, or Tichu's target score. noLimit: poker only.
export function create(game, { n, seed, length, noLimit = false }) {
  if (!games[game]?.totals.includes(n)) throw Error("잘못된 인원입니다");
  const base = game === "gostop"
    ? { id: game, n, seed, round: 1, steps: 0, queue: [], hold: { rounds: length }, totals: Array(n).fill(0), g: drawLead(seed, n, 1, Array(n).fill(length ? 1e9 : BANK)) }
    : FriendRules.start(game === "poker" && noLimit ? "nl" : game, n, seed, 1, game === "tichu" ? { target: length } : { rounds: length });
  base.log = [];
  return base;
}
const ended = (s) => s.g.phase === "result" || s.g.phase === "end";
export const waiting = (s) => ended(s) && !s.scores;
export const roundOf = (s) => (s.id === "gostop" ? s.round : s.id === "blackjack" && s.g.phase === "bet" ? s.g.round + 1 : s.g.round);
export function actor(s) {
  if (s.id !== "gostop") return FriendRules.actor(s);
  return ended(s) ? -1 : s.g.turn;
}
export function auto(s, level) {
  return s.id === "gostop" ? ai(s.g, level) : FriendRules.auto(s, level);
}
export function next(s) {
  if (!waiting(s)) return false;
  s.log = [];
  if (s.id !== "gostop") return FriendRules.next(s);
  const g = s.g;
  s.round++;
  s.steps++;
  s.g = start((s.seed + Math.imul(s.round, 2654435761)) >>> 0, s.n, 1, g.winner < 0 ? g.lead : g.winner, g.winner < 0, s.totals.map((t) => (s.hold.rounds ? 1e9 : BANK + t)));
  if (s.g.phase === "end") closeGostop(s);
  return true;
}
function closeGostop(s) {
  s.g.players.forEach((p, i) => { s.totals[i] += p.delta; });
  if (s.hold.rounds ? s.round >= s.hold.rounds : s.totals.some((t) => BANK + t <= 0)) s.scores = s.totals.slice();
}
// Plays a choice of the seat whose turn it is. Returns the new session, or null when the rules refuse it; the session
// given is never changed, so a malformed request from a phone cannot damage the table.
export function apply(session, a) {
  try {
    const s = structuredClone(session), i = actor(s);
    if (i < 0) return null;
    let note;
    if (s.id === "gostop") {
      if (typeof a !== "string") return null;
      const lead = s.g.phase === "lead";
      s.g = play(s.g, a);
      s.steps++;
      note = gostopNote(s, i, lead);
      if (ended(s)) closeGostop(s);
    } else {
      const act = s.id === "tichu" && a?.c ? tichuMove(s, i, a) : a, quiet = s.queue.length && a === "skip", before = session.g;
      if (act == null || !FriendRules.apply(s, act)) return null;
      note = quiet ? null : describe(s, before, i, act);
    }
    if (note) s.log = [{ i, ...note }, ...s.log].slice(0, 6);
    s.call = note?.call ? { i, text: note.call, at: s.steps } : null;
    return s;
  } catch {
    return null;
  }
}
// A Tichu play from a phone is short ({c: cards, t: type, h: high, w: wish}) because a request holds 128 characters.
function tichuMove(s, i, a) {
  if (!Array.isArray(a.c)) return null;
  const m = Tichu.legal(s.g, i).find((m) => m.type === a.t && m.high === a.h && m.cards.length === a.c.length && m.cards.every((c) => a.c.includes(c)));
  return m ? { ...m, wish: a.w || 0 } : null;
}
function gostopNote(s, i, lead) {
  const g = s.g, call = [...g.log].reverse().find((x) => /^(쪽|따닥|판쓸이|뻑|자뻑 회수|폭탄|수류탄|총통|바닥 총통|3뻑|스톱|\d+고)$/.test(x));
  if (lead) return { text: "선 고르기" };
  return { text: g.log.filter((x) => !/부담/.test(x)).join(" · ") || "패를 냈습니다", call };
}
function describe(s, before, i, a) {
  const g = s.g;
  if (s.id === "poker") {
    const act = a.act || a, p = g.players[i], all = !p.chips && act !== "fold";
    if (act === "fold") return { text: "폴드" };
    const paid = p.paid - before.players[i].paid;
    if (all) return { text: "올인 " + paid + "칩", call: "올인!" };
    return { text: act === "check" ? "체크" : act === "call" ? "콜 " + paid + "칩" : (before.price ? "레이즈 " : "베트 ") + g.price + "칩" };
  }
  if (s.id === "blackjack") {
    if (typeof a === "number") return { text: a + "칩 베팅" };
    const text = { hit: "히트", stand: "스탠드", double: "더블", split: "스플릿", insure: "보험 가입", decline: "보험 패스" }[a];
    return { text, call: a === "double" || a === "split" ? text + "!" : undefined };
  }
  if (s.id === "hula") {
    if (g.phase === "result" && g.reason === "훌라") return { text: "훌라", call: "훌라!" };
    if (a.kind === "draw") return { text: "한 장 받기" };
    if (a.kind === "stop") return { text: "스톱", call: "스톱!" };
    if (a.kind === "thanks") return { text: "땡큐 " + words([...a.cards, before.discard.at(-1)]), call: "땡큐!" };
    return { text: { meld: "등록 ", attach: "붙이기 ", discard: "버림 " }[a.kind] + words(a.cards) };
  }
  if (a === "grand") return { text: "그랜드 티츄 선언", call: "그랜드 티츄!" };
  if (a === "small") return { text: "스몰 티츄 선언", call: "티츄!" };
  if (a === "skip") return { text: "그랜드 선언 안 함" };
  if (a === "pass") return { text: "패스" };
  if (Array.isArray(a)) return { text: "교환할 카드를 골랐습니다" };
  if (typeof a === "number") return { text: "용 트릭을 넘겼습니다" };
  return {
    text: Tichu.labels[a.type] + (a.type === "dog" ? "" : " " + words(a.cards)) + (a.wish ? " · 소원 " + rankWord(a.wish) : ""),
    call: a.type === "bomb" ? "폭탄!" : undefined,
  };
}
// Stops a table that has no last round (or stops early): the scores as they stand become final.
export function finish(s) {
  if (waiting(s)) s.scores = standing(s).slice();
}
// Chips in front of a seat; null for the games that are not played for chips.
export function chipsOf(s, i) {
  if (s.id === "poker") return s.g.players[i].chips;
  if (s.id === "blackjack") return s.g.seats?.[i].chips ?? 500;
  return s.id === "gostop" && !s.hold.rounds ? BANK + s.totals[i] : null;
}
export const lengthWord = (s) => (s.id === "tichu" ? (s.hold.target ? s.hold.target + "점 먼저" : "한 라운드") : s.hold.rounds ? roundOf(s) + " / " + s.hold.rounds + "판" : roundOf(s) + "판 · " + (s.id === "hula" ? "그만할 때까지" : "돈이 끝날 때까지"));
// Scores as the table counts them now: chips won or lost, hula rounds won, Tichu team points.
export function standing(s) {
  const g = s.g;
  if (s.id === "poker") return g.players.map((p) => p.chips - p.buyin);
  if (s.id === "blackjack") return range(s.n).map((i) => (g.seats ? g.seats[i].chips - 500 * (1 + (g.seats[i].refill || 0)) : 0));
  if (s.id === "hula") return g.players.map((p) => p.wins);
  if (s.id === "tichu") return range(4).map((i) => g.totals[i % 2]);
  return s.totals;
}
export const scoreWord = (s, v) => (s.id === "hula" ? v + "승" : s.id === "tichu" ? v + "점" : (v > 0 ? "+" : "") + v.toLocaleString("ko-KR") + "칩");
// Seats that won the round on the table.
export function winners(s) {
  const g = s.g;
  if (!ended(s)) return [];
  if (s.id === "gostop") return g.winner < 0 ? [] : [g.winner];
  if (s.id === "hula") return g.winners;
  if (s.id === "tichu") return range(4).filter((i) => g.delta[i % 2] > g.delta[1 - (i % 2)]);
  if (s.id === "blackjack") return range(s.n).filter((i) => g.seats[i].chips > g.seats[i].before);
  return [...new Set(g.report.filter((r) => r.n).map((r) => r.id))].filter((i) => won(g, i) > g.players[i].paid);
}
const won = (g, i) => g.report.reduce((n, r) => n + (r.id === i ? r.n : 0), 0);
// One public line per seat about the finished round.
export function roundLines(s, who) {
  const g = s.g;
  return range(s.n).map((i) => {
    if (s.id === "poker") {
      const p = g.players[i], n = won(g, i) - p.paid;
      return who(i) + " · " + (n > 0 ? "+" : "") + n + "칩" + (p.fold ? " · 폴드" : g.showdown ? " · " + Poker.evaluate([...p.cards, ...g.board]).category : "");
    }
    if (s.id === "blackjack") {
      const p = g.seats[i], n = p.chips - p.before;
      return who(i) + " · " + p.hands.map((h) => h.result).join(" / ") + " · " + (n > 0 ? "+" : "") + n + "칩";
    }
    if (s.id === "hula") return who(i) + " · 남은 패 " + Hula.points(g.players[i].cards) + "점" + (g.winners.includes(i) ? " · 승리" : "");
    if (s.id === "tichu") return who(i) + " · " + (g.order.includes(i) ? g.order.indexOf(i) + 1 + "등" : "남음") + (g.p[i].call ? " · 티츄 " + (g.order[0] === i ? "성공" : "실패") : "") + " · 팀 " + (g.delta[i % 2] > 0 ? "+" : "") + g.delta[i % 2] + "점";
    const d = g.players[i].delta;
    return who(i) + " · " + score(g.players[i]).points + "점 · " + (d > 0 ? "+" : "") + d + "칩";
  });
}
export function roundTitle(s, who) {
  const w = winners(s), g = s.g;
  if (s.id === "tichu") return g.delta[0] === g.delta[1] ? "무승부" : w.map(who).join(" · ") + " 팀 승리";
  if (!w.length) return s.id === "gostop" ? "나가리 · 다음 판 2배" : s.id === "blackjack" ? "딜러 승리" : "무승부";
  return w.map(who).join(" · ") + (s.id === "hula" ? " " + g.reason : "") + " 승리";
}
export function finalRanks(s) {
  return range(s.n).map((i) => ({ i, score: s.scores[i], rank: 1 + s.scores.filter((v) => v > s.scores[i]).length })).sort((a, b) => a.rank - b.rank || a.i - b.i);
}
// Whose turn it is, in words everyone may read. A seat asked out of turn (땡큐, a bomb) is not named: that alone would
// tell the table what it holds.
export function turnWord(s, who) {
  if (s.scores) return "대국 종료";
  if (ended(s)) return "판 종료";
  if (s.queue.length) return s.id === "hula" ? "땡큐 확인 중" : "폭탄 확인 중";
  return who(actor(s)) + " 차례";
}

// ---- Phones ---------------------------------------------------------------------------------------------------------
// What the phone of one seat shows. who(i) names a seat for this viewer. host: this phone may ask for the next deal.
export function phoneView(s, seat, who, host) {
  const g = s.g, mine = actor(s) === seat, view = { kind: "cards", mine, turn: turnWord(s, who), prompt: "", hand: [], deck: s.id === "gostop" ? "hwatu" : "std", moves: [], info: [] };
  const move = (a, label, group = "선택", extra) => view.moves.push({ a, label, group, ...extra });
  if (mine) view.turn = s.queue.length ? (s.id === "hula" ? "땡큐 할까요?" : "폭탄 낼까요?") : "내 차례";
  view.chips = chipsOf(s, seat);
  view.round = lengthWord(s);
  view.info.push({ label: "점수", items: standing(s).map((v, i) => who(i) + " " + scoreWord(s, v)) });
  phone[s.id](s, g, seat, mine, view, move, who);
  if (!mine && !ended(s)) view.prompt ||= "TV를 보며 기다려 주세요.";
  if (ended(s)) {
    view.prompt = "";
    const w = winners(s), best = s.scores && Math.max(...s.scores), final = !!s.scores;
    const ranks = final && finalRanks(s);
    view.over = {
      title: final ? "최종 " + ranks.find((r) => r.i === seat).rank + "위" : roundTitle(s, who),
      win: final ? s.scores[seat] === best : w.includes(seat),
      lines: final ? ranks.map((r) => r.rank + "위 " + who(r.i) + " · " + scoreWord(s, r.score)) : roundLines(s, who),
      final,
    };
    view.select = null;
    if (host) {
      view.mine = true;
      view.moves = [{ a: final ? "again" : "next", label: final ? "같은 멤버로 한 번 더" : "다음 판", group: "진행", main: true }];
      if (!final && !s.hold.rounds && s.id !== "tichu") move("stop", "여기까지 하고 순위 보기", "진행");
    } else view.moves = [];
    view.turn = final ? "대국 종료" : "판 종료";
  }
  view.log = s.log.slice(0, 4).map((x) => who(x.i) + " · " + names(x.text, who));
  return view;
}
// The GoStop engine numbers seats ("2번 부담 …"); readers get names.
export const names = (text, who) => text.replace(/([1-3])번/g, (_, k) => who(k - 1));

const phone = {
  poker(s, g, seat, mine, view, move) {
    const p = g.players[seat];
    view.hand = p.cards;
    const all = g.players.reduce((n, q) => n + q.paid, 0);
    view.stake = p.paid;
    view.table = { label: (g.phase === "result" ? (g.showdown ? "쇼다운" : "핸드 종료") : Poker.streets[g.street]) + " · 팟 " + all + "칩", cards: g.board, slots: 5 };
    view.info.push({ label: "내 칩", items: [p.chips + "칩", "팟 " + g.players.reduce((n, q) => n + q.paid, 0) + "칩"] });
    if (p.fold) view.prompt = p.cards.length ? "이번 판은 접었습니다." : "칩이 없어 쉬는 중입니다.";
    else if (g.board.length) view.prompt = "내 족보 · " + Poker.evaluate([...p.cards, ...g.board]).category;
    if (!mine) return;
    const acts = Poker.actions(g), owe = Math.min(p.chips, g.price - p.bet);
    for (const a of acts) {
      if (a === "raise" && g.noLimit) {
        const r = Poker.raiseRange(g), pot = g.players.reduce((n, q) => n + q.paid, 0) + g.price - p.bet;
        const to = (share) => Math.min(r.max, Math.max(r.min, 5 * Math.round((g.price + pot * share) / 5)));
        view.range = { min: r.min, max: r.max, act: g.price ? "레이즈" : "베트", presets: [["최소", r.min], ["½ 팟", to(0.5)], ["팟", to(1)], ["올인", r.max]] };
      } else move(a, { fold: "폴드", check: "체크", call: owe === p.chips ? "올인 콜 " + owe : "콜 " + owe, raise: (g.price ? "레이즈" : "베트") + " +" + Poker.unit(g) }[a], "베팅", { lead: a === "check" || a === "call" });
    }
    view.moves.sort((a, b) => (a.a === "fold") - (b.a === "fold"));
  },
  blackjack(s, g, seat, mine, view, move) {
    const p = g.seats?.[seat], chips = p?.chips ?? 500, playing = mine && g.phase === "play";
    const out = g.phase !== "bet" ? p && !p.hands.length : !s.hold.rounds && chips < 2;
    view.stake = g.phase === "bet" ? s.bets[seat] || 0 : p?.hands.reduce((n, h) => n + h.bet, 0) || 0;
    // The rules take the money when the cards are dealt; the player has already put the chips down.
    if (g.phase === "bet" && !mine) view.chips = chips - view.stake;
    if (g.phase !== "bet" && g.dealer.length) {
      const v = Blackjack.score(g.holeDown ? g.dealer.slice(0, 1) : g.dealer);
      // The cards lie on the TV. The phone names the totals only and keeps its room for the keys.
      view.brief = { dealer: (v.soft && v.total < 21 ? "소프트 " : "") + v.total, hands: p.hands.map((h, i) => { const own = Blackjack.score(h.cards); return { total: own.total, soft: own.soft && own.total < 21, bet: h.bet, result: h.result || "", on: playing && i === g.index }; }) };
    }
    // Every card nobody has seen yet, one digit per card. The dealer's covered card counts among them: a missing card
    // would give it away.
    const left = Array(52).fill(g.shoe.length || g.round ? 0 : 6);
    for (const c of g.shoe) left[c]++;
    if (g.holeDown && g.dealer.length > 1) left[g.dealer[1]]++;
    view.shoe = { left: left.join(""), cut: g.shoe.length || g.round ? Blackjack.remainingToCut(g) : Blackjack.shoeSize - Blackjack.defaultCut };
    // A stake can be laid aside for the next time this seat is asked; the phone keeps it and sends it then.
    if (!out && !s.scores) view.plan = { min: 2, max: 2 * Math.floor((g.phase === "bet" || g.phase === "result" ? chips - (g.phase === "bet" ? view.stake : 0) : chips + view.stake) / 2), last: p?.stake || 10 };
    if (out) view.prompt = "칩을 모두 잃어 쉬는 중입니다. TV에서 끝까지 지켜봐 주세요.";
    else if (g.phase !== "bet" && p) {
      if (p.hands.length > 1 && playing) view.prompt = "손패 " + (g.index + 1) + " / " + p.hands.length;
    }
    view.info.push({ label: "내 칩", items: [view.chips + "칩"] });
    if (!mine) return;
    if (g.phase === "bet") {
      const max = 2 * Math.floor(chips / 2);
      view.prompt = "이번 판에 걸 칩을 고르세요. 지금 " + chips + "칩입니다.";
      view.bet = { min: 2, max, last: Math.min(max, p?.stake || 10) };
    } else if (g.phase === "insurance") {
      view.prompt = "딜러 카드가 A입니다. 보험을 들까요?";
      move("decline", "보험 패스");
      if (chips >= p.stake / 2) move("insure", "보험 " + p.stake / 2 + "칩");
    } else for (const a of Blackjack.actions(g)) move(a, { hit: "히트", stand: "스탠드", double: "더블", split: "스플릿", surrender: "서렌더" }[a], "베팅", { lead: a === "hit" });
  },
  hula(s, g, seat, mine, view, move, who) {
    const p = g.players[seat], top = g.discard.at(-1);
    view.hand = p.cards.slice().sort((a, b) => a - b);
    view.table = { label: "버린 카드 · 더미 " + g.deck.length + "장", cards: top === undefined ? [] : [top], slots: 1 };
    view.info.push({ label: "내 손패 합계", items: [Hula.points(p.cards) + "점", p.open ? "등록함" : "미등록"] });
    // Only the seat whose turn it is may arrange, but everyone may sort out a plan by tapping cards.
    if (g.phase !== "result") view.select = { game: "hula", on: mine && g.phase === "arrange", open: p.open, groups: g.groups.map((m) => ({ cards: m.cards, label: who(m.owner) + " " + words(m.cards.slice().sort((a, b) => a - b)) })) };
    if (!mine) return;
    if (g.phase === "arrange") { view.prompt = "등록하거나 붙인 뒤 한 장을 골라 버리세요."; return; }
    view.prompt = "버린 카드 " + (top === undefined ? "없음" : cardWord(top));
    if (!s.queue.length) {
      move({ kind: "draw" }, "한 장 받기");
      if (Hula.canStop(g)) move({ kind: "stop" }, "스톱 · " + Hula.points(p.cards) + "점");
    }
    for (const m of Hula.thanks(g, seat)) move({ kind: "thanks", cards: m.filter((c) => c !== top) }, "땡큐 " + words(m), "땡큐");
    if (s.queue.length) move("skip", "넘기기");
  },
  tichu(s, g, seat, mine, view, move, who) {
    const p = g.p[seat];
    view.hand = p.hand.slice().sort((a, b) => Tichu.rank(a) - Tichu.rank(b) || a - b);
    view.info.push({ label: "우리 팀", items: [who(seat), who((seat + 2) % 4)] });
    if (p.received.length && !p.played) view.info.push({ label: "받은 카드", items: p.received.map((x) => who(x.from) + " " + cardWord(x.c)), secret: true });
    if (g.phase === "play" && g.top) view.table = { label: who(g.leader) + " · " + Tichu.labels[g.top.type] + (g.wish ? " · 소원 " + rankWord(g.wish) : ""), cards: g.top.cards };
    if (p.call) view.info.push({ label: "선언", items: ["티츄 " + p.call] });
    if (g.phase === "play") {
      view.select = { game: "tichu", on: mine, turn: !s.queue.length, top: g.top, wish: g.wish };
      if (g.top) view.prompt = "받을 패 · " + who(g.leader) + " " + Tichu.labels[g.top.type] + " " + words(g.top.cards) + (g.wish ? " · 소원 " + rankWord(g.wish) : "");
      else if (mine) view.prompt = "선입니다. 낼 카드를 고르세요." + (g.wish ? " · 소원 " + rankWord(g.wish) : "");
    }
    if (g.phase === "exchange" && s.exchange.length <= seat) {
      view.select = { game: "exchange", on: mine, to: [1, 2, 3].map((d) => who((seat + d) % 4) + (d === 2 ? " (우리 팀)" : "")) };
      view.prompt = "한 장씩 줄 카드 세 장을 순서대로 고르세요.";
    }
    if (!mine) return;
    if (g.phase === "grand") {
      view.prompt = "처음 8장입니다. 가장 먼저 손을 비울 자신이 있으면 선언하세요(±200점).";
      move("skip", "6장 더 받기");
      move("grand", "그랜드 티츄 선언");
    }
    if (g.phase === "dragon") {
      view.prompt = "용으로 딴 트릭을 줄 상대를 고르세요.";
      for (const d of [1, 3]) move((seat + d) % 4, who((seat + d) % 4) + "에게 주기");
    }
    if (g.phase === "play") {
      if (s.queue.length) move("skip", "넘기기");
      else if (g.top && !Tichu.required(g, seat)) move("pass", "패스");
    }
    if (!p.played && !p.call && ["exchange", "play"].includes(g.phase)) move("small", "스몰 티츄 선언 (±100점)", "선언");
  },
  gostop(s, g, seat, mine, view, move) {
    const p = g.players[seat], v = score(p);
    if (g.phase === "lead") {
      if (mine) {
        view.prompt = "뒤집을 패를 고르세요. 가장 높은 월이 먼저 냅니다.";
        for (const a of choices(g)) move(a, Number(a.slice(4)) + 1 + "번", "선 고르기");
      }
      return;
    }
    view.hand = p.hand.slice().sort((a, b) => month(a) - month(b) || a - b);
    view.info.push({ label: "내 점수", items: [v.points + "점", "광 " + v.b, "열 " + v.a, "띠 " + v.r, "피 " + v.pi] });
    view.table = { label: "바닥 · 더미 " + g.deck.length + "장", cards: g.board.flat() };
    if (mission(g)) view.info.push({ label: "미션 ×2", items: [mission(g).label] });
    // Months lying on the table are marked, so a player looks for them at once.
    view.marks = view.hand.filter((c) => month(c) && g.board.some((b) => b.length && month(b[0]) === month(c)));
    view.select = { game: "hwatu", on: false, options: {} };
    if (!mine) return;
    const legal = choices(g);
    if (g.phase === "play") {
      view.prompt = "낼 패를 누르거나 위로 끌어 놓으세요. 점이 있는 패는 짝이 있습니다.";
      view.select = { game: "hwatu", on: true, options: gostopOptions(g, legal) };
    } else if (g.phase === "pick") {
      view.prompt = "뒤집은 " + month(g.flip) + "월과 맞출 바닥 패를 누르세요.";
      view.table.flip = g.flip;
      for (const a of legal) move(a, kinds[kind(g.board[a][0], p)], "먹을 패", { img: g.board[a][0], on: g.board[a] });
    } else {
      view.prompt = { go: v.points + "점입니다. 스톱하면 정산하고, 고를 하면 계속합니다.", cup: "국진을 어디에 넣을까요?", four: "같은 월 네 장, 총통입니다." }[g.phase];
      for (const a of legal) move(a, { go: p.go + 1 + "고!", stop: "스톱", animal: "열끗으로", pi: "쌍피로", win: "총통으로 승리", hold: "들고 치기" }[a]);
    }
  },
};
// The ways to play each card of the hand. Empty places are all alike, so only the first is offered.
function gostopOptions(g, legal) {
  const options = {};
  for (const a of legal) {
    const [c, slot, flag] = a.split(":"), list = (options[c] ??= []), pile = slot === undefined ? null : g.board[slot];
    if (!pile) list.push({ a, label: +c < 0 ? "더미만 뒤집기" : "보너스 쓰기" });
    else if (flag === "bomb") list.push({ a, label: "폭탄" });
    else if (pile.length) list.push({ a, label: month(+c) + "월 먹기", img: pile[0], on: pile });
    else {
      const label = flag === "shake" ? "흔들고 내기 ×2" : +c < 0 ? "더미만 뒤집기" : "바닥에 내기";
      if (!list.some((x) => x.label === label)) list.push({ a, label });
    }
  }
  return options;
}
