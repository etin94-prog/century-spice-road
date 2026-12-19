// Analyze A soak JSONs: p50/p95/p99/max, >250ms count, turns/min, final log row.
const fs = require('node:fs');
const pct = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
const rows = {};
for (const side of ['before', 'after']) {
  rows[side] = [];
  for (let i = 1; i <= 3; i++) {
    const p = `${__dirname}/soak-${side}-${i}.json`;
    if (!fs.existsSync(p)) { console.log(side, i, 'MISSING'); continue; }
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    const times = d.samples.map(s => s.time).sort((a, b) => a - b);
    const last = d.log.at(-1);
    const row = {
      side, run: i, samples: times.length,
      p50: +pct(times, .5).toFixed(1), p95: +pct(times, .95).toFixed(1),
      p99: +pct(times, .99).toFixed(1), max: +times.at(-1).toFixed(1),
      over250: times.filter(t => t > 250).length,
      turnsPerMin: +(last.turns / (last.sec / 60)).toFixed(2),
      games: last.games, heapMB: last.heapMB, nodes: last.nodes,
      jsEventListeners: last.jsEventListeners, documents: last.documents,
      errors: d.errors.length, finalSec: last.sec,
    };
    rows[side].push(row);
    console.log(JSON.stringify(row));
  }
}
let verdict = '판정 불가 (회차 부족)';
if (rows.before.length === 3 && rows.after.length === 3) {
  const ratios = rows.after.map((a, i) => +(a.p95 / rows.before[i].p95).toFixed(3));
  console.log('p95 after/before ratios:', ratios.join(', '));
  verdict = ratios.every(r => r > 1.2) ? '악화 재현' : '악화 재현 아님';
}
console.log('판정:', verdict);
fs.writeFileSync(`${__dirname}/soak-analysis.json`, JSON.stringify({ rows, verdict }, null, 2));
