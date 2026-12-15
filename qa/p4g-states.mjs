import fs from 'node:fs';
import os from 'node:os';
import vm from 'node:vm';
import {setTimeout as wait} from 'node:timers/promises';
import {around} from '../dist/second-catalog.js';
import {newGame,legal,move} from '../dist/second-engine.js';
import {games,state,ai} from '../dist/salon-core.mjs';
import {go} from '../dist/salon-go.mjs';
import {engines} from '../dist/salon-room-engine.mjs';
import {targets} from './relief-lib.cjs';
const dir='qa-results/p4g/states/';
fs.mkdirSync(dir,{recursive:true});
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const ticks=()=>os.cpus().reduce(([i,n],{times:t})=>[i+t.idle,n+Object.values(t).reduce((a,b)=>a+b,0)],[0,0]);
async function rest(){
 for(;;){
  const [a,b]=ticks();await wait(360);const [c,d]=ticks();
  if(os.freemem()>1800*1048576&&(c-a)/Math.max(1,d-b)>.20)return;
  await wait(7500)
 }
}
const all=targets().sort((a,b)=>Number(a.key.startsWith('ww-'))-Number(b.key.startsWith('ww-')));
const vegas=vm.runInNewContext(fs.readFileSync('dist/vegas-engine.js','utf8')+'\nVegas',{Math});
let world;
for(const t of all){
 const k=t.key,id=+k.split('-')[1],file=dir+k+'.json';
 if(fs.existsSync(file)&&!process.env.ONLY)continue;
 await rest();
 let seed=5671+t.name.charCodeAt(0);
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const states=[];let store,finished=false,steps=0,error='',kind='engine';
 const capture=v=>{const str=JSON.stringify(v);if(str!==states.at(-1))states.push(str)};
 try{
 if(k.startsWith('salon-')){
   const game=k.slice(6),s=state(game,game==='go'?2:games.find(g=>g[0]===game)[5]);store='salon-v1-'+game;
   while(!s.done&&steps<1500){
     const view=game==='go'?go(s):engines[game](s);if(s.done)break;
     if(!s.p)capture(s);
     const finish=game==='go'&&steps>=55&&view.moves.find(m=>m.label===(s.review?'계가 동의':'통과'));
     (finish||ai(view.moves)).run();steps++
   }
   finished=!!s.done
 }else if(k==='vegas'){
   const s=vegas.start(['Medium'],Math.random);store='vegas-solo-v1';
   while(s.phase!=='over'&&steps<100){
     if(s.phase==='settled'){vegas.next(s);continue}
     vegas.roll(s,Math.random);if(!s.turn)capture(s);vegas.place(s,vegas.choose(s));steps++
   }
   finished=s.phase==='over'
 }else if(k.startsWith('second-')){
   const random=Math.random,rolls=[];
   if(id===35)Math.random=()=>{const x=random();rolls.push(x);return x};
   const s=newGame(id,undefined,'Medium');store='second-table-v1-'+id;
   Math.random=random;
   let route=[];
   if(id===35){
     let z=15,last=-1;
     for(const v of rolls){
       const choices=around(z,4).filter(n=>n!==last);route.unshift('c'+z);
       last=z;z=choices[Math.floor(v*choices.length)]
     }
   }
   if(id===36||id===38){
     const q=[[s,[]]],seen=new Set();
     for(let j=0;j<q.length;j++){
       const [a,path]=q[j],key=JSON.stringify(a.water||a.rods);
       if(a.end==='성공'){route=path;break}
       if(seen.has(key))continue;
       seen.add(key);
       for(const m of legal(a)){
         const b=structuredClone(a);move(b,m);q.push([b,path.concat(m.key)])
       }
     }
   }
   if(id===40)for(let mask=0;mask<32;mask++){
     const a=structuredClone(s),path=[];
     for(let i=0;i<25&&!a.end;i++)if(i<5?(mask&(1<<i)):a.b[i-5]){
       const m=legal(a).find(v=>v.key==='c'+i);move(a,m);path.push(m.key)
     }
     if(a.end==='성공'){route=path;break}
   }
   while(!s.end&&steps<(id>=33?90:240)){
     const opts=legal(s);if(!opts.length)break;
     if(!s.turn)capture({state:s,history:[]});
     const pool=id===6?opts.filter(m=>!['clear','undo'].includes(m.key)):opts;
     let guided=route.length?opts.find(v=>v.key===route[steps]):null;
     if([45,46,48,49,50].includes(id)&&s.answer){
       const i=s.b.findIndex((v,j)=>v!==s.answer[j]);
       guided=pool.find(m=>m.key==='c'+i+(id===46?'':'/'+s.answer[i]))
     }
     if(id===43)guided=pool.find(m=>{
       const cards=m.key.split('/').map(v=>s.b[+v.slice(1)]);
       return [1,3,9].every(n=>cards.reduce((a,v)=>a+Math.floor(v/n)%3,0)%3===0)
     });
     if(id===37){
       const find=(pos,depth)=>{
         if(pos.end||depth>30)return pos.end==='성공'?[]:null;
         for(const o of legal(pos)){const next=structuredClone(pos);move(next,o);const rest=find(next,depth+1);if(rest)return [o,...rest]}
       };
       guided=find(s,0)?.[0]
     }
     const m=guided||pool.find(m=>m.key==='submit')||pool[Math.floor(Math.random()*pool.length)]||opts[0];move(s,m);steps++
   }
   finished=!!s.end
 }else if(k==='piano'||id===20||id>=31&&id<=46){kind='live'}
 else{
   world??=await import('./ww-headless.mjs');
   globalThis.MutationObserver??=class{observe(){}disconnect(){}};
   globalThis.matchMedia??=()=>({matches:false,addEventListener(){}});
   globalThis.Option??=class extends Element{constructor(label,value){super('option');this.value=value;this.textContent=label}};
   Element.prototype.add??=function(e){this.append(e)};
   if(id===48){
     let now=0;globalThis.requestAnimationFrame=fn=>setTimeout(()=>fn(now+=64),16)
   }
   const table=await world.table(id,{level:'easy'});
   store='ww-save-v1:'+id;
   for(let i=0;i<1800&&!table.ui.ended&&steps<([13,19,16,26].includes(id)?550:125);i++){
     if(!table.ui.mine&&table.tick())continue;
     const opts=table.buttons();
     if(opts.length){
       if(steps&&table.ui.mine)table.ui.save();
       const v=world.storage.get(store);
       if(v)capture(JSON.parse(v));
       const targets=opts.filter(el=>el.matches('.target')||el.matches('.primary')||el.matches('.drop')||
         id===5&&el.closest('.peg-palette')||id===26&&el.closest('.speed-hand'));
       const active=opts.filter(el=>!el.matches('.opt-key')&&!el.matches('.koma-lang')&&!el.matches('.selected'));
       const pool=targets.length?targets:active.length?active:opts;
       pool[Math.floor(Math.random()*pool.length)].click();steps++;
       if(id===26)table.tick()
       if(id===48)for(let j=0;j<14&&!table.ui.ended;j++)table.tick()
     }else if(!table.tick())break;
   }
   finished=!!table.ui.ended
 }
 }catch(e){error=e.message.slice(0,140)}
 const indices=[...new Set([Math.floor(states.length/2),states.length-1])].filter(i=>i>=0&&i<states.length);
 const samples=indices.map(i=>({index:i,value:JSON.parse(states[i])}));
 fs.writeFileSync(file,JSON.stringify({k,kind,store,steps,finished,states:states.length,samples,error}));
 if(error||!states.length&&kind!=='live')console.log(k,error,steps,states.length)
}
