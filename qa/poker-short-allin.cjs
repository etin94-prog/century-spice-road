const assert=require('node:assert/strict');
const Poker=require('../dist/poker.js');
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
