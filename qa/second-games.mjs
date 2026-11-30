import assert from 'node:assert/strict';
import {catalog,newGame,legal,move,computer,isCard,faces} from '../dist/second-engine.js';
let seed=834431;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
assert.equal(catalog.length,51);assert.equal(new Set(catalog.map(x=>x.name)).size,51);
function play(s,key){const m=legal(s).find(x=>x.key===String(key));assert.ok(m,s.id+' invalid '+key);move(s,m);}
for(const g of catalog){assert.ok(g.rule);const s=newGame(g.id);assert(legal(s).length);
 if(g.id>32)continue;
 for(let i=0;!s.end&&i<180;i++){const opts=legal(s);assert(opts.length,g.name);const m=computer(s,opts);move(s,m);}
 assert(s.end,g.name+' did not end');console.log(g.id,g.name,s.end);}
for(const [id,seq] of [[38,[1,5,2,5,1,5]],[39,[2,0,1,2,3,0,2]]]){const s=newGame(id);for(const key of seq)play(s,key);assert.equal(s.end,'성공');}
for(const id of [45,46,48,49,50]){const s=newGame(id);for(const [i,v] of s.answer.entries()){if(s.end)break;if(id===46){if(v)play(s,'c'+i);}else if(!s.fixed.includes(i))play(s,'c'+i+'/'+v);}
 assert.equal(s.end,'성공','grid '+id);}
const tally=newGame(47);play(tally,'지목');play(tally,'c'+tally.heavy);assert.equal(tally.end,'성공');
const eq=newGame(51);play(eq,'c0/×/c1');play(eq,'c0/+/c2');play(eq,'c0/+/c1');assert.equal(eq.end,'성공');
const mem=newGame(44);while(!mem.end){play(mem,'hide');for(const v of mem.pattern.slice())play(mem,v);}assert.equal(mem.end,'성공');
for(const id of [1,2]){const s=newGame(id);for(const i of [0,6,42,48])play(s,'c'+i);const keys=legal(s).map(x=>x.key);assert.equal(keys.some(k=>k.startsWith('c8/c8/')),id===1);if(id===2){assert(!keys.some(k=>k.startsWith('c8/c10/')));assert(keys.some(k=>k.startsWith('c8/c16/')));}}
console.log('51 setups, 32 competitive matches, puzzle solutions and wall geometry passed');