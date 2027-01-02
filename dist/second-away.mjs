// A TV table's seat whose player has left: the move the computer makes there. The one-player computer of the card
// tables (second-cards.js) is written for the second seat and decides inside the scoring, so the seat's choice is made
// here instead, from the same view its phone gets (view(s)): what the other seat hides is never read.
import { view, moves as pairMoves } from "./second-duo.js?v=ladder-1";
import { pokerValue } from "./second-poker-duels.js?v=ladder-1";
import { isCard, legal, computer } from "./second-engine.js?v=p6";

const sharp = (s) => Math.random() < ({ Easy: 0.28, Medium: 0.75, Hard: 0.91, Hell: 0.99 }[s.level] ?? 0.75);
const any = (list) => list[Math.floor(Math.random() * list.length)];
const worth = (card) => card % 11;

// Forehead poker: only the rival's card is known. Front and back: my two faces and the rival's front.
function stake(s, v) {
  const raised = s.pair.bet === "raised", hold = raised ? "1" : "2";
  const edge = s.id === 3 ? 5.5 - v.cards[1] : Math.max(...(s.pair.face[s.turn] === 2 ? [Math.min(v.cards[0], v.cards[2])] : [v.cards[s.pair.face[s.turn] * 2]])) - v.cards[1];
  if (!sharp(s)) return any(raised ? ["0", "1"] : ["1", "1", "2"]);
  return edge < -2.5 ? "0" : edge > 1.5 ? hold : "1";
}
// The cards it still remembers make the best hand with the open ones.
function recall(s, v) {
  const m = v.memory, first = m.picks[0], free = [...m.board.keys()].filter((i) => i !== first);
  const kept = free.sort(() => Math.random() - 0.5).slice(0, { Easy: 5, Medium: 7, Hard: 9, Hell: 11 }[s.level] ?? 7);
  let best = -1, pick = any(free);
  const value = (a, b) => pokerValue([...m.common, m.board[a], m.board[b]]).score;
  if (first !== undefined) { for (const b of kept) if (value(first, b) > best) { best = value(first, b); pick = b; } }
  else kept.forEach((a, i) => { for (const b of kept.slice(i + 1)) if (value(a, b) > best) { best = value(a, b); pick = a; } });
  return "c" + pick;
}
// Four numbers and + − ÷, once each: the order that comes nearest to 20 or to 1, then its next token.
function formulas(cards) {
  const found = { high: null, low: null }, orders = [];
  const mix = (left, done) => (left.length ? left.forEach((x, i) => mix([...left.slice(0, i), ...left.slice(i + 1)], [...done, x])) : orders.push(done));
  const numbers = (mix([0, 1, 2, 3], []), orders.splice(0)), signs = (mix(["+", "−", "÷"], []), orders.splice(0));
  for (const n of numbers) for (const o of signs) {
    let sum = 0, term = worth(cards[n[0]]), fine = true;
    o.forEach((sign, i) => {
      const x = worth(cards[n[i + 1]]);
      if (sign === "÷") { if (!x) fine = false; else term /= x; } else { sum += term; term = sign === "+" ? x : -x; }
    });
    if (!fine) continue;
    for (const [lane, target] of [["high", 20], ["low", 1]]) {
      const diff = Math.abs(sum + term - target);
      if (!found[lane] || diff < found[lane].diff) found[lane] = { diff, tokens: [n[0], o[0], n[1], o[1], n[2], o[2], n[3]].map(String) };
    }
  }
  return found;
}
function equation(s, v, keys) {
  const e = v.equation, best = formulas(e.cards);
  if (!e.lane) return best.high.diff < best.low.diff ? "high" : "low";
  const lane = e.lane === "swing" ? (e.played.high ? "low" : "high") : e.lane, want = best[lane].tokens;
  if (e.tokens.some((t, i) => String(t) !== want[i])) return "undo";
  if (e.tokens.length === 7) return keys.includes("submit") ? "submit" : "undo";
  const next = want[e.tokens.length];
  return /\d/.test(next) ? "c" + next : next;
}
// Number auctions: a share of the hand that grows with the prize.
function bid(s, v, keys) {
  if (!sharp(s)) return any(keys);
  const hand = keys.map(Number).sort((a, b) => a - b), prize = Math.abs(s.prize + (s.id === 12 ? s.carry || 0 : 0));
  const share = s.id === 9 ? 0.25 + Math.random() * 0.5 : s.id === 11 ? 0.2 + Math.random() * 0.6 : Math.min(0.95, prize / (s.id === 14 ? 5 : 10));
  return String(hand[Math.min(hand.length - 1, Math.floor(share * hand.length))]);
}
// 무거운 13: a stone on a stand that stays under 13, a high stone first; else the smallest pile to take.
function stone(s, keys) {
  const stands = ["황동", "은", "흑철"];
  const cost = (key) => {
    const [n, stand] = key.split("/"), pile = s.stacks[stands.indexOf(stand)], sum = pile.reduce((a, b) => a + b, 0) + Number(n);
    return sum >= 13 ? pile.length * 10 : -Number(n) * 0.1 + sum * 0.05;
  };
  return sharp(s) ? keys.slice().sort((a, b) => cost(a) - cost(b))[0] : any(keys);
}
// The move (an entry of the seat's own moves), or null when there is nothing to do yet.
export function standIn(s) {
  if (s.end) return null;
  if (!isCard(s.id)) return computer(s, legal(s), s.level);
  const list = pairMoves(s).filter((m) => m.key !== "ready"), keys = list.map((m) => String(m.key));
  if (!list.length) return null;
  // The sixteen cards stay open for their time: the other player is still learning them.
  if (s.phase === "memorize") return null;
  if (s.phase !== "choose") return list[0];
  const v = view(s), [a, b, c] = v.cards;
  let key;
  if (s.id === 4 && s.pair.face[s.turn] == null) key = a >= c ? "0" : "1";
  else if (s.id === 3 || s.id === 4) key = stake(s, v);
  else if (s.memory) key = recall(s, v);
  else if (s.equation) key = equation(s, v, keys);
  else if (s.id === 7) key = (a < 5.5) === sharp(s) ? "1" : "0";
  else if (s.id === 8) key = a === c ? "0" : Math.min(a, c) > 6 ? "0" : a < c ? "1" : "2";
  else if (s.id === 13) key = stone(s, keys);
  else key = bid(s, v, keys);
  return list[keys.indexOf(key)] || any(list.filter((m) => m.key !== "undo")) || list[0];
}
