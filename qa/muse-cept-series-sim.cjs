// Series-wide AI-vs-AI mass simulation (measurement only; does not change game code).
// Usage: node qa/muse-cept-series-sim.cjs --seeds=500 --out=<file.json>
//        [--editions=ps2,dc,...] [--configs=duel2,free4,teams4] [--seed-base=N]
//        [--restore=100] [--action-cap=20000]
// All seats are AI (humans=0), aiLevel=1, edition default map, target=map default,
// roundLimit=40. Math.random is replaced by a seeded LCG per game so runs reproduce.
const fs = require('node:fs');
const path = require('node:path');
const base = require('../dist/cept-engine');

const arg = (name, dflt) => {
  const hit = process.argv.find(a => a.startsWith('--' + name + '='));
  return hit ? hit.split('=').slice(1).join('=') : dflt;
};
const EDITIONS = arg('editions', 'ps2,dc,saturn,ps1,3ds,saga,revolt,begins').split(',');
const CONFIGS = arg('configs', 'duel2,free4,teams4').split(',');
const SEEDS = Number(arg('seeds', '500'));
const SEED_FROM = Number(arg('seed-from', '0'));
const SEED_BASE = Number(arg('seed-base', '20261219'));
const RESTORE = Number(arg('restore', '100'));
const ACTION_CAP = Number(arg('action-cap', '20000'));
const OUT = arg('out', null);
const ISSUE_DIR = arg('issue-dir', null);

const CONFIG_DEF = {
  duel2: { count: 2, alliance: 'duel' },
  free4: { count: 4, alliance: 'duel' },
  teams4: { count: 4, alliance: 'teams' },
};
// Actions whose second element is a hand index of the acting seat.
const HAND_ACTIONS = new Set(['cast', 'summon', 'invade', 'weapon', 'armor', 'tool',
  'talisman', 'discard', 'breakCard', 'suppressCard', 'creature', 'sacrifice']);

let rngState = 1;
function seedRng(seed) {
  rngState = seed >>> 0 || 1;
  Math.random = () => ((rngState = Math.imul(rngState, 1664525) + 1013904223 >>> 0) / 4294967296);
}

function invariants(C, s) {
  const bad = [];
  s.players.forEach((p, i) => {
    if (!Number.isFinite(p.cash)) bad.push(`seat${i} cash=${p.cash}`);
    const t = C.total(s, i);
    if (!Number.isFinite(t)) bad.push(`seat${i} total=${t}`);
    for (const id of p.hand) {
      if (!Number.isInteger(id) || id < 0 || id >= C.cards.length) bad.push(`seat${i} hand id=${id}`);
    }
  });
  s.tiles.forEach((tile, i) => {
    if (!Number.isInteger(tile.owner) || tile.owner < -1 || tile.owner >= s.players.length)
      bad.push(`tile${i} owner=${tile.owner}`);
    if (tile.unit) {
      if (!Number.isInteger(tile.unit.id) || tile.unit.id < 0 || tile.unit.id >= C.cards.length)
        bad.push(`tile${i} unit id=${tile.unit.id}`);
      if (!(tile.unit.hp > 0)) bad.push(`tile${i} unit hp=${tile.unit.hp}`);
    }
  });
  return bad;
}

function runGame(C, cfg, seed, snapshotAt) {
  seedRng(seed);
  const s0 = C.start(cfg.count, 0, 0, undefined, undefined, undefined, 1, cfg.alliance, 40);
  let s = s0;
  const rec = {
    seed, finished: false, stalled: false, rounds: 0, actions: 0,
    winnerSeat: null, winners: [], tie: false, endReason: null,
    illegal: 0, exceptions: [], invariantViolations: [], cardUse: {},
    totals: null, snapshotTaken: false,
  };
  let snapshot = null, snapshotRng = null;
  try {
    while (s.phase !== 'over') {
      if (rec.actions >= ACTION_CAP) { rec.stalled = true; break; }
      if (snapshotAt != null && !rec.snapshotTaken && rec.actions >= snapshotAt) {
        snapshot = JSON.stringify(s);
        snapshotRng = rngState;
        rec.snapshotTaken = true;
        // Restore immediately and continue from the restored copy.
        s = JSON.parse(snapshot);
        rngState = snapshotRng;
      }
      const seat = C.actor(s);
      const action = C.ai(s);
      if (Array.isArray(action) && HAND_ACTIONS.has(action[0]) &&
          Number.isInteger(action[1]) && s.players[seat].hand[action[1]] != null) {
        const id = s.players[seat].hand[action[1]];
        rec.cardUse[id] = (rec.cardUse[id] || 0) + 1;
      }
      const ok = C.play(s, action);
      rec.actions++;
      if (!ok) {
        rec.illegal++;
        rec.exceptions.push({ action: rec.actions, kind: 'illegal', detail: JSON.stringify(action), phase: s.phase });
        break;
      }
      if (rec.actions % 25 === 0) {
        const bad = invariants(C, s);
        if (bad.length) rec.invariantViolations.push({ action: rec.actions, bad: bad.slice(0, 10) });
      }
    }
  } catch (e) {
    rec.exceptions.push({ action: rec.actions, kind: 'exception', detail: String(e && e.stack || e).slice(0, 500), phase: s.phase });
  }
  rec.finished = s.phase === 'over';
  rec.rounds = s.round;
  rec.endReason = s.endReason || (rec.finished ? 'goal' : null);
  const o = C.outcome(s);
  rec.winners = o.winners;
  rec.tie = o.tie;
  rec.winnerSeat = rec.finished && !o.tie ? s.winner : null;
  rec.totals = s.players.map((_, i) => C.total(s, i));
  rec.finalState = s;
  return rec;
}

function summaryOf(rec) {
  return {
    finished: rec.finished, stalled: rec.stalled, rounds: rec.rounds,
    actions: rec.actions, winnerSeat: rec.winnerSeat, winners: rec.winners,
    tie: rec.tie, endReason: rec.endReason, totals: rec.totals,
  };
}

const results = {
  meta: {
    startedAt: new Date().toISOString(), seedsPerConfig: SEEDS, seedFrom: SEED_FROM,
    seedBase: SEED_BASE, restoreGames: RESTORE, actionCap: ACTION_CAP,
    aiLevel: 1, roundLimit: 40, target: 'map default', map: 'edition default',
    note: 'AI 대리 플레이 결과',
  },
  combos: [],
};

for (const edition of EDITIONS) {
  const C = edition === 'ps2' ? base : base.createEdition(edition);
  for (const configName of CONFIGS) {
    const cfg = CONFIG_DEF[configName];
    const combo = {
      edition, config: configName, supported: true, games: 0, finished: 0,
      stalled: 0, illegal: 0, exceptions: 0, invariantViolations: 0,
      restoreChecked: 0, restoreMismatch: 0, winsBySeat: {}, ties: 0,
      endReasons: {}, rounds: [], actions: [], cardUse: {}, issues: [],
    };
    const t0 = Date.now();
    for (let n = SEED_FROM; n < SEED_FROM + SEEDS; n++) {
      const seed = (SEED_BASE + EDITIONS.indexOf(edition) * 1000003 +
        CONFIGS.indexOf(configName) * 100003 + n * 7919) >>> 0;
      let rec;
      try {
        rec = runGame(C, cfg, seed, null);
      } catch (e) {
        combo.supported = false;
        combo.unsupportedReason = String(e && e.message || e);
        break;
      }
      combo.games++;
      combo.finished += Number(rec.finished);
      combo.stalled += Number(rec.stalled);
      combo.illegal += rec.illegal;
      combo.exceptions += rec.exceptions.length;
      combo.invariantViolations += rec.invariantViolations.length;
      combo.ties += Number(rec.tie);
      if (rec.winnerSeat != null) combo.winsBySeat[rec.winnerSeat] = (combo.winsBySeat[rec.winnerSeat] || 0) + 1;
      if (rec.endReason) combo.endReasons[rec.endReason] = (combo.endReasons[rec.endReason] || 0) + 1;
      combo.rounds.push(rec.rounds);
      combo.actions.push(rec.actions);
      for (const [id, c] of Object.entries(rec.cardUse)) combo.cardUse[id] = (combo.cardUse[id] || 0) + c;

      const hasIssue = rec.illegal || rec.exceptions.length || rec.invariantViolations.length || rec.stalled;
      if (hasIssue && combo.issues.length < 20) {
        const issue = {
          seed, edition, config: configName, actions: rec.actions, phase: rec.finalState.phase,
          illegal: rec.illegal, exceptions: rec.exceptions, invariantViolations: rec.invariantViolations,
          stalled: rec.stalled,
        };
        if (ISSUE_DIR) {
          fs.mkdirSync(ISSUE_DIR, { recursive: true });
          const file = path.join(ISSUE_DIR, `${edition}-${configName}-seed${seed}.json`);
          fs.writeFileSync(file, JSON.stringify({ ...issue, state: rec.finalState }));
          issue.stateFile = file;
        }
        combo.issues.push(issue);
      }

      if (n - SEED_FROM < RESTORE) {
        const snapshotAt = 50 + (seed % 400);
        const restored = runGame(C, cfg, seed, snapshotAt);
        combo.restoreChecked++;
        const a = JSON.stringify(summaryOf(rec)), b = JSON.stringify(summaryOf(restored));
        if (a !== b) {
          combo.restoreMismatch++;
          if (combo.issues.length < 20) combo.issues.push({
            seed, edition, config: configName, kind: 'restore-mismatch', snapshotAt,
            plain: summaryOf(rec), restored: summaryOf(restored),
          });
        }
      }
    }
    combo.elapsedSec = Math.round((Date.now() - t0) / 1000);
    // Card usage names (top / never used) resolved here so reports need no engine.
    const used = Object.entries(combo.cardUse)
      .map(([id, c]) => ({ id: Number(id), name: C.cards[id]?.name, kind: C.cards[id]?.kind, count: c }))
      .sort((a, b) => b.count - a.count);
    combo.topCards = used.slice(0, 20);
    combo.neverUsedCards = C.cards
      .map((card, id) => ({ id, name: card.name, kind: card.kind, catalogOnly: !!card.catalogOnly, unlisted: !!card.unlisted }))
      .filter(card => !combo.cardUse[card.id] && !card.catalogOnly && !card.unlisted)
      .slice(0, 20);
    combo.neverUsedCount = C.cards.filter((card, id) => !combo.cardUse[id] && !card.catalogOnly && !card.unlisted).length;
    delete combo.cardUse;
    results.combos.push(combo);
    console.log(`${edition} ${configName}: games=${combo.games} finished=${combo.finished} ` +
      `stalled=${combo.stalled} illegal=${combo.illegal} exc=${combo.exceptions} ` +
      `inv=${combo.invariantViolations} restore=${combo.restoreChecked}/${combo.restoreMismatch} ` +
      `wins=${JSON.stringify(combo.winsBySeat)} ties=${combo.ties} ${combo.elapsedSec}s`);
    if (OUT) fs.writeFileSync(OUT, JSON.stringify(results));
  }
}
results.meta.finishedAt = new Date().toISOString();
if (OUT) fs.writeFileSync(OUT, JSON.stringify(results));
console.log('SERIES_SIM_DONE');
