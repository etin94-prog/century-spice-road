import assert from 'node:assert/strict'
import * as G from '../dist/ins-game.mjs'
import * as B from '../dist/ins-battle.mjs'
import * as X from '../dist/ins-explore.mjs'
import {sig} from '../dist/ins-cards.mjs'
// A deterministic player. Only public game actions may change the campaign.
const value=c=>c.p*3+c.h+(c.s.includes('tri')?11:0)+(c.s.includes('fly')?4:0)+(c.s.includes('split')?6:0)+(c.cost==='b1'?4:0)+(c.s.includes('undying')?6:0)+(c.id==='larva'?14:0)
const best=(ids,score)=>ids.slice().sort((a,b)=>score(b)-score(a))[0]
const keys=a=>a.map((_,i)=>i)
function place(g){
 const b=g.b,moves=[]
 for(const k of keys(b.hand)){
  const c=b.hand[k]
  for(let mask=0;mask<(c.cost.startsWith('b')?1<<b.me.length:1);mask++){
   const sacs=keys(b.me).filter(i=>mask>>i&1)
   if(B.reason(b,c,sacs))continue
   const cost=sacs.reduce((n,i)=>n+(B.has(b.me[i],'many')?.1:value(b.me[i])-(b.me[i].id==='cage'?30:5)),0)
   for(const i of keys(b.me))if(!B.reason(b,c,sacs,i)){
    let score=value(c)-cost+(b.foe[i]?-2:1)+(i>0&&i<b.me.length-1?1:0)-sacs.length*3
    if(b.foe[i]&&!c.p)score+=6
    if(b.q[i]&&!b.foe[i]&&c.p)score-=4
    if(c.id==='cage'&&(b.foe[i]||b.q[i]))score+=20
    if(sacs.some(j=>b.me[j].p>=c.p&&!B.has(b.me[j],'many')))score-=14
    if(c.id==='cage')score+=50
    if(c.id==='sq'||c.id==='bot')score-=4
    if(c.id==='bait')continue
    moves.push({k,sacs,i,score})
   }
  }
 }
 const m=best(moves,x=>x.score)
 if(!m||m.score< -4)return false
 return B.play(g,m.k,m.sacs,m.i)
}
function combat(g){
 const b=g.b
 for(let n=0;n<2500;n++){
  if(b.result)return
  if(B.pending(b)){
   if(B.choices(b).length)B.resolve(g,'choice',({size:4,age:4,camera:b.starve?0:b.photo?2:1})[B.pending(b)]??0)
   else if(B.pending(b)==='aim')B.resolve(g,'foe',Math.max(0,b.foe.indexOf(null)))
   else if(B.pending(b)==='search')B.resolve(g,'deck',best(keys(b.deck),i=>value(b.deck[i])))
   else {const t=b.me.some(Boolean)?'me':'foe';B.resolve(g,t,b[t].findIndex(Boolean))}
   continue
  }
  if(b.trade){const t=b.foe.some(Boolean)?'foe':'q';B.tradeBattle(g,t,b[t].findIndex(Boolean));continue}
  if(b.ruleChoice){B.setRule(g,'turn','battery');continue}
  if(b.stage==='attack'){B.tick(g);continue}
  if(b.stage==='draw'){
   const need=g.act===1&&b.hand.some(c=>c.cost[0]==='b')&&!b.hand.some(c=>c.id==='sq')&&(!b.me.some(x=>B.blood(x)&&!x.p)||b.deck.length===0)
   B.draw(g,b.side&&(!b.deck.length||need)?'side':'deck');continue
  }
  if(g.meta.relic&&!g.meta.eye)B.special(g,'eye')
  if(g.act===2||g.act===3){
   const i=b.me.findIndex(x=>x&&B.power(b,'me',b.me.indexOf(x))===0)
   if(i>=0&&!b.me.includes(null))B.hammer(g,i)
  }
  if(b.result)continue
  if(g.act===1&&b.boss&&b.phase>1){
   const i=b.foe.findIndex((x,j)=>x&&b.me[j]?.p)
   if(i>=0)B.item(g,g.items.indexOf('cut'),i)
   const j=b.foe.findIndex((x,k)=>x&&!b.me[k])
   if(j>=0)B.item(g,g.items.indexOf('hook'),j)
  }
  if(b.result)continue
  for(let k=g.items.length-1;k>=0;k--){
   const id=g.items[k]
   if(g.mod&&!b.boss&&b.scale>=0&&b.turn===1)continue
   if(id==='glass'&&b.deck.length)B.item(g,k,best(keys(b.deck),i=>value(b.deck[i])))
   if(id==='bleach'&&b.boss&&b.phase===3)B.item(g,k)
   if(['sq','goat','bones','charge','fan','skip','tooth'].includes(id)&&(id!=='tooth'||b.scale===4))B.item(g,k)
  }
  if(b.result)continue
  for(let j=0;j<9&&place(g);j++){}
  B.bell(g)
 }
 throw Error('battle did not finish '+JSON.stringify(b))
}
function room(g){
 const m=g.meta
 G.cabin(g,'smoke')
 if(!m.safe)G.cabin(g,'safe','273')
 while(m.drawer<4){
  const target=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,2]][m.drawer]
  G.cabin(g,'check')
  if(!m.pos)continue
  target.forEach((v,i)=>{while(m.pos[i]!==v)G.cabin(g,'tile',i)})
  assert.equal(G.drawerScore(m),5);G.cabin(g,'check')
 }
 if(m.free)G.cabin(g,'statue')
 if(m.eye&&!m.film){
  ;[4,5,1].forEach((v,i)=>{while(m.arms[i]!==v)G.cabin(g,'arm',i)})
  G.cabin(g,'clock')
 }
}
function event(g){
 const e=g.event,ids=keys(e.options)
 if(e.kind==='trade'&&G.tradeTier(g)>=0&&G.trading(g).length){
  const choices=G.trading(g)
  G.choose(g,best(keys(choices),i=>value(choices[i])+(choices[i].cost==='b1'?9:0)+(choices[i].id==='magpie'?8:0)))
 }else if(e.kind==='paint')G.choose(g,best(G.candidates(g),i=>value(g.deck[i])))
 else if(['pick','rare'].includes(e.kind))G.choose(g,best(ids,i=>value(e.options[i])+(e.options[i].id==='god'?30:0)))
 else if(e.kind==='fire'){
  const i=best(G.candidates(g),i=>value(g.deck[i])+(g.deck[i].cost==='b1'?8:0)+(g.deck[i].id==='god'?30:0))
  if(i!==undefined&&e.source===undefined)G.choose(g,i)
  else if(e.source!==undefined&&e.stat==='p'&&e.heats<2)G.choose(g,e.source)
  else G.leave(g)
 }else if(e.kind==='wood'&&ids.length){
  G.choose(g,best(ids,i=>String(e.options[i]).includes('설치류')?40:['undying','split','fly','blood'].includes(e.options[i])?10:0))
 }else if(e.kind==='altar'){
  const a=G.candidates(g)
  if(!a.length||e.source===undefined&&a.every(i=>g.deck[i].id==='god'))G.leave(g)
  else G.choose(g,best(a,i=>e.source===undefined?(g.deck[i].s.includes('fly')?20:-value(g.deck[i])):value(g.deck[i])))
 }else if(['trial','bless','cost','boon','bag'].includes(e.kind))G.choose(g,0)
 else G.leave(g)
}
function travel(g,to){
 const m=X.state(g),queue=[[m.at,[]]],seen=new Set()
 while(queue.length){
  const [at,path]=queue.shift()
  if(at===to){for(const id of path)assert.ok(X.walk(g,id));return}
  if(seen.has(at))continue
  seen.add(at)
  for(const x of X.exits({...g,travel:{...m,at}}))if(!x.lock)queue.push([x.id,[...path,x.id]])
 }
 throw Error(m.at+' cannot reach '+to)
}
function solve(g,room,id){
 travel(g,room)
 if(X.state(g).done[id])return
 if(id==='power'){
  for(const a of X.terminals){
   a.tiles.forEach((_,i)=>{if(a.mask>>i&1)assert.ok(X.task(g,id,i))})
   assert.ok(X.task(g,id,'check'))
  }
  return
 }
 for(const i of X.puzzles[id]?.[2]||'-')assert.ok(X.task(g,id,i),id)
}
function explore(g){
 const z=g.progress.findIndex(x=>x<G.target(g)),n=g.progress[z]
 if(g.act===2){
  if(z<0){travel(g,'hub');G.replaceScribe(g,2);return}
  if(z===0){
   solve(g,'cabin','camera');solve(g,'cabin','safe');solve(g,'bowl','dog')
   if(n>=1){solve(g,'pond','bait');solve(g,'dock','fish')}
   if(n>=2)solve(g,'trail','trap')
  }
  if(z===1&&n===3){for(const id of ['well','coffin','ice'])solve(g,id,id+'stone');solve(g,'tomb','graves')}
 }else{
  solve(g,'lab','power')
  if(z<0){solve(g,'terminal','upload');G.finale(g);return}
  if(z===2)solve(g,'gems','gem')
  if(z===3)solve(g,'artist','signal')
  while(g.money>=4)G.upgrade(g,'power',0)
 }
 travel(g,X.destination(g,z))
 if(g.act===2&&z===2&&n<3){
  const tiles=X.circuitTiles(g)
  for(let k=0;k<4**tiles.length;k++){
   const turns=tiles.map((_,i)=>k>>(2*i)&3)
   if(tiles.reduce((s,t,i)=>s+t[turns[i]],0)!==X.circuitTarget(g))continue
   turns.forEach((count,i)=>{while(count--)X.rotate(g,i)})
   break
  }
 }
 G.contest(g);assert.notEqual(g.screen,'world')
}
export function run(seed,mod=false){
 const flags=process.argv.includes('--royal')?['royal']:[]
 let g=mod?G.challenge(seed,0,flags):G.fresh(seed),battles=0,losses=0,attempts=1
 const seen=new Set(),zones={}
 for(let n=0;n<(mod?24000:6000);n++){
  // Exercise the same JSON boundary as browser autosave.
  g=JSON.parse(JSON.stringify(g))
  seen.add(g.act)
  switch(g.screen){
  case 'map':{
   if(!mod)room(g)
   const row=g.rows[g.step],priority=process.argv.includes('--supplies')?['bag','fire','paint','wood','altar','pick','fight','trade']:['fire','paint','wood','altar','pick','bag','fight','trade']
   G.visit(g,best(keys(row).filter(i=>G.accessible(g,i)),i=>priority.includes(row[i])?10-priority.indexOf(row[i]):0));break
  }
  case 'event':event(g);break
  case 'battle':
   combat(g);battles++
   const zone=zones[g.act+'-'+g.zone]??={battles:0,losses:0,emptyBagAtLoss:0}
   zone.battles++
   if(g.b.result==='loss'){
    losses++;zone.losses++;if(g.items?.length===0)zone.emptyBagAtLoss++
    if(process.env.INS_TRACE)console.log(g.zone,g.step,g.b.phase,g.deck.map(c=>c.id+' '+c.p),g.b.log.slice(-6))
   }
   G.settle(g);break
  case 'eye':g.meta.eye=true;G.settle(g);break
  case 'death':G.memorial(g,0,'기억');break
  case 'lost':G.restart(g);break
  case 'challengeLost':g=G.challenge(g.seed,attempts%2?3:attempts%8,flags);attempts++;break
  case 'challengeWon':return {seed,battles,losses,attempts,challenge:true,flags}
  case 'camera':G.photograph(g);break
  case 'starter':G.starter(g,2);break
  case 'world':explore(g);break
  case 'takeover':G.takeover(g);break
  case 'farewell':G.handshake(g);break
  case 'oldData':G.finish(g);break
  case 'puzzle':for(const i of G.locks[g.zone][g.puzzle.level][3])G.unlock(g,i);break
  case 'pack':g.screen='world';break
  case 'module':g.deck.push(g.options[0]);g.screen='world';break
  case 'finale':G.goodbye(g);break
  case 'end':if(process.argv.includes('--report'))console.log(JSON.stringify(zones));assert.deepEqual([...seen],[1,2,3,4]);return {seed,battles,losses,runs:g.meta.runs,film:g.meta.film,end:g.meta.complete}
  default:throw Error(g.screen)
  }
 }
 throw Error(JSON.stringify({seed,act:g.act,screen:g.screen,runs:g.meta.runs,progress:g.progress,zone:g.zone,battles,losses}))
}
console.log(run(+(process.argv[2]||42),process.argv.includes('--mod')))
