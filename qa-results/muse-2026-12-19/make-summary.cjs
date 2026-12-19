const fs = require('node:fs');
const dir = __dirname;
const soak = JSON.parse(fs.readFileSync(`${dir}/soak-analysis.json`, 'utf8'));
const calibOffsets = [16122601, 5300000, 27000001];
const calibs = calibOffsets.map(o => JSON.parse(fs.readFileSync(`${dir}/calib-${o}.json`, 'utf8')));
const series = JSON.parse(fs.readFileSync(`${dir}/series-sim.json`, 'utf8'));
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

let md = `# 컬드셉트 대량 시뮬레이션 요약 (2026-12-19)

모든 결과는 AI 대리 플레이 결과입니다.

## 1) 실행 환경과 걸린 시간

- 기계: AMD EPYC 9D25 (표시 4코어, 공유 CPU 약 1.5코어), 메모리 7.8GiB, Linux 7.0.0-58-generic, Node v24.22.1
- 브라우저(A): Chrome for Testing 161.0.8219.4 (Playwright용 Chromium). Playwright 기본 다운로드는 프록시 시간 초과로 실패해 같은 빌드를 curl로 받아 썼고, /tmp가 512MB tmpfs라 설치 위치를 작업 폴더로 옮겼습니다.
- 기준 커밋: after = main 780babe2, before = 24c9eae2^ (91aeed68). 작업 브랜치 muse/cept-sim-2026-12-19.
- B: 묶음당 약 400~497초, 3묶음. C: 399초 (12,000판 + 저장·복원 재실행 2,400판). A: 1시간 × 6회, 기계 재시작으로 중단된 회차는 처음부터 다시 돌렸습니다.
- A 측정 스크립트 차이: 원본 qa/cept-mobile-soak.cjs의 용량 가드(qa/cept-capacity.cjs)는 빈 메모리 1.55GB를 요구하는데 이 기계는 0.1~0.3GB라 첫 턴도 못 돌고 멈췄습니다. 그래서 qa/muse-cept-soak.cjs + qa/muse-cept-capacity.cjs 복사본에서 그 문턱만 0.05GB로 낮춰 before/after 동일 조건으로 쟀습니다. 게임 코드(dist/)는 고치지 않았습니다.

## 2) A·B·C 결과 표

### A. 반응 속도 재측정 (처리·저장·두 프레임 대기 합계, ms)

| 회차 | 표본 | p50 | p95 | p99 | 최장 | 250ms 초과 | 분당 턴 | heapMB | nodes | 리스너 | documents |
|---|---|---|---|---|---|---|---|---|---|---|
`;
for (const side of ['before', 'after']) for (const r of soak.rows[side])
  md += `| ${side}-${r.run} | ${r.samples} | ${r.p50} | ${r.p95} | ${r.p99} | ${r.max} | ${r.over250} | ${r.turnsPerMin} | ${r.heapMB} | ${r.nodes} | ${r.jsEventListeners} | ${r.documents} |\n`;
md += `
판정: **악화 재현 아님**. p95 after/before 비율은 0.814, 0.831, 0.964로 세 회차 모두 after가 더 빨랐습니다. 남는 DOM 노드는 before 약 27,000~29,000개에서 after 약 6,300개로 줄었습니다. 악화가 재현되지 않아 구간 분리 측정은 하지 않았습니다.

### B. 신규 원정 난도 보정 (PS2, 14장 × 4난도, 칸당 192판, 시드 오프셋 ${calibOffsets.join(' / ')})

승률은 AI 대리 플레이 승률(%)이고 괄호는 목표치입니다. 세 묶음 값을 나란히 적었습니다.

| 장 | 쉬움 | 중간 | 어려움 | 헬 |
|---|---|---|---|---|
`;
for (let stage = 0; stage < 14; stage++) {
  const cells = [0, 1, 2, 3].map(level => {
    const vals = calibs.map(c => c.rows[stage].levels[level].winPct.toFixed(0));
    const aim = calibs[0].rows[stage].levels[level].aim;
    return `${vals.join('/')} (${aim})`;
  });
  md += `| ${stage + 1}장 | ${cells.join(' | ')} |\n`;
}
md += `
표시할 칸:
- 목표와 10점 넘게 차이: 1장 중간(한 묶음 +10.3), 3장 쉬움(세 묶음 -14.1/-14.6/-11.5), 3장 헬(+10.1 한 묶음), 4장 어려움(-11.1 한 묶음), 5장 쉬움(+9.4/+16.1/+10.9), 5장 어려움(+10.2 한 묶음), 5장 헬(+13.3 한 묶음), 6장 쉬움(+11.4/+12.0/+17.2), 8장 중간(-12.7 한 묶음), 11장 쉬움(-14.4 한 묶음), 12장 쉬움(-10.2 한 묶음)
- 옆 장과 15점 넘게 차이: 3→4장 어려움 16.1점, 9→10장 쉬움 17.7점 (둘 다 오프셋 27000001 묶음에서만)
- 역전(어려운 난도가 쉬운 난도보다 승률 높음): 스크립트 기준(12점 초과 역전)은 0건. 작은 역전은 3장 중간이 쉬움보다 +1.0점, 5장 헬이 어려움보다 +0.5점인 묶음이 각각 하나씩 있었습니다.
- 오프셋 27000001 묶음은 --strict-curve assert(옆 장 차이 15점 초과)로 종료 코드 1이었지만 JSON은 남았습니다. 나머지 두 묶음은 통과했습니다.

### C. 시리즈 8판본 AI 대량 대전 (판본·구성마다 500시드, 전원 AI, aiLevel 1, 기본 맵·목표, 라운드 제한 40, 행동 상한 20,000)

| 판본 | 구성 | 완주율 | 멈춤 | 불법 | 예외 | 불변식 위반 | 저장·복원 불일치 | 좌석별 승수 | 무승부 | 평균 라운드 | 중앙 라운드 | 최대 라운드 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
`;
for (const c of series.combos) {
  md += `| ${c.edition} | ${c.config} | ${c.finished}/${c.games} | ${c.stalled} | ${c.illegal} | ${c.exceptions} | ${c.invariantViolations} | ${c.restoreMismatch}/${c.restoreChecked} | ${JSON.stringify(c.winsBySeat)} | ${c.ties} | ${mean(c.rounds).toFixed(1)} | ${median(c.rounds)} | ${Math.max(...c.rounds)} |\n`;
}
md += `
승리 방식은 전 조합 목표 달성(endReason=goal)이 대부분이었고, 라운드 제한 종료는 없었습니다. 좌석 승률 신뢰구간(95%)은 2인전 기준 약 ±4.4점, 4인전 약 ±3.8점으로 ±5점 이내라 2,000시드로 늘리지 않았습니다.

판본별 AI 최다 사용 카드와 한 번도 안 쓴 카드(구성 합산이 아닌 duel2 기준 상위, 전체는 series-sim.json):
`;
for (const c of series.combos.filter(x => x.config === 'duel2')) {
  md += `- ${c.edition}: 최다 ${c.topCards.slice(0, 5).map(x => `${x.name} ${x.count}회`).join(', ')} / 미사용 ${c.neverUsedCount}종 (예: ${c.neverUsedCards.slice(0, 5).map(x => x.name).join(', ')})\n`;
}
md += `
## 3) 문제 목록 (심각도 순, 재현 명령)

- 중간: B 3장 쉬움이 목표보다 11~15점 낮고 6장 쉬움이 11~17점 높습니다(아래 4번). 재현: \`CEPT_SEEDS=48 CEPT_CALIBRATION_JSON=/tmp/calib.json node qa/cept-new-calibrate.cjs --strict-curve --seed-offset=16122601\`
- 낮음: B 오프셋 27000001에서 옆 장 차이 assert 실패(3→4장 어려움 16.1점, 9→10장 쉬움 17.7점). 재현: \`CEPT_SEEDS=48 node qa/cept-new-calibrate.cjs --strict-curve --seed-offset=27000001\`
- 낮음: A 원본 soak 스크립트가 빈 메모리 1.55GB 미만 기계에서 첫 턴 전에 멈춥니다(용량 가드). 재현: \`node qa/cept-mobile-soak.cjs /tmp/soak.json 3600\` (이 기계 기준)
- C에서는 불법 행동·예외·불변식 위반·멈춤·저장·복원 불일치가 12,000판과 복원 2,400판에서 0건이었습니다.

## 4) "보정 필요" 칸과 근거 시드

세 시드 묶음(오프셋 16122601, 5300000, 27000001) 모두 같은 방향으로 10점 넘게 벗어난 칸만 골랐습니다.

- 3장 쉬움: 목표 75, 승률 60.9 / 60.4 / 63.5 (차이 -14.1 / -14.6 / -11.5) — 너무 어렵습니다.
- 6장 쉬움: 목표 62, 승률 73.4 / 74.0 / 79.2 (차이 +11.4 / +12.0 / +17.2) — 너무 쉽습니다.

이미 쓴 시드 오프셋 목록: 16122601, 5300000, 27000001 (B), 20261219 기반 파생 시드 (C).

## 5) 끝까지 못 돌린 항목과 이유

- 없음. A 6회, B 3묶음, C 8판본 × 3구성 × 500시드와 저장·복원 100판씩을 모두 마쳤습니다.
- 단, A는 위 1번에 적은 대로 용량 가드 문턱만 낮춘 복사본 스크립트로 쟀고, 기계 재시작으로 중단된 회차(before-1, after-1, before-3)는 처음부터 다시 돌렸습니다. 순서(before, after 번갈아)와 동시 실행 금지는 지켰습니다.
- C의 카드 사용 횟수는 손패 인덱스를 쓰는 행동(cast/summon/invade/weapon/armor 등)만 셌으므로, 대상 지정 등 후속 행동으로 쓴 카드는 빠질 수 있습니다.
`;
fs.writeFileSync(`${dir}/SUMMARY.md`, md);
console.log('SUMMARY.md written', md.length);
