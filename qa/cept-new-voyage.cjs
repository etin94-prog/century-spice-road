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
  // No chapter refunds a toll or grants a lap any more: a difficulty's money is the start funds alone.
  assert.equal(W.tollSupport({newVoyage:{stage:9,level:1}},0,400),0);
}
{
  const C=engine.createEdition('ps2');W.install(C);
  for(const [stage,level,seat] of [[2,3,1],[9,1,0]]){
    const map='new-'+(stage+1),s=C.start(2,1,0,map,C.presets.intro,C.presets.fire,level,'duel',30);
    s.newVoyage={stage,level};s.players[seat].lap=1;
    const prior=s.tiles.map(t=>t.owner),cash=s.players[seat].cash;
    W.settle(s,C.maps[map],prior);W.settle(s,C.maps[map],prior);
    assert.equal(s.players[seat].cash,cash);
  }
  // Start funds: one number a chapter and difficulty, to the reader or to each rival, never both.
  for(let level=0;level<4;level++)for(let stage=0;stage<14;stage++){
    const [own,ai]=W.reserves(level,stage);
    assert(Number.isInteger(own)&&Number.isInteger(ai)&&own>=0&&ai>=0&&!(own&&ai)&&own<=600&&ai<=600,'start funds '+level+' '+stage);
  }
  // From the middle difficulty up, a harder one never starts the reader with more; the easy one never funds a rival.
  for(let stage=0;stage<14;stage++){
    assert(W.handicap[0][stage]>=0,'easy funds no rival in chapter '+(stage+1));
    for(let level=1;level<3;level++)assert(W.handicap[level][stage]>=W.handicap[level+1][stage],'start funds fall with difficulty in chapter '+(stage+1));
  }
  // The devices that turn with the rounds: the tide pays the shoal's holder, the gust turns the cepters about.
  const tide=C.start(2,1,0,'new-2',C.presets.intro,C.presets.fire,1,'duel',30);tide.newVoyage={stage:1,level:1};
  const shoal=C.maps['new-2'].shoal;assert.equal(shoal.length,3);
  tide.tiles[shoal[0]].owner=1;tide.tiles[shoal[1]].owner=1;
  const before=tide.players[1].cash,owners=tide.tiles.map(t=>t.owner);
  assert.match(W.forecast(tide),/밀물까지 4라운드/);
  tide.round=5;W.settle(tide,C.maps['new-2'],owners);W.settle(tide,C.maps['new-2'],owners);
  assert.equal(tide.players[1].cash,before+160);assert.match(W.forecast(tide),/밀물 · 여울 영지 수입/);
  tide.round=6;W.settle(tide,C.maps['new-2'],owners);assert.equal(tide.players[1].cash,before+160);assert.match(W.forecast(tide),/밀물까지 3라운드/);
  const gust=C.start(2,1,0,'new-4',C.presets.intro,C.presets.fire,1,'duel',40);gust.newVoyage={stage:3,level:1};
  gust.players[0].previous=1;gust.round=7;W.settle(gust,C.maps['new-4'],gust.tiles.map(t=>t.owner));
  assert.equal(gust.players[0].reverse,true);assert.equal(gust.players[1].reverse,undefined,'a cepter that has not moved is not turned');
  assert.equal(W.rounds(2),30);assert.equal(W.rounds(3),40);
}
let starts=0,finished=0;
const claimed=Array(14).fill(0);
for(const edition of ['ps2','dc','saturn','ps1','saga','3ds','revolt','begins']){
  const C=engine.createEdition(edition);W.install(C);
  const pool=books.filter(b=>b.versions[edition]||b.compatible?.[edition]).map(b=>({id:b.id,...(b.versions[edition]||b.compatible[edition])}));
  pool.forEach(b=>assert(C.validBook(b.deck)));
  for(let i=0;i<14;i++)for(let d=0;d<4;d++){
    const mapId='new-'+(i+1),map=C.maps[mapId],r=W.rivals(pool,pool[0],map,i,d,1+Number(i>=4)+Number(i>=9));
    const game=C.start(r.length+1,0,0,mapId,pool[0].deck,r[0].deck,d,'duel',W.rounds(i));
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