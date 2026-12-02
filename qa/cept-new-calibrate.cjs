// Finds the start funds that bring each chapter and difficulty to the win share it aims at (NewWorld.aims), and
// checks the table that is in the game.
//   node qa/cept-new-calibrate.cjs            checks the present table on fresh seeds and prints the shares
//   node qa/cept-new-calibrate.cjs --seek     seeks a new table and prints it for dist/cept-new-world.js
// The reader's seat is played by the middle judgement, with the starter book and the three recommended books.
const W=require('../dist/cept-new-world'),base=require('../dist/cept-engine'),all=require('../dist/cept-new-books.json');
const C=base.createEdition('ps2');W.install(C);
const pool=all.filter(b=>b.versions.ps2||b.compatible?.ps2).map(b=>({id:b.id,...(b.versions.ps2||b.compatible.ps2)}));
const plans=[pool[0],...W.recommend(pool,W.board(0,'ps2')).map(x=>x.book)];
const seek=process.argv.includes('--seek'),seeds=Number(process.env.CEPT_SEEDS)||24;
const rivalsOf=stage=>1+Number(stage>=4)+Number(stage>=9);
function share(stage,level,offset){
  let wins=0,games=0;
  for(const book of plans){
    const map=C.maps['new-'+(stage+1)],rivals=W.rivals(pool,book,map,stage,level,rivalsOf(stage));
    for(let n=0;n<seeds;n++){
      let random=offset+n*7+stage*131+level*17;
      Math.random=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
      const s=C.start(1+rivals.length,1,0,'new-'+(stage+1),book.deck,rivals[0].deck,level,'duel',W.rounds(stage));
      rivals.forEach((b,i)=>C.setOpeningBook(s,i+1,b.deck,true));
      s.newVoyage={stage,level,roles:[null,...rivals.map(W.intent)]};W.provision(C,s,level);s.players[0].ai=true;
      for(let i=0;i<10000&&s.phase!=='over';i++){s.aiLevel=C.actor(s)===0?1:level;if(!C.play(s,C.ai(s)))throw Error('illegal move');}
      const o=C.outcome(s);wins+=Number(o.winners.length===1&&o.winners[0]===0);games++;
    }
  }
  return 100*wins/games;
}
if(seek){
  // Funds help the side that gets them, so the share rises with the handicap; a bisection finds the crossing.
  for(let level=0;level<4;level++){
    const row=[];
    for(let stage=0;stage<14;stage++){
      const aim=W.aims[rivalsOf(stage)][level];let low=-600,high=600;
      for(let step=0;step<7;step++){const mid=(low+high)/2;W.handicap[level][stage]=mid;if(share(stage,level,910000)<aim)low=mid;else high=mid;}
      W.handicap[level][stage]=Math.round((low+high)/20)*10;row.push(W.handicap[level][stage]);
    }
    console.log('    ['+row.join(',')+']'+(level<3?',':''));
  }
}
// The check, on seeds the seeking never saw.
const assert=require('node:assert/strict');
let worst=0;const lines=[];
for(let stage=0;stage<14;stage++){
  const got=[0,1,2,3].map(level=>Math.round(share(stage,level,5300000))),aim=W.aims[rivalsOf(stage)];
  lines.push((stage+1)+'장 '+got.map((g,i)=>g+'('+aim[i]+')').join(' '));
  got.forEach((g,i)=>{worst=Math.max(worst,Math.abs(g-aim[i]));});
  // An easier difficulty is not harder than the next one, beyond what the sample can tell apart.
  for(let level=0;level<3;level++)assert(got[level]>=got[level+1]-12,(stage+1)+'장: '+W.difficulties[level]+' '+got[level]+'% is below '+W.difficulties[level+1]+' '+got[level+1]+'%');
}
console.log('win share, got(aim) for 쉬움 중간 어려움 헬 · '+plans.length*seeds+' games a cell');
console.log(lines.join('\n'));
console.log('furthest from its aim: '+worst+' points');
assert(worst<=22,'a cell is more than 22 points from its aim');
console.log('Expedition difficulty OK');
