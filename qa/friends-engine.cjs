'use strict';
const os=require('os'),assert=require('node:assert/strict'),F=require('../dist/friends-engine');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
for(const mode of F.modes)for(const n of F.sizes(mode)){
 for(let k=0;k<3;k++){
  const s=F.start(mode,n,99071+k),t=F.start(mode,n,99071+k);
  for(let j=0;!s.scores;j++){
   assert(j<3000,mode+' stalled');
   const seat=F.actor(s),a=F.auto(s,F.levels[(k+seat)%4]);
   assert(F.apply(s,a),JSON.stringify({mode,n,seat,j,a}));
   assert(F.apply(t,JSON.parse(JSON.stringify(a))));
   if(j%23===0)assert.deepEqual(s,t);
  }
  assert.deepEqual(s,t);assert(s.scores.every(Number.isFinite));
  assert.equal(F.apply(s,'pass'),false);
  if(s.id==='poker')assert.equal(s.scores.reduce((a,b)=>a+b),0);
  if(s.id==='tichu')assert(Math.max(...s.scores)>=1000);
 }
 console.log(mode,n,'replay OK')
}
