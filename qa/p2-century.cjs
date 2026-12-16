'use strict';
// Check public-information invariance, legal actions and isolation by table size.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const ref='9c68572c';
function engine(mode,prior){
 const list=mode===1?'cards game strategy':'cards expedition-data expedition-engine combinations combination-ai expedition-ai';
 const files=list.split(' ').map(file=>{
  const path='dist/'+file+'.js';
  return prior?require('child_process').execFileSync('git',['show',ref+':'+path],{encoding:'utf8'}):fs.readFileSync(path,'utf8');
 });
 return Function(files.join('\n')+'\nreturn {apply,chooseMove,start:'+(mode===1?'newGame':mode>10?'newMix':'newExpedition')+'}')();
}
const targets={1:[2],12:[2,4],13:[3,4],123:[2,4]};
for(const mode of [1,2,3,12,13,123]){
 const ai=engine(mode,false),previous=engine(mode,true);
 for(const n of [2,3,4]){
  let seed=98849+n+mode;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
  const bots=Array(n-1).fill('Hell');
  const g=mode===1?ai.start(bots,random):ai.start(mode,bots,random);
  const changed=targets[mode]?.includes(n);
  const replay=structuredClone(g);
  for(let j=0;j<500&&!g.over;j++){
   const before=structuredClone(g);
   const a=ai.chooseMove(g,'Hell');
   assert.deepEqual(g,before,'planning modified the board');
   if(!changed)assert.deepEqual(a,previous.chooseMove(g,'Hell'));
   if(j%7===0){
    const hidden=structuredClone(g);
    for(const key of ['merchants','deck','merchantDeck'])hidden[key]?.reverse();
    assert.deepEqual(a,ai.chooseMove(hidden,'Hell'));
    assert.deepEqual(ai.chooseMove(g,'Hard'),previous.chooseMove(g,'Hard'));
   }
   assert(ai.apply(g,a));
   assert(previous.apply(replay,JSON.parse(JSON.stringify(a))));
   assert.deepEqual(g,replay);
  }
  assert(g.over);
  console.log(mode,n,changed?'updated':'unchanged',g.round);
 }
}
