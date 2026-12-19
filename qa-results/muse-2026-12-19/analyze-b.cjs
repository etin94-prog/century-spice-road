// Analyze B calibration JSONs (3 seed bundles): chapter x difficulty AI win% vs aim.
// Flags: |diff|>10, neighbour gap>15, inversion (harder level wins more).
// "보정 필요" = same-direction deviation in all 3 bundles (and |diff|>10 in all 3).
const fs = require('node:fs');
const offsets = [16122601, 5300000, 27000001];
const bundles = offsets.map(off => {
  const p = `${__dirname}/calib-${off}.json`;
  return fs.existsSync(p) ? { off, data: JSON.parse(fs.readFileSync(p, 'utf8')) } : { off, data: null };
});
for (const b of bundles) console.log(b.off, b.data ? `rows=${b.data.rows.length} worst=${b.data.worst} gaps=${JSON.stringify(b.data.gaps)} inversions=${JSON.stringify(b.data.inversions)}` : 'MISSING');

const ok = bundles.filter(b => b.data);
if (!ok.length) process.exit(0);
const levels = ok[0].data.rows[0].levels.map(l => l.name);
console.log('\n난도:', levels.join(' / '));
const needFix = [];
for (let stage = 0; stage < 14; stage++) {
  for (let level = 0; level < levels.length; level++) {
    const cells = ok.map(b => b.data.rows[stage].levels[level]);
    const aim = cells[0].aim;
    const diffs = cells.map(c => +(c.winPct - aim).toFixed(1));
    const flags = [];
    if (diffs.some(d => Math.abs(d) > 10)) flags.push('목표±10초과');
    if (stage > 0) {
      const gaps = ok.map(b => Math.abs(b.data.rows[stage].levels[level].winPct - b.data.rows[stage - 1].levels[level].winPct));
      if (gaps.some(g => g > 15)) flags.push('옆장차이>15:' + gaps.map(g => g.toFixed(1)).join(','));
    }
    if (level > 0) {
      const inv = ok.map(b => b.data.rows[stage].levels[level].winPct - b.data.rows[stage].levels[level - 1].winPct);
      if (inv.some(v => v > 0)) flags.push('역전:' + inv.map(v => v.toFixed(1)).join(','));
    }
    const sameDir = diffs.every(d => d > 10) || diffs.every(d => d < -10);
    if (sameDir && ok.length === 3) needFix.push({ stage: stage + 1, level: levels[level], aim, winPcts: cells.map(c => +c.winPct.toFixed(1)), diffs });
    console.log(`${stage + 1}장 ${levels[level]} 목표${aim} 승률[${cells.map(c => c.winPct.toFixed(1)).join(', ')}] 차이[${diffs.join(', ')}] ${flags.join(' ')}${sameDir && ok.length === 3 ? ' ★보정필요' : ''}`);
  }
}
console.log('\n보정 필요 칸:', JSON.stringify(needFix, null, 1));
fs.writeFileSync(`${__dirname}/calib-analysis.json`, JSON.stringify({ offsets, needFix }, null, 2));
