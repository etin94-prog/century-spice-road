import {writeFileSync} from 'node:fs'
import {cards,sig,items,itemHelp,marks,costText,actPools,beasts,rare,modBeasts,modRare,factoryPool,groups,modDecks,active} from '../dist/ins-cards.mjs'
const out=['# 인스크립션 구현 목록','','[원작과의 차이 및 검증](ins-comparison.md)','','이 표는 현재 게임 데이터에서 생성한다. 적, 토큰, 변신형, 이전 저장과 호환되는 정의를 포함한다. 원작의 카드 번호나 독립 삽화 수와 일치하지 않는다. 풀 표시는 일반적인 경로이며 개별 이벤트, 상점, 적 전용 배치와 변신 조건은 생략했다.','','## 도구 '+Object.keys(items).length+'개','','| 도구 | 구분 | 구현 효과 |','|---|---|---|']
for(const [id,name] of Object.entries(items)){
 const group=id==='hammer'?'2·3막 반복':id==='relic'?'오두막 특수': ['charge','wipe','remote'].includes(id)?'3막 충전':['skin','clock','bleach'].includes(id)?'도전 전용':id==='goo'?'본편 이야기':'1막·도전'
 out.push('| '+[name,group,itemHelp[id]].join(' | ')+' |')
}
out.push('','## 인장과 상태 효과 '+Object.keys(sig).length+'개','','제단 전이는 본편 1막에서 해당 카드를 보유하고 제단 조건을 충족할 때만 가능하다. 아래 카드별 정수 열은 원본 카드의 능력 중 전이 대상으로 분류되는 이름이다. 후반 전용 카드는 1막 제단에 등장하지 않는다.','','| 명칭 | 발동 방식 | 현재 설명 |','|---|---|---|')
for(const [id,[n,d]] of Object.entries(sig))out.push('| '+[n,active.includes(id)?'직접 발동':['sniper','search','latchShield','latchBomb','latchBrittle'].includes(id)?'대상 선택':'조건부 또는 지속',d].join(' | ')+' |')
out.push('','## 카드 정의 '+Object.keys(cards).length+'개','','| 이름 | 주요 풀 | 비용 | 기본 공격/체력 | 인장·고유 효과 | 전이로 분류한 정수 |','|---|---|---|---|---|---|')
for(const c of Object.values(cards)){
 const pools=[['1막',beasts],['희귀',rare],['2막',actPools.flat()],['3막',factoryPool],['도전',[...modBeasts,...modRare]],['시작 덱',[...groups.flatMap(x=>x[1]),...modDecks.flat()]]].filter(([,a])=>a.includes(c.id)).map(([x])=>x)
 const names=a=>a.map(x=>sig[x][0]).join(', ')||'—'
 out.push('| '+[c.name,pools.join(' · ')||'개별 경로',costText(c.cost),c.p+'/'+c.h,names(c.s),names(marks(c))].join(' | ')+' |')
}
writeFileSync(new URL('../docs/ins-catalog.md',import.meta.url),out.join('\n')+'\n')
