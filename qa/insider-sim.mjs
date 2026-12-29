// 200-seed headless balance & stability simulation for Insider Trading (Phase 4)
import {
  createRun, moveCard, discardCard, executeDay, pickDraftCard,
  finishAftermarket, canFinishAftermarket, openPerkBox, pickPerk, skipPerkBox,
  proceedNextWeek, pickConnection, detectCombos, getActionCost,
  canShortSell, canSkipDay, usePill, buyPill
} from '../dist/insider-engine.mjs';
import { CARDS_BY_ID } from '../dist/insider-data.mjs';

function estimateQueuePct(state) {
  const { comboMask } = detectCombos(state, state.queue);
  let sum = 0;
  for (let i = 0; i < state.queue.length; i++) {
    const item = state.queue[i];
    const c = CARDS_BY_ID[item.cardId];
    if (!c) continue;
    const mult = comboMask[i] ? 2 : 1;
    const trigs = 1 + (item.bonusTriggers || 0);
    sum += ((c.pct || 0) + (item.bonusPct || 0)) * mult * trigs;
  }
  return sum;
}

function optimizeQueue(state) {
  // 1. Try to form a green/bull combo with up to 3 moves if we have >=4 of a positive type
  for (let attempt = 0; attempt < 3; attempt++) {
    const cost = getActionCost(state, 'move');
    if (cost > 2 || state.tokens < cost) break;
    // Count types that are net positive
    const counts = {};
    for (const q of state.queue) {
      const c = CARDS_BY_ID[q.cardId];
      if (!c) continue;
      if (!counts[c.type]) counts[c.type] = { n: 0, pct: 0 };
      counts[c.type].n++;
      counts[c.type].pct += (c.pct || 0);
    }
    const cand = Object.entries(counts)
      .filter(([, v]) => v.n >= 4 && v.pct > 0)
      .sort((a, b) => b[1].pct - a[1].pct)[0];
    if (!cand) break;
    const targetType = cand[0];
    const idxList = [];
    state.queue.forEach((q, i) => { if (CARDS_BY_ID[q.cardId]?.type === targetType) idxList.push(i); });
    let moved = false;
    for (let i = 1; i < idxList.length; i++) {
      if (idxList[i] - idxList[i - 1] > 1) {
        const r = moveCard(state, idxList[i], idxList[i - 1] + 1);
        if (r.ok) moved = true;
        break;
      }
    }
    if (!moved) break;
  }

  // 2. Discard worst negative red cards on trade days (free or 1-2 tokens)
  for (let d = 0; d < 2; d++) {
    const cost = getActionCost(state, 'discard');
    if (cost > 1 || state.tokens < cost || state.queue.length <= 5) break;
    let worstIdx = -1;
    let worstPct = -2;
    state.queue.forEach((q, i) => {
      const c = CARDS_BY_ID[q.cardId];
      if (c && c.color === 'red' && (c.pct || 0) < worstPct) {
        worstPct = c.pct;
        worstIdx = i;
      }
    });
    if (worstIdx !== -1) {
      discardCard(state, worstIdx);
    } else {
      break;
    }
  }
}

const GOOD_PERKS = [
  'strategist', 'efficient', 'rapidfire', 'final_sprint', 'double_down',
  'risk_taker', 'fomo', 'feeder', 'consistent', 'accelerate_plus',
  'control_freak', 'harmony', 'pay_to_work', 'recycler', 'social_butterfly',
  'antiwork', 'poacher', 'lucky'
];

function runOne(seed, difficultyId, policy, characterId='insider') {
  const s = createRun({ seed, characterId, difficultyId });
  let steps = 0;
  let days = 0;
  let unbuyableDays = 0;
  let skipOnlyDays = 0;
  const errors = [];
  const MAX_STEPS = 500;

  while (s.phase !== 'victory' && s.phase !== 'gameover' && steps < MAX_STEPS) {
    steps++;
    if (!Number.isFinite(s.price) || !Number.isFinite(s.balance) || !Number.isFinite(s.tokens)) {
      errors.push(`Non-finite state at step ${steps}: p=${s.price} b=${s.balance} t=${s.tokens}`);
      break;
    }

    if (s.phase === 'market') {
      days++;
      const riskBonus = s.perks.filter(p => p.id === 'risk_taker').reduce((a, b) => a + b.stacks, 0) * 1000;
      const pricedOut = s.price > s.balance + riskBonus;
      const canSkip = canSkipDay(s);
      const canShort = canShortSell(s);
      if (pricedOut) {
        unbuyableDays++;
        if (canSkip && !canShort) skipOnlyDays++;
      }
      if (policy === 'smart') {
        // Use helpful pills tactically
        for (let pi = s.pills.length - 1; pi >= 0; pi--) {
          const pid = s.pills[pi];
          if (pid === 'stimulant' || pid === 'dewormer' || pid === 'digestive' || pid === 'relaxant') {
            usePill(s, pi);
          } else if (pid === 'ice' && estimateQueuePct(s) < 10) {
            usePill(s, pi);
          } else if (pid === 'sleeping_pill' && s.price > s.balance * 0.6) {
            usePill(s, pi);
          } else if (pid === 'poison_pill' && s.price > s.balance * 0.7) {
            usePill(s, pi);
          }
        }
        optimizeQueue(s);
        const netPct = estimateQueuePct(s);

        let action = 'trade';
        if (canShort && netPct < -2) {
          action = 'short';
        } else if (pricedOut) {
          action = canSkip ? 'skip' : (canShort ? 'short' : 'trade');
        } else if (canSkip && netPct < 2 && s.dayInWeek < 5) {
          // Skip flat/red days to farm +10 tokens for perks & let price stay low
          action = 'skip';
        } else if (canSkip && s.dayInWeek === 1 && s.tokens < 15 && netPct < 8) {
          action = 'skip';
        }
        const res = executeDay(s, action);
        if (!res.ok) {
          const fb = action !== 'skip' && canSkip ? executeDay(s, 'skip') : executeDay(s, 'short');
          if (!fb.ok) {
            errors.push(`Stuck on market: ${res.reason} / ${fb.reason}`);
            break;
          }
        }
      } else if (policy === 'reckless') {
        let res = executeDay(s, 'trade');
        if (!res.ok) res = executeDay(s, canSkipDay(s) ? 'skip' : 'short');
        if (!res.ok) { errors.push(`Reckless stuck: ${res.reason}`); break; }
      } else {
        const r = (steps * 37 + s.dayInWeek) % 3;
        const action = r === 0 && canSkipDay(s) ? 'skip' : 'trade';
        let res = executeDay(s, action);
        if (!res.ok) res = executeDay(s, canSkipDay(s) ? 'skip' : 'short');
        if (!res.ok) { errors.push(`Random stuck: ${res.reason}`); break; }
      }
    } else if (s.phase === 'aftermarket') {
      // 1. Draft Red
      if (!s.draft.optional && s.draft.pickedRed < 1 && s.draft.red.length > 0) {
        let idx = 0;
        if (policy === 'smart') {
          let bestScore = -1e9;
          s.draft.red.forEach((o, i) => {
            const c = CARDS_BY_ID[o.cardId];
            // Prefer self-deleting, 0%, or mild red cards
            const score = (c?.pct ?? -10)
              + (c?.special === 'self_delete' ? 12 : 0)
              + (c?.id === 'bear_0' ? 8 : 0)
              + (c?.id === 'humanism' ? 10 : 0)
              + (c?.id === 'chaos' ? 5 : 0);
            if (score > bestScore) { bestScore = score; idx = i; }
          });
        } else if (policy === 'random') {
          idx = steps % s.draft.red.length;
        }
        pickDraftCard(s, 'red', idx);
      }
      // 2. Draft Green
      if ((!s.draft.optional || policy === 'smart') && s.draft.pickedGreen < 1 && s.draft.green.length > 0) {
        let idx = 0;
        if (policy === 'smart') {
          let bestScore = -1e9;
          s.draft.green.forEach((o, i) => {
            const c = CARDS_BY_ID[o.cardId];
            const score = (c?.pct ?? 0)
              + (c?.type === 'bull' ? 5 : 0)
              + (c?.id === 'bear_trap' ? 9 : 0)
              + (c?.id === 'leverage_2' ? 12 : 0)
              + (c?.id === 'level_up' ? 15 : 0)
              + (c?.id === 'repeater' || c?.id === 'overcharge' || c?.id === 'chains' ? 10 : 0)
              + (c?.id === 'scale_in' || c?.id === 'calf' ? 7 : 0);
            if (score > bestScore) { bestScore = score; idx = i; }
          });
        } else if (policy === 'reckless') {
          let bestPct = -1e9;
          s.draft.green.forEach((o, i) => {
            const pct = CARDS_BY_ID[o.cardId]?.pct ?? 0;
            if (pct > bestPct) { bestPct = pct; idx = i; }
          });
        } else {
          idx = steps % s.draft.green.length;
        }
        pickDraftCard(s, 'green', idx);
      }
      // 3. Shop: Smart bot opens perk box when affordable, and buys key pills
      if (policy === 'smart') {
        if (s.shop?.perkBox && !s.shop.perkBox.opened && s.tokens >= s.shop.perkBox.price) {
          const box = openPerkBox(s);
          if (box.ok && s.perkChoices?.length) {
            const ownedIds = new Set(s.perks.map(p => p.id));
            const full = s.perks.length >= s.maxPerkSlots;
            let pIdx = -1;
            let bestRank = 999;
            s.perkChoices.forEach((pid, i) => {
              if (full && !ownedIds.has(pid)) return;
              const rank = GOOD_PERKS.indexOf(pid);
              const effRank = rank !== -1 ? rank : 500;
              if (effRank < bestRank) { bestRank = effRank; pIdx = i; }
            });
            if (pIdx !== -1) {
              const r = pickPerk(s, pIdx);
              if (!r.ok) skipPerkBox(s);
            } else {
              skipPerkBox(s);
            }
          }
        }
        // Buy high-value pills if spare tokens
        if (s.pills.length < s.maxPillSlots && s.shop?.pills) {
          s.shop.pills.forEach((item, i) => {
            if (!item.bought && s.tokens >= item.price + 8 && ['stimulant', 'ice', 'dewormer'].includes(item.pillId)) {
              buyPill(s, i);
            }
          });
        }
      }
      if (!canFinishAftermarket(s)) {
        errors.push(`Cannot finish aftermarket at week ${s.week} day ${s.dayInWeek}`);
        break;
      }
      finishAftermarket(s);
    } else if (s.phase === 'week_summary') {
      proceedNextWeek(s);
    } else if (s.phase === 'connection') {
      const tId = s.connectionOffer.types[0];
      if (policy === 'smart') {
        pickConnection(s, tId, s.pills.length < s.maxPillSlots);
      } else {
        pickConnection(s, tId, true);
      }
    } else {
      errors.push(`Unknown phase ${s.phase}`);
      break;
    }
  }

  if (steps >= MAX_STEPS) errors.push(`Infinite loop guard hit (${MAX_STEPS} steps)`);
  return {
    won: s.phase === 'victory',
    week: s.week,
    balance: s.balance,
    tokens: s.tokens,
    perks: s.perks.length,
    days,
    unbuyableDays,
    skipOnlyDays,
    errors,
  };
}

const SEEDS = 200;
console.log(`=== Insider Trading ${SEEDS}-Seed Balance & Stability Simulation ===`);
let totalErrors = 0;

// Optional character/difficulty pairs use the same seeds as the standard smart policy.
if (process.argv.length > 2) {
  for (const spec of process.argv.slice(2)) {
    const [character,difficulty='trainee'] = spec.split('/');
    let wins = 0;
    for (let i=1;i<=SEEDS;i++) {
      const r=runOne('SIM_'+difficulty+'_'+i,difficulty,'smart',character);
      wins += r.won;
      totalErrors += r.errors.length;
    }
    console.log(character,difficulty,wins*100/SEEDS+'%');
  }
  process.exit(totalErrors ? 1 : 0);
}

for (const diff of ['trainee', 'intern']) {
  console.log(`\n--- Difficulty: ${diff.toUpperCase()} (${SEEDS} seeds each) ---`);
  for (const policy of ['smart', 'reckless', 'random']) {
    let wins = 0;
    let sumWeek = 0;
    let sumBal = 0;
    let sumDays = 0;
    let sumUnbuy = 0;
    let sumSkipOnly = 0;
    let errs = 0;
    const lossWk = {};
    for (let i = 1; i <= SEEDS; i++) {
      const r = runOne(`SIM_${diff}_${i}`, diff, policy);
      if (r.won) wins++;
      else lossWk[r.week] = (lossWk[r.week] || 0) + 1;
      sumWeek += r.week;
      sumBal += r.balance;
      sumDays += r.days;
      sumUnbuy += r.unbuyableDays;
      sumSkipOnly += r.skipOnlyDays;
      if (r.errors.length > 0) {
        errs += r.errors.length;
        if (errs <= 3) console.error(`  [ERR] ${policy} seed ${i}:`, r.errors[0]);
      }
    }
    totalErrors += errs;
    const winPct = ((wins / SEEDS) * 100).toFixed(1);
    const avgWeek = (sumWeek / SEEDS).toFixed(2);
    const unbuyPct = sumDays ? ((sumUnbuy / sumDays) * 100).toFixed(1) : '0.0';
    const skipPct = sumDays ? ((sumSkipOnly / sumDays) * 100).toFixed(1) : '0.0';
    const wkDist = Object.keys(lossWk).sort((a,b)=>a-b).map(w => `W${w}:${lossWk[w]}`).join(' ');
    console.log(`  ${policy.padEnd(9)} | Clear: ${String(wins).padStart(3)}/${SEEDS} (${winPct.padStart(5)}%) | Avg Wk: ${avgWeek} | Unbuy: ${unbuyPct.padStart(4)}% | SkipOnly: ${skipPct.padStart(4)}% | Errors: ${errs}${policy === 'smart' ? ` | Losses: ${wkDist}` : ''}`);
  }
}

if (totalErrors > 0) {
  console.error(`\nFAILED: ${totalErrors} simulation errors detected.`);
  process.exit(1);
}
console.log('\nSIMULATION STABILITY CHECK PASSED: 0 crashes, 0 NaN/Infinity, 0 infinite loops.');
