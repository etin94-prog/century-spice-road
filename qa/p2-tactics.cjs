'use strict';
// Keep decisions independent of unrevealed cards. Compare legally equivalent
// public positions, and enforce the dealer rule independently of AI difficulty.
const assert=require('node:assert/strict');
const C=require('../dist/catan-engine'),H=require('../dist/hula'),P=require('../dist/poker');
const T=require('../dist/tichu'),B=require('../dist/blackjack-engine');
const seeded=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/2**32);
function compare(g,hide,policy){
 const other=structuredClone(g);
 hide(other);
 Math.random=seeded(73411);const a=policy(g);
 Math.random=seeded(73411);const b=policy(other);
 assert.deepEqual(a,b);
}
function checkFullWarehouse(){
 const fs=require('node:fs'),path=require('node:path');
 const src=['data','engine','ai'].map(f=>fs.readFileSync(path.join(__dirname,'../dist/expedition-'+f+'.js'),'utf8')).join('\n');
 const {newExpedition,apply,chooseMove}=Function(src+';return {newExpedition,apply,chooseMove}')();
 const g=newExpedition(3,['Hell','Hell'],seeded(118971));
 // Recreate an overfull production action with one legal worker site.
 const fixture=structuredClone(g);
 fixture.players[0].bag=[0,0,9,1];
 fixture.tiles.forEach((t,i)=>{if(i!==4)t.cover='closed'});
 const a=chooseMove(fixture,'Hell');
 assert.equal(a.discard.length,2);
 assert(apply(fixture,a));
 assert.equal(fixture.players[0].bag.reduce((x,y)=>x+y),10);
 for(let j=0;j<700&&!g.over;j++){
   const a=chooseMove(g,'Hell');

   assert(apply(g,structuredClone(a)));
   assert(g.players.every(p=>p.bag.every(n=>n>=0)&&p.bag.reduce((s,n)=>s+n)<=10));
 }
 assert(g.over,'full warehouse must not stall deliveries');

}
async function run(){
 checkFullWarehouse();
 const G=await import('../dist/gostop-engine.mjs');
 Math.random=seeded(38);
 for(let k=0;k<12;k++){
  const g=P.start(4);g.noLimit=!!(k%2);
  compare(g,t=>{for(const [i,p] of t.players.entries())if(i!==t.turn)p.cards=[t.deck.pop(),t.deck.pop()]},t=>P.ai(t,'Hell'));
  const u=H.start(4);assert(H.play(u,{kind:'draw'}));
  compare(u,t=>{for(const p of t.players.slice(1))p.cards=t.deck.splice(0,p.cards.length)},t=>H.ai(t,'Hell'));
  const v=T.start();T.grand(v,false);assert(T.exchange(v,T.giftsFor(v.p[0],'Hell'),'Hell'));
  compare(v,t=>{for(const [i,p] of t.p.entries())if(i!==t.turn)p.hand.fill(T.DR)},t=>T.ai(t,t.turn,'Hell'));
  const w=G.start(982100+k,3);
  compare(w,t=>{for(const p of t.players.slice(1))p.hand.fill(12);t.deck.reverse()},t=>G.ai(t,'Hell'));
 }
 const s=C.start('classic',3);
 while(s.phase!=='turn')assert(C.play(s,C.ai(s,'Hell')));
 s.rolled=true;
 const wanted=s.nodes.find(v=>v.owner===1).tiles.map(i=>s.tiles[i].res).find(i=>i>=0&&i<5);
 const spare=(wanted+1)%5;
 s.players[0].hand[spare]=3;
 s.players[1].hand[wanted]=2;
 s.bank[wanted]-=2;s.bank[spare]-=3;
 compare(s,t=>{t.players[1].hand.reverse();t.deck.reverse()},t=>C.ai(t,'Hell'));
 assert(C.play(s,['offer',spare,wanted,1]));
 assert(C.play(s,['reject']));
 assert.notEqual(C.ai(s,'Hell')[0],'offer');
 for(const difficulty of ['Easy','Medium','Hard','Hell']){
  const g=B.table(2,500,20);
  g.shoe=Array.from({length:135},(_,i)=>i%52);g.runningCount=12;
  assert(B.deal(g,64,difficulty));
  assert.equal(g.bots[0].hand.bet,difficulty==='Hell'?20:10);
  g.phase='dealer';g.dealer=[0,4];g.hands[0].cards=[8,9];g.holeDown=false;
  B.dealerStep(g,difficulty);assert.equal(g.phase,'dealer');assert.equal(g.dealer.length,3);
  g.dealer=[0,5,0];B.dealerStep(g,difficulty);assert.equal(g.phase,'result');
 }
 console.log('AI hidden information, trade rejection, wager sizing and soft 17 OK');
}
run().catch(e=>{console.error(e);process.exitCode=1});
