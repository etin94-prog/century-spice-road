// Stories and card collections of the editions other than PS2 (cept-edition-story.js):
// every chapter starts on a real map with valid opponent books, every starter book is a legal book,
// guaranteed cards exist, rewards and packs draw cards of the right rarity, wins unlock the next chapter
// and keep the cards, and a book with cards not owned is refused.  node qa/cept-edition-stories.cjs
const assert=require('node:assert/strict');
globalThis.crypto??=require('node:crypto').webcrypto;
const engines=require('../dist/cept-engine');
const story=require('../dist/cept-edition-story');
const editions=Object.keys(story.data);
assert.deepEqual(editions.sort(),['3ds','begins','dc','ps1','revolt','saga'].sort());
let seeded=1;const random=()=>(seeded=(seeded*16807)%2147483647)/2147483647;
for(const edition of editions){
  const C=engines.createEdition(edition),info=story.data[edition];
  assert.ok(story.has(edition));
  // Starter books: every one is a legal book of the edition.
  for(const choice of Object.keys(info.starters)){
    const book=story.starterBook(C,choice);
    assert.ok(C.validBook(book),edition+' starter '+choice);
  }
  // Every chapter starts: map, goal, opponents, teams.
  const p0=story.begin(C,story.initial());
  assert.ok(p0.starterSaved);
  const book=story.storyBook(C,p0);assert.ok(book,edition+' story book');
  info.stages.forEach((stage,i)=>{
    assert.ok(C.maps[stage.map],edition+' '+stage.title+' map '+stage.map);
    const open={...p0,cleared:info.stages.map((_,j)=>j+1)};
    const game=story.start(C,open,i+1,book,{});
    assert.equal(game.players.length,1+stage.rivals.length,edition+' '+stage.title+' seats');
    if(stage.teams)assert.deepEqual(game.teams,[0,1,0,1],edition+' '+stage.title+' teams');
    for(const name of stage.reward?.guaranteed||[])assert.ok(story.cardId(C,name)>=0,edition+' '+stage.title+' guaranteed '+name);
  });
  // Rewards draw the counted rarities, inside the chapter's categories.
  for(const stage of info.stages){
    const ids=story.draw(C,stage.reward,true,random);
    const counts=[0,0,0];for(const id of ids.slice(0,ids.length-(stage.reward.guaranteed||[]).length))counts[['N','S','R'].indexOf(C.cards[id].catalog.rarity)]++;
    assert.deepEqual(counts,stage.reward.counts||[0,0,0],edition+' '+stage.title+' reward rarities');
    const cats=stage.reward.categories&&(Array.isArray(stage.reward.categories)?stage.reward.categories:Object.keys(stage.reward.categories));
    if(cats)for(const id of ids.slice(0,ids.length-(stage.reward.guaranteed||[]).length))assert.ok(cats.includes(C.cards[id].catalog.category)||cats.includes('spell')&&C.cards[id].kind==='spell',edition+' '+stage.title+' category');
  }
  // Winning chapter 1 clears it, opens the next, keeps the reward (and the coins).
  const game=story.start(C,p0,1,book,{});
  game.phase='over';game.winner=0;
  const after=story.finish(C,p0,game,random);
  assert.deepEqual(after.cleared,[1]);
  assert.ok(story.canStart(edition,after,2)||info.stages[1].requires,edition+' next chapter');
  const gained=Object.values(after.cards).reduce((a,b)=>a+b,0)-Object.values(p0.cards).reduce((a,b)=>a+b,0);
  const expected=(info.stages[0].reward.counts||[]).reduce((a,b)=>a+b,0)+(info.stages[0].reward.guaranteed||[]).length;
  assert.equal(gained,expected,edition+' reward kept');
  assert.equal(after.gp||0,info.stages[0].reward.gp||0);
  assert.equal(story.finish(C,after,game,random),null,'a result counts once');
  // Packs: locked until their chapter, then cost coins and add cards.
  for(const [index,pack] of story.packs(edition).entries()){
    assert.throws(()=>story.buy(C,{...after,cleared:[],gp:1e6},index,random),/열리지 않은/);
    const rich={...after,cleared:info.stages.map((_,j)=>j+1),gp:pack.price};
    const bought=story.buy(C,rich,index,random);
    assert.equal(bought.gp,0);
    assert.equal(bought.recent.reward.length,pack.counts.reduce((a,b)=>a+b,0),edition+' '+pack.name);
    assert.throws(()=>story.buy(C,bought,index,random),/모자랍니다/);
  }
  // A book with a card not owned is refused.
  const other=book.slice(),foreign=C.cards.findIndex((c,id)=>c&&c.catalog&&!c.unlisted&&!c.generatedOnly&&c.catalog.rarity==='R'&&!p0.cards[C.combo.key(c)]);
  other[0]=foreign;
  if(C.validBook(other))assert.throws(()=>story.start(C,p0,1,other,{}),/보유하지 않은 카드/);
  console.log(edition.padEnd(7),info.stages.length+' chapters, '+Object.keys(info.starters).length+' starters, '+story.packs(edition).length+' packs OK');
}
// Saga: chapter 17 opens both routes (A 18–21, B 22–25); 26 needs both routes cleared.
{const upto=n=>({cleared:Array.from({length:n},(_,i)=>i+1)});
 assert.deepEqual(story.next('saga',upto(17)),[18,22]);
 assert.equal(story.canStart('saga',{cleared:[...upto(21).cleared]},26),false);
 assert.deepEqual(story.next('saga',{cleared:[...upto(25).cleared]}),[26]);}
assert.equal(story.has('ps2'),false,'PS2 keeps its own story module');
console.log('edition stories: chapters start, starters legal, rewards and packs draw, wins unlock and keep cards');
