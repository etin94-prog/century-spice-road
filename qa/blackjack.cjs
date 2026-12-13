const B=require('../dist/blackjack-engine.js'),assert=require('node:assert/strict');
function start(draws){
  const g=B.table();g.shoe=Array(80).fill(9).concat(draws.slice().reverse());assert(B.deal(g));return g;
}
function finish(g){while(['bots','dealer'].includes(g.phase))B.dealerStep(g);}
assert.deepEqual(B.score([0,13,9]),{total:12,soft:false});
let g=start([0,8,12,7]);finish(g);assert.equal(g.chips,515);
g=start([9,0,1,12]);B.play(g,'insure');assert.equal(g.chips,500);
g=start([0,13,12,11]);B.play(g,'decline');assert.equal(g.chips,500);
g=start([4,0,5,5,9]);B.play(g,'decline');B.play(g,'double');finish(g);assert.equal(g.chips,520);assert.equal(g.dealer.length,2);
g=start([0,9,13,7,12,9]);B.play(g,'split');finish(g);assert.equal(g.hands.length,2);assert.equal(g.chips,520);assert(g.hands.every(h=>h.cards.length===2));
for(let count=1;count<=4;count++)for(let run=0;run<40;run++){
  g=B.table(count);for(let n=0;n<5;n++){assert(B.deal(g));while(g.phase!=='result'){
    if(g.phase==='insurance')B.play(g,'decline');
    else if(g.phase==='play')B.play(g,B.score(g.hands[g.index].cards).total<16?'hit':'stand');
    else B.dealerStep(g);
  }assert(g.chips>=0&&g.bots.every(p=>p.chips>=0));g.phase='bet';}
}
// Open-ended tables: my chips come from the wallet, nobody is ranked, broke AI seats return.
g=B.table(3,1000,0);assert.equal(g.chips,1000);assert(!B.over(g));g.bots[0].chips=0;g.round=40;assert(B.deal(g));assert.equal(g.bots[0].chips,490);assert(!B.over(g));
g=B.table(2,1000,10);g.round=9;assert(!B.over(g));g.bots[0].chips=0;assert(B.deal(g));assert(B.over(g));assert.equal(g.bots[0].hand,null);
g.chips=1040;g.bots[0].chips=470;assert.deepEqual(B.gains(g),[40,-30]);
// Hold the current shoe at its original cut, and apply a new cut only when shuffled.
g=B.table(1,500,0);g.shoe=Array(65).fill(9);
assert.equal(B.remainingToCut(g),1);
assert(B.deal(g,78));assert.equal(g.shoe.length,61);assert.equal(g.cut,64);
g.phase='bet';assert(B.deal(g,78));assert.equal(g.cut,78);
assert.equal(g.shuffleCount,1);assert.equal(g.shoe.length,308);assert.equal(B.remainingToCut(g),230);
const cards=g.shoe.concat(g.dealer,g.hands[0].cards);
for(let id=0;id<52;id++)assert.equal(cards.filter(card=>card===id).length,6);
g=B.table(1,500,0);g.phase='play';g.hands=[{cards:[0,13],bet:10}];g.dealer=[26,39];
assert(B.play(g,'hit'));assert.equal(g.shuffleCount,1);
assert.equal(g.shoe.length,307);assert(Number.isInteger(g.hands[0].cards[2]));
// Hi-Lo running count: every face-up card since the shuffle, the hole card only once it is turned over.
const hiLo=id=>{const p=B.pip(id);return p>=2&&p<=6?1:p===1||p===10?-1:0;};
g=B.table(1,500,0);g.shoe=Array(80).fill(7).concat([1,9,1,4].reverse());assert(B.deal(g));
assert.equal(g.phase,'play');assert.equal(g.runningCount,1);assert(g.holeDown);
B.play(g,'stand');finish(g);assert.equal(g.phase,'result');assert.equal(g.runningCount,2);assert(!g.holeDown);
g.phase='bet';const before=g.shuffleCount;assert(B.deal(g));assert.equal(g.shuffleCount,before);
assert.equal(g.runningCount,2);
// Running count must match a recount of all cards exposed since the last shuffle over many rounds.
g=B.table(3,5000,0);let seen=[],shuffles=g.shuffleCount;
for(let n=0;n<200;n++){
  assert(B.deal(g));if(g.shuffleCount!==shuffles){shuffles=g.shuffleCount;seen=[];}
  while(g.phase!=='result'){
    if(g.phase==='insurance')B.play(g,'decline');
    else if(g.phase==='play')B.play(g,B.score(g.hands[g.index].cards).total<16?'hit':'stand');
    else B.dealerStep(g,'Hell');
  }
  assert.equal(g.shuffleCount,shuffles);
  seen.push(...g.dealer,...g.hands.flatMap(h=>h.cards),...g.bots.flatMap(b=>b.hand?b.hand.cards:[]));
  assert.equal(g.runningCount,seen.reduce((n,id)=>n+hiLo(id),0));
  g.phase='bet';
}
assert(shuffles>=2);
// A deal-time shuffle starts the count again from this hand's face-up cards.
g=B.table(1,500,0);g.runningCount=9;g.shoe=Array(64).fill(9);assert(B.deal(g));assert.equal(g.shuffleCount,1);
assert.equal(g.runningCount,[...(g.holeDown ? g.dealer.slice(0,1) : g.dealer),...g.hands[0].cards].reduce((n,id)=>n+hiLo(id),0));
// Saved games from before the running count load and play on from zero.
g=B.table(2,500,0);delete g.runningCount;delete g.holeDown;g.shoe=Array(100).fill(9);assert(B.deal(g));
while(g.phase!=='result'){if(g.phase==='insurance')B.play(g,'decline');else if(g.phase==='play')B.play(g,'stand');else B.dealerStep(g,'Hell');}
assert(Number.isInteger(g.runningCount));
console.log('Hi-Lo running count persists across rounds and resets on shuffle');
console.log('Payouts, split aces, soft 17, insurance, doubles and 160 five-round tables OK');
