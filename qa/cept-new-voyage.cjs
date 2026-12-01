const assert=require('node:assert/strict');
const W=require('../dist/cept-new-world'),books=require('../dist/cept-new-books.json');
const engine=require('../dist/cept-engine');
assert.equal(new Set(books.map(b=>b.id)).size,books.length);
// Pin both routes to the shipping contract, the once-only payout, and tactical seals.
{
  const map=W.board(7,'ps2');
  const state={newVoyage:{stage:7,level:1},players:[{name:'검증',cash:100,symbols:[0,7,0,0]}],
    tiles:map.types.map(type=>({type,owner:-1,level:1})),phase:'land',log:[]};
  assert.equal(W.objective(state,0,map),0);
  state.players[0].symbols[1]=8;const prior=state.tiles.map(t=>t.owner);
  W.settle(state,map,prior);W.settle(state,map,prior);
  assert.equal(state.players[0].cash,100+W.reward(7));
  state.players[0].symbols[1]=0;
  Object.assign(state.tiles.find(t=>t.type===1),{level:3,owner:0});
  assert.equal(W.objective(state,0,map),1);
  assert.deepEqual(W.stamps({feats:{expand:true,guard:true,travel:2}}),['개척','수비','항해']);
}
// The easy opening swap preserves the recipe and does not give a sixth card.
{
  const C=engine.createEdition('ps2');W.install(C);
  const state=C.start(2,1,0,'new-1',C.presets.intro,C.presets.fire,0,'duel',30);
  const player=state.players[0],all=[...player.hand,...player.book],ready=id=>C.cards[id].kind==='creature'&&C.cards[id].cost<=80&&!C.cards[id].catalog?.additionalCost;
  const sorted=[...all].sort((a,b)=>Number(ready(a))-Number(ready(b)));
  const size=player.hand.length;player.hand=sorted.slice(0,size);player.book=sorted.slice(size);
  assert(!player.hand.some(ready));W.provision(C,state,0);
  assert(player.hand.some(ready));assert.equal(player.hand.length,size);
  assert.deepEqual([...player.hand,...player.book].sort((a,b)=>a-b),all.sort((a,b)=>a-b));
}
// Check the bounded recap against a known leader reversal and a broken chain.
{
  const state={round:12,newVoyage:{},winner:1,players:[{name:'나',symbols:[6]},{name:'상대'}],tiles:[{owner:1,level:2}]};
  W.tollEvent(state,240,0,0,1,[700,600],[460,840]);
  W.reviewAction(state,[0],[3],null,12);
  const log=W.ledger(state);log.goalRound=10;log.homeRound=12;log.waitTurns=2;
  assert.match(W.reviewLines(state).join(' '),/240G.*상대 단독 선두/);
  assert.match(W.reviewLines(state).join(' '),/3연쇄/);
  assert.match(W.reviewLines(state).join(' '),/2번의 추가 내 턴/);
  assert.equal(log.swing.round,12);
  const insured={newVoyage:{stage:9,level:1}};
  assert.equal(W.tollSupport(insured,0,99),0);
  assert.equal(W.tollSupport(insured,1,400),0);
  assert.equal(W.tollSupport(insured,0,400),250);
  assert.equal(W.tollSupport(insured,0,400),0);
}
{
  const C=engine.createEdition('ps2');W.install(C);
  for(const [stage,level,seat,amount] of [[2,3,1,100],[9,1,0,110]]){
    const map='new-'+(stage+1),s=C.start(2,1,0,map,C.presets.intro,C.presets.fire,level,'duel',30);
    s.newVoyage={stage,level};s.players[seat].lap=1;
    const prior=s.tiles.map(t=>t.owner),cash=s.players[seat].cash;
    W.settle(s,C.maps[map],prior);W.settle(s,C.maps[map],prior);
    assert.equal(s.players[seat].cash,cash+amount);
  }
}
let starts=0,finished=0;
const claimed=Array(14).fill(0);
for(const edition of ['ps2','dc','saturn','ps1','saga','3ds','revolt','begins']){
  const C=engine.createEdition(edition);W.install(C);
  const pool=books.filter(b=>b.versions[edition]||b.compatible?.[edition]).map(b=>({id:b.id,...(b.versions[edition]||b.compatible[edition])}));
  pool.forEach(b=>assert(C.validBook(b.deck)));
  for(let i=0;i<14;i++)for(let d=0;d<4;d++){
    const mapId='new-'+(i+1),map=C.maps[mapId],r=W.rivals(pool,pool[0],map,i,d,1+Number(i>=4)+Number(i>=9));
    const game=C.start(r.length+1,0,0,mapId,pool[0].deck,r[0].deck,d,'duel',i<4?30:40);
    assert(C.setOpeningBook(game,0,pool[0].deck,true));assert.deepEqual(game.players[0].template,pool[0].deck);
    r.forEach((book,j)=>assert(C.setOpeningBook(game,j+1,book.deck,true)));
    game.newVoyage={stage:i,level:d,roles:[null,...r.map(W.intent)]};W.provision(C,game,d);assert(C.choices(game).length);starts++;
    {
      for(let step=0;step<10000&&game.phase!=='over';step++)C.play(game,C.ai(game));
      assert.equal(game.phase,'over',edition+' '+i);finished++;if(Object.keys(game.newVoyage.claimed||{}).length)claimed[i]++;
    }
  }
}
console.log({starts,finished,books:books.length,claimed});