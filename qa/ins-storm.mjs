// A deterministic player. The search inspects simulated outcomes. Only public
// moves on a fresh run enter a replay. The browser verifier replays button IDs.
import * as G from '../dist/ins-game.mjs'
import * as B from '../dist/ins-battle.mjs'
import {skulls} from '../dist/ins-cards.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {route,decide,tactics,priority} from './ins-planner.mjs'
export {moves,settleTurn}
const all=Object.keys(skulls),keys=a=>a.map((_,i)=>i)
const best=(a,f)=>a.slice().sort((x,y)=>f(y)-f(x))[0]
const has=B.has
const val=c=>!c?0:c.p*(has(c,'tri')?4:has(c,'twice')||has(c,'split')?2:1)+c.h*.35+(has(c,'tri')?10:0)+(has(c,'undying')?6:0)+(has(c,'fly')?1:0)+(has(c,'lethal')?2:0)+(c.id==='larva'?16:0)
const donor=c=>has(c,'twice')?40:has(c,'split')?36:has(c,'undying')?20:has(c,'lethal')?14:has(c,'fly')?6:0
const tool=x=>({skin:30,cut:30,skip:20,fan:8,bones:4,goat:6,sq:5,tooth:3})[x]||0
function selectFlags(l){
 if(l===13)return all
 let a=[]
 for(const k of ['pricey','noClover','noHook','lean','noRare','bossTotems','totems','tip','annoy','aqua','single','hard','hard2']){
  if(skulls[k][0]<=l)a.push(k)
  if(G.score(a)>=G.goal(l))break
 }
 return a
}
function event(g,click,prepared=false){
 const e=g.event,d=g.deck,ids=G.candidates(g),main=best(keys(d),i=>val(d[i])),god=d[main]?.id==='god'
 const choose=i=>{click('choose '+i);G.choose(g,i)}
 const leave=()=>{click('leave');G.leave(g)}
 const pick=c=>val(c)+(c.id==='god'?80:0)+(god?donor(c)-(c.cost==='b1'?50:0):c.cost==='b1'?7:0)
  +(prepared?({dire:34,direPup:28,rat:32,hand:72,cuckoo:60,magpie:22,adder:6,geck:12,goat:30}[c.id]||0):0)
 if(e.kind==='trade'){
  const a=G.trading(g)
  if(G.tradeTier(g)>=0&&a.length)return choose(best(keys(a),i=>pick(a[i])))
 }else if(['pick','rare'].includes(e.kind))return choose(best(keys(e.options),i=>pick(e.options[i])))
 else if(e.kind==='fire'&&ids.length){
  const worm=ids.find(i=>d[i].id==='worm')
  if(e.source!==undefined){
   if(d[e.source].id==='worm'||g.safeFire||!prepared&&e.stat==='p'&&d[e.source].p<6)return choose(e.source)
  }else return choose(e.stat==='h'&&!g.safeFire&&worm!==undefined?worm:best(ids,i=>val(d[i])+(d[i].cost==='b1'?4:0)))
 }else if(e.kind==='paint'&&ids.length)return choose(best(ids,i=>val(d[i])))
 else if(e.kind==='merge'&&ids.length)return choose(best(ids,i=>val(d[i])))
 else if(e.kind==='bone'&&ids.length&&d.length>1)return choose(best(ids,i=>(d[i].id==='worm'?90:d[i].cost==='b1'?20:0)-val(d[i])))
 else if(e.kind==='altar'&&ids.length){
  if(e.source!==undefined)return choose(best(ids,i=>val(d[i])+(d[i].cost==='b1'?3:0)))
  const i=best(ids,j=>donor(d[j])+(d[j].id==='worm'?4:0)-(j===main?100:0))
  if(i!==main&&(donor(d[i])||!god||d[main].infused))return choose(i)
 }else if(e.kind==='bag')return choose(best(keys(e.options),i=>tool(e.options[i])))
 else if(e.kind==='shop'&&g.money>=7&&g.items.length<2){if(G.buySkin(g)){click('skin');return}}
 else if(['trial','cost','tribe','prospect','wood'].includes(e.kind)&&e.options.length)return choose(0)
 leave()
}
function settleTurn(g){
 const b=g.b
 if(!B.bell(g))return false
 for(let n=0;n<40&&b.stage==='attack'&&!b.trade&&!B.pending(b);n++)B.tick(g)
 return true
}
function score(g,prepared=false){
 const b=g.b
 if(b.result)return b.result==='win'?100000+(prepared?g.items.reduce((n,x)=>n+tool(x),0):0):-100000
 const giant=B.giant(b.foe[0])
 return b.phase*5000+b.scale*12+b.me.reduce((n,c,i)=>n+val(c)*1.8+2*B.power(b,'me',i),0)
  -b.foe.reduce((n,c)=>n+(B.giant(c)?c.hp*3:val(c)*.65),0)
  +b.hand.reduce((n,c)=>n+val(c)*.18,0)+g.items.reduce((n,x)=>n+tool(x)*(b.boss&&b.phase>1?.25:1.4),0)
  +(giant?200:0)+(prepared?g.items.reduce((n,x)=>n+(['cut','skin'].includes(x)?35:x==='skip'&&b.phase===1?24:['sq','tooth'].includes(x)&&!b.boss?-12:0),0):0)
}
function* moves(g,flex=false){
 const b=g.b
 for(let k=0;k<b.hand.length;k++){
  const c=b.hand[k]
  if(b.hand.findIndex(x=>x.id===c.id&&x.p===c.p&&x.h===c.h&&(!flex||String(x.s)===String(c.s)))!==k)continue
  for(let mask=0;mask<(c.cost[0]==='b'&&c.cost!=='blue'?16:1);mask++){
   const sacs=[0,1,2,3].filter(i=>mask>>i&1)
   if(B.reason(b,c,sacs)||sacs.some(i=>!B.reason(b,c,sacs.filter(j=>j!==i))))continue
   for(let i=0;i<4;i++)if(!B.reason(b,c,sacs,i)){
    yield [h=>B.play(h,k,sacs,i),['hand '+k,...sacs.map(j=>'slot me '+j),'slot me '+i]]
   }
  }
 }
 for(const [k,id] of g.items.entries()){
  if(['cut','skin','hook'].includes(id)){
   if(!flex&&id!=='hook'&&g.challenges.includes('bears')&&!(b.boss&&b.phase>=2||g.zone===3))continue
   for(let i=0;i<4;i++)if(b.foe[i])yield [h=>B.item(h,k,i),['item '+k,'slot foe '+i]]
  }else if(id!=='glass')yield [h=>B.item(h,k),['item '+k]]
 }
}
function plan(g,width,prepared=false){
 const b=g.b
 let top=null,layer=[{g,actions:[]}],seen=new Set()
 for(let depth=0;depth<=5&&layer.length;depth++){
  const pool=[]
  for(const node of layer){
   const h=structuredClone(node.g),a=h.b
   if(a.stage==='play'&&!a.result&&!a.trade&&!B.pending(a))settleTurn(h)
   const n=score(h,prepared)-node.actions.length*.015+(a.result==='win'?a.scale:0)
   if(!top||n>top.n)top={n,actions:node.actions}
   if(top.n>=100000&&(!prepared||b.boss))return top.actions
   if(node.g.b.stage!=='play'||node.g.b.phase!==b.phase||node.g.b.trade||B.pending(node.g.b)||node.g.b.result)continue
   for(const [apply,buttons] of moves(node.g)){
    const x=structuredClone(node.g)
    if(!apply(x))continue
    const y=x.b,key=JSON.stringify([y.me.map(c=>c&&[c.id,c.hp,c.p]),y.hand.map(c=>c.id),y.foe.map(c=>c?.id),x.items,y.bones,y.scale])
    if(seen.has(key))continue
    seen.add(key)
    const tmp=structuredClone(x)
    settleTurn(tmp)
    pool.push({g:x,actions:[...node.actions,[apply,buttons]],rank:score(tmp,prepared)+score(x,prepared)*.15})
   }
  }
  layer=pool.sort((a,b)=>b.rank-a.rank).slice(0,width)
 }
 return top.actions
}
export function run(seed,old,width=2,practice=false,verbose=false,observe,policy='original'){
 const prepared=policy==='prepared'
 const smart=policy==='planner'||policy==='mantis'
 const level=practice?13:old?.profile.level||1,flags=selectFlags(level),deck=policy==='planner'?1:level>=6?3:0
 const g=G.nextChallenge(seed,deck,flags,old,!practice),buttons=[],battles=[],click=a=>buttons.push(a)
 const trace={seed,level,flags,deck,buttons,battles}
 if(policy!=='original')trace.policy=policy
 if(!g)throw Error('locked')
 for(let n=0;n<500;n++){
  if(g.screen==='challengeWon'||g.screen==='challengeLost')return {g,trace}
  if(g.screen==='map'){
   const row=g.rows[g.step],need=!g.items.some(x=>['cut','skin'].includes(x))
   const priority={fire:100,paint:65,altar:55,bone:50,bag:need?80:30,shop:need&&g.money>=7?98:0,merge:0,fight:10,trade:1}
   if(prepared)Object.assign(priority,{bag:need&&g.items.length<2?125:25,shop:need&&g.money>=7&&g.items.length<2?150:0,altar:75,paint:80})
   const i=smart?route(g):best(keys(row).filter(i=>G.accessible(g,i)),j=>priority[row[j]]||0)
   click('visit '+i);G.visit(g,i)
  }else if(g.screen==='event'){
   observe?.event?.(g)
   if(!smart||!decide(g,click))event(g,click,prepared)
  }
  else if(g.screen==='battle'){
   const b=g.b
   if(!battles.length||battles.at(-1).outcome)battles.push({zone:g.zone,step:g.step,enemy:b.royal?'royal':b.script||b.encounter,phases:[],start:buttons.length})
   const record=battles.at(-1)
   if(record.phases.at(-1)!==b.phase){
    observe?.(g,record)
    record.phases.push(b.phase)
    if(verbose)console.log(g.zone,g.step,record.enemy,b.phase,g.items,b.me.map(c=>c&&c.id+c.p),b.hand.map(c=>c.id+c.p))
   }
   if(b.result){record.outcome=b.result;record.turn=b.turn;record.scale=b.scale;click('settle');G.settle(g);continue}
   if(b.trade){const t=b.foe.some(Boolean)?'foe':'q',i=best(keys(b[t]).filter(j=>b[t][j]),j=>val(b[t][j]));click('slot '+t+' '+i);B.tradeBattle(g,t,i);continue}
   if(B.pending(b)==='search'){const i=best(keys(b.deck),j=>smart?priority(b.deck[j]):val(b.deck[j]));click('search');click('pickDraw '+i);B.resolve(g,'deck',i);continue}
   if(B.pending(b))return {g,trace}
   if(b.stage==='attack'){B.tick(g);continue}
   if(!smart&&b.stage==='draw'){
    const side=b.side&&(!b.deck.length||b.hand.some(c=>c.cost.startsWith('b'))&&!b.hand.some(c=>['sq','aqua'].includes(c.id))&&!b.me.some(x=>x&&!x.p&&B.blood(x)))
    const from=side?'side':'deck';click('draw '+from);B.draw(g,from);continue
   }
   observe?.turn?.(g)
   const actions=smart?tactics(g,width,moves,settleTurn):plan(g,width,prepared)
   for(const [apply,ids] of actions){assert.ok(apply(g));buttons.push(...ids)}
   if(!b.result&&!b.trade&&!B.pending(b)){click('bell');assert.ok(settleTurn(g))}
  }else throw Error(g.screen)
 }
 return {g,trace}
}

export function search(level,start,count,width,old,practice){
 let far=0
 for(let seed=start;seed<start+count;seed++){
  const r=run(seed,old,width,practice)
  if(r.g.screen==='challengeWon')return r
  const n=r.trace.battles.length
  if(n>far){far=n;console.log('level',level,'seed',seed,'reached',n,r.g.screen)}
 }
 throw Error('No victory in requested range at level '+level)
}
const [mode,path='qa/ins-victories.json',s='1',count='20000',width='2']=process.argv.slice(2)
if(mode==='scout'||mode==='one'){
 const r=mode==='one'?run(+s,null,+width,true,true):search(13,+s,+count,+width,null,true)
 console.log(r.g.screen,r.trace.seed,r.trace.battles)
}
if(mode==='find'||mode==='verify'||mode==='refresh'){
 const entries=mode==='find'?[]:JSON.parse(readFileSync(path))
 let old
 for(let l=1;l<=13;l++){
  const r=mode==='find'?search(l,+s,+count,+width,old,false):run(entries[l-1].seed,old,+width,false,false,undefined,entries[l-1].policy)
  assert.equal(r.g.screen,'challengeWon')
  assert.equal(r.g.startLevel,l)
  if(mode==='refresh')entries[l-1]=r.trace
  else if(mode==='find'){entries.push(r.trace);writeFileSync(path,JSON.stringify(entries,null,1)+'\n')}
  else {if(entries[l-1].policy)r.trace.policy=entries[l-1].policy;assert.deepEqual(r.trace,entries[l-1])}
  old=r.g
  console.log(l,r.trace.seed,G.score(r.trace.flags),r.trace.buttons.length,'inputs')
 }
 assert.equal(old.profile.storm,true)
 if(mode==='refresh')writeFileSync(path,JSON.stringify(entries,null,1)+'\n')
 console.log(old.profile)
}
