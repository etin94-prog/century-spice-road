// E5-P4a · Passant resume checks, engine level. node qa/passant-p4a.mjs [seeds=6]
//  · a whole run saved and reloaded before every move, reply, undo, rescue coin, purchase and
//    reroll ends exactly like the run that was never saved (pieces, turn, money, uses)
//  · a locked shop offer, a promotion and an undo survive a save in the middle
import assert from 'node:assert/strict'
import * as R from '../dist/passant-run.mjs'
import * as C from '../dist/passant-chess.mjs'
import {play} from './passant-p3.mjs'
import {coins as coinsData} from '../dist/passant-data.mjs'
const n=+(process.argv[2]||6)
const sig=r=>JSON.stringify({wins:r.wins,phase:r.phase,result:r.result,finishes:r.finishes,m:r.m,money:r.g.money,army:r.g.army,badges:r.g.badges,coins:r.g.coins,round:r.g.round})
const seen={twins:0,undos:0,coins:0,promotions:0,lock:0}
for(let seed=1;seed<=n;seed++)for(const [name,level] of [['check',0],['mate',2]]){
 play.roundTrip=false;const a=play(seed,name,[],6,level)
 play.roundTrip=true;const b=play(seed,name,[],6,level);play.roundTrip=false
 assert.equal(sig(b),sig(a),'seed '+seed+' '+name+' differs after saves')
 seen.twins++;seen.undos+=a.m.undos
}
// Locked offer survives a save and a reroll.
for(let seed=1;seed<=n;seed++){
 const g=R.create({seed,setup:4,level:2});g.money=50
 R.start(g,'standard');g.result='체크메이트';R.settle(g)
 if(g.phase!=='shop')continue
 const i=g.stock.findIndex(Boolean);if(i<0)continue
 const item=JSON.stringify(g.stock[i])
 assert(R.lockOffer(g,i)!==false)
 const r=JSON.parse(JSON.stringify(g))
 R.reroll(g);R.reroll(r)
 assert.equal(JSON.stringify(g),JSON.stringify(r),'reroll after restore')
 assert.equal(JSON.stringify(r.stock[i]),item,'locked offer kept')
 seen.lock++
}
// Promotion and undo around a save.
for(let seed=1;seed<=60&&seen.promotions<5;seed++){
 const g=R.create({seed,setup:4,level:0});R.start(g,'standard')
 for(let k=0;k<120&&!g.result;k++){
  if(g.b.side===-1){R.reply(g);continue}
  const moves=C.legal(g.b,1),up=moves.find(m=>m.up)
  const mv=up||moves[(k*7+seed)%moves.length]
  if(up){
   const before=JSON.stringify(g.b),r=JSON.parse(JSON.stringify(g))
   assert(R.act(g,{i:mv.i,j:mv.j}));assert(R.act(r,{i:mv.i,j:mv.j}))
   assert.equal(JSON.stringify(g),JSON.stringify(r),'promotion after restore')
   if(g.b.undos&&g.history.length&&!g.result){
    const u=JSON.parse(JSON.stringify(r));R.undo(u);R.undo(g)
    assert.equal(JSON.stringify(u.b.a),JSON.parse(before).a&&JSON.stringify(JSON.parse(before).a),'undo after promotion restores board')
    seen.undos++
   }
   seen.promotions++;break
  }
  if(!mv)break
  R.act(g,{i:mv.i,j:mv.j})
 }
}
// Coins (the rescue path uses the same action): one use, saved before and after, spends one coin.
for(const k of Object.keys(coinsData)){
 const g=R.create({seed:5,setup:4,level:0});R.start(g,'standard');if(g.b.side!==1)R.reply(g)
 g.b.coins=[k]
 const from=C.targets(g.b,k);if(!from.length)continue
 const i=from[0],j=['jump','swap'].includes(k)?C.targets(g.b,k,i)[0]:undefined
 if(j===undefined&&['jump','swap'].includes(k))continue
 const r=JSON.parse(JSON.stringify(g))
 const okA=R.act(g,{coin:0,i,j}),okB=R.act(r,{coin:0,i,j})
 assert.equal(okA,okB);if(!okA)continue
 assert.equal(JSON.stringify(g),JSON.stringify(r),'coin '+k+' after restore')
 assert(!g.b.coins.includes(k)||g.b.coins.length===0||g.b.coins.filter(x=>x===k).length===0,'coin '+k+' spent once')
 seen.coins++
}
console.log(JSON.stringify(seen))
console.log('passant P4a: save twins, locked offer, promotion and undo OK')
