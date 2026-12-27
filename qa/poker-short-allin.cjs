const assert=require('node:assert/strict');
const Poker=require('../dist/poker.js');
// Hard estimates its equity from random samples, so about one run in 400 of the 7-2 check below saw a stray raise and
// stopped an unrelated deploy. The same shuffles every time: what is asserted is unchanged.
let seed=20261227;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const g=Poker.start(3,200,0);g.noLimit=true;g.lastRaise=10;
// Restart the hand with chosen stacks: seat order after blinds.
g.players.forEach((p,i)=>p.chips=[200,200,200][i]);
Poker.deal(g);g.noLimit=true;
const first=g.turn;
assert(Poker.play(g,{act:'raise',to:40}));         // full raise to 40 (raise of 30)
const second=g.turn;g.players[second].chips=50-g.players[second].bet; // short stack: all-in to 50
assert(Poker.play(g,{act:'raise',to:50}));         // +10 < 30: short all-in
const third=g.turn;assert.notEqual(third,first);
assert(Poker.actions(g).includes('raise'),'a seat that has not acted may still raise');
assert(Poker.play(g,'call'));
assert.equal(g.turn,first);
assert(!Poker.actions(g).includes('raise'),'the earlier raiser may only call or fold');
assert(Poker.play(g,'call'));
assert.equal(g.street,1);assert(g.players.every(p=>!p.capped));
console.log('poker short all-in ok');
// Hard reads the seat style and sizes no-limit raises like the other levels instead of
// always making the minimum raise.
function spot(count,cards,noLimit,style){
  const h=Poker.start(count,200,0);if(noLimit){h.noLimit=true;h.lastRaise=10;}
  if(style)h.styles=h.players.map(()=>style);
  h.players[h.turn].cards=cards.slice();return h;
}
const sizes=new Set();
for(let i=0;i<60;i++){
  const h=spot(2,[0,13],true);h.board=[26,39,5,18,31];const a=Poker.ai(h,'Hard'); // four aces, a sure win
  assert(a&&a.act==='raise','Hard raises a sure winner in no-limit: '+JSON.stringify(a));
  assert(Poker.play(h,a),'Hard raise is legal');sizes.add(a.to);
}
assert(sizes.size>1&&Math.max(...sizes)>spot(2,[0,13],true).price+10,'Hard no-limit raises are sized, not always the minimum');
const raises=(style,cards=[6,14],n=200)=>{let k=0;for(let i=0;i<n;i++)if(Poker.ai(spot(4,cards,false,style),'Hard')==='raise')k++;return k;}; // 7-2 offsuit
assert.equal(raises(null),0,'basic Hard never raises 7-2');
assert.equal(raises('tight'),0,'tight Hard never raises 7-2');
const bluffs=raises('bluff',[8,7],600),plain=raises(null,[8,7],600); // 9-8 suited, four-handed
assert(bluffs>=plain+12,'a bluffing Hard seat raises a weak live hand far more often: '+bluffs+' vs '+plain);
console.log('poker Hard styles and no-limit sizing ok');
