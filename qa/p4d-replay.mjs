import {newGame,legal,move} from '../dist/second-engine.js?v=p4c';
import {freshLog,record,positions,rewind,supported} from '../dist/second-replay.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import {setTimeout as wait} from 'node:timers/promises';
const results=[];
for(let id=1;id<=51;id++){
 if(!supported(id))continue;
 while(os.freemem()<1500*1048576)await wait(5000);
 const s=newGame(id,undefined,'Medium'),log=freshLog(s);
 const frames=[structuredClone(s)];
 for(let i=0;i<200&&!s.end;i++){
   const o=legal(s);assert(o.length);
   const m=o[(i*13+id*7)%o.length],actor=s.turn;
   move(s,m);
   s.lastMove={actor,label:String(m.key)};
   record(log,m,s);
   frames.push(structuredClone(s))
 }
 assert(s.end,'unfinished '+id);
 const load=JSON.parse(JSON.stringify(log));
 const a=positions(load,JSON.parse(JSON.stringify(s)));
 assert(a,'invalid '+id);
 assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(frames)));
 const n=Math.floor(frames.length/2),b=rewind(structuredClone(load),frames[n]);
 assert.equal(b.turns.length,n);
 load.turns[0].key='not-a-move';assert.equal(positions(load,s),null);
 results.push({id,turns:log.turns.length,result:s.end});console.log(id,log.turns.length);
 await wait(120)
}
assert.equal(results.length,20);
fs.mkdirSync('qa-results/p4d',{recursive:true});
fs.writeFileSync('qa-results/p4d/replay.json',JSON.stringify(results,null,2))
