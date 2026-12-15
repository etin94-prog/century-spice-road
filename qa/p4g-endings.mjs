// Construct valid last-move examples. This test is separate from automated play.
import {table,storage} from './ww-headless.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const id of [50,51]){
 const spider=id===51;
 const t=await table(id,{level:'easy'});
 t.ui.save();
 const key='ww-save-v1:'+id;
 const save=JSON.parse(storage.get(key)),pos=JSON.parse(save.state.pos);
 pos.stock=[];pos.waste=[];pos.cols.forEach(a=>a.length=0);
 if(spider){
   pos.sets=7;pos.setSuits=Array(7).fill(0);
   pos.cols[0]=Array.from({length:12},(_,i)=>({c:12-i,up:true}));
   pos.cols[1]=[{c:0,up:true}]
 }else{
   pos.foundation=[12,13,13,13];pos.cols[0]=[{c:12,up:true}]
 }
 save.state.pos=JSON.stringify(pos);save.state.moves=82;
 storage.set(key,JSON.stringify(save));
 const a=await table(id,{keep:true,level:'easy'});
 const top=a.buttons('.playing-card').at(-1);
 assert(top);top.click();
 const target=a.buttons('.target').find(b=>spider?b.matches('.playing-card'):b.matches('.foundation'));
 if(target)target.click();
 for(let i=0;i<30&&!a.ui.ended;i++)a.tick();
 assert(a.ui.ended,id+' '+a.status());
 assert.match(a.result(),/모든 카드를 정리/);
 fs.writeFileSync('qa-results/p4g/end-'+id+'.json',JSON.stringify({key,save,result:a.result()}));
 console.log(id,a.result())
}