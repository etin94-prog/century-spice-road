// Measure actual opening queues, not just the lookup table.
import {challenge} from '../dist/ins-game.mjs'
import {fight,area} from '../dist/ins-battle.mjs'
import {scripts,regionalPool} from '../dist/ins-encounters.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const counts=[{},{},{}],names=['삼림','습지','설원']
let birds=0,changed=0
for(let seed=1;seed<=30000;seed++){
 const g=challenge(seed,0)
 const z=area(g),ids=regionalPool(g),seen=new Set()
 for(const [round,step] of [2,5,8].entries()){
  g.step=step;fight(g)
  const id=g.b.script
  assert.ok(ids.includes(id)&&!seen.has(id))
  seen.add(id)
  const bins=counts[z][id]??=[0,0,0]
  bins[round]++
  if(!round&&id==='flock'){
   birds++
   if(g.b.q.some(c=>c&&c.id!=='sparrow'))changed++
  }
 }
}
const pct=(n,d)=>(100*n/d).toFixed(2)+'%'
const lines=['# 케이시 지역별 조우 분포','','시드 1~30,000으로 기본 시작 덱과 도전 조건 없는 첫 지도를 생성했다. 이동과 전투 결과는 생략하고 각 전투 행의 첫 칸에서 실제 대기열을 생성했다. 총 9만 번의 조우에서 같은 지도 내 중복은 0건이었다. 원작의 표본 통계는 확보하지 못했다.','','각 열은 해당 지역 전체 지도가 분모다. 앞선 조우가 정해진 판에서는 이미 만난 종류의 가중치가 0이다. 남은 종류 하나당 삼림·설원은 1/5 → 1/4 → 1/3, 습지는 1/6 → 1/5 → 1/4이다.','','| 지역 | 조우 | 첫 전투 | 둘째 | 셋째 | 한 지도에서 한 번이라도 등장 | 이론값 |','|---|---|---:|---:|---:|---:|---:|']
for(const [z,row] of counts.entries()){
 const n=Object.values(row).reduce((a,b)=>a+b[0],0)
 for(const [id,v] of Object.entries(row).sort())lines.push('| '+[names[z],scripts[id].name,...v.map(x=>pct(x,n)),pct(v.reduce((a,b)=>a+b),n),pct(3,Object.keys(row).length)].join(' | ')+' |')
}
lines.push('','새 떼 첫 턴 두 번째 참새의 교체 설정은 35%다. 관측 결과는 '+birds+'회 중 '+changed+'회('+pct(changed,birds)+')였다.','')
writeFileSync(new URL('../docs/ins-odds.md',import.meta.url),lines.join('\n'))
console.log(lines.join('\n'))
