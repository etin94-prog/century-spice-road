// Pure Queue Combo Detection, Tick Execution & Card/Perk/Pill Effect Resolver
import { CARDS_BY_ID, PERKS, PERKS_BY_ID, PILLS, EVENTS } from './insider-data.mjs?v=22';

export const MIN_PRICE = 0.0001;
export const MAX_PRICE = 1e12;

export function clampPrice(p) {
  if (!Number.isFinite(p) || p < MIN_PRICE) return MIN_PRICE;
  if (p > MAX_PRICE) return MAX_PRICE;
  return Math.round(p * 10000) / 10000;
}

export function getPerkCount(state, perkId) {
  let n = 0;
  for (const p of state.perks) {
    if (p.id === perkId) n += (p.stacks || 1);
  }
  return n;
}

export function addPerkStack(state, perkId, stacks = 1) {
  const def = PERKS_BY_ID[perkId];
  if (!def) return false;
  const existing = state.perks.find(p => p.id === perkId);
  if (existing) {
    existing.stacks = (existing.stacks || 1) + stacks;
  } else {
    // 10 total perk slots (slot 0 is character passive, so max 9 acquired perk types)
    if (state.perks.length >= 9) return false;
    state.perks.push({ id: perkId, stacks });
  }
  // Immediate on-acquire hooks
  if (perkId === 'pharmacist_plus') {
    state.maxPillSlots += 3 * stacks;
  } else if (perkId === 'speedrunner') {
    state.week = Math.min(state.totalWeeks, state.week + stacks);
    state.buffMult = +(state.buffMult + 0.35 * stacks).toFixed(4);
  } else if (perkId === 'accelerate_plus') {
    state.buffMult = +(state.buffMult + 0.50 * stacks).toFixed(4);
  } else if (perkId === 'junky') {
    if (state.pills.length > 0) {
      const gained = state.pills.length * 4;
      state.tokens += gained;
      state.pills = [];
    }
  } else if (perkId === 'annihilate_plus') {
    let removed = 0;
    state.perks = state.perks.filter(p => {
      if (PERKS_BY_ID[p.id]?.cursed) return true;
      removed += (p.stacks || 1);
      return false;
    });
    state.tokens += removed * 12;
  }
  return true;
}

export function getComboThreshold(state) {
  const eff = getPerkCount(state, 'efficient');
  const ineff = state.eventId === 'inefficient' ? 2 : 0;
  return Math.max(2, 5 - eff + ineff);
}

/**
 * Detect contiguous same-type runs >= threshold.
 * Supports `allTypes` wildcard cards (Chaos) joining adjacent type runs.
 * Returns { comboMask: boolean[], comboCount: number, groups: Array<{start,end,type}> }
 */
export function detectCombos(state, queue) {
  const thresh = getComboThreshold(state);
  const n = queue.length;
  const comboMask = new Array(n).fill(false);
  const groups = [];
  if (n < thresh) return { comboMask, comboCount: 0, groups };

  // Evaluate each candidate type across all 12 types present in queue
  const presentTypes = new Set();
  for (const inst of queue) {
    const def = CARDS_BY_ID[inst.cardId];
    if (def && !def.allTypes) presentTypes.add(def.type);
  }
  if (presentTypes.size === 0 && n >= thresh) presentTypes.add('glitch');

  for (const t of presentTypes) {
    let runStart = -1;
    for (let i = 0; i <= n; i++) {
      const inst = i < n ? queue[i] : null;
      const def = inst ? CARDS_BY_ID[inst.cardId] : null;
      const matches = def && (def.type === t || def.allTypes);
      if (matches) {
        if (runStart === -1) runStart = i;
      } else {
        if (runStart !== -1 && i - runStart >= thresh) {
          groups.push({ start: runStart, end: i - 1, type: t });
          for (let k = runStart; k < i; k++) comboMask[k] = true;
        }
        runStart = -1;
      }
    }
  }
  // Count each distinct same-type combo group (e.g. 5 Bulls + 5 Bears = 2 combos!)
  return { comboMask, comboCount: groups.length, groups };
}

export function getEffectiveBuff(state) {
  let mult = 1 + (state.buffMult || 0);
  if (state.eventId === 'dull_market') mult -= 0.25;
  return Math.max(0.15, +mult.toFixed(4));
}

export function getMaxInterest(state) {
  let cap = state.maxInterestBase ?? 5;
  const accel = getPerkCount(state, 'accelerate_plus');
  return Math.max(0, cap - accel * 2);
}

export function calcDailyInterest(state) {
  if (state.eventId === 'zero_interest') return 0;
  const cap = getMaxInterest(state);
  return Math.min(cap, Math.floor(Math.max(0, state.tokens) / 5));
}

export function createCardInstance(state, cardId, rng, opts = {}) {
  const def = CARDS_BY_ID[cardId];
  const uid = 'c' + (++state.nextUid);
  let dynPct = null;
  if (def?.special === 'champ' && rng) dynPct = rng.int(0, 10);
  if (def?.special === 'chimp' && rng) dynPct = -rng.int(0, 10);
  return {
    uid,
    cardId,
    bonusPct: opts.bonusPct || 0,
    bonusTriggers: opts.bonusTriggers || 0,
    uses: 0,
    alphaSlot: 0,
    alphaBonus: 0,
    streak: 0,
    locked: !!opts.locked,
    marked: !!opts.marked,
    dynPct,
  };
}

export function rollCardDrawValues(inst, rng) {
  const def = CARDS_BY_ID[inst.cardId];
  if (!def) return;
  if (def.special === 'champ') inst.dynPct = rng.int(0, 10);
  else if (def.special === 'chimp') inst.dynPct = -rng.int(0, 10);
}

export function chanceWithLucky(state, rng, baseProb) {
  const lucky = getPerkCount(state, 'lucky');
  const p = Math.min(0.95, baseProb * Math.pow(1.5, lucky));
  return rng.chance(p);
}

/**
 * Execute the full daily card queue left-to-right and return structured tick logs for animation.
 */
export function resolveQueue(state, mode, rng) {
  const queue = state.queue;
  const n = queue.length;
  const ticks = [];
  const log = [];

  // 1. Detect Combos before execution
  const { comboMask, comboCount } = detectCombos(state, queue);

  // Combo token rewards + Strategist Market Value bonus
  let marketValueBonus = 0; // fractional e.g. 0.12 = +12%
  if (comboCount > 0) {
    const consistent = getPerkCount(state, 'consistent');
    const bonusTok = comboCount * (2 + consistent * 3);
    state.tokens += bonusTok;
    log.push(`콤보 ${comboCount}회 발동! (+${bonusTok} 토큰)`);
    const strat = getPerkCount(state, 'strategist');
    if (strat > 0) {
      marketValueBonus += comboCount * 0.12 * strat;
      log.push(`전략가 특전: 시장가치 +${Math.round(comboCount * 12 * strat)}%`);
    }
  }

  // Harmony perk: 4+ distinct types in queue -> permanent +0.05x BUFF
  const harmony = getPerkCount(state, 'harmony');
  if (harmony > 0) {
    const typeSet = new Set(queue.map(q => CARDS_BY_ID[q.cardId]?.type).filter(Boolean));
    if (typeSet.size >= 4) {
      const gain = +(0.05 * harmony).toFixed(4);
      state.buffMult = +(state.buffMult + gain).toFixed(4);
      log.push(`하모니 발동: 전역 BUFF +${gain.toFixed(2)}x`);
    }
  }

  // Per-day temporary modifiers
  const extraTriggers = new Array(n).fill(0);
  const tempMult = new Array(n).fill(1);
  const deletedUids = new Set();
  const seenTodayCardIds = new Set();
  const streakIncrementedToday = new Set();
  const tempCardBackups = new Map();
  const backupCard = (q) => {
    if (!tempCardBackups.has(q.uid)) {
      tempCardBackups.set(q.uid, { cardId: q.cardId, dynPct: q.dynPct, uses: q.uses });
    }
  };

  // Pre-scan perks that grant fixed trigger bonuses
  const rapidfire = getPerkCount(state, 'rapidfire');
  if (rapidfire > 0 && n > 0) extraTriggers[0] += 3 * rapidfire;

  const cursedRapid = getPerkCount(state, 'cursed_rapid');
  if (cursedRapid > 0) {
    if (n > 0) extraTriggers[0] += 2 * cursedRapid;
    if (n > 1) extraTriggers[1] += 2 * cursedRapid;
  }

  const finalSprint = getPerkCount(state, 'final_sprint');
  if (finalSprint > 0) {
    for (let i = Math.max(0, n - 3); i < n; i++) extraTriggers[i] += finalSprint;
  }

  const payToWork = getPerkCount(state, 'pay_to_work');
  if (payToWork > 0) {
    for (let i = 0; i < n; i++) extraTriggers[i] += payToWork;
  }

  const theShort = getPerkCount(state, 'the_short');
  if (theShort > 0) {
    const firstRed = queue.findIndex(q => CARDS_BY_ID[q.cardId]?.color === 'red');
    if (firstRed !== -1) extraTriggers[firstRed] += theShort;
  }

  const doubleDown = getPerkCount(state, 'double_down');
  if (doubleDown > 0 && n > 0) tempMult[n - 1] *= Math.pow(2, doubleDown);

  // Picker's Market event: first half no effect, second half +1 trigger
  const halfIdx = Math.floor(n / 2);
  if (state.eventId === 'pickers_market') {
    for (let i = halfIdx; i < n; i++) extraTriggers[i] += 1;
  }

  let monkeyDeletedToday = false;
  let monkeyTempBoost = 1;
  const pharmaIndices = queue.map((q, idx) => (CARDS_BY_ID[q.cardId]?.type === 'pharma' ? idx : -1)).filter(x => x >= 0);

  const deleteFromDeck = (uid, reason) => {
    if (deletedUids.has(uid)) return;
    deletedUids.add(uid);
    const rec = getPerkCount(state, 'recycler');
    if (rec > 0) {
      marketValueBonus += 0.09 * rec;
    }
    if (reason) log.push(reason);
  };

  const applySingleTrigger = (idx, inst, isRepeat = false) => {
    if (deletedUids.has(inst.uid)) return;
    const def = CARDS_BY_ID[inst.cardId];
    if (!def) return;

    seenTodayCardIds.add(def.id);
    const openPrice = state.price, openingShares = state.shares;
    let basePct = (inst.dynPct !== null && inst.dynPct !== undefined) ? inst.dynPct : def.pct;
    basePct += (inst.bonusPct || 0);
    let tokenDelta = 0;
    let cashDelta = 0;
    let note = '';

    // Special card effects
    switch (def.special) {
      case 'calf':
        basePct = queue.filter(q => !deletedUids.has(q.uid) && CARDS_BY_ID[q.cardId]?.type === 'bull').length;
        break;
      case 'cub':
        basePct = -queue.filter(q => !deletedUids.has(q.uid) && CARDS_BY_ID[q.cardId]?.type === 'bear').length;
        break;
      case 'bull_trap':
      case 'bear_trap': {
        const targetType = def.special === 'bull_trap' ? 'bull' : 'bear';
        const adj = [idx - 1, idx + 1].find(j => j >= 0 && j < n && !deletedUids.has(queue[j].uid) && CARDS_BY_ID[queue[j].cardId]?.type === targetType);
        if (adj !== undefined) {
          deleteFromDeck(queue[adj].uid, `${def.ko}: 인접 카드 삭제`);
          deleteFromDeck(inst.uid);
          note = '인접 삭제';
        }
        break;
      }
      case 'bull_statue':
      case 'bear_statue': {
        const prefix = def.special === 'bull_statue' ? 'bull_' : 'bear_';
        for (const j of [idx - 1, idx + 1]) {
          if (j >= 0 && j < n && !deletedUids.has(queue[j].uid)) {
            const num = rng.pick([1, 2, 3, 4, 5, 6]);
            queue[j].cardId = prefix + num;
            queue[j].dynPct = null;
          }
        }
        note = '인접 변환';
        break;
      }
      case 'bottom_fisher':
        if (state.price < 50) {
          inst.bonusPct = (inst.bonusPct || 0) + 2;
          basePct += 2;
          note = '저점 성장 +2%';
        }
        break;
      case 'the_whale': {
        let ate = 0;
        for (let j = 0; j < n; j++) {
          if (j !== idx && !deletedUids.has(queue[j].uid) && CARDS_BY_ID[queue[j].cardId]?.type === 'investor') {
            deleteFromDeck(queue[j].uid);
            ate++;
          }
        }
        if (ate > 0) {
          inst.bonusPct = (inst.bonusPct || 0) + ate * 2;
          note = `투자자 ${ate}장 흡수`;
        }
        break;
      }
      case 'banker': {
        let t = 1;
        if (state.price < 100) t++;
        if (state.price < 10) t++;
        if (state.price < 1) t++;
        if (state.price < 0.1) t++;
        tokenDelta += t;
        note = `+${t}토큰`;
        break;
      }
      case 'the_reaper':
        if (state.price > 10) {
          state.price = 10;
          state.tokens = 0;
          note = '주가 $10 · 토큰 소실';
        }
        break;
      case 'scale_in':
        inst.bonusPct = (inst.bonusPct || 0) + 1;
        note = '영구 +1%';
        break;
      case 'leverage_2':
        if (mode === 'trade' && state.shares > 0) {
          state.shares = Math.max(state.shares + 1, Math.floor(state.shares * 1.5));
          note = `주식 ×1.5 (${state.shares}주)`;
        }
        break;
      case 'noise':
        basePct = rng.int(-4, 4);
        break;
      case 'self_delete':
        deleteFromDeck(inst.uid);
        note = '자가 삭제';
        break;
      case 'reset_price':
        state.price = 100;
        deleteFromDeck(inst.uid);
        note = '주가 $100 리셋';
        break;
      case 'alpha':
        if (idx === (inst.alphaSlot || 0)) {
          const b = 1 + (inst.alphaBonus || 0);
          basePct = b;
          tokenDelta += b;
          inst.alphaSlot = ((inst.alphaSlot || 0) + 1) % Math.max(1, n);
          inst.alphaBonus = (inst.alphaBonus || 0) + 1;
          note = `알파 적중 +${b}%/+${b}T`;
        } else {
          basePct = 0;
        }
        break;
      case 'singularity':
        if (queue.every(q => CARDS_BY_ID[q.cardId]?.type === 'system')) {
          for (let j = 0; j < n; j++) {
            if (j !== idx) deleteFromDeck(queue[j].uid);
          }
          const nonCursed = PERKS.filter(p => !p.cursed);
          const pick = rng.pick(nonCursed);
          if (pick) addPerkStack(state, pick.id, 2);
          note = `특이점! ${pick?.ko} +2`;
        }
        break;
      case 'repeater':
        if (!isRepeat) {
          for (let j = Math.max(0, idx - 2); j < idx; j++) {
            applySingleTrigger(j, queue[j], true);
          }
          if (chanceWithLucky(state, rng, 0.8)) deleteFromDeck(inst.uid);
          note = '왼쪽 2장 재발동';
        }
        break;
      case 'overcharge':
        if (idx + 1 < n) extraTriggers[idx + 1] += 2;
        inst.uses = (inst.uses || 0) + 1;
        if (inst.uses >= 5) deleteFromDeck(inst.uid);
        note = '우측 발동 +2';
        break;
      case 'the_tribe':
        basePct = state.deck.filter(d => CARDS_BY_ID[d.cardId]?.type === 'monkey').length;
        break;
      case 'monkey_biz':
        monkeyTempBoost *= 1.5;
        note = '원숭이 ×1.5';
        break;
      case 'trade_guru': {
        const adj = [idx - 1, idx + 1].find(j => j >= 0 && j < n && !deletedUids.has(queue[j].uid) && CARDS_BY_ID[queue[j].cardId]?.type === 'monkey');
        if (adj !== undefined) {
          deleteFromDeck(queue[adj].uid);
          basePct = 10 + (inst.bonusPct || 0);
          note = '원숭이 흡수 +10%';
        }
        break;
      }
      case 'apes':
        if (idx - 1 >= 0 && !deletedUids.has(queue[idx - 1].uid)) {
          queue[idx - 1].cardId = 'apes';
          note = '좌측 복제';
        }
        break;
      case 'devolution':
        for (const j of [idx - 1, idx + 1]) {
          if (j >= 0 && j < n && !deletedUids.has(queue[j].uid) && CARDS_BY_ID[queue[j].cardId]?.type !== 'monkey') {
            queue[j].cardId = 'champ';
            queue[j].dynPct = rng.int(1, 10);
          }
        }
        note = '인접 챔프화';
        break;
      case 'the_kong':
        if (!queue.some(q => q.cardId === 'null_card')) {
          for (let j = 0; j < n; j++) {
            if (j !== idx) deleteFromDeck(queue[j].uid);
          }
          inst.bonusPct = Math.min(200, (inst.bonusPct || 0) * 2 + 2);
          note = '더 콩 2배 각성!';
        }
        break;
      case 'wukong':
        if (idx + 1 < n && !deletedUids.has(queue[idx + 1].uid)) {
          const cid = queue[idx + 1].cardId;
          for (let k = 0; k < 3; k++) state.deck.push(createCardInstance(state, cid, rng));
          deleteFromDeck(inst.uid);
          note = '우측 3장 복제';
        }
        break;
      case 'early_bird':
        if (idx !== 0) basePct = 0;
        break;
      case 'sleeping_owl':
        if (idx === 0) basePct = 0;
        break;
      case 'swan':
        if (chanceWithLucky(state, rng, 0.2)) {
          inst.cardId = 'black_swan_c';
          note = '흑조 변이';
        }
        break;
      case 'black_swan_c':
        if (chanceWithLucky(state, rng, 1 / 3)) {
          inst.cardId = 'swan';
          note = '백조 변이';
        }
        break;
      case 'black_swan_u':
        state.tokens = Math.max(0, state.tokens - 3);
        state.buffMult = +(state.buffMult + 0.03).toFixed(4);
        note = 'BUFF +0.03x';
        break;
      case 'dinosaur': {
        basePct = +(state.tokens * 0.5).toFixed(2);
        const lost = Math.floor(state.tokens / 3);
        tokenDelta -= lost;
        note = `+${basePct}% (-${lost}T)`;
        break;
      }
      case 'icarus': {
        const steps = Math.floor(state.tokens / 50);
        basePct = 10 * Math.pow(2, Math.min(6, steps));
        tokenDelta -= state.tokens;
        note = `이카루스 +${basePct}%`;
        break;
      }
      case 'phoenix':
        if (state.tokens < 10) {
          tokenDelta += 100;
          deleteFromDeck(inst.uid);
          note = '불사조 +100T!';
        }
        break;
      case 'breakthrough':
        if (state.pills.length < state.maxPillSlots) {
          const rarePills = PILLS.filter(p => p.rarity === 'rare');
          const p = rng.pick(rarePills);
          if (p) state.pills.push(p.id);
        }
        deleteFromDeck(inst.uid);
        note = '희귀 알약 획득';
        break;
      case 'peak_season':
        if (state.pills.length > 0) {
          tokenDelta += state.pills.length * 5;
          state.pills = [];
          note = `알약 매각 +${tokenDelta}T`;
        }
        break;
      case 'off_label': {
        let added = 0;
        while (state.pills.length < state.maxPillSlots && added < 2) {
          state.pills.push(rng.pick(PILLS).id);
          added++;
        }
        note = `알약 +${added}`;
        break;
      }
      case 'pandemic':
        basePct = 2 + state.pills.length * 3 + (inst.bonusPct || 0);
        break;
      case 'third_wheel':
        state.baseQueueSize = Math.min(14, state.baseQueueSize + 1);
        if (chanceWithLucky(state, rng, 0.8)) deleteFromDeck(inst.uid);
        note = '큐 슬롯 +1';
        break;
      case 'half_delete':
        if (chanceWithLucky(state, rng, 0.5)) deleteFromDeck(inst.uid);
        break;
      case 'streak_pct':
        if (!streakIncrementedToday.has(inst.uid)) {
          streakIncrementedToday.add(inst.uid);
          inst.streak = (inst.streak || 0) + 1;
        }
        basePct = 2 + (inst.streak || 1) + (inst.bonusPct || 0);
        break;
      case 'chains':
        for (let j = idx + 1; j < n; j++) {
          if (CARDS_BY_ID[queue[j].cardId]?.type !== 'tool') extraTriggers[j] += 1;
        }
        note = '우측 발동 +1';
        break;
      case 'factory':
        if (chanceWithLucky(state, rng, 0.5) && state.pills.length < state.maxPillSlots) {
          state.pills.push('stimulant');
          note = '흥분제 획득';
        }
        break;
      case 'extortion':
        if (!streakIncrementedToday.has(inst.uid)) {
          streakIncrementedToday.add(inst.uid);
          inst.streak = (inst.streak || 0) + 1;
        }
        tokenDelta += (inst.streak || 1);
        note = `갈취 +${inst.streak || 1}T`;
        break;
      case 'martial_law':
        if (!streakIncrementedToday.has(inst.uid)) {
          streakIncrementedToday.add(inst.uid);
          inst.streak = (inst.streak || 0) + 1;
        }
        if ((inst.streak || 0) >= 10) {
          const p = rng.pick(PERKS.filter(x => !x.cursed));
          if (p) addPerkStack(state, p.id, 1);
          inst.streak = 0;
          note = `계엄 보상 ${p?.ko}`;
        }
        break;
      case 'bribe':
        if (!streakIncrementedToday.has(inst.uid)) {
          streakIncrementedToday.add(inst.uid);
          inst.streak = (inst.streak || 0) + 1;
        }
        cashDelta += (inst.streak || 1) * 150;
        note = `뇌물 +$${cashDelta}`;
        break;
      case 'inflation_c':
        basePct = -Math.min(20, +(state.tokens * 0.5).toFixed(2));
        tokenDelta += 1;
        break;
      case 'new_normal':
        inst.bonusPct = (inst.bonusPct || 0) + 1;
        break;
      case 'the_mirror':
        if (!isRepeat && idx + 1 < n) {
          const targetId = queue[idx + 1].cardId;
          for (let j = 0; j < n; j++) {
            if (j !== idx) {
              backupCard(queue[j]);
              queue[j].cardId = targetId;
            }
          }
          note = '큐 전체 임시 복제!';
        }
        break;
      case 'level_up':
        for (let j = 0; j < n; j++) {
          if (j !== idx) queue[j].bonusTriggers = (queue[j].bonusTriggers || 0) + 1;
        }
        deleteFromDeck(inst.uid);
        note = '전체 발동 영구 +1';
        break;
      default:
        break;
    }

    // Ice pill: negate red/negative price drops today
    if (state.iceActiveToday && basePct < 0) {
      basePct = 0;
      note = note ? `${note} · 아이스 방어` : '아이스 방어';
    }

    // Apply BUFF multiplier + Monkey temp boost + Double Down
    let effectivePct = basePct * getEffectiveBuff(state) * tempMult[idx];
    if (def.type === 'monkey') effectivePct *= monkeyTempBoost;
    effectivePct = Math.max(-95, Math.min(500, +effectivePct.toFixed(2)));

    // Apply price change multiplicatively tick-by-tick
    const newPrice = clampPrice(state.price * (1 + effectivePct / 100));
    state.price = newPrice;
    state.tokens = Math.max(0, state.tokens + tokenDelta);
    if (cashDelta !== 0) state.balance += cashDelta;

    // Max uses (Demand Shock / Supply Shock cards)
    if (def.maxUses) {
      inst.uses = (inst.uses || 0) + 1;
      if (inst.uses >= def.maxUses) deleteFromDeck(inst.uid);
    }

    // Perk reactions on trigger
    if (def.type === 'bird') {
      const crow = getPerkCount(state, 'crowlike');
      if (crow > 0 && chanceWithLucky(state, rng, 1 / 3)) {
        state.tokens += crow;
        tokenDelta += crow;
      }
    }
    if (def.type === 'investor') {
      const sb = getPerkCount(state, 'social_butterfly');
      if (sb > 0) marketValueBonus += 0.02 * sb;
    }
    if (idx === 1) {
      const ru = getPerkCount(state, 'runners_up');
      if (ru > 0) {
        state.tokens += ru;
        tokenDelta += ru;
      }
    }
    if (effectivePct >= 5 && mode === 'trade' && state.shares >= 1) {
      const fomo = getPerkCount(state, 'fomo');
      if (fomo > 0) {
        state.shares += fomo;
        note = note ? `${note} · FOMO +${fomo}주` : `FOMO +${fomo}주`;
      }
    }
    if (effectivePct < 0) {
      const contr = getPerkCount(state, 'contrarian');
      if (contr > 0) {
        state.contrarianStacks = (state.contrarianStacks || 0) + contr;
        if (state.contrarianStacks >= 50) {
          const gain = Math.min(50, state.tokens);
          state.tokens += gain;
          state.contrarianStacks = 0;
          state.perks = state.perks.filter(p => p.id !== 'contrarian');
          log.push(`역발상가 50스택 발동! 토큰 +${gain}`);
        }
      }
    }
    if ((def.type === 'bull' || def.type === 'bear')) {
      const poach = getPerkCount(state, 'poacher');
      if (poach > 0 && state.deck.length - deletedUids.size > 4 && chanceWithLucky(state, rng, 0.2)) {
        deleteFromDeck(inst.uid, `밀렵꾼: ${def.ko} 삭제`);
      }
    }
    if (def.type === 'monkey' && !monkeyDeletedToday) {
      const gor = getPerkCount(state, 'gorilla_mkt');
      if (gor > 0) {
        monkeyDeletedToday = true;
        monkeyTempBoost *= Math.pow(2, gor);
        deleteFromDeck(inst.uid, `고릴라 마케팅: ${def.ko} 삭제, 원숭이 ×2`);
      }
    }

    ticks.push({
      slot: idx,
      uid: inst.uid,
      cardId: inst.cardId,
      name: def.ko,
      type: def.type,
      color: def.color,
      combo: comboMask[idx],
      enhanced:!!inst.enhanced, openingShares, closingShares: state.shares,
      open: openPrice,
      close: state.price,
      high: Math.max(openPrice, state.price),
      low: Math.min(openPrice, state.price),
      pct: effectivePct,
      tokenDelta,
      cashDelta,
      deleted: deletedUids.has(inst.uid),
      note,
    });
  };

  // Main left-to-right queue loop
  for (let i = 0; i < n; i++) {
    if (state.eventId === 'pickers_market' && i < halfIdx) continue;
    const inst = queue[i];
    if (deletedUids.has(inst.uid)) continue;
    const def = CARDS_BY_ID[inst.cardId];
    if (!def) continue;

    let triggers = 1 + (inst.bonusTriggers || 0) + extraTriggers[i] + (comboMask[i] ? 1 : 0);
    if (state.eventId === 'oil_shock' && def.color === 'red' && chanceWithLucky(state, rng, 0.5)) {
      triggers += 1;
    }

    // Feeder perk: 1/5 chance per trigger to retrigger Bull/Bear (max +5)
    let feederAdds = 0;
    const feeder = getPerkCount(state, 'feeder');
    let executed = 0;
    for (let t = 0; t < triggers && executed < 12; t++) {
      if (deletedUids.has(inst.uid)) break;
      applySingleTrigger(i, inst, t > 0);
      executed++;
      if (feeder > 0 && (def.type === 'bull' || def.type === 'bear') && feederAdds < 5 && chanceWithLucky(state, rng, 0.2)) {
        triggers++;
        feederAdds++;
      }
    }

    // One Trick Pony perk: if a card triggers >5 times in a day
    if (executed > 5 && getPerkCount(state, 'one_trick') > 0) {
      state.perks = state.perks.filter(p => p.id !== 'one_trick');
      const other = state.perks.find(p => !PERKS_BY_ID[p.id]?.cursed);
      if (other) {
        other.stacks = (other.stacks || 1) + 3;
        log.push(`원 트릭 포니 발동! ${PERKS_BY_ID[other.id]?.ko} +3스택`);
      }
    }

    // Hostile Takeover perk: if only 1 Pharma card in queue
    if (pharmaIndices.length === 1 && pharmaIndices[0] === i && getPerkCount(state, 'hostile_takeover') > 0) {
      deleteFromDeck(inst.uid, '적대적 인수: 제약 카드 삭제');
      if (state.pills.length < state.maxPillSlots) {
        const p = rng.pick(PILLS);
        state.pills.push(p.id);
        log.push(`적대적 인수: [${p.ko}] 알약 획득`);
      }
    }
  }

  // Restructuring event: last card deletes itself after triggering
  if (state.eventId === 'restructuring' && n > 0) {
    deleteFromDeck(queue[n - 1].uid, '구조조정 이벤트: 마지막 카드 삭제');
  }

  // Reset consecutive-day streak on cards not triggered today (tracked per card uid)
  for (const d of state.deck) {
    const def = CARDS_BY_ID[d.cardId];
    if (def && ['streak_pct', 'extortion', 'martial_law', 'bribe'].includes(def.special)) {
      if (!streakIncrementedToday.has(d.uid)) d.streak = 0;
    }
  }

  // Restore temporary card transforms (e.g. The Mirror) after queue finishes
  if (tempCardBackups.size > 0) {
    for (const q of queue) {
      const bk = tempCardBackups.get(q.uid);
      if (bk && !deletedUids.has(q.uid)) {
        q.cardId = bk.cardId;
        q.dynPct = bk.dynPct;
        q.uses = bk.uses;
      }
    }
  }

  // Permanently remove deleted cards from deck
  if (deletedUids.size > 0) {
    state.deck = state.deck.filter(d => !deletedUids.has(d.uid));
  }

  // Lockdown event: lock 3 random surviving cards in queue for tomorrow
  state.nextLockedUids = [];
  if (state.eventId === 'lockdown') {
    const survivors = queue.filter(q => !deletedUids.has(q.uid));
    const locked = rng.shuffle(survivors).slice(0, 3);
    state.nextLockedUids = locked.map(q => q.uid);
  }
  // Preserve Narcotic locks as well
  for (const q of queue) {
    if (q.locked && !deletedUids.has(q.uid) && !state.nextLockedUids.includes(q.uid)) {
      state.nextLockedUids.push(q.uid);
    }
  }

  return { ticks, log, comboCount, marketValueBonus };
}
