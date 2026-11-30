import assert from 'node:assert/strict';
import {newGame,legal,move} from '../dist/second-engine.js';
let randomSeed=977;Math.random=()=>((randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0)/2**32);
const play=(s,m)=>{assert.ok(m,'legal choice '+s.id);move(s,m);};
const key=(s,k)=>play(s,legal(s).find(m=>m.key===String(k)));
const done=s=>assert.equal(s.end,'성공',s.id+' '+s.note);
function solve(s,stateKey,order=(_s,m)=>m,seen=new Set()){
 if(s.end)return s.end==='성공'?[]:null;const k=stateKey(s);if(seen.has(k))return null;seen.add(k);
 for(const m of order(s,legal(s))){const next=structuredClone(s);move(next,m);const tail=solve(next,stateKey,order,seen);if(tail)return [m,...tail];}return null;
}
for(const id of [33,34,36,37]){const s=newGame(id);const path=solve(s,x=>JSON.stringify([x.pos,x.b||x.rods]),(s,ms)=>id===33?ms.map(m=>{const t=structuredClone(s);move(t,m);return [m,legal(t).length];}).sort((a,b)=>a[1]-b[1]).map(v=>v[0]):ms);assert.ok(path,'solvable '+id);for(const m of path)play(s,m);done(s);}
{
 const random=Math.random,samples=[];let seed=42;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2**32;samples.push(n);return n;};const s=newGame(35);Math.random=random;
 const {around}=await import('../dist/second-catalog.js');let z=15,last=-1;const reverse=[];
 for(const r of samples){const ns=around(z,4).filter(v=>v!==last);reverse.unshift(z);last=z;z=ns[Math.floor(r*ns.length)];}
 for(const i of reverse){if(s.end)break;key(s,'c'+i);}done(s);
}
{
 const start=newGame(40);let found=false;
 for(let mask=0;mask<32&&!found;mask++){const s=structuredClone(start);
 for(let i=0;i<25;i++){if(s.end)break;if(i<5?mask&(1<<i):s.b[i-5])key(s,'c'+i);}
 found=s.end==='성공';}assert(found,'lights seed must be solvable');
}
{
 const start=newGame(41);let states=[start],won=false;
 function size(s){const hit=new Set([0]),q=[0];for(const i of q)for(const j of [i-6,i+6,...(i%6?[i-1]:[]),...(i%6<5?[i+1]:[])])if(!hit.has(j)&&s.b[i]===s.b[j]){hit.add(j);q.push(j);}return q.length;}
 for(let i=0;i<14&&!won;i++){const unique=new Map();for(const s of states){for(const m of legal(s)){const t=structuredClone(s);move(t,m);if(t.end==='성공'){won=true;break;}unique.set(t.b.join(''),t);}if(won)break;}states=[...unique.values()].sort((a,b)=>size(b)-size(a)).slice(0,64);}assert(won,'flood control');
}
{const s=newGame(42);while(!s.end)play(s,legal(s)[0]);assert(s.end);assert(s.score[0]>=1);}
{const s=newGame(43);while(!s.end){const m=legal(s).find(m=>{const t=m.key.split('/').map(k=>s.b[Number(k.slice(1))]);return [1,3,9].every(f=>t.reduce((a,v)=>a+(Math.floor(v/f)%3),0)%3===0);});play(s,m);}done(s);}
console.log('Remaining 9 puzzle playthroughs passed');