import {writeFileSync} from 'node:fs'
import {relics,opening,house,tiers,tier,upgrades} from '../dist/rh-data.mjs'
import {riders,achievements,upgradePrice} from '../dist/rh-game.mjs'
const all=Object.keys(relics),base=all.filter(id=>!house.includes(id)&&!opening.includes(id))
const approx=new Set(['shakePermit','vault','rainBird','rainRibbon','doubleBomb','tripleBomb','picker','wider','level2','moveCup','scry','bonusP'])
const lines=['# 로그 화투 구현 목록','',
 '기본 유물 '+base.length+'종에는 월 인장 12종을 각각 포함한다. 족보 개방 '+opening.length+'종과 자체 추가 유물 '+house.length+'종은 따로 센다. 아래 등급·문구·수치는 현재 게임에서 실제로 사용하는 값이다. 원작 전체 목록과의 일치는 확인되지 않았다. [근거와 검증 범위](../ROGUEHANAFUDA.md)를 함께 참조한다.','',
 '## 기본 유물','',
 '부분 확인은 이름 또는 일부 작동만 확인한 항목이다. 다른 항목도 공개된 핵심 효과를 기준으로 분류했으며 세부 예외와 등급까지 전부 검증한 것은 아니다. 월 인장은 월별로 같은 구조를 적용했다.','',
 '| 유물 | 등급 | 구현 효과 | 대조 범위 |','|---|---|---|---|']
for(const id of base.sort((a,b)=>tier(a)-tier(b)))lines.push('| '+[relics[id][0],tiers[tier(id)],relics[id][1],approx.has(id)?'부분 확인':id.startsWith('month')?'월별 적용':'핵심 효과'].join(' | ')+' |')
for(const [title,ids] of [['족보 개방',opening],['선택형 자체 유물',house]]){
 lines.push('','## '+title,'')
 for(const id of ids)lines.push('- **'+relics[id][0]+'**　'+relics[id][1])
}
lines.push('','## 재계약 선택지','','비용과 보상 조합을 한 항목으로 센다. 표준 계약은 특약 없이 진행하는 선택이다.','')
for(const [title,d] of Object.values(riders))lines.push('- **'+title+'**　'+d)
lines.push('','## 꽃잎 강화','','| 항목 | 효과 | 단계별 꽃잎 |','|---|---|---|')
for(const [id,[t,d,,n]] of Object.entries(upgrades))lines.push('| '+[t,d,Array.from({length:n},(_,i)=>upgradePrice({up:{[id]:i}},id)).join(' / ')].join(' | ')+' |')
lines.push('','## 로컬 업적','',...Object.values(achievements).map((t,i)=>(i+1)+'. '+t),'')
writeFileSync(new URL('../docs/roguehanafuda-catalog.md',import.meta.url),lines.join('\n'))
