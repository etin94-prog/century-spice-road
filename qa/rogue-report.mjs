// P5: keep complete runs paired and evaluate a training-block recommendation
// only on held-out seeds. Never interpret this counterfactual as human retention.
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
function verifyScreens(dir,id){
 const read=k=>JSON.parse(fs.readFileSync(path.join(dir,k+'.json'),'utf8'))
 const novice=read('eyes-'+id+'-390x844')
 assert.deepEqual(novice.map(x=>x.bot),['B1','B2'])
 assert(novice.every(x=>x.trace.length)&&novice[1].advanced)
 const scenes=[[1366,768],[390,844],[844,390]].map(([w,h])=>{
  const x=read('p4-'+id+'-'+w+'x'+h)
  assert(x?.pass&&x.id===id&&x.width===w&&x.height===h&&x.notes.includes('mute volume 0 kept'),id+' '+w)
  if(w===390)assert(x.heap.length>=3,'reopen count '+id)
  return x
 })
 return {novice,scenes}
}
const tasks={
 rh:['완주','마지막 월','3월 통과','남은 냥'],
 dng:['완주','도달 깊이','첫 깊이 통과','격파 수'],
 cloverpit:['첫 기한 납부','납부 횟수','두 번째 납부','스핀 수'],
 landlord:['완주','납부 횟수','월세 6회 납부','턴 수'],
 guseulbi:['완주','정산 장날 수','첫 장날 통과','총점'],
 balatro:['완주','도달 앤티','앤티 2 통과','최고점'],
 gambonanza:['완주','승리 대국 수','5승 이상','행동 수'],
 passant:['완주','승리 수','6승 이상','잃은 기물'],
 ins:['결말','결말까지 런 수','20런 이내 결말','패배 수']
}
const total=(a,k)=>a.reduce((s,r)=>s+Number(r[k]),0)
const avg=(a,k)=>+(total(a,k)/a.length).toFixed(2)
function stats(a){
 const reasons={}
 for(const r of a)if(!r.success)reasons[r.reason]=(reasons[r.reason]||0)+1
 return {n:a.length,ok:total(a,'success'),progress:avg(a,'progress'),milestone:total(a,'milestone'),metric:avg(a,'metric'),failures:reasons}
}
function lift(before,after,id){
 const weight=id==='ins'?-1:1
 let up=0,down=0,rescued=0,lost=0,progress=0,milestone=0
 assert(before.length>0&&after.length===before.length)
 for(let i=0;i<before.length;i++){
  const x=before[i],y=after[i]
  assert(x.id===id&&y.id===id&&x.seed===y.seed&&x.block===y.block)
  assert(x.bot===y.bot||x.assist===y.assist)
  const d=(y.progress-x.progress)*weight
  progress+=d;up+=Number(d>0);down+=Number(d<0)
  rescued+=Number(y.success&&!x.success);lost+=Number(!y.success&&x.success)
  milestone+=Number(y.milestone)-Number(x.milestone)
 }
 return {n:before.length,up,down,tied:before.length-up-down,rescued,lost,milestone,progress:+(progress/before.length).toFixed(2)}
}
export async function report(data,dir,version){
 const lines=['# 사용자 모사 봇 검증','', '입력 버전 '+version+' · 총 '+data.length+'회 · 전략별 동일 시드. 횟수는 사용자 수가 아니다.','',
 '첫 표본에서 기본 규칙의 성공 수, 중간 목표 도달 수, 평균 진척 순으로 B4~B6 중 하나를 고른다. 두 번째 표본에서 B3와 같은 시드로 비교한다. 인스크립션은 적은 런 수를 우선한다. 지원 비교는 각 전략의 두 번째 표본을 합친다.','']
 const results={}
 for(const id of new Set(data.map(x=>x.id))){
  const ui=process.env.ROGUE_VERIFY_UI==='1'?verifyScreens(dir,id):null
  const rows=data.filter(x=>x.id===id),by=(bot,block,assist=false)=>rows.filter(x=>x.bot===bot&&x.block===block&&x.assist===assist)
  const train=by('B3',0),test=by('B3',1)
  const seeds=new Set([...train,...test].map(x=>x.seed))
  assert.equal(seeds.size,train.length+test.length)
  const helped=rows.some(x=>x.assist)
  const bots=['B3','B4','B5','B6'],detail={}
  for(const bot of bots){
   const a=by(bot,0),b=by(bot,1),u=by(bot,0,true),v=by(bot,1,true)
   for(const [xs,ys] of [[train,a],[test,b],...(helped?[[a,u],[b,v]]:[])])assert.deepEqual(xs.map(x=>x.seed),ys.map(x=>x.seed))
   detail[bot]={strategy:a[0].strategy,train:stats(a),test:stats(b),...(helped?{trainAssist:stats(u),testAssist:stats(v),effect:lift(b,v,id)}:{})}
  }
  const winner=bots.slice(1).sort((a,b)=>{
   const x=detail[a].train,y=detail[b].train
   return y.ok-x.ok||y.milestone-x.milestone||(id==='ins'?-1:1)*(y.progress-x.progress)
  })[0]
  const alternate=by(winner,1)
  const change=lift(test,alternate,id)
  // A second attempt only if the baseline missed the intermediate goal.
  // Compare on the same seeds, not by selecting the best move in hindsight.
  const retry={attempts:0,recovered:0,worse:0}
  for(const [i,first] of test.entries()){
   if(first.milestone)continue
   retry.attempts++
   const next=alternate[i]
   if(next.milestone)retry.recovered++
   if(id==='ins'?next.progress>first.progress:next.progress<first.progress)retry.worse++
  }
  assert(retry.recovered+retry.worse<=retry.attempts)
  const aid=helped?lift(bots.flatMap(b=>by(b,1)),bots.flatMap(b=>by(b,1,true)),id):null
  const [goal,stage,mid,metric]=tasks[id]
  const description=e=>'진척 개선 '+e.up+' · 동일 '+e.tied+' · 악화 '+e.down+' · 실패→성공 '+e.rescued+' · 성공→실패 '+e.lost+' · 중간 목표 순증 '+e.milestone
  lines.push('## '+id+' · '+rows.length+'회','', '목표 '+goal+' / 중간 목표 '+mid,'',
   '|봇|전략|첫 표본 성공|확인 표본 성공|확인 중간 목표|평균 '+stage+'|평균 '+metric+'|지원 시 확인 성공|','|---|---|---|---|---|---|---|---|')
  for(const [bot,{strategy,train:a,test:b,testAssist:v}] of Object.entries(detail))
   lines.push('|'+[bot,strategy,a.ok+'/'+a.n,b.ok+'/'+b.n,b.milestone+'/'+b.n,b.progress,b.metric,v?v.ok+'/'+v.n:'해당 없음'].join('|')+'|')
  lines.push('','- B3 → '+winner+' · '+description(change))
  lines.push('- B3 중간 목표 미달 '+retry.attempts+'건에서만 전환 시 목표 회복 '+retry.recovered+'건 · 진척 악화 '+retry.worse+'건')
  if(aid)lines.push('- 입문 지원 · '+description(aid))
  if(id==='ins')lines.push('- 기본 한도 초과 '+rows.filter(x=>x.steps>6000).length+'건 · 확대 한도 도달 '+rows.filter(x=>!x.success).length+'건')
  if(ui){
   for(const x of ui.novice)lines.push('- '+x.bot+' · '+x.trace.join(' → ')+' · '+(x.advanced?'첫 행동 확인':'미진행'))
   lines.push('- B7·B8 · 화면 3종 통과 · 세로 화면 탭 재개 '+ui.scenes[1].heap.length+'회')
  }
  lines.push('')
  results[id]={ui,count:rows.length,goal,stage,mid,metric,detail,winner,change,aid,retry}
  if(id==='guseulbi')results[id].boards=Object.fromEntries(['yard','hill','glass','canal'].map(k=>[k,stats(rows.filter(x=>x.reason.startsWith(k+'/')))]))
  console.log(id,winner,description(change),aid?'지원 '+description(aid):'')
 }
 const out=path.join(dir,'comparison-'+version+'-'+data.length)
 fs.writeFileSync(out+'.json',JSON.stringify(results,null,2)+'\n')
 fs.writeFileSync(out+'.md',lines.join('\n')+'\n')
}
