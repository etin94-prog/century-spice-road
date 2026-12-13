// Hula: 땡큐 may be called out of turn by any seat but the thrower, and play continues from the caller.
const assert=require('node:assert/strict');
const H=require('../dist/hula.js'),{rank,suit}=require('../dist/card-table-engine.js');
const ids=[...Array(52).keys()],spade=ids.filter(c=>suit(c)===suit(0)),other=ids.filter(c=>suit(c)!==suit(0));
const [a,b,c]=[4,5,6].map(r=>spade.find(x=>rank(x)===r));
const g=H.start(3);g.turn=0;g.phase='arrange';
g.players[0].cards=[a,spade.find(x=>rank(x)===12)];
g.players[1].cards=other.slice(8,15);
g.players[2].cards=[b,c,...other.slice(0,5)];
assert(H.play(g,{kind:'discard',cards:[a]}));
assert.equal(g.turn,1);
assert.equal(H.thanks(g,0).length,0,'the thrower cannot call 땡큐 on their own card');
const call=H.caller(g,'Hard');
assert.equal(call.seat,2,'the seat that can meld the thrown card calls');
assert(!H.play(g,{kind:'thanks',seat:0,cards:[]}));
assert(H.play(g,call));
assert.deepEqual([g.turn,g.phase,g.groups[0].owner],[2,'arrange',2]);
for(let n=0;n<40;n++){
  const t=H.start(2+n%3);let k=0;
  while(t.phase!=='result'&&k++<3000){const m=H.ai(t,'Hard');assert(H.play(t,m.kind==='draw'&&H.caller(t,'Hard')||m));}
  assert.equal(t.phase,'result');
}
console.log('hula out-of-turn thanks ok');

// 4–5 has no live ends once 3 and 6 are out. Keep 10–Q for the unseen J.
const byRank=n=>spade.find(card=>rank(card)===n);
const table=H.start(2);
table.phase='arrange';
table.players[0].cards=[4,5,10,12].map(byRank);
table.discard=[3,6].map(byRank);
assert.equal(H.ai(table,'Hard').cards[0],byRank(12));
assert.equal(H.ai(table,'Hell').cards[0],byRank(5));
table.discard.push(byRank(11));
assert.equal(H.ai(table,'Hell').cards[0],byRank(12));

// Splitting 3-4-5-6 into 3-4-5 and three sixes wins with a final discard.
const winning=H.start(2);
winning.players[0].cards=[2,3,4,5,18,31,12];
winning.phase='arrange';
assert.equal(H.ai(winning,'Hard').cards.length,4);
for(let i=0;i<3;i++)assert(H.play(winning,H.ai(winning,'Hell')));
assert.equal(winning.phase,'result');
assert.deepEqual(winning.winners,[0]);

// A 14-point stop is legal at four seats. Never read hidden card values.
const stop=H.start(4);
stop.players[0].open=true;
stop.players[0].cards=[4,8];
const hidden=new Proxy([],{get(_,key){
  if(key==='length')return 7;
  throw Error('inspected a hidden card');
}});
for(const p of stop.players.slice(1))p.cards=hidden;
stop.deck=hidden;
assert.equal(H.ai(stop,'Hell').kind,'stop');
stop.phase='arrange';
assert.equal(H.ai(stop,'Hell').kind,'discard');
console.log('Hell tactics and hidden information ok');
