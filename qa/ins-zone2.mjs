// Region-two diagnostics for Skull Storm 250 (mantis deck, all 15 skulls).
// Replays seeds with a chosen strategy module and records, per run: deck and
// items on entering region two, every region-two battle (enemy, rating, first
// hand, items), the supply nodes the route could reach, items before each
// grizzly wall and the best direct damage a single turn could deal there.
//
// node qa/ins-zone2.mjs --strategy base|new --seeds holdout79|<json> --out <json> [--shard i/n] [--check]
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as G from '../dist/ins-game.mjs'
import * as B from '../dist/ins-battle.mjs'
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]}
const file=p=>new URL(p,import.meta.url)
const read=p=>JSON.parse(readFileSync(file(p)))
const strategy=arg('strategy','base')
const mod=await import(strategy==='base'?'./ins-storm-6725ba9.mjs':'./ins-storm.mjs')
const base=await import('./ins-storm-6725ba9.mjs')
const [shard,shards]=(arg('shard','0/1')).split('/').map(Number)
const holdout=read('../docs/ins-storm-proof/mantis-holdout.json').attempts
const seedArg=arg('seeds','holdout79')
const seeds=seedArg==='holdout79'?holdout.filter(x=>x.zone>=1).map(x=>x.seed):read(seedArg)
const check=process.argv.includes('--check')
const out=arg('out'),deep=!process.argv.includes('--fast')

// Unlock to level 13 exactly as qa/ins-random.mjs does, always with the 6725ba9
// strategy so that every comparison starts from the same profile.
let old
for(const prior of read('ins-unlocks.json')){
 let r=base.run(prior.seed,old,2)
 if(r.g.screen!=='challengeWon')r=base.search(old?.profile.level??1,1,20000,2,old,false)
 old=r.g
}
assert.equal(old.profile.level,13)

const cut=x=>x==='cut'||x==='skin'
const show=c=>c&&`${c.id}${c.p}/${c.h}${c.s.length?'['+c.s.join(',')+']':''}`
const supplyKinds=['bag','shop','trade','altar','fire','bone','merge','paint','wood']
// Damage my side deals in one turn: play any sequence, ring, resolve my attacks.
function direct(g,moves){
 const strike=h=>{
  const b=h.b,start=b.scale
  if(!B.bell(h))return -99
  for(let n=0;n<40&&b.stage==='attack'&&b.sideTurn==='me'&&b.phase===h.__phase&&!b.result;n++)B.tick(h)
  return b.result==='win'||b.phase!==h.__phase?99:b.scale-start
 }
 const root=structuredClone(g);root.__phase=root.b.phase
 let layer=[]
 if(root.b.stage==='draw'){for(const from of ['deck','side']){const h=structuredClone(root);if(B.draw(h,from))layer.push(h)}}
 else layer=[root]
 let bestN=-99,seen=new Set()
 for(let depth=0;depth<6&&layer.length;depth++){
  const pool=[]
  for(const h of layer){
   if(h.b.stage!=='play'||B.pending(h.b)||h.b.trade||h.b.result)continue
   const n=strike(structuredClone(h));if(n>bestN)bestN=n
   for(const [apply] of moves(h,true)){
    const x=structuredClone(h)
    if(!apply(x))continue
    const key=JSON.stringify([x.b.me.map(show),x.b.foe.map(show),x.items,x.b.hand.map(show),x.b.bones])
    if(seen.has(key))continue
    seen.add(key)
    x.__rank=strike(structuredClone(x))
    pool.push(x)
   }
  }
  layer=pool.sort((a,b)=>b.__rank-a.__rank).slice(0,24)
  for(const x of layer)if(x.__rank>bestN)bestN=x.__rank
 }
 return bestN
}
// Which nodes each step offered, given the path actually walked.
function route(rows,edges,path){
 return path.map((chosen,r)=>{
  const offered=rows[r].map((k,i)=>({k,i})).filter(({i})=>r===0||!edges?.[r-1]||edges[r-1][path[r-1]]?.includes(i))
  return {row:r,offered:offered.map(x=>x.k),chosen:rows[r][chosen]}
 })
}
// Could any path from row r (standing on node i) still reach a node of a kind?
function reachable(rows,edges,r,i,kinds,until){
 let frontier=new Set([i])
 for(let k=r+1;k<until;k++){
  const next=new Set()
  for(const j of frontier)for(const t of edges[k-1][j]||[])next.add(t)
  if([...next].some(t=>kinds.includes(rows[k][t])))return true
  frontier=next
 }
 return false
}

const results=[]
const mine=seeds.filter((_,i)=>i%shards===shard)
for(const seed of mine){
 const rec={seed,battles:[],walls:[]}
 let zone1
 const observe=(g,r)=>{
  const b=g.b
  if(g.zone===0&&b.boss&&b.phase===2)rec.walls.push({zone:0,items:[...g.items],board:b.me.map(show),hand:b.hand.map(show),direct:deep?direct(g,mod.moves):null})
  if(g.zone!==1)return
  if(!zone1){
   zone1={rows:g.rows.map(r=>[...r]),edges:g.edges}
   rec.entry={deck:g.deck.map(show),items:[...g.items],money:g.money,boughtSkin:!!g.boughtSkin,
    itemsBeforeWall0:rec.walls[0]?.items,consumedAtWall0:rec.walls[0]?.items.filter(x=>!g.items.includes(x))}
  }
  if(b.boss&&b.phase===1)rec.path1=[...g.path]
  if(b.phase===1)rec.battles.push({step:g.step,enemy:r.enemy,boss:!!b.boss,rating:b.rating,hand:b.hand.map(show),items:[...g.items],money:g.money,deck:g.deck.length})
  if(b.boss&&b.phase===2)rec.walls.push({zone:1,items:[...g.items],money:g.money,board:b.me.map(show),hand:b.hand.map(show),direct:direct(g,mod.moves)})
 }
 // Region-two supply events: what a bag offered, what the shop could sell.
 observe.event=g=>{
  if(g.zone!==1||!['bag','shop','trade'].includes(g.event.kind))return
  ;(rec.events??=[]).push({step:g.step,kind:g.event.kind,options:g.event.kind==='bag'?[...g.event.options]:undefined,
   items:[...g.items],money:g.money,boughtSkin:!!g.boughtSkin})
 }
 // Each of my turns in a region-two battle: was a winning or killing line available?
 observe.turn=g=>{
  if(g.zone!==1)return
  const last=rec.battles.at(-1);if(!last)return
  ;(last.turns??=[]).push({turn:g.b.turn,phase:g.b.phase,scale:g.b.scale,items:g.items.length,hand:g.b.hand.length,
   me:g.b.me.filter(Boolean).length,foe:g.b.foe.filter(Boolean).length})
 }
 const {g,trace}=mod.run(seed,old,2,false,false,observe,'mantis')
 const last=trace.battles.at(-1)
 Object.assign(rec,{screen:g.screen,zone:g.zone,fights:trace.battles.length,enemy:last?.enemy,phase:last?.phases.at(-1),inputs:trace.buttons.length})
 if(zone1){
  rec.map=zone1.rows;rec.edges=zone1.edges
  const z1path=g.zone===1?g.path:rec.path1
  if(z1path)rec.route=route(zone1.rows,zone1.edges,z1path)
 }
 for(const [i,b] of rec.battles.entries())b.outcome=trace.battles.filter(x=>x.zone===1)[i]?.outcome
 if(check){
  const h=holdout.find(x=>x.seed===seed)
  if(h)for(const k of ['screen','fights','zone','enemy','phase','inputs'])assert.equal(rec[k],h[k],seed+' '+k)
 }
 results.push(rec)
 console.log(seed,rec.screen,rec.zone,rec.fights,rec.enemy,rec.phase)
}
if(out)writeFileSync(out,JSON.stringify(results)+'\n')
