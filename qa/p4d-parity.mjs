import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {newGame,legal,move} from '../dist/second-engine.js?v=p4c';
const results=[];
for(const id of [26,29]){
 const h=createHash('sha256'),start=performance.now();
 let positions=0;
 for(let g=0;g<20;g++){
   const s=newGame(id,undefined,'Medium');
   while(!s.end){
     const o=legal(s);
     assert(o.length);
     h.update(JSON.stringify({s,o}));move(s,o[(g*17+positions*31)%o.length]);positions++
   }
   h.update(JSON.stringify(s))
 }
 results.push({id,positions,hash:h.digest('hex'),ms:Math.round(performance.now()-start)})
}
const f='qa-results/p4d/parity-',before=process.argv.includes('--baseline');
if(!before){
 const ref=JSON.parse(fs.readFileSync(f+'before.json','utf8'));
 for(const [i,r] of results.entries())assert.equal(r.hash,ref[i].hash)
}
fs.writeFileSync(f+(before?'before':'after')+'.json',JSON.stringify(results,null,1),before?{flag:'wx'}:{});
console.log(results)
