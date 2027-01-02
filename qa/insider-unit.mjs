import * as C from '../dist/insider-campaign.mjs';
// Node unit tests for Insider Trading core engine (Phase 1 verification)
import assert from 'node:assert/strict';
import {
  closeRange, nextEvent, createRun, openDay, moveCard, discardCard, upgradeCard, rotCard,
  usePill, sellPill, executeDay, pickDraftCard, rerollDraft, finishAftermarket,
  canFinishAftermarket, buyPill, openPerkBox, pickPerk, skipPerkBox,
  proceedNextWeek, pickConnection, detectCombos, getWeeklyTarget,
  getActionCost, getShopPrices, calcDailyInterest, canShortSell, canSkipDay
} from '../dist/insider-engine.mjs';
import { CARDS, PERKS, PILLS, EVENTS, CHARACTERS, DIFFICULTIES, TYPES } from '../dist/insider-data.mjs';
import { addPerkStack, chanceWithLucky } from '../dist/insider-effects.mjs';
import { Rng } from '../dist/insider-rng.mjs';

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  [PASS]', name);
}

console.log('=== Insider Trading Core Engine Unit Tests ===');

test('Data counts match v3.0 Master Spec', () => {
  assert.equal(Object.keys(TYPES).length, 12);
  assert.equal(DIFFICULTIES.length, 8);
  assert.equal(CHARACTERS.length, 11);
  assert.ok(CARDS.length >= 60, `Expected >=60 cards, got ${CARDS.length}`);
  assert.equal(PERKS.filter(p => !p.cursed).length, 25);
  assert.equal(PERKS.filter(p => p.cursed).length, 6);
  assert.equal(PILLS.length, 12);
  assert.equal(EVENTS.length, 16);
});

test('Seeded determinism: identical seed -> identical Day 1 queue & price', () => {
  const a = createRun({ seed: 'WALLST99', characterId: 'insider', difficultyId: 'intern' });
  const b = createRun({ seed: 'WALLST99', characterId: 'insider', difficultyId: 'intern' });
  assert.equal(a.price, b.price);
  assert.deepEqual(a.queue.map(q => q.cardId), b.queue.map(q => q.cardId));
  assert.equal(a.balance, 1000);
  assert.equal(a.tokens, 5);
  assert.equal(a.deck.length, 14);
  assert.equal(a.queue.length, 10);
});

test('Difficulty lengths: Trainee/Intern=6w, Junior=8w, Plutocrat=4w/5w', () => {
  assert.equal(createRun({ seed: 'A', difficultyId: 'trainee' }).totalWeeks, 6);
  assert.equal(createRun({ seed: 'A', difficultyId: 'intern' }).totalWeeks, 6);
  assert.equal(createRun({ seed: 'A', difficultyId: 'junior' }).totalWeeks, 8);
  assert.equal(createRun({ seed: 'A', characterId: 'plutocrat', difficultyId: 'trainee' }).totalWeeks, 4);
  assert.equal(createRun({ seed: 'A', characterId: 'plutocrat', difficultyId: 'junior' }).totalWeeks, 5);
});

test('Daily queue Move/Discard: first action FREE (0), then -1, then -2', () => {
  const s = createRun({ seed: 'MOVE1', characterId: 'insider', difficultyId: 'trainee' });
  s.tokens = 10;
  assert.equal(getActionCost(s, 'move'), 0);
  assert.equal(moveCard(s, 0, 1).cost, 0);
  assert.equal(s.tokens, 10);
  assert.equal(getActionCost(s, 'move'), 1);
  assert.equal(moveCard(s, 1, 2).cost, 1);
  assert.equal(s.tokens, 9);
  assert.equal(getActionCost(s, 'discard'), 2);
  assert.equal(discardCard(s, 0).cost, 2);
  assert.equal(s.tokens, 7);
});

test('Same-TYPE 5+ adjacent combo triggers twice & awards bonus tokens', () => {
  const s = createRun({ seed: 'COMBO1', characterId: 'insider', difficultyId: 'trainee' });
  s.tokens = 0;
  s.price = 100;
  // Force 5 adjacent Bull III cards followed by 5 Bear I cards
  s.queue = [
    ...Array.from({ length: 5 }, (_, i) => ({ uid: 'b' + i, cardId: 'bull_3', bonusPct: 0, bonusTriggers: 0 })),
    ...Array.from({ length: 5 }, (_, i) => ({ uid: 'r' + i, cardId: 'bear_1', bonusPct: 0, bonusTriggers: 0 })),
  ];
  const { comboCount, comboMask } = detectCombos(s, s.queue);
  assert.equal(comboCount, 2);
  assert.ok(comboMask.every(Boolean));
  const res = executeDay(s, 'trade');
  assert.ok(res.ok);
  // Each of 10 combo cards fires twice => 20 ticks!
  assert.equal(res.report.ticks.length, 20);
  // 2 combos -> +4 bonus tokens (plus interest if any)
  assert.ok(s.tokens >= 4);
});

test('SKIP (+10 Tokens) holds 0 shares, keeps balance unchanged, but STILL moves stock price', () => {
  const s = createRun({ seed: 'SKIP1', characterId: 'insider', difficultyId: 'trainee' });
  s.price = 100;
  s.queue = Array.from({ length: 5 }, (_, i) => ({ uid: 'r' + i, cardId: 'bear_4', bonusPct: 0, bonusTriggers: 0 }));
  const startBal = s.balance;
  const startTok = s.tokens;
  const res = executeDay(s, 'skip');
  assert.ok(res.ok);
  assert.equal(s.balance, startBal);
  assert.ok(s.tokens >= startTok + 10);
  assert.ok(s.price < 80, `Expected price crash on skip, got ${s.price}`);
});

test('Pricing Yourself Out guard: cannot Trade when price > balance (without Risk Taker)', () => {
  const s = createRun({ seed: 'POUT1', characterId: 'insider', difficultyId: 'trainee' });
  s.price = 1500;
  s.balance = 1000;
  const res = executeDay(s, 'trade');
  assert.equal(res.ok, false);
  // With Risk Taker (-$1000 credit), buyingPower = 2000 -> can buy 1 share!
  addPerkStack(s, 'risk_taker', 1);
  const res2 = executeDay(s, 'trade');
  assert.equal(res2.ok, true);
});

test('Recession event disables SKIP and unlocks SHORT SELL (profit on price drop)', () => {
  const s = createRun({ seed: 'SHORT1', characterId: 'insider', difficultyId: 'trainee' });
  s.eventId = 'recession';
  assert.equal(canSkipDay(s), false);
  assert.equal(canShortSell(s), true);
  s.price = 100;
  s.queue = Array.from({ length: 5 }, (_, i) => ({ uid: 'r' + i, cardId: 'bear_5', bonusPct: 0, bonusTriggers: 0 }));
  const res = executeDay(s, 'short');
  assert.ok(res.ok);
  assert.ok(s.balance > 1000, `Expected short profit > 1000, got ${s.balance}`);
});

test('Forced Dual Draft (Insider) vs Optional Draft (Ape)', () => {
  const s = createRun({ seed: 'DRAFT1', characterId: 'insider', difficultyId: 'trainee' });
  executeDay(s, 'skip');
  assert.equal(s.phase, 'aftermarket');
  assert.equal(canFinishAftermarket(s), false);
  pickDraftCard(s, 'red', 0);
  assert.equal(canFinishAftermarket(s), false);
  pickDraftCard(s, 'green', 0);
  assert.equal(canFinishAftermarket(s), true);
  assert.equal(finishAftermarket(s).ok, true);
  assert.equal(s.dayInWeek, 2);

  const ape = createRun({ seed: 'DRAFT1', characterId: 'ape', difficultyId: 'trainee' });
  executeDay(ape, 'skip');
  assert.equal(canFinishAftermarket(ape), true); // Ape can skip drafting 0 cards!
});

test('Monday Reset ($1,000), Inflation, NEW CONNECTIONS + declining gift gives +10 Tokens', () => {
  const s = createRun({ seed: 'WEEK1', characterId: 'insider', difficultyId: 'trainee' });
  s.dayInWeek = 5;
  s.balance = 2500; // Exceeds W1 target $1,300
  executeDay(s, 'skip');
  assert.equal(s.phase, 'week_summary');
  assert.equal(s.weekSummary.passed, true);
  const preview = nextEvent(s).id;
  const w1Prices = getShopPrices(s);
  proceedNextWeek(s);
  assert.equal(s.week, 2);
  assert.equal(s.balance, 1000); // Reset to $1,000
  assert.equal(s.phase, 'connection');
  const tokBefore = s.tokens;
  pickConnection(s, s.connectionOffer.types[0], false); // Decline gift -> +10 tokens
  assert.equal(s.eventId, preview);
  assert.equal(s.tokens, tokBefore + 10 + (preview==='upturn'?5:0));
  assert.equal(s.phase, 'market');
  const w2Prices = getShopPrices(s);
  assert.ok(w2Prices.perkPrice > w1Prices.perkPrice);
});

test('Plutocrat keeps balance minus target on Monday', () => {
  const s = createRun({ seed: 'PLUTO1', characterId: 'plutocrat', difficultyId: 'trainee' });
  s.dayInWeek = 5;
  s.balance = 5000;
  const target = getWeeklyTarget(s);
  executeDay(s, 'short');
  s.balance = 5000;
  s.weekSummary = { week: 1, target, balance: 5000, passed: true, clearedRun: false };
  s.phase = 'week_summary';
  proceedNextWeek(s);
  assert.equal(s.balance, 5000 - target);
});

test('All 12 pills execute cleanly without NaN or crash', () => {
  const s = createRun({ seed: 'PILLS1', characterId: 'big_pharma', difficultyId: 'trainee' });
  s.maxPillSlots = 15;
  for (const p of PILLS) {
    s.pills = [p.id];
    const r = usePill(s, 0);
    assert.ok(r.ok, `Pill ${p.id} failed`);
    assert.ok(Number.isFinite(s.price) && s.price > 0);
    assert.ok(Number.isFinite(s.tokens) && s.tokens >= 0);
  }
});

test('Falling Knife Upgrade & Lord of the Flies ROT work', () => {
  const fk = createRun({ seed: 'FK1', characterId: 'falling_knife', difficultyId: 'trainee' });
  assert.equal(getActionCost(fk, 'upgrade'), 0);
  assert.equal(upgradeCard(fk, 0).ok, true);
  assert.equal(fk.queue[0].bonusTriggers, 1);

  const lf = createRun({ seed: 'LF1', characterId: 'flies', difficultyId: 'trainee' });
  const beforeDeck = lf.deck.length;
  const beforeTok = lf.tokens;
  assert.equal(rotCard(lf, 0).ok, true);
  assert.equal(lf.deck.length, beforeDeck - 1);
  assert.equal(lf.tokens, beforeTok + 2);
});

test('Daily queue Move/Discard: discard (0) then move costs 1 token (shared free action)', () => {
  const s = createRun({ seed: 'FREE1', characterId: 'insider', difficultyId: 'trainee' });
  assert.equal(s.tokens, 5);
  assert.equal(getActionCost(s, 'discard'), 0);
  const d = discardCard(s, 0);
  assert.equal(d.ok, true);
  assert.equal(d.cost, 0);
  assert.equal(s.tokens, 5);
  assert.equal(getActionCost(s, 'move'), 1);
  const m = moveCard(s, 0, 1);
  assert.equal(m.ok, true);
  assert.equal(m.cost, 1);
  assert.equal(s.tokens, 4);
});

test('Aftermarket perk box locks next day until perk picked/skipped with clear reason', () => {
  const s = createRun({ seed: 'PERKLOCK1', characterId: 'insider', difficultyId: 'trainee' });
  s.tokens = 50;
  executeDay(s, 'skip');
  assert.equal(s.phase, 'aftermarket');
  assert.equal(pickDraftCard(s, 'red', 0).ok, true);
  assert.equal(pickDraftCard(s, 'green', 0).ok, true);
  assert.equal(canFinishAftermarket(s), true);
  assert.equal(openPerkBox(s).ok, true);
  assert.equal(canFinishAftermarket(s), false);
  const blocked = finishAftermarket(s);
  assert.equal(blocked.ok, false);
  assert.match(blocked.reason, /특전/);
  assert.equal(skipPerkBox(s).ok, true);
  assert.equal(canFinishAftermarket(s), true);
  assert.equal(finishAftermarket(s).ok, true);
});

test('Shop offers 2 distinct pills (no duplicates) across 40 seeds, including demand shock refill', () => {
  for (let i = 0; i < 40; i++) {
    const s = createRun({ seed: 'SHOP' + i, characterId: 'insider', difficultyId: 'trainee' });
    s.tokens = 50;
    s.eventId = 'demand_shock_e';
    executeDay(s, 'skip');
    assert.equal(s.shop.pills.length, 2);
    assert.notEqual(s.shop.pills[0].pillId, s.shop.pills[1].pillId, `Duplicate shop pills on seed SHOP${i}`);
    assert.equal(buyPill(s, 0).ok, true);
    assert.notEqual(s.shop.pills[0].pillId, s.shop.pills[1].pillId, `Duplicate pill after demand shock refill on seed SHOP${i}`);
  }
});

test('Draft offers 3 distinct cards per side across 40 seeds (already fixed in v8)', () => {
  for (let i = 0; i < 40; i++) {
    const s = createRun({ seed: 'DRF' + i, characterId: 'insider', difficultyId: 'trainee' });
    executeDay(s, 'skip');
    const redIds = s.draft.red.map(o => o.cardId);
    const greenIds = s.draft.green.map(o => o.cardId);
    assert.equal(new Set(redIds).size, redIds.length, `Duplicate red draft on DRF${i}: ${redIds}`);
    assert.equal(new Set(greenIds).size, greenIds.length, `Duplicate green draft on DRF${i}: ${greenIds}`);
  }
});

test('The Mirror transforms queue temporarily and restores original cardIds after day ends', () => {
  const s = createRun({ seed: 'MIRROR1', characterId: 'insider', difficultyId: 'trainee' });
  s.queue = [
    { uid: 'm0', cardId: 'the_mirror', bonusPct: 0, bonusTriggers: 0 },
    { uid: 'm1', cardId: 'bull_5', bonusPct: 0, bonusTriggers: 0 },
    { uid: 'm2', cardId: 'bear_1', bonusPct: 0, bonusTriggers: 0 },
  ];
  s.deck = s.queue;
  const res = executeDay(s, 'trade');
  assert.ok(res.ok);
  assert.equal(s.queue[0].cardId, 'the_mirror');
  assert.equal(s.queue[1].cardId, 'bull_5');
  assert.equal(s.queue[2].cardId, 'bear_1');
});

test('Psychedelic guarantees rare cards across all 3 draft slots when rare pool allows', () => {
  for (let i = 0; i < 20; i++) {
    const s = createRun({ seed: 'PSY' + i, characterId: 'insider', difficultyId: 'trainee' });
    s.unlockedTypes = ['bull', 'bear', 'investor', 'system', 'bird'];
    s.psychedelicNext = true;
    executeDay(s, 'skip');
    for (const o of [...s.draft.red, ...s.draft.green]) {
      const def = CARDS.find(c => c.id === o.cardId);
      assert.equal(def?.rarity, 'rare', `Expected rare on PSY${i}, got ${o.cardId} (${def?.rarity})`);
    }
  }
});

test('Computer rare draft rate is strictly higher (~2x) than Insider across 400 drafts', () => {
  const countRares = (charId) => {
    let rares = 0, total = 0;
    for (let i = 0; i < 200; i++) {
      const s = createRun({ seed: 'CMP' + i, characterId: charId, difficultyId: 'trainee' });
      executeDay(s, 'skip');
      // Check slots 0 and 2 (slot 1 is special-guaranteed)
      for (const side of [s.draft.red, s.draft.green]) {
        for (const idx of [0, 2]) {
          total++;
          const def = CARDS.find(c => c.id === side[idx].cardId);
          if (def?.rarity === 'rare') rares++;
        }
      }
    }
    return rares / total;
  };
  const baseRate = countRares('insider');
  const compRate = countRares('computer');
  assert.ok(compRate > baseRate * 1.5, `Expected Computer rare rate (${compRate.toFixed(3)}) > 1.5x Insider (${baseRate.toFixed(3)})`);
});

test('Poacher never shrinks deck below 4 cards', () => {
  const s = createRun({ seed: 'POACH1', characterId: 'insider', difficultyId: 'trainee' });
  addPerkStack(s, 'poacher', 10);
  s.deck = Array.from({ length: 6 }, (_, i) => ({ uid: 'p' + i, cardId: 'bull_1', bonusPct: 0, bonusTriggers: 0 }));
  s.queue = [...s.deck];
  executeDay(s, 'skip');
  assert.ok(s.deck.length >= 4, `Poacher shrank deck below 4: ${s.deck.length}`);
});

test('New day clears previous day lastReport candles so yesterday candles do not linger', () => {
  const s = createRun({ seed: 'CLEAR1', characterId: 'insider', difficultyId: 'trainee' });
  executeDay(s, 'skip');
  assert.ok(s.lastReport && Array.isArray(s.lastReport.ticks));
  pickDraftCard(s, 'red', 0);
  pickDraftCard(s, 'green', 0);
  assert.equal(finishAftermarket(s).ok, true);
  assert.equal(s.lastReport, null);
  assert.equal(s.dayInWeek, 2);
});

test('IP1.2: Narcotic locks first 3 cards and keeps them at front of next day queue', () => {
  const s = createRun({ seed: 'NARC1', characterId: 'insider', difficultyId: 'trainee' });
  const front3 = s.queue.slice(0, 3).map(q => q.uid);
  s.pills = ['narcotic'];
  assert.equal(usePill(s, 0).ok, true);
  assert.ok(s.queue.slice(0, 3).every(q => q.locked));
  executeDay(s, 'skip');
  pickDraftCard(s, 'red', 0);
  pickDraftCard(s, 'green', 0);
  assert.equal(finishAftermarket(s).ok, true);
  assert.equal(s.dayInWeek, 2);
  assert.deepEqual(s.queue.slice(0, 3).map(q => q.uid), front3);
});

test('IP1.2: Lucky perk multiplies chanceWithLucky trigger rate by ~1.5x per stack (capped 0.95)', () => {
  const s0 = createRun({ seed: 'LUCK0', characterId: 'insider', difficultyId: 'trainee' });
  const s1 = createRun({ seed: 'LUCK1', characterId: 'insider', difficultyId: 'trainee' });
  addPerkStack(s1, 'lucky', 1);
  const s2 = createRun({ seed: 'LUCK2', characterId: 'insider', difficultyId: 'trainee' });
  addPerkStack(s2, 'lucky', 2);
  const trial = (st, base, n = 4000) => {
    const rng = new Rng(123456);
    let hits = 0;
    for (let i = 0; i < n; i++) if (chanceWithLucky(st, rng, base)) hits++;
    return hits / n;
  };
  const r0 = trial(s0, 0.2);
  const r1 = trial(s1, 0.2);
  const r2 = trial(s2, 0.2);
  assert.ok(r1 > r0 * 1.35 && r1 < r0 * 1.65, `Expected 1x Lucky (~0.30), got ${r1.toFixed(3)} vs base ${r0.toFixed(3)}`);
  assert.ok(r2 > r1 * 1.35 && r2 < r1 * 1.65, `Expected 2x Lucky (~0.45), got ${r2.toFixed(3)} vs 1x ${r1.toFixed(3)}`);
});

test('IP1.6: Cub (아기 곰) drops price by -1% per bear card in queue', () => {
  const s = createRun({ seed: 'CUB1', characterId: 'insider', difficultyId: 'trainee' });
  s.price = 100;
  s.queue = [
    { uid: 'c0', cardId: 'cub', bonusPct: 0, bonusTriggers: 0 },
    { uid: 'c1', cardId: 'bear_0', bonusPct: 0, bonusTriggers: 0 },
    { uid: 'c2', cardId: 'bear_0', bonusPct: 0, bonusTriggers: 0 },
  ];
  s.deck = [...s.queue];
  const res = executeDay(s, 'trade');
  assert.ok(res.ok);
  const cubTick = res.report.ticks.find(t => t.cardId === 'cub');
  assert.equal(cubTick?.pct, -3, `Expected Cub tick pct=-3 for 3 bears, got ${cubTick?.pct}`);
});

test('IP3.2: Monday Stock Split halves high carry-over price while keeping mid-week guard', () => {
  const s = createRun({ seed: 'SPLIT1', characterId: 'insider', difficultyId: 'trainee' });
  s.dayInWeek = 5;
  s.balance = 2500;
  s.price = 3277;
  s.weekSummary = { week: 3, target: 1850, balance: 2500, passed: true, clearedRun: false };
  s.phase = 'week_summary';
  proceedNextWeek(s);
  assert.equal(s.balance, 1000);
  assert.ok(s.lastSplit && s.lastSplit.factor === 8, `Expected 1:8 split for $3277->$409.63, got ${JSON.stringify(s.lastSplit)}`);
  assert.ok(s.price <= 500 && s.price > 250, `Expected post-split price in (250,500], got ${s.price}`);
});

test('IP6.1a: Bribe (뇌물) adds exactly +$150 on TRADE settlement', () => {
  const s = createRun({ seed: 'BRIBE_T', characterId: 'plutocrat', difficultyId: 'trainee' });
  s.queue = [{ uid: 'b1', cardId: 'bribe', streak: 0, uses: 0, bonusPct: 0, bonusTriggers: 0 }];
  s.deck = [...s.queue];
  const before = s.balance;
  const res = executeDay(s, 'trade');
  assert.ok(res.ok);
  assert.equal(s.balance - before, 150, `Expected +$150 on trade, got ${s.balance - before}`);
  assert.equal(res.report.profit, 150);
});

test('IP6.1b: Bribe (뇌물) adds exactly +$150 on SHORT settlement', () => {
  const s = createRun({ seed: 'BRIBE_S', characterId: 'plutocrat', difficultyId: 'trainee' });
  s.queue = [{ uid: 'b2', cardId: 'bribe', streak: 0, uses: 0, bonusPct: 0, bonusTriggers: 0 }];
  s.deck = [...s.queue];
  const before = s.balance;
  const res = executeDay(s, 'short');
  assert.ok(res.ok);
  assert.equal(s.balance - before, 150, `Expected +$150 on short, got ${s.balance - before}`);
});

test('IP6.1c & IP6.2: Bribe adds +$150 on SKIP and streak counts once/day per uid', () => {
  const s = createRun({ seed: 'BRIBE_K', characterId: 'insider', difficultyId: 'trainee' });
  const c1 = { uid: 'u1', cardId: 'bribe', streak: 0, uses: 0, bonusPct: 0, bonusTriggers: 2 };
  const c2 = { uid: 'u2', cardId: 'bribe', streak: 2, uses: 0, bonusPct: 0, bonusTriggers: 0 };
  s.queue = [c1];
  s.deck = [c1, c2];
  const before = s.balance;
  const res = executeDay(s, 'skip');
  assert.ok(res.ok);
  assert.equal(s.balance - before, 450, `Expected +$450 (3 triggers x $150 at 1-day streak), got ${s.balance - before}`);
  assert.equal(c1.streak, 1, '3 triggers in one day must count as 1 day streak');
  assert.equal(c2.streak, 0, 'Unplayed copy must reset streak to 0');
});

test('Draft card selection supports cancel (toggle off) and switch cleanly', () => {
  const s = createRun({ seed: 'DRAFT_SW', characterId: 'insider', difficultyId: 'trainee' });
  executeDay(s, 'trade');
  assert.equal(s.phase, 'aftermarket');
  const deckBefore = s.deck.length;
  // Pick red[0]
  assert.ok(pickDraftCard(s, 'red', 0).ok);
  assert.equal(s.draft.pickedRed, 1);
  assert.equal(s.deck.length, deckBefore + 1);
  // Switch to red[1]
  assert.ok(pickDraftCard(s, 'red', 1).ok);
  assert.equal(s.draft.pickedRed, 1);
  assert.equal(s.draft.red[0].picked, false);
  assert.equal(s.draft.red[1].picked, true);
  assert.equal(s.deck.length, deckBefore + 1);
  // Cancel red[1]
  assert.ok(pickDraftCard(s, 'red', 1).ok);
  assert.equal(s.draft.pickedRed, 0);
  assert.equal(s.draft.red[1].picked, false);
  assert.equal(s.deck.length, deckBefore);
});

test('Forecast is pure and includes the actual trade close',()=>{
  const s=createRun({seed:'FORECAST',characterId:'ape',difficultyId:'trainee'});
  const before=JSON.stringify(s);
  const [lo,hi]=closeRange(s);
  assert.equal(JSON.stringify(s),before);
  const price=executeDay(s).report.closePrice;
  assert.ok(lo<=price && price<=hi);
});
test('Skipped colours only count at draft confirmation',()=>{
  const s=createRun({seed:'SKIPPED',characterId:'ape',difficultyId:'trainee'});
  executeDay(s);
  pickDraftCard(s,'red',0);
  pickDraftCard(s,'red',0);
  pickDraftCard(s,'green',1);
  finishAftermarket(s);
  assert.equal(s.recentTypes.length,1);
  assert.equal(s.skippedOffers,1);
  assert.equal(getWeeklyTarget(s),Math.round(Math.round(1150*(1+.54/3))*1.22));
  assert.equal(getShopPrices(s).perkPrice,10);
});
test('Daily ledger tracks cash and resets on Monday',()=>{
  const s=createRun({seed:'LEDGER',characterId:'insider',difficultyId:'trainee'});
  const start=s.balance;
  executeDay(s);
  assert.equal(s.weekLedger[0].delta,s.balance-start);
  s.phase='market';s.dayInWeek=5;s.balance=5000;
  executeDay(s,'skip');
  assert.equal(s.weekLedger.at(-1).day,5);
  proceedNextWeek(s);
  pickConnection(s,s.connectionOffer.types[0],false);
  executeDay(s);
  assert.equal(s.weekLedger.length,1);
  assert.equal(s.weekLedger[0].day,1);
});
function rareRun(cards, book) {
  const s = createRun({ seed:'RARE' });
  s.queue = cards.map((cardId,i)=>({uid:'rare'+i,cardId,bonusPct:0,bonusTriggers:0}));
  if (book) s.rareBook = book;
  return s;
}
test('Seven in a row pays on net gains once this week',()=>{
  const ids=Array(7).fill('bull_1');
  const a=executeDay(rareRun(ids),'trade').report;
  const b=executeDay(rareRun(ids,{line:1}),'trade').report;
  assert.equal(b.rarePlay,null);
  assert.equal(a.rarePlay.id,'line');
  assert.equal(a.profit,b.profit+Math.round(b.profit*.25));
  assert.equal(executeDay(rareRun(Array(7).fill('bear_2')),'trade').report.rarePlay,null);
  assert.equal(executeDay(rareRun(ids),'skip').report.rarePlay,null);
});
test('Rare and double combos scale across distinct recipes and reset weekly limit',()=>{
  const s=rareRun(['bull_8',...Array(6).fill('bull_1')],{line:1});
  const hit=executeDay(s,'trade').report.rarePlay;
  assert.equal(hit.id,'prism'); assert.equal(hit.rate,50);
  const t=rareRun([...Array(5).fill('bull_3'),...Array(5).fill('bear_1')],JSON.parse(JSON.stringify(s.rareBook)));
  assert.equal(executeDay(t,'trade').report.rarePlay.rate,75);
  assert.equal(t.rareBook.twins,1);
  const u=rareRun(Array(7).fill('bull_1'),t.rareBook);
  u.week=2;
  assert.equal(executeDay(u,'trade').report.rarePlay.rate,75);
});
test('Final seals block overflow, require two days and survive saving',()=>{
  let r={week:8,totalWeeks:8,startCash:10000000};
  const strike=()=>C.resolveCampaign(r,[true,true,true],1000,{});
  assert.equal(strike().damage,3);
  assert.equal(strike().transition,true);
  assert.equal(r.campaign.hit,4);
  r=JSON.parse(JSON.stringify(r));
  assert.equal(C.encounter(r).stage,2);
  assert.equal(C.encounter(r).fee,8);
  assert.ok(strike().kill);
  assert.equal(C.encounter(r).fee,0);
  assert.equal(strike().kill,false);
  assert.equal(C.encounter({...r,endless:true}).required,false);
  for(const week of [3,6])assert.ok(C.encounter({...r,week}).required);
  assert.equal(C.encounter({...r,week:2}).required,false);
});
test('Hard pact locks on Monday, clears next week, soft cap only touches excess',()=>{
  const r={week:3,totalWeeks:8,day:0,dayInWeek:1,difficulty:'hard',difficultyId:'junior',startCash:10000000};
  assert.equal(C.acceptPact({...r,day:1,dayInWeek:2}),false);
  assert.equal(C.acceptPact(r),true);
  assert.equal(C.acceptPact(r),false);
  assert.equal(C.encounter(r).fee,12);
  assert.equal(C.resolveCampaign(r,[true,false,false],0,null).damage,0);
  assert.equal(C.resolveCampaign(r,[false,true,false],0,null).damage,1);
  r.campaign.hit=C.weekBoss(r).hp-1;
  assert.equal(C.resolveCampaign(r,[true,false,false],1000,{}).reward,true);
  assert.equal(C.resolveCampaign(r,[true,false,false],1000,{}).reward,false);
  assert.equal(C.encounter({...r,week:6}).pact,false);
  assert.equal(C.rareBasis(100,100),100);
  assert.equal(C.rareBasis(500,100),300);
});
test('Short final, six-week final and Friday failure despite enough cash',()=>{
  for(const totalWeeks of [4,5,6,8]) {
    const s=createRun({seed:'BOSS'});
    Object.assign(s,{week:totalWeeks,totalWeeks,dayInWeek:5,balance:999999,actionsUsedToday:1});
    assert.equal(C.encounter(s).final,true);
    assert.equal(getActionCost(s,'move'),2);
    executeDay(s,'skip');
    assert.equal(s.phase,'gameover');
    assert.equal(s.weekSummary.blocked,true);
  }
});
test('Final fee and completed fight permit victory',()=>{
  const s=createRun({seed:'WIN'});
  Object.assign(s,{week:6,dayInWeek:5,balance:999999,campaign:{week:6,xp:[0,0,0],hit:7,daily:0}});
  s.queue=Array.from({length:7},(_,i)=>({uid:'b'+i,cardId:'bull_1',bonusPct:0,bonusTriggers:0}));
  assert.ok(executeDay(s,'trade').report.campaign.fee>0);
  assert.equal(s.phase,'victory');
});
test('Armour opens for one follow-up and mirror blocks repeated builds',()=>{
  const r={week:2,startCash:1000000};
  const play=(a,b,c)=>C.resolveCampaign(r,[a,b,c],100,{});
  assert.equal(play(true,false,false).damage,1);
  assert.equal(play(false,true,false).damage,4);
  assert.match(C.pattern(r),/빈틈/);
  assert.equal(play(true,false,false).damage,2);
  r.week++; r.endless=true;
  assert.ok(play(false,false,true).damage>0);
  assert.equal(play(false,false,true).damage,0);
  assert.ok(play(true,false,false).damage>0);
  assert.ok(C.weekBoss({...r,difficulty:'hard',difficultyId:'junior'}).hp>C.weekBoss(r).hp);
});
test('Legend needs mastery, a rare and a killing blow together',()=>{
  for(const [xp,hit,rare] of [[4,9,{}],[5,8,{}],[5,9,null],[5,9,{}]]){
    const r={week:1,startCash:1000000,campaign:{xp:[xp,0,0],week:1,hit,daily:0}};
    const res=C.resolveCampaign(r,[true,false,false],100,rare);
    assert.equal(res.legend,xp===5 && hit===9 && rare?0:null);
    assert.equal(C.resolveCampaign(r,[true,false,false],100,{}).complete,xp===4);
  }
});
test('Weekly rival rewards once, caps damage and rotates weakness',()=>{
  const run={week:1};
  const play=()=>C.resolveCampaign(run,[true,false,false],100,null);
  assert.equal(play().damage,1);
  assert.equal(play().damage,4);
  assert.equal(play().damage,4);
  assert.equal(play().kill,true);
  assert.equal(play().damage,0);
  assert.equal(play().kill,false);
  run.week++;
  assert.equal(C.weekBoss(run).hit,0);
  assert.equal(play().damage,1);
  assert.equal(C.weekBoss({...run,week:99}).hp,11);
});
test('Priority, fallback, mastery, legend lock and save round trip',()=>{
  const r={week:1,focusPath:2,startCash:1000000};
  const a=()=>C.resolveCampaign(r,[true,false,true],100,{});
  assert.equal(a().legend,null);
  assert.equal(a().legend,null);
  const hit=a();
  assert.equal(hit.route,2);assert.equal(hit.level,2);assert.equal(hit.legend,null);
  assert.equal(a().legend,null);
  const s=JSON.parse(JSON.stringify(r));
  s.week++;
  assert.equal(C.resolveCampaign(s,[false,false,true],100,{}).legend,null);
  s.campaign.hit=6;
  const last=C.resolveCampaign(s,[false,false,true],100,{});
  assert.equal(last.legend,7);
  assert.equal(last.complete,true);
  assert.equal(C.resolveCampaign(s,[false,false,true],100,{}).complete,false);
  assert.equal(C.resolveCampaign(s,[true,false,false],100,null).route,0);
  assert.equal(C.resolveCampaign(s,[false,false,true],0,null).level,3);
  assert.equal(C.resolveCampaign(s,[false,false,false],0,null).route,-1);
});
test('One daily seal per date across runs, trophies persist without account buffs',()=>{
  const meta={};
  for(const date of ['20261228','20261229','20261230','20261230']){
    const run={daily:date,week:1,startCash:1000000,campaign:{xp:[4,0,0],week:1,hit:0,daily:0}};
    for(let day=0;day<6;day++){
      const hit=C.resolveCampaign(run,[true,false,false],100,{});
      C.keepTrophies(meta,run,hit);
      if(day===5)assert.equal(hit.stamp,false);
    }
  }
  assert.equal(Object.keys(meta.trophies.days).length,3);
  assert.equal(meta.trophies.bosses[0],4);
  assert.equal(Object.keys(meta.trophies.legends).length,1);
  assert.equal(meta.trophies.mastery[0],1);
});
test('Legend collection spans all nine combinations',()=>{
  const ids=new Set();
  for(let week=1;week<=3;week++)for(let i=0;i<3;i++){
    const r={week,focusPath:i,startCash:1000000,campaign:{xp:[5,5,5],week,hit:C.weekBoss({week}).hp-(week===3?3:1),daily:0}};
    const hit=C.resolveCampaign(r,[true,true,true],1000,{});
    assert.ok(Number.isFinite(hit.bonus)&&hit.bonus>0);
    ids.add(hit.legend);
  }
  assert.equal(ids.size,9);
});

test('Automatic paths share progress, explicit focus overrides and weekly HP grows',()=>{
  const r={week:1,startCash:1000000};
  const play=()=>C.resolveCampaign(r,[true,true,true],100,null);
  assert.deepEqual([play().route,play().route,play().route],[0,1,2]);
  r.focusPath=1;
  assert.equal(play().route,1);
  assert.equal(play().route,1);
  assert.equal(C.weekBoss({week:2}).hp,7);
  assert.equal(C.weekBoss({week:3}).hp,6);
});

test('card ledger tracks opposing fills, repeated ids and skip',()=>{
  for(const mode of ['trade','skip','short']){
    const state=rareRun(['bull_1','bear_1',...Array(5).fill('bull_1')]);
    if(mode==='short')state.eventId='recession';
    const r=executeDay(state,mode).report;
    const {cards,other,net}=r.attribution;
    assert.equal(net,r.endBalance-r.startBalance);
    assert.equal(cards.bull_1+cards.bear_1+other,net);
    if(mode==='trade') assert.ok(cards.bull_1>0&&cards.bear_1<0);
    if(mode==='short') assert.ok(cards.bull_1<0&&cards.bear_1>0);
    if(mode==='skip') assert.equal(cards.bull_1,0);
  }
});

test('수·금 방어, 경로 전환, 희귀 돌파, 전술의 주간 제한',()=>{
  const make=()=>({week:3,totalWeeks:8,startCash:1e6,day:2,dayInWeek:3,campaign:{week:3,xp:[3,3,3],route:0,green:true,hit:0}});
  const play=(r,a=[true,false,false],rare=null)=>C.resolveCampaign(r,a,100,rare);
  assert.equal(play(make()).block,true);
  assert.equal(play(make(),[false,true,false]).block,false);
  assert.equal(play(make(),undefined,{}).block,false);
  const r=make(); r.focusPath=0;
  assert.ok(play(r).skill);
  assert.equal(play(r).skill,false);
  r.week=4;
  assert.equal(C.tactics(r).spent,0);
  const fri={...make(),day:4,dayInWeek:5};
  assert.ok(C.tactics(fri).urgent);
  assert.equal(play(fri,[true,false,true]).block,false);
  const split=make(); split.focusPath=2;
  const burst=play(split,[true,false,true]);
  assert.equal(burst.damage,4);
  assert.equal(burst.skill,true);
});
test('계약 환급은 실납부액에 한정하고, 경로 훈장 등급은 내려가지 않는다',()=>{
  for(const [day,amount] of [[3,80],[4,50],[5,0]]){
    const r={week:3,day:day-1,dayInWeek:day,pactWeek:3,character:'ant',characterId:'ant',campaign:{}};
    C.settlePact(r,{required:true},70);
    const hit={required:true,reward:true,kill:true,day,bonus:0,route:0,id:2,level:2};
    C.settlePact(r,hit,30);
    assert.equal(hit.refund,amount);
    assert.equal(hit.bonus,amount);
    assert.equal(r.campaign.premium,0);
    const m={};
    C.keepTrophies(m,r,hit);
    C.keepTrophies(m,r,{...hit,reward:false,day:5});
    assert.equal(m.trophies.marks.ant_0,3);
  }
});
test('과도한 레버리지 수익 정밀도와 주간 한도',()=>{
  const st=rareRun(Array(14).fill('leverage_2'));
  const limit=getWeeklyTarget(st)*50;
  const r=executeDay(st,'trade').report;
  assert.ok(r.limited);
  assert.equal(r.attribution.cards.leverage_2,limit);
  assert.ok(Number.isSafeInteger(r.endBalance));
});

test('새 런은 보스 3단계에서 마지막 두 피해를 직접 해결한다',()=>{
  const r={arc:{mode:0,count:0},startCash:1e7,week:8,totalWeeks:8,day:1,dayInWeek:2,campaign:{week:8,xp:[1,1,1],hit:4}};
  const hit=()=>C.resolveCampaign(r,[true,true,true],1000,{});
  const phase=hit();
  assert.equal(phase.advance,3);
  assert.equal(phase.damage,2);
  assert.equal(C.encounter(r).fee,12);
  assert.equal(hit().kill,true);
  assert.equal(C.encounter(r).fee,0);
});
test('전설 획득 후 다음 마감부터 같은 주 1회, 저장·다음 주 초기화',()=>{
  const r={week:1,totalWeeks:8,day:1,dayInWeek:2,arc:{},startCash:1e7,campaign:{week:1,xp:[6,0,0],green:true,hit:9}};
  const play=()=>C.resolveCampaign(r,[true,false,false],1000,{});
  const first=play();
  assert.equal(first.legend,0);
  assert.deepEqual(first.evolved,[]);
  r.campaign=JSON.parse(JSON.stringify(r.campaign));
  assert.deepEqual(play().evolved,[0]);
  assert.deepEqual(play().evolved,[]);
  r.week++;
  play();
  assert.deepEqual(play().evolved,[0]);
});
test('진화 9종 조건과 도감 기록',()=>{
  for(let n=0;n<9;n++){
    const r={week:1,arc:{},startCash:1e7,focusPath:0,campaign:{week:1,xp:[3,3,3],green:true,route:1,hit:0,forms:{[n]:0}}};
    const result=C.resolveCampaign(r,[true,true,true],n>=3&&n<6?-1000:1000,null);
    assert.deepEqual(result.evolved,[n]);
    if(n<6)assert.ok(result.bonus>=80);
    const m={};C.keepTrophies(m,r,result);
    assert.equal(m.trophies.evolved[n],1);
  }
});
test('상위 교대는 주간 피해 한도와 별개로 흑자 교체만 보상',()=>{
  const r={week:6,day:1,dayInWeek:2,totalWeeks:8,startCash:1e7,focusPath:3,
    difficultyId:'senior',difficulty:'master1',arc:{veteran:true,relay:true,season:2},
    campaign:{week:6,xp:[6,6,6],route:1,hit:0}};
  const close=()=>C.resolveCampaign(r,[true,false,false],1000,false);
  const a=close();
  assert.equal(a.rotation,30);
  assert.equal(a.relayHit,true);
  assert.equal(close().rotation,0);
  delete r.arc.veteran;
  r.campaign.route=1;
  assert.equal(close().rotation,0);
});
test('변칙 3종 진행도와 월요일 초기화 및 무한 모드 제외',()=>{
  for(const twist of [1,2,3]){
    const r={week:2,day:1,dayInWeek:2,totalWeeks:8,startCash:1e7,arc:{twist},campaign:{xp:[3,3,3],week:2,hit:0,route:1}};
    for(let d=0;d<3;d++)C.resolveCampaign(r,[true,true,false],100,false);
    assert.equal(C.mandate(r).done,true);
    r.week++;
    assert.equal(C.mandate(r).count,0);
    C.resolveCampaign(r,[true,false,false],0,false);
    assert.equal(C.mandate(r).count,0);
    r.endless=true;
    assert.equal(C.mandate(r),null);
  }
});
test('주간 변칙 미달은 자산 초과와 보스 격파로 우회할 수 없다',()=>{
  for(const quota of [0,3]){
    const s=rareRun(Array(7).fill('bull_1'));s.week=s.totalWeeks;s.dayInWeek=5;s.balance=1e7;
    s.campaign={week:s.week,xp:[6,6,6],hit:8,quota};
    s.arc.twist=3;
    executeDay(s,'trade');
    assert.equal(s.phase,quota?'victory':'gameover');
    assert.equal(!!s.arc.failed,!quota);
  }
});
test('은관 경로 조건과 기존 저장 분리',()=>{
  for(const [hero,[target,path,days]] of Object.entries(C.silver)){
    const r={character:hero,characterId:hero,campaign:{xp:[0,0,0]},arc:{season:2,relay:true,mode:1,count:target}};
    assert.equal(C.objective(r).target,target);
    if(days){
      r.campaign.xp[path]=days-1;
      assert.equal(C.objective(r).done,false);
      if(hero==='income'){
        r.arc.count=8;
        assert.equal(C.objective(r).done,true);
        r.arc.count=target;
      }
      r.campaign.xp[path]++;
    }
    assert.equal(C.objective(r).done,true);
    r.arc.count--;
    assert.equal(C.objective(r).done,false);
    delete r.arc.relay;
    assert.equal(C.objective(r).target,C.destinies[hero][2]);
  }
});
test('교대는 다른 경로를 키우고 집중과 주간 한도를 공유',()=>{
  const r={week:5,totalWeeks:8,day:1,dayInWeek:2,focusPath:3,arc:{season:2,relay:true},
    campaign:{week:5,xp:[3,6,6],green:true,hit:0,route:0,spent:0}};
  const close=x=>C.resolveCampaign(r,[true,true,false],x,false);
  const a=close(-500);
  assert.equal(a.route,1);
  assert.equal(a.relayBonus,100);
  assert.equal(a.skill,false);
  assert.equal(r.arc.seal,1);
  assert.equal(close(100).relayHit,false);
  r.focusPath=1;
  assert.equal(close(100).finisher,null);
  r.focusPath=3;r.week=6;
  close(100);
  assert.equal(close(100).relayHit,true);
  assert.equal(r.arc.seal,1);
  assert.equal(C.finishWeek({...r,totalWeeks:4}),3);
  assert.equal(C.finishWeek({...r,totalWeeks:4,arc:{season:2}}),5);
});
test('왕중왕 주력과 보조 경로는 둘 다 필요하고 첫 진화는 하루만 인정',()=>{
  for(const [id,[,,count]] of Object.entries(C.destinies)){
    const [route,days,support]=C.signatures[id];
    const r={character:id,characterId:id,phase:'victory',arc:{count,mode:2,season:2},campaign:{xp:[0,0,0]}};
    r.campaign.xp[route]=days-1;
    r.campaign.xp[(route+1)%3]=support;
    assert.equal(C.objective(r).done,false);
    r.arc.evolved=true;
    assert.equal(C.objective(r).done,true);
    r.campaign.xp[(route+1)%3]--;
    assert.equal(C.objective(r).done,false);
    r.campaign.xp[(route+2)%3]=support;
    r.arc.count--;
    assert.equal(C.objective(r).done,false);
    const m={};
    r.arc.count++;
    for(const seal of [1,1,2,0]){
      r.arc.seal=seal;
      C.awardCrown(m,r);
    }
    assert.equal(m.seals[id],7);
    assert.equal(m.crowns[id],3);
  }
});
test('필살기 주 1회, 첫 인장 유지와 전투 경계',()=>{
  const r={week:5,totalWeeks:8,day:1,dayInWeek:2,focusPath:0,arc:{season:2},
    campaign:{week:5,xp:[6,6,6],green:true,hit:0,route:1,spent:7}};
  const close=()=>C.resolveCampaign(r,[true,true,true],1000,false);
  assert.equal(close().finisher,0);
  r.focusPath=1;
  assert.equal(close().finisher,null);
  r.week=6;r.focusPath=0;
  assert.equal(close().finisher,null);
  r.focusPath=1;
  assert.equal(close().finisher,1);
  assert.equal(r.arc.seal,0);
  r.week=8;r.focusPath=2;
  assert.equal(close().finisher,2);
  assert.equal(r.campaign.hit,4);
  assert.equal(r.arc.seal,0);
});
test('구버전 왕중왕은 세 경로가 필요하며 하위 왕관으로 덮어쓰지 않는다',()=>{
  for(const [id,[,,count]] of Object.entries(C.destinies)){
    const r={character:id,characterId:id,phase:'victory',arc:{count,mode:2},campaign:{xp:[4,3,2]}};
    r.arc.count=C.objective(r).target;
    assert.equal(C.objective(r).done,false);
    const m={};C.awardCrown(m,r);
    assert.equal(m.crowns,undefined);
    r.arc.evolved=true;
    assert.equal(C.objective(r).done,true);
    delete r.arc.evolved;
    r.campaign.xp[2]++;
    C.awardCrown(m,r);
    r.arc.mode=0;
    C.awardCrown(m,r);
    assert.equal(m.crowns[id],3);
  }
});
test('고유 도전 실패와 기존 저장 호환',()=>{
  for(const mode of [0,1,2,null]){
    const s=rareRun(Array(7).fill('bull_1'));
    s.week=s.totalWeeks;s.dayInWeek=5;s.balance=1e7;
    s.campaign={week:s.week,xp:[5,5,5],hit:8};
    if(mode===null)delete s.arc;else s.arc.mode=mode;
    executeDay(s,'trade');
    assert.equal(s.phase,mode?'gameover':'victory');
  }
});

test('모든 보스 2단계, 최종 금요일 3단계와 옛 저장 호환',()=>{
  for(const week of [1,2,3,6,9]){
    const run={week,totalWeeks:8,arc:{},startCash:1e7,campaign:{week,hit:0,xp:[3,3,3]}};
    run.campaign.hit=Math.ceil(C.weekBoss(run).hp/2);
    assert.ok(C.phaseInfo(run).active);
    assert.equal(C.phaseInfo(run).stage,2);
    delete run.arc;
    assert.equal(C.phaseInfo(run).active,false);
  }
  const boss={week:8,totalWeeks:8,day:4,dayInWeek:5,arc:{},campaign:{week:8,hit:4}};
  assert.equal(C.encounter(boss).stage,3);
  delete boss.arc;
  assert.equal(C.encounter(boss).stage,2);
});
test('강화와 부패는 실제 성공한 조작만 기록한다',()=>{
  const f=createRun({seed:'ARC',characterId:'flies'});
  assert.equal(rotCard(f,-1).ok,false);
  assert.equal(f.arc.count,0);
  assert.ok(rotCard(f,0).ok);
  assert.equal(f.arc.count,1);
  const s=rareRun(Array(7).fill('bull_1'));
  s.characterId='falling_knife';
  s.tokens=100;
  assert.ok(upgradeCard(s,0).ok);
  assert.equal(s.arc.count,0);
  executeDay(s,'trade');
  assert.equal(s.arc.count,1);
});
console.log(`\nALL ${passed} UNIT TESTS PASSED!`);
