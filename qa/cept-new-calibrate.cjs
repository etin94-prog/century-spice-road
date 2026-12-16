// Check expedition balance on held-out seeds, or print candidate starting funds with --seek.
// CEPT_SEEDS sets seeds per deck. CEPT_CALIBRATION_JSON writes the per-deck results.
// Add --strict-curve to fail when neighbouring chapters are more than 15 percentage points apart.
const fs=require('node:fs'),assert=require('node:assert/strict');
const W=require('../dist/cept-new-world'),base=require('../dist/cept-engine'),all=require('../dist/cept-new-books.json');
const C=base.createEdition('ps2');W.install(C);
const pool=all.filter(b=>b.versions.ps2||b.compatible?.ps2).map(b=>({id:b.id,...(b.versions.ps2||b.compatible.ps2)}));
// Keep the same four reference decks across chapters so that a deck change cannot explain a chapter gap.
const plans=[pool[0],...W.recommend(pool,W.board(0,'ps2')).map(x=>x.book)];
const seek=process.argv.includes('--seek'),seeds=Number(process.env.CEPT_SEEDS??(seek?24:48));
assert(Number.isSafeInteger(seeds)&&seeds>0,'CEPT_SEEDS must be a positive integer');
const rivalsOf=stage=>1+Number(stage>=4)+Number(stage>=9);

// Optional on shared laptops. Pause between games without touching the game's RNG.
function loadGuard(){
  if(!process.argv.includes('--low-load'))return ()=>{};
  const os=require('node:os'),wait=new Int32Array(new SharedArrayBuffer(4));
  os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
  const sample=()=>os.cpus().reduce(([idle,total],{times})=>[
    idle+times.idle,total+Object.values(times).reduce((a,b)=>a+b,0)
  ],[0,0]);
  let [idle,total]=sample(),last=Date.now();
  Atomics.wait(wait,0,0,2100);
  return ()=>{
    while(Date.now()-last>=2000){
      const [nextIdle,nextTotal]=sample();
      const enough=nextIdle-idle >= .18*(nextTotal-total) && os.freemem()>1.6*2**30;
      idle=nextIdle;total=nextTotal;last=Date.now();
      if(enough)return;
      Atomics.wait(wait,0,0,5000);
    }
  };
}
const waitForCapacity=loadGuard();

function simulate(stage,level,offset,shift){
  const mapId='new-'+(stage+1),map=C.maps[mapId];
  const byBook=plans.map(book=>{
    const rivals=W.rivals(pool,book,map,stage,level,rivalsOf(stage),shift);
    let wins=0,rounds=0,goal=0;
    const trials=[];
    for(let n=0;n<seeds;n++){
      waitForCapacity();
      let random=offset+n*7+stage*131+level*17;
      Math.random=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
      const s=C.start(1+rivals.length,1,0,mapId,book.deck,rivals[0].deck,level,'duel',W.rounds(stage));
      assert.deepEqual(s.players[0].template,book.deck);
      rivals.forEach((b,i)=>assert(C.setOpeningBook(s,i+1,b.deck,true)));
      s.newVoyage={stage,level,roles:[null,...rivals.map(W.intent)]};W.provision(C,s,level);s.players[0].ai=true;
      for(let i=0;i<10000&&s.phase!=='over';i++){
        s.aiLevel=C.actor(s)===0?1:level;
        assert(C.play(s,C.ai(s)),'illegal move');
      }
      assert.equal(s.phase,'over','calibration match did not finish');
      const o=C.outcome(s);
      const win=Number(o.winners.length===1&&o.winners[0]===0);
      wins+=win;rounds+=s.round;goal+=Number(!s.endReason);
      trials.push([offset+n*7+stage*131+level*17,win,s.round,s.endReason||'goal']);
    }
    return {id:book.id,name:book.name,wins,games:seeds,rounds,goal,rivals:rivals.map(b=>b.id),trials};
  });
  const winPct=100*byBook.reduce((sum,book)=>sum+book.wins,0)/(byBook.length*seeds);
  return {winPct,byBook};
}
if(process.argv.includes('--compare-seven')){
  const scores=[];
  for(const offset of [16122601,23109701]){
    for(const shift of [0,-.02,-.01,.01,.02]){
      const v=simulate(6,0,offset,shift);
      scores.push({shift,offset,v});
      console.log(shift,offset,v.winPct);
      fs.writeFileSync(process.env.CEPT_CALIBRATION_JSON,JSON.stringify(scores));
    }
  }
  process.exit(0);
}
if(seek){
  for(let level=0;level<4;level++){
    const row=[];
    for(let stage=0;stage<14;stage++){
      const aim=W.aims[rivalsOf(stage)][level];
      let low=-600,high=600;
      for(let step=0;step<7;step++){
        const mid=(low+high)/2;
        W.handicap[level][stage]=mid;
        if(simulate(stage,level,910000).winPct<aim)low=mid;
        else high=mid;
      }
      W.handicap[level][stage]=Math.round((low+high)/20)*10;
      row.push(W.handicap[level][stage]);
    }
    console.log('    ['+row.join(',')+']'+(level<3?',':''));
  }
}

// --seed-offset=N evaluates on other seeds; the default stays the original held-out start.
// --stages=11,14 limits the run to those chapters (neighbour gaps are then only checked between consecutive ones).
const arg=name=>process.argv.find(a=>a.startsWith('--'+name+'='))?.split('=')[1];
const seedOffset=Number(arg('seed-offset')??5300000),rows=[],gaps=[],inversions=[];
assert(Number.isSafeInteger(seedOffset)&&seedOffset>=0,'--seed-offset must be a non-negative integer');
const only=arg('stages')?.split(',').map(Number);
assert(!only||only.every(n=>Number.isInteger(n)&&n>=1&&n<=14),'--stages takes chapter numbers 1-14');
let worst=0;
console.log('win share, got(aim) and wins by book · '+plans.length*seeds+' games a cell');
console.log(plans.map(book=>book.id+' '+book.name).join(' · '));
for(let stage=0;stage<14;stage++){
  if(only&&!only.includes(stage+1))continue;
  const levels=W.difficulties.map((name,level)=>({
    name,aim:W.aims[rivalsOf(stage)][level],...simulate(stage,level,seedOffset)
  }));
  for(const [level,result] of levels.entries()){
    const actual=Math.round(result.winPct);
    worst=Math.max(worst,Math.abs(actual-result.aim));
    if(level>0&&result.winPct>levels[level-1].winPct+12)inversions.push({stage:stage+1,level:result.name});
    if(rows.at(-1)?.stage===stage){
      const previous=rows.at(-1).levels[level].winPct;
      const gap=Math.abs(result.winPct-previous);
      if(gap>15)gaps.push({from:stage,to:stage+1,level:result.name,gap:+gap.toFixed(1)});
    }
  }
  rows.push({stage:stage+1,levels});
  console.log((stage+1)+'장 '+levels.map(result=>
    Math.round(result.winPct)+'('+result.aim+') ['+result.byBook.map(b=>b.wins+'/'+b.games).join(', ')+']').join(' '));
}
console.log('neighbouring chapter gaps over 15 percentage points:',JSON.stringify(gaps));
console.log('furthest from its aim: '+worst+' points');
if(process.env.CEPT_CALIBRATION_JSON)fs.writeFileSync(process.env.CEPT_CALIBRATION_JSON,
  JSON.stringify({seedOffset,seedsPerBook:seeds,gamesPerCell:plans.length*seeds,worst,gaps,inversions,rows},null,2)+'\n');
assert.deepEqual(inversions,[],'a harder difficulty is more than 12 points easier');
assert(worst<=22,'a cell is more than 22 points from its aim');
if(process.argv.includes('--strict-curve'))assert.deepEqual(gaps,[],'neighbouring chapters differ by more than 15 points');
console.log('Expedition difficulty OK');
