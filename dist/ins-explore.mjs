import {card,shuffle} from './ins-battle.mjs'
import {actPools} from './ins-cards.mjs'

// A room names its outward paths. Return paths are derived, so a gate never traps a visitor.
const island={
 hub:['네 석상의 제단','cabin crypt bridge'],cabin:['야수의 오두막','bowl pond trail den'],bowl:['개밥 그릇',''],pond:['낚시터','dock'],dock:['낚싯대',''],trail:['토끼 숲',''],den:['레쉬의 탁자',''],
 crypt:['망자의 묘지','well coffin ice tomb'],well:['우물과 소여','basement'],basement:['뼈의 제단',''],coffin:['석관과 로열',''],ice:['얼음방과 케이시',''],tomb:['비석 세 개',''],
 bridge:['수리한 다리','mill tower spores'],spores:['균류학자의 오두막',''],mill:['기계 공장','line'],line:['검수대','furnace'],furnace:['용광로','dredge'],dredge:['준설실','console'],console:['P03의 단말',''],
 tower:['마법사의 탑','emerald'],emerald:['에메랄드 층','ruby'],ruby:['루비 층','dummy sapphire'],dummy:['연습실',''],sapphire:['사파이어 층','alcove attic'],alcove:['벽 너머의 작은 방',''],attic:['화가의 다락','bath'],bath:['탑의 욕실','']
}
const factory={
 hub:['보토피아 중앙 경유지','forest graves bridge lab'],lab:['공장 실내','clock boxes camera printer trader terminal'],clock:['뻐꾸기시계',''],camera:['회전 카메라',''],boxes:['퍼즐 상자',''],printer:['프린터와 목스 기둥',''],trader:['홀로 가죽 상인',''],terminal:['전송 단말',''],
 forest:['짐승의 숲','marsh fungus'],fungus:['숨은 접합실',''],marsh:['습지','studio'],studio:['사진관 경유지',''],
 graves:['망자의 길','archive vault'],vault:['잠긴 지하실',''],archive:['자료 보관소','files'],files:['기록실 경유지',''],
 bridge:['동쪽 다리','gems network'],gems:['보석 지대','canvas'],canvas:['빈 캔버스','artist'],artist:['미완성 탑 경유지',''],
 network:['연결 지대','satellite'],satellite:['위성 접시','server'],server:['서버 경유지','']
}
const routes=[
 [['bowl','dock','trail','den'],['well','coffin','ice','tomb'],['line','furnace','dredge','console'],['emerald','ruby','sapphire','attic']],
 [['forest','marsh','studio'],['graves','archive','files'],['gems','canvas','artist'],['network','satellite','server']]
]
export const rooms=g=>g.act===2?island:factory
export const destination=(g,z)=>routes[g.act-2][z][g.progress[z]]
export const opponent=g=>g.progress.findIndex((_,z)=>destination(g,z)===state(g).at)
export function state(g){
 if(g.travel?.act!==g.act)g.travel={act:g.act,at:'hub',seen:['hub'],ports:['hub'],checkpoint:'hub',done:{},pelts:0,tarot:[],dials:{},steps:{}}
 return g.travel
}
export const tarot=['탑 · 한 세계가 안에서부터 무너졌다.','죽음 · 남은 기록이 다시 떠돈다.','마법사 · 그림 아래 다른 흔적이 있다.','바보 · 여행자가 오래된 기록을 열었다.','악마 · 지워지지 않는 데이터가 남았다.']
function gate(g,to){
 const d=state(g).done
 if(g.act===2){
  if(to==='bridge'&&!g.progress.slice(0,2).includes(4))return '서쪽 필경자 한 명 격파'
 }else{
  if(to==='bridge'&&!g.progress.slice(0,2).every(n=>n===3))return '사진작가와 기록관 격파'
  if(to==='vault'&&!g.boneKey)return '뼈의 열쇠'
  if(to==='fungus'&&!g.sporeKey)return '균류학자의 열쇠'
  if(to==='terminal'&&!g.progress.every(n=>n===3))return '우버봇 넷 격파'
  if(to==='canvas'&&!d.gem)return '보석 모듈 연결'
  if(to==='network'&&!d.signal&&g.progress[3]===0)return '미완성 탑에서 위성 연결'
  if(to==='server'&&!d.signal)return '위성 연결'
 }
 for(const [z,path] of routes[g.act-2].entries())if(path.indexOf(to)>g.progress[z])return '앞 대국 승리'
 return ''
}
export function exits(g){
 const {at,ports}=state(g),map=rooms(g)
 const next=map[at][1].split(' ').filter(Boolean)
 const back=Object.keys(map).filter(k=>map[k][1].split(' ').includes(at))
 const warp=g.act===3&&ports.includes(at)?ports.filter(k=>k!==at):[]
 return [...new Set([...back,...next,...warp])].map(id=>({id,name:map[id][0],lock:back.includes(id)?'':gate(g,id),warp:warp.includes(id)}))
}
export function walk(g,id){
 if(g.screen!=='world'||!exits(g).some(x=>x.id===id&&!x.lock))return false
 const m=state(g);m.at=id;g.note=''
 if(!m.seen.includes(id))m.seen.push(id)
 if(g.act===3){
  if(id==='hub'||routes[1].some(path=>path[2]===id)){
   if(!m.ports.includes(id))m.ports.push(id)
   m.checkpoint=id;g.items=[...g.devices];g.note='경유지에 기록하고 장치를 충전했다.'
  }
  if(g.dropped?.room===id){g.money+=g.dropped.n;g.note='잃어버린 '+g.dropped.n+' 로보벅스를 되찾았다.';delete g.dropped}
 }
 return true
}
export function respawn(g){
 const m=state(g)
 g.dropped={room:m.at,n:g.money};g.money=0;g.streak=0
 if(g.progress[g.zone]<2)g.progress[g.zone]=0
 m.at=m.checkpoint;g.note='경유지로 돌아왔다. '+factory[g.dropped.room][0]+'에 화폐를 떨어뜨렸다.'
 if(m.at===g.dropped.room){g.money=g.dropped.n;delete g.dropped;g.note='전투 장소가 경유지여서 화폐를 바로 회수했다.'}
}
export const puzzles={
 safe:['금고 · 오두막의 규칙서에 적힌 세 자리 숫자',['0','1','2','3','4','5','6','7','8','9'],'273'],
 trap:['덫을 토끼가 달리는 길에 맞추세요. 토끼는 가운데에서 오른쪽을 거쳐 왼쪽으로 달립니다.',['왼쪽','가운데','오른쪽'],'120'],
 graves:['왼쪽, 가운데, 오른쪽 비석에 이름과 연대, 사인, 마지막 기록을 차례로 놓으세요.',['소여 · 1702–1778 가을','로열 · 1589–1632 봄','케이시 · 1970–1992 겨울','개','얼음','괴혈병','치료법 없음','소생 실패','원한 없음'],'247038156'],
 signal:['위성 접시 · 신호가 약한 순서로 연결하세요.',['▂▄▆','▂','▂▄'],'120'],
 pillar:['목스 기둥 · 시계, 섬광, 인쇄물에서 발견한 순서로 누르세요.',['날개','해골','갈래 공격'],'012']
}
export function tasks(g){
 const {at,done:d,pelts,tarot:read}=state(g),out=[]
 const add=(id,label,ok=true)=>{if(ok&&!d[id])out.push([id,label])}
 if(g.act===2){
  if(at==='cabin'){add('camera','레쉬에게 카메라 받기');add('safe','금고 열기 · 고기')}
  if(at==='bowl')add('dog','그릇에 고기를 놓고 사냥개 촬영',d.camera&&d.safe)
  if(at==='pond')add('bait','물고기 사진 찍기',d.camera&&g.progress[0]>=1)
  if(at==='dock')add('tentacle','물 위의 촉수 조사')
  if(at==='bath')add('bath','욕조의 촉수 조사')
  if(at==='tower'){add('lens','탁자에서 단안경 집기');add('note','바닥 문서 확대',d.lens)}
  if(at==='sapphire'){add('chest','상자 열기');add('lining','상자 안쪽을 다시 조사',d.chest&&d.lens)}
  if(at==='alcove')add('wall','벽의 물감 조사',d.lens)
  if(at==='dock')add('fish','사진을 미끼로 걸고 물고기 촬영',d.bait)
  if(at==='trail')add('trap','토끼 덫 맞추기와 촬영',d.camera&&g.progress[0]>=2)
  if(['well','coffin','ice'].includes(at))add(at+'stone','비문 조각 수집')
  if(at==='tomb')add('graves','비석 복원',d.wellstone&&d.coffinstone&&d.icestone)
  if(['cabin','crypt','mill','tower'].includes(at))add('pack'+at,'상자 열기 · 지역 카드 팩')
 }else{
  if(at==='lab')add('power','전원 단말 인증')
  if(at==='boxes'){add('remote','왼쪽 상자');add('wizard','오른쪽 상자')}
  if(at==='camera'){add('turnCamera','카메라를 벽으로 돌리기');add('flash','플래시 터뜨리기',d.turnCamera)}
  if(at==='printer'){
   add('print','설계도 대조 · 전력 2, 공격 1, 체력 1, 성가심 → 저격',d.power)
   add('pillar','목스 기둥 열기',d.power)
  }
  if(at==='gems')add('gem','보석 모듈 연결 · 용기와 보석화 해금',d.power)
  if(at==='artist'||at==='satellite')add('signal','위성 접시 조정')
  if(['marsh','archive','canvas','satellite'].includes(at))add('pelt'+at,'숨은 토끼 덫 · 홀로 가죽')
  if(at==='trader'){
   add('paid','홀로 가죽 구입 · 22',g.money>=22)
   if(pelts)tarot.forEach((s,i)=>add('tarot'+i,s.split(' · ')[0]+' 해석 · 가죽 1',!read.includes(i)))
  }
  if(at==='terminal')add('upload','대전송 준비 · 준설실 신호 확인',d.power)
 }
 return out
}
export function requirement(g){
 const z=opponent(g),m=state(g),d=m.done
 if(z<0)return ''
 if(g.act===2){
  if(z===0)return ['dog','fish','trap'].slice(g.progress[0],g.progress[0]+1).some(k=>!d[k])?'오두막에서 카메라와 고기를 얻고 사냥개, 물고기, 토끼 순으로 촬영하세요.':''
  if(z===1&&m.at==='tomb'&&!d.graves)return '세 방의 비문 조각을 모아 비석을 복원하세요.'
  if(z===2&&g.progress[2]<3&&!d['wire'+m.at])return '노출된 회로의 합을 목표에 맞추세요.'
 }
 return ''
}
// Rotate each tile to expose one of its four printed values.
const panels=[
 [[1,3,0,2],[0,1,4,2],[1,2,0,3]],
 [[0,2,4,1],[1,3,0,2],[2,0,3,1],[0,1,2,4]],
 [[2,0,4,1],[0,3,1,2],[1,0,2,4],[0,2,3,1],[1,2,0,3]]
]
export const circuitTarget=g=>[5,8,11][g.progress[2]]
export function circuitTiles(g){
 const m=state(g),cells=panels[g.progress[2]],key='turns'+m.at
 const pos=m.dials[key]??=cells.map(()=>0)
 return cells.map((a,i)=>[0,1,2,3].map(j=>a[(pos[i]+j)%4]))
}
export function rotate(g,i){
 const m=state(g),id='wire'+m.at
 if(g.act!==2||opponent(g)!==2||g.progress[2]>=3||m.done[id]||!circuitTiles(g)[i])return
 const a=m.dials['turns'+m.at];a[i]=(a[i]+1)%4
 if(circuitTiles(g).reduce((n,x)=>n+x[0],0)===circuitTarget(g)){m.done[id]=true;g.note='회로가 연결됐다.'}
}
export function task(g,id,input){
 const label=tasks(g).find(x=>x[0]===id)?.[1]
 if(g.screen!=='world'||!label)return false
 const m=state(g),d=m.done,p=puzzles[id]
 if(id==='remote'||id==='wizard'){
  const damage=boxDamage(g,id)
  if(input!=='check'||damage!==5){g.note='직접 피해 '+damage+' / 5 · 배치를 바꿔 보세요.';return false}
 }
 if(id==='power'){
  const n=m.auth||0,a=terminals[n]
  if(input!=='check'){
   const i=Number(input)
   if(!Number.isInteger(i)||!a.tiles[i])return false
   m.mask=(m.mask||0)^(1<<i);return true
  }
  if(m.mask!==a.mask){g.note='조건에 맞는 칸을 모두 선택하세요.';return false}
  m.mask=0;m.auth=n+1
  if(m.auth<terminals.length){g.note='인증 통과 · 다음 화면';return true}
 }
 if(id==='print'&&!g.deck.some(c=>c.cost==='e2'&&c.p===1&&c.h===1&&c.s.join(' ')==='annoy sniper')){
  g.note='중앙의 봇 제작에서 설계도와 비용, 공격, 체력, 인장 순서가 같은 봇을 만드세요.';return false
 }
 if(p){
  if(!p[1][input])return false
  if(id==='graves'&&(m.steps[id]||'').includes(String(input)))return false
  const s=(m.steps[id]||'')+input
  m.steps[id]=s
  if(s.length<p[2].length)return true
  m.steps[id]=''
  if(s!==p[2]){g.note='순서가 맞지 않는다. 단서를 다시 확인하자.';return false}
 }
 d[id]=true;g.note='완료 · '+label
 if(id.startsWith('pack')){
  const z=['cabin','crypt','mill','tower'].indexOf(m.at)
  g.pack=shuffle(g,actPools[z]).slice(0,5).map(card);g.reserve.push(...g.pack);g.screen='pack'
 }
 if((id==='tentacle'||id==='bath')&&d.tentacle&&d.bath){g.reserve.push(card('kraken'));g.note='두 촉수가 연결됐다. 거대 크라켄을 보관함에 넣었다.'}
 if(id==='chest'){g.reserve.push(card('seer'));g.note='청마법사를 얻었다. 상자 바닥에 흔적이 있다.'}
 if(id==='gem')g.vessels=true
 if(id==='remote'&&!g.devices.includes(id)){g.devices.push(id);g.items.push(id)}
 if(id==='wizard')g.deck.push(card('wiz'))
 if(id==='paid'){g.money-=22;m.pelts++}
 if(id.startsWith('pelt'))m.pelts++
 if(id.startsWith('tarot')){m.pelts--;m.tarot.push(+id.at(-1));g.note=tarot[m.tarot.at(-1)]}
 return true
}

// Only the middle two rows fight. The outside rows store inactive tiles.
export const tileNames={b:'폭탄 1/1',n:'일반 2/1',s:'방패 1/2',f:'일반 4/1',m:'목스 0/1',d:'보석 기폭 1/1',a:'일반 3/2',h:'일반 5/5'}
const initial={remote:['b.b.','n..s','.b.s','.nf.'],wizard:['mm.d','md.a','m.dd','.ah.']}
export function box(g,id){
 return state(g).dials[id]??=initial[id].map(col=>[...col])
}
export function slide(g,id,x,y,dir){
 if(g.screen!=='world'||state(g).at!=='boxes'||state(g).done[id]||!Object.hasOwn(initial,id)||![1,-1].includes(dir))return false
 const col=box(g,id)[x]
 if(!col||!tileNames[col[y]]||col[y+dir]!=='.'||x===3)return false
 ;[col[y],col[y+dir]]=[col[y+dir],col[y]]
 return true
}
export function boxDamage(g,id){
 const rows=[1,2].map(y=>box(g,id).map(col=>col[y]))
 const power={b:1,n:2,s:1,f:4,m:0,d:1,a:3,h:5,'.':0}
 const shields=new Set()
 function hit(t,i){
  const c=rows[t][i]
  if(!c||c==='.')return
  if(c==='s'&&!shields.has(t+':'+i)){shields.add(t+':'+i);return}
  const bomb=c==='b'||c==='m'&&rows[t].includes('d')
  rows[t][i]='.'
  if(bomb){hit(t,i-1);hit(t,i+1);hit(1-t,i)}
 }
 let damage=0
 for(let i=0;i<4;i++){
  const n=power[rows[1][i]]
  if(rows[0][i]==='.')damage+=n
  else if(n)hit(0,i)
 }
 return damage
}
export const terminals=[
 {title:'봇이 있는 칸을 모두 선택',tiles:['감시봇','전나무','도약봇','늑대','전지봇','자동봇','폭탄봇','바위'],mask:117},
 {title:'전력 비용이 2인 칸을 모두 선택',tiles:['1','2','2','4','6','5','3','1'],mask:6},
 {title:'합이 5인 회로를 모두 선택',tiles:['2 + 3','3 + 3','1 + 4','5 + 0','4 + 1','1 + 1','2 + 2','3 + 4'],mask:29}
]
