// Puzzle instances 33-50: seeded variety, one answer only (checked by a second, plain solver), par values and old saves.
import assert from 'node:assert/strict';
import {newGame,legal,move} from '../dist/second-engine.js';
import {seedFor} from '../dist/second-challenge.js';
import {tourStarts,magicSquares} from '../dist/second-generate.js';
let seed=4242;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const levels=['Easy','Medium','Hard','Hell'],range=n=>Array.from({length:n},(_,i)=>i);
const key=(s,k)=>{const m=legal(s).find(m=>m.key===String(k));assert.ok(m,s.id+' legal '+k);move(s,m);};
const seen=a=>a.filter((v,i)=>v>Math.max(0,...a.slice(0,i))).length;
const runs=a=>a.join('').split('0').filter(Boolean).map(t=>t.length).join()||'0';
// Plain solvers written for this test only.
function gridAnswers(s){const n=s.n,g=s.b.slice(),found=[],cage=s.cage,w=n===6?3:2;
 const rows=range(n).map(r=>seen(s.answer.slice(r*n,r*n+n))),cols=range(n).map(c=>seen(range(n).map(r=>s.answer[r*n+c])));
 const sums=[];if(cage)cage.forEach((k,i)=>sums[k]=(sums[k]||0)+s.answer[i]);
 const full=()=>{if(s.id===48)return range(n).every(r=>seen(g.slice(r*n,r*n+n))===rows[r])&&range(n).every(c=>seen(range(n).map(r=>g[r*n+c]))===cols[c]);
  if(s.id===50){const t=[];cage.forEach((k,i)=>t[k]=(t[k]||0)+g[i]);return t.every((v,k)=>v===sums[k]);}return true;};
 (function fill(i){if(found.length>1)return;if(i===n*n){if(full())found.push(g.slice());return;}if(g[i])return fill(i+1);
  for(let v=1;v<=n;v++){let ok=true;for(let k=0;k<n&&ok;k++)ok=g[i-i%n+k]!==v&&g[k*n+i%n]!==v;
   if(ok&&s.id===45)for(let j=0;j<n*n&&ok;j++)ok=!((j/n|0)>>1===(i/n|0)>>1&&(j%n/w|0)===(i%n/w|0)&&g[j]===v);
   if(ok){g[i]=v;fill(i+1);g[i]=0;}}})(0);
 return found;}
function pictureAnswers(s){const n=s.n,want=range(n).map(r=>runs(s.answer.slice(r*n,r*n+n))),colWant=range(n).map(c=>runs(range(n).map(r=>s.answer[r*n+c])));
 const need=want.map(t=>t==='0'?0:t.split(',').reduce((a,v)=>a+Number(v),0)),options=colWant.map(t=>range(1<<n).filter(m=>runs(range(n).map(r=>m>>r&1))===t));
 const g=Array(n*n).fill(0),count=Array(n).fill(0);let found=0;
 (function place(c){if(found>1)return;if(c===n){if(range(n).every(r=>runs(g.slice(r*n,r*n+n))===want[r]))found++;return;}
  for(const m of options[c]){let ok=true;for(let r=0;r<n;r++){g[r*n+c]=m>>r&1;count[r]+=m>>r&1;if(count[r]>need[r]||count[r]+n-1-c<need[r])ok=false;}
   if(ok)place(c+1);for(let r=0;r<n;r++)count[r]-=m>>r&1;if(found>1)return;}
  for(let r=0;r<n;r++)g[r*n+c]=0;})(0);
 return found;}
function par(s,stateKey){let layer=[s],steps=0;const seenStates=new Set([stateKey(s)]);
 for(;layer.length;steps++){const next=[];for(const p of layer){if(p.end==='성공')return steps;for(const m of legal(p)){const t=structuredClone(p);move(t,m);const k=stateKey(t);if(!seenStates.has(k)){seenStates.add(k);next.push(t);}}}layer=next;}
 return -1;}
const stats=[];
// Free-play deals at the level, plus (once) a run of daily seeds asked for at the top level.
const deals=(id,level,count)=>[...range(count).map(()=>newGame(id,undefined,level)),...(level==='Medium'?range(12).map(d=>newGame(id,seedFor(id,'2026-12-'+String(d+1).padStart(2,'0')),'Hell')):[])];
for(const level of levels){
 for(const id of [45,48,50]){const made=deals(id,level,level==='Hell'&&id===45?10:24),distinct=new Set();
  for(const s of made){const found=gridAnswers(s);assert.equal(found.length,1,id+' '+level+' has one answer');assert.deepEqual(found[0],s.answer);distinct.add(s.answer.join('')+s.fixed.join()+(s.cage||''));
   if(s.rng!==undefined)assert.equal(s.n,4,'daily keeps the standard size');
   const t=structuredClone(s);for(const [i,v] of t.answer.entries())if(!t.fixed.includes(i)&&!t.end)key(t,'c'+i+'/'+v);assert.equal(t.end,'성공');}
  assert(distinct.size>=made.length-2,id+' '+level+' varies');stats.push(id+level.slice(0,2)+' n='+made[0].n+' givens '+Math.min(...made.map(s=>s.fixed.length))+'-'+Math.max(...made.map(s=>s.fixed.length)));}
 {const made=deals(46,level,24),distinct=new Set();for(const s of made){assert.equal(pictureAnswers(s),1,'nonogram '+level+' has one answer');distinct.add(s.answer.join(''));
   const t=structuredClone(s);t.answer.forEach((v,i)=>{if(v&&!t.end)key(t,'c'+i);});assert.equal(t.end,'성공');}
  assert(distinct.size>=made.length-1,'nonogram varies');stats.push('46'+level.slice(0,2)+' n='+made[0].n);}
 {const made=deals(49,level,40),distinct=new Set();for(const s of made){assert.equal(magicSquares.filter(q=>s.fixed.every(i=>q[i]===s.answer[i])).length,1,'magic givens pin one square');distinct.add(s.answer.join('')+s.fixed);}
  assert(distinct.size>=12,'magic square varies '+distinct.size);}
 {const made=deals(36,level,14),distinct=new Set();for(const s of made){distinct.add(JSON.stringify(s.rods));for(const rod of s.rods)assert.deepEqual(rod,rod.slice().sort((a,b)=>b-a));
   assert.equal(par(s,x=>JSON.stringify(x.rods)),s.par,'hanoi par');}
  assert(level==='Easy'||distinct.size>=5,'hanoi varies');stats.push('36'+level.slice(0,2)+' disks '+made[0].rods.flat().length);}
 {const made=deals(37,level,12),distinct=new Set();for(const s of made){distinct.add(s.b.join('|'));assert(s.n<=9);assert.equal(par(s,x=>x.b.join('|')),s.par,'frogs par');}assert(distinct.size>=3,'frogs vary');}
 {const made=deals(38,level,30),distinct=new Set();for(const s of made){distinct.add(s.jug+'/'+s.goal);assert.equal(par(s,x=>x.water.join()),s.par,'jug par '+s.jug+' '+s.goal);}
  assert(distinct.size>=(level==='Hell'?3:6),'jugs vary '+level+' '+distinct.size);stats.push('38'+level.slice(0,2)+' par '+Math.min(...made.map(s=>s.par))+'-'+Math.max(...made.map(s=>s.par))+' ('+distinct.size+' kinds)');}
}
// Knight's tour: every listed start has a tour (Warnsdorff order with backtracking).
for(const start of tourStarts){const s=newGame(33);s.b.fill(0);s.pos=start;s.b[start]=1;
 const tour=p=>{if(p.end)return p.end==='성공';return legal(p).map(m=>{const t=structuredClone(p);move(t,m);return [t,legal(t).length];}).sort((a,b)=>a[1]-b[1]).some(([t])=>tour(t));};
 assert(tour(s),'tour from '+start);}
assert(new Set(range(30).map(()=>newGame(33).pos)).size>=6,'tour start varies');
assert.equal(new Set(magicSquares.map(String)).size,8);
// Saves written before the generators existed still play.
const old=(id,extra)=>({id,level:'Medium',turn:0,score:[0,0],end:'',note:'',steps:0,round:1,...extra});
const fill=s=>{s.answer.forEach((v,i)=>{if(!s.fixed.includes(i))key(s,'c'+i+'/'+v);});assert.equal(s.end,'성공','old save '+s.id);};
const grid=(id,n,answer,fixed)=>old(id,{n,answer,fixed,b:answer.map((v,i)=>fixed.includes(i)?v:0)});
{const s=old(38,{water:[0,0]});for(const k of [1,5,2,5,1,5])key(s,k);assert.equal(s.end,'성공');}
{const s=old(36,{rods:[[4,3,2,1],[],[]]});assert.equal(par(s,x=>JSON.stringify(x.rods)),15);}
{const s=old(37,{n:7,b:['▶','▶','▶','','◀','◀','◀']});assert.equal(par(s,x=>x.b.join('|')),15);}
fill(grid(45,4,[1,2,3,4,3,4,1,2,2,3,4,1,4,1,2,3],[0,2,5,7,8,10,13,15]));
fill(grid(48,4,[1,2,3,4,2,3,4,1,3,4,1,2,4,1,2,3],[0,6,13]));
fill(grid(50,4,[1,2,3,4,2,3,4,1,3,4,1,2,4,1,2,3],[2,8]));
fill(grid(49,3,[8,1,6,3,5,7,4,9,2],[0,4]));
console.log(stats.join(' · '));
console.log('Puzzle generators: unique answers, variety, par values, tour starts and old saves passed');
