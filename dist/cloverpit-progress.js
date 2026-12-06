// Progress is cumulative unless the metric starts with run:. Its best single-run
// value persists, but partial runs never add together. Previously collected items stay available.
const PitProgress=(()=>{
 const rules={}
 function gate(ids,event,goal,label){for(const id of ids.split(' '))rules[id]={event,goal,label}}
 gate('rock','run:pepper',2,'한 판에서 고추 구매')
 gate('cookie','pepper',10,'고추 구매')
 gate('album','photo',50,'그림 구매')
 gate('ritual crystal tomato','loss',1000000,'한 번의 666 손실')
 gate('gabi','loss',100000000,'한 번의 666 손실')
 gate('diary d4 click ball aa','drawers',1,'해당 수의 서랍을 열고 판 종료')
 gate('discA discB discC aceH aceC aceD aceS d6','drawers',2,'해당 수의 서랍을 열고 판 종료')
 gate('smoke bar cart soup','drawers',3,'해당 수의 서랍을 열고 판 종료')
 gate('member calc abstract jimbo d20 bigShroom','drawers',4,'해당 수의 서랍을 열고 판 종료')
 gate('wallet','tickets',30,'최대 동시 보유 티켓')
 gate('beads','bible',10,'성경으로 방어')
 gate('ancient','fake',100,'가짜 동전 발동')
 gate('car','button',1,'충전 부적 사용')
 gate('house','deed',1,'부동산 증서 장착')
 gate('ring pills midas','value',1000,'최고 무늬 가치')
 gate('runner','grand',1,'과대망상 카드로 탈출')
 gate('dynamo','charge',50,'충전 회복량')
 gate('star','jackpot',10,'잭팟')
 gate('deed','space',1,'장착 한도 추가')
 gate('horn','run:sixes',3,'한 판에서 666')
 gate('fat','cat',50,'행운의 고양이 발동')
 gate('hamsa','rotated',100,'돌아간 손 발동')
 gate('carrier field','pepper',100,'고추 구매')
 gate('nose potato jar vision steam diesel sad tape','escape',1,'철문으로 탈출')
 gate('dead','run:sixes',5,'한 판에서 666')
 gate('capacitor','charge',200,'충전 회복량')
 gate('possess evil','risk',7,'최고 특수 확률 (%)')
 gate('chime','run:roll',30,'한 판에서 수동 재입고')
 gate('necklace','fiveGem',1,'다이아 또는 보물로 5칸 적중')
 gate('ankh','falls',3,'추락')
 gate('trick','falls',5,'추락')
 gate('shadow','lastSix',1,'마지막 스핀에서 666')
 gate('rotten','jack0',20,'과일 잭팟')
 gate('goldPep','jack2',20,'다이아·보물·세븐 잭팟')
 gate('greenPep','jack1',30,'클로버·종 잭팟')
 gate('belt','ignored',1,'전화를 확인하고 제안 없이 납부')
 for(const [i,name] of ['과일','클로버·종','다이아·보물·세븐'].entries()){
  gate(['trainer','electric','seer'][i],'run:m'+i,15,'한 판의 변형 '+name+' 적중')
  gate(['dealer','capital','king'][i],'run:m'+i,30,'한 판의 변형 '+name+' 적중')
 }
 gate('capital','run:greenPatterns',30,'한 판의 변형 클로버·종 패턴 완성')
 gate('pain','single',50,'한 패턴만 적중한 스핀')
 gate('calendar','skip',30,'조기 납부로 생략한 라운드')
 gate('small','small',1,'감방 변기에서 작은일')
 gate('large','large',1,'감방 변기에서 큰일')
 gate('basket','fruit',7,'한 스핀의 과일 패턴')
 gate('abyss','instant',100,'즉시 사용 부적 구매')
 gate('vorago','discard',100,'부적 처분')
 gate('barathrum','answer',100,'전화 제안 수락')
 gate('goldShoe','shoe',7,'편자 구매')
 gate('muscle','fat',25,'뚱뚱한 고양이 발동')
 gate('beetle','discard',300,'부적 처분')
 gate('double','run:use',3,'한 판에서 충전 부적 사용')
 gate('scratch','photo',25,'그림 구매')
 gate('sardine lotus','discard',200,'부적 처분')
 gate('collector','cards',1,'이 버전의 기억 카드 모두 발견')
 gate('odd','ascent',1,'흰 열쇠로 올라가 벽 숫자 증가')
 gate('meter','use',50,'충전 부적 사용')
 gate('sins','run:seven',7,'한 판의 변형 세븐 패턴')
 gate('baph','triangle',666,'지상·천상 발동')
 gate('cross','button',100,'충전 부적 발동 버튼 사용')
 for(const [i,n] of ['체리','레몬','클로버','종','다이아','보물','세븐'].entries()){
  gate('tile'+i,'mod'+i,[50,50,500,500,1000,1000,1000][i],'변형 '+n+' 적중 칸')
  gate('piece'+i,'mod'+i,[500,500,50,50,1000,1000,1000][i],'변형 '+n+' 적중 칸')
 }
 function prepare(s){
  s.meta.metrics??={}
  s.metrics??={}
  s.meta.known??=[...s.meta.seen]
  if(s.meta.loop||s.meta.dawn)s.meta.metrics.escape=1
  if(s.meta.dawn){s.meta.metrics.ascent||=1;s.meta.wall||=1}
 }
 function record(s,k,n=1,peak=false){
  prepare(s)
  const m=s.meta.metrics,run=k.startsWith('run:'),o=run?s.metrics:m
  n=Math.min(1e15,Number(n))
  o[k]=peak?Math.max(o[k]||0,n):Math.min(1e15,(o[k]||0)+n)
  if(run)m[k]=Math.max(m[k]||0,o[k])
 }
 function open(s,id){
  const r=rules[id];return !r||s.meta.known?.includes(id)||(s.meta.metrics?.[r.event]||0)>=r.goal
 }
 function describe(s,id,tier){
  const r=rules[id]
  if(!r)return ({수술:'수술대 합성',성령:'흰 전화 보상',사악:'붉은 전화 보상',조각:'서랍·두개골 진행',기존:'기존 부적 모드'})[tier]||'처음부터 판매'
  const best=s.meta.metrics?.[r.event]||0
  return (open(s,id)?'해금 · ':'잠김 · ')+r.label+' '+Math.min(best,r.goal).toLocaleString('ko-KR')+' / '+r.goal.toLocaleString('ko-KR')+(r.event.startsWith('run:')?' · 이번 판 '+(s.metrics?.[r.event]||0):'')
 }
 function scored(s){
  const fruit=s.hits.filter(p=>p.id<2).length
  record(s,'fruit',fruit,true)
  if(s.hits.length===1)record(s,'single')
  for(const p of s.hits){
   const group=Math.min(2,Math.floor(p.id/2)),n=p.cells.filter(i=>s.fx.mods[i]).length
   if(group===1&&n)record(s,'run:greenPatterns')
   if(n){record(s,'mod'+p.id,n);record(s,'run:m'+group,n);if(p.id===6)record(s,'run:seven')}
   if(p.name==='잭팟'){record(s,'jackpot');record(s,'jack'+group)}
   if(['천상','지상'].includes(p.name))record(s,'triangle')
   if([4,5].includes(p.id)&&p.cells.length===5)record(s,'fiveGem')
  }
 }
 return {rules,prepare,record,open,describe,scored}
})()
if(typeof module!=='undefined')module.exports=PitProgress
