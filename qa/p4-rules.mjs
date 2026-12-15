import assert from 'node:assert/strict';
import {state} from '../dist/salon-core.mjs';
import {engines} from '../dist/salon-room-engine.mjs';
const play=(s,label)=>{
 const m=engines.coloretto(s).moves.find(m=>m.label===label);
 assert(m,label);m.run()
};
for(const n of [3,4,5]){
 const initial=state('coloretto',n);
 engines.coloretto(initial);
 const all=initial.deck.concat(...initial.hand);
 assert.equal(all.length,9*(n===3?6:7)+13);
 assert.equal(new Set(initial.hand.flat()).size,n);
 assert.equal(all.filter(x=>x===9).length,1);
 for(const count of [16,17])for(const gold of [true,false]){
   const s=structuredClone(initial);
   s.rows[0]=[gold?9:7];s.deck=Array(count).fill(8);s.p=0;
   play(s,'1열 받기');
   assert.equal(s.deck.length,count-Number(gold));
   assert.equal(!!s.last,gold&&count===16);
   assert.equal(s.hand[0].length,gold?3:2);
   if(gold)assert.equal(s.hand[0].at(-1),8);
   assert.equal(s.p,1);
 }
 for(const count of [16,17]){
   const s=structuredClone(initial);s.p=0;s.deck=Array(count).fill(1);
   play(s,'카드 뽑기');
   assert.equal(!!s.last,count===16);
   assert.equal(s.draw,1);
   s.draw=null;s.rows=Array.from({length:n},()=>[2]);
   for(let k=0;k<n;k++)play(s,(k+1)+'열 받기');
   assert.equal(!!s.done,count===16);
   if(!s.done)assert.equal(s.p,n-1)
 }
 console.log(n+'인 구성·추가 공개·마지막 라운드·선 플레이어 통과')
}