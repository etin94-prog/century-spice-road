// Sequential controlled comparisons on additional seeds. No production writes.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const cases={}
function compare(id,strategies,run,n=12,first=2101){
 cases[id]=()=>{
  for(const policy of strategies){
   const rows=Array.from({length:n},(_,i)=>run(first+i,policy))
   assert(rows.every(a=>a.every(Number.isFinite)),id)
   console.log(id,policy,n,rows[0].map((_,k)=>+rows.reduce((t,a)=>t+a[k],0).toFixed(2)))
  }
 }
}
const {play:dungeon}=await import('./dng-p3.mjs')
const {baseLoss}=await import('../dist/dng-battle.mjs')
const {plain}=await import('../dist/dng-cards.mjs')
cases.shield=()=>{
 const p={table:[plain(10)],limit:21,ashes:[],shield:6,charms:[]},q={...p,table:[plain(10),plain(7)]},b={sides:[p,q]}
 assert.equal(baseLoss(b).exposed,1)
 q.charms=['umbrella'];assert.equal(baseLoss(b).exposed,7)
 q.charms=['macbeth'];assert.equal(baseLoss(b).blocked,6)
 p.ashes=[plain('K')];assert.equal(baseLoss(b).blocked,0)
 b.tie=true;assert.equal(baseLoss(b).exposed,0)
}
compare('dng',['fixed','pressure','guarded'],(seed,policy)=>{
 const x=dungeon(seed,{policy});return [+ (x.depth>1),+(x.result==='won'),x.loss.bust]
},80,5001) // 1..4096 belongs to qa/dng-p3.mjs (analysis and holdout).
const {run:story}=await import('./ins-p3.mjs')
compare('ins',['regular','aid','return'],(seed,mode)=>{
 const x=story(seed,{lane:'direct',supplies:true,extraSquirrel:mode==='aid',comeback:mode==='return',cap:24000})
 assert(x.end);return [x.runs,x.losses,+ (x.runs<=20),seed===50?x.runs:0]
},10,Number(process.env.STORY_SEED||203)) // 42..50 were used for analysis; the 2026-12-15 record used 46..55.
const pit=require('../dist/cloverpit-engine.js'),clover=require('./cloverpit-p3.cjs')
cases.atm=()=>{
 const s=pit.start(pit.fresh(),'plain',3)
 assert(!pit.act(s,'secondAid'));assert(pit.act(s,'firstAid'));assert(pit.act(s,'secondAid'))
 const a=pit.decode(pit.encode(s));assert.equal(pit.debt(a),60n)
 a.day=2;assert.equal(pit.debt(a),170n);assert(!pit.act(a,'secondAid'))
 a.day=3;assert.equal(pit.debt(a),666n);pit.act(s,'firstAid');assert(!s.secondAid)
}
compare('cloverpit',['saving','charms','picked'].flatMap(x=>[x,x+'+']),(seed,k)=>{
 const x=clover.play(seed,{...clover.policies[k.replace('+','')],assist:true,second:k.endsWith('+')})
 const paid=x.deadlines.filter(d=>d.end==='paid').length
 return [+(paid>0),+(paid>1),+(paid>2)]
},150)
const {play:gambit}=await import('./gambonanza-p3.mjs')
compare('gambonanza',['reserve','pivot','gambit','mixed'],(seed,policy)=>{
 const x=gambit(seed,policy)
 assert(['clear','lost'].includes(x.phase)&&!x.m.captureMismatch)
 return [+(x.won>=5),+(x.won>=10),+(x.won>=25),x.won,x.m.cards,x.m.pieces]
},24,2101)
const {simulate:hana}=await import('./rh-p3.mjs')
const {rents}=await import('../dist/rh-data.mjs')
compare('rh',[6,5,4],(seed,cost)=>{
 const old=rents[2]
 try{
  rents[2]=cost
  const r=hana(seed,{assist:true,bias:'set',go:'stop'})
  return [+(r.round>2),+(r.round>3),+(r.round>6),+r.win]
 }finally{rents[2]=old}
},160)
const {profile,start,rent}=await import('../dist/rh-game.mjs')
cases.spring=()=>{
 for(const floor of [0,1]){
  const a=start(profile(),floor,9,false,true,true),b=start(profile(),floor,9,false,true)
  for(let m=1;m<=12;m++)assert.equal(rent(a,m),m===3&&!floor?4:rent(b,m))
 }
}
compare('springCheck',[false,true],(seed,spring)=>{
 const r=hana(seed,{spring,assist:true,bias:'set',go:'stop',restore:true});return [+(r.round>3),+(r.round>6),+r.win]
},120,2401)
const land=await import('./landlord-p3.mjs')
compare('landlord',['immediate','growth','bridge'],(seed,draft)=>{
 const x=land.play(1,seed,{draft});return [+(x.paid>=6),+(x.paid>=9),+x.won]
},50)
const poker=await import('./balatro-p3.mjs')
compare('balatro',['economy','soft','joker','hands'],(seed,name)=>{
 poker.policies.soft={...poker.policies.economy,floor:10}
 const {s,m}=poker.play('P3T'+seed,name)
 assert(['won','lost'].includes(s.phase))
 return [+(s.ante>2),+(s.phase==='won'),m.interest]
},40)
const peg=await import('./guseulbi-p3.mjs')
for(const board of ['yard','hill','canal','glass']){
 compare('peg-'+board,['centre','build','thrift'],(seed,name)=>{
  const x=peg.play(seed,board,peg.policies[name]);return [+x.won,x.cleared,x.total]
 },30)
}
const chess=await import('./passant-p3.mjs')
for(const level of [1,2])compare('level'+level,['mate','score','badges'],(seed,name)=>{
 const x=chess.play(seed,name,[],15,level)
 assert(x.phase!=='open'&&x.result!=='미완료',[level,seed,name,x.phase,x.result,x.wins].join('/'))
 return [+(x.wins>=6),+(x.phase==='win'),x.wins,x.m.draws]
},5)
cases.deadlock=()=>{
 const g=match.create({seed:2102,setup:4,level:1})
 assert(match.start(g,'standard'))
 const before=[g.money,g.wins,g.round]
 g.b.turn=149
 assert.equal(boardRules.finishTurn(g.b,-1),'')
 g.result=boardRules.finishTurn(g.b,-1)
 assert.equal(g.result,'무승부');assert.equal(g.b.draw,'long')
 match.settle(g);match.settle(g)
 assert.deepEqual([g.money,g.wins,g.round],before)
 assert(match.start(g,'standard'));assert.equal(g.b.turn,1)
}
const match=await import('../dist/passant-run.mjs'),boardRules=await import('../dist/passant-chess.mjs')
// run
for(const id of process.argv.length>2?process.argv.slice(2):Object.keys(cases)){assert(cases[id],id);cases[id]()}
