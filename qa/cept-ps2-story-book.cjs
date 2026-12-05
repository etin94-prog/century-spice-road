// PS2 story books as in the original game: a new cepter is dealt one of the two starter books
// (neutral/fire/earth or neutral/water/air), and every story book is made of owned cards.
// node qa/cept-ps2-story-book.cjs
const assert=require('node:assert/strict');
const C=require('../dist/cept-engine').createEdition('ps2');
const story=require('../dist/cept-ps2-progress');
const archive=require('../dist/cept-archive-data');
const key=id=>C.combo.key(C.cards[id]);
const id=k=>C.cards.findIndex(c=>c&&!c.unlisted&&C.combo.key(c)===k);

// Both starter books are the original 28/9/13 books and become the whole collection.
for(const [choice,elements] of [['fire',[0,2]],['water',[1,3]]]){
  const p=story.begin(C,story.initial(),archive,choice);
  assert.equal(p.starter,choice);assert.ok(p.starterSaved);
  assert.equal(Object.values(p.cards).reduce((a,b)=>a+b,0),50,choice+' starter: 50 cards owned');
  const book=story.storyBook(C,p);
  assert.ok(book&&C.validBook(book),choice+' starter is the story book');
  const kinds=book.reduce((m,i)=>(m[C.cards[i].kind]=(m[C.cards[i].kind]||0)+1,m),{});
  assert.deepEqual(kinds,{creature:28,item:9,spell:13},choice+' starter is 28/9/13');
  const colours=new Set(book.filter(i=>C.cards[i].kind==='creature'&&C.cards[i].element>=0).map(i=>C.cards[i].element));
  assert.deepEqual([...colours].sort(),elements,choice+' starter colours');
  assert.equal(story.begin(C,p,archive,'water'),p,'a cepter is dealt only once');
}
// Random deal picks one of the two.
{
  const seen=new Set(),real=Math.random;
  try{for(const r of [.1,.9]){Math.random=()=>r;seen.add(story.begin(C,story.initial(),archive).starter);}}finally{Math.random=real;}
  assert.deepEqual([...seen].sort(),['fire','water']);
}
// Story and medal trials refuse cards the cepter does not own, and name them.
{
  const p=story.begin(C,story.initial(),archive,'fire');
  const book=story.storyBook(C,p),other=book.slice();other[0]=id('dragon');
  assert.ok(story.missing(C,p,other).some(([k])=>k==='dragon'));
  assert.throws(()=>story.start(C,p,1,other),/보유하지 않은 카드.*드래곤|보유하지 않은 카드/);
  assert.throws(()=>story.startTrial(C,{...p,cleared:[1,2,3]},'sudden',other),/보유하지 않은 카드/);
  const game=story.start(C,p,1,book);
  assert.deepEqual(game.players[0].template.slice().sort(),book.slice().sort());
  // A card won in the story may be put in the book; the played book stays the story book.
  const more=structuredClone(p);more.cards.dragon=1;
  assert.equal(story.missing(C,more,other).length,0);
  const g=story.start(C,more,1,other);g.phase='over';g.winner=0;g.reward=[id('fighter')];
  const after=story.finish(C,more,g);
  assert.deepEqual(after.storyBook,other.map(key),'the book played becomes the story book');
  assert.ok(after.updatedAt>0);
}
// Profiles from before the starter deal (no collection yet) are not refused, so old saves keep working.
assert.ok(story.start(C,story.initial(),1,C.presets.fire));

// The device copy and the account copy merge: progress only grows, the newer choices win.
{
  const a={...story.begin(C,story.initial(),archive,'fire'),cleared:[1,2],medals:[1],wins:3,updatedAt:10};
  const b={...structuredClone(a),cleared:[1,3],medals:[5],wins:2,updatedAt:20,storyBook:a.storyBook.slice().reverse()};
  a.cards.dragon=2;b.cards.dragon=1;b.cards.fighter=(b.cards.fighter||0)+3;
  const m=story.merge(a,b);
  assert.deepEqual(m.cleared.sort(),[1,2,3]);assert.deepEqual(m.medals,[1,5]);
  assert.equal(m.wins,3);assert.equal(m.cards.dragon,2);assert.equal(m.cards.fighter,b.cards.fighter);
  assert.deepEqual(m.storyBook,b.storyBook,'the newer story book');
  assert.equal(story.merge(null,a),a);assert.equal(story.merge(a,null),a);
}
console.log('PS2 story: starter books dealt, books limited to owned cards, device and account copies merge');
