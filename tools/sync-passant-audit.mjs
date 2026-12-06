// Preserve the hand-reviewed evidence above the catalogue.
import {readFile,writeFile} from 'node:fs/promises'
import * as data from '../dist/passant-data.mjs'
import {observations,shopOdds} from '../dist/passant-odds.mjs'
const file=new URL('../PASSANT-AUDIT.md',import.meta.url)
const old=(await readFile(file,'utf8')).replaceAll('\r','')
const start=old.search(/^### 배지 \d+종$/m)
if(start<0)throw Error('구현 목록 시작점을 찾지 못했습니다.')
let out=old.slice(0,start).trimEnd()+'\n'
const table=rows=>rows.map(row=>'| '+row.join(' | ')+' |').join('\n')+'\n'
for(const [key,title,n] of [['badges','배지',2],['pieces','기물과 장애물',2],['bosses','보스 효과',1],['coins','코인',2],['mods','기물 특성',1],['squares','특수 칸',2],['upgrades','상점 강화와 상품',2]]){
 const entries=Object.entries(data[key])
 const numeric=n===2&&key!=='squares'
 const kind=({badges:'badge',bosses:'boss'})[key]
 const evidence=id=>{
  if(kind==='boss'&&data.extraBosses.includes(id))return '자체 제작'
  const grade=data.rarity[kind]?.[id]
  return grade?['','일반','고급','희귀','영웅'][grade]:'미확인'
 }
 const header=['키','이름',...(numeric?[key==='pieces'?'가치':'가격']:[]),...(kind?['영상 확인 등급']:[]),'로컬 효과']
 out+='\n### '+title+' '+entries.length+'종\n\n'
 out+=table([header,header.map(()=>'---'),...entries.map(([id,a])=>['`'+id+'`',a[0],...(numeric?[a[1]]:[]),...(kind?[evidence(id)]:[]),a[n]])])
}
out+='\n### 편성과 시나리오\n\n- 시작 편성은 '+data.setups.map(x=>x[0]).join(', ')+'이다.\n- 시나리오는 '+data.scenarios.slice(1).map(x=>x[0]).join(', ')+'이다.\n'
out+='\n### 선택 규칙\n\n'+Object.values(data.modes).map(x=>'- '+x).join('\n')+'\n'
out+='\n### 누적 해금 대응\n\n'+table([['기준','횟수','로컬 보상'],['---','---','---'],...Object.values(data.milestones).map(([name,n,id])=>[name,n,data.badges[id][0]])])
const ratio=([n,total])=>n+'/'+total+' ('+(100*n/total).toFixed(2)+'%)'
const bands=(label,names,hist)=>{
 const total=Object.values(hist).reduce((a,b)=>a+b,0)
 return Object.values(hist).map((n,i)=>[label,names[i],ratio([n,total])])
}
out+='\n## 상점 영상 표본\n\n서로 다른 상품 구성 '+observations.length+'개를 기록했다. 아래 시간 링크에서 같은 장면을 다시 볼 수 있다. 배지 가격과 기물 가치는 읽히는 칸만 분모에 넣었다. 기물은 고정 폰 묶음을 제외했다.\n\n'
out+=table([['분류','구간 또는 위치','관측 비율'],['---','---','---'],
 ...bands('배지 가격',['$3 이하','$4','$5','$6 이상'],shopOdds.badges),
 ...bands('기물 가치',['1 이하','2~3','4~6','7 이상'],shopOdds.pieces),
 ['기물','특성 있음',ratio(shopOdds.modified)],
 ...shopOdds.upgrades.map((pair,i)=>['강화 상품',i+1+'번째 코인 칸',ratio(pair)])])
out+='\nC는 코인, U는 강화 상품이다. 0과 대시는 가려졌거나 팔려 판독할 수 없는 칸이다. 기물의 음수 표시는 특성을 뜻하며 절댓값이 기본 가치다. 영상의 작은 말 모양 $2 기물은 낙타로 분류했다.\n\n'
out+=table([['영상과 경과 시간','배지 가격','코인 칸','기물 가치'],['---','---','---','---'],
 ...observations.map(([id,t,prices,slots,values])=>['['+id+' '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'](https://www.youtube.com/watch?v='+id+'&t='+t+'s)',prices.join(', '),slots,values.join(', ')])])
if(process.argv.includes('--check')){
 if(out!==old)throw Error('대조표의 구현 목록을 갱신하세요.')
}else await writeFile(file,out)
