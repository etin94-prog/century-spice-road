// The battle says why a strike went as it did, as the Korean PS2 screens do (full video audit B-NEW-02, AUD-11-02):
// a defender's nullify that a black orb gets past is called out "무효화 할 수 없었다" on that strike, and without the
// orb the same nullify still stops the blow with no such call.
const assert=require('node:assert/strict');
const C=require('../dist/cept-engine');
const id=name=>C.cards.findIndex(c=>c&&!c.unlisted&&C.combo.key(c)===name);
const find=test=>C.cards.findIndex(c=>c&&!c.unlisted&&test(c));
const orb=find(c=>c.effect==='orb'),nullify=find(c=>c.effect==='nullify');
const attacker=find(c=>c.kind==='creature'&&c.st>=30&&c.st<=50&&!c.ban?.includes('tool')&&!c.ability?.includes('Item Limit'));
const defender=find(c=>c.kind==='creature'&&c.hp>=40&&!c.ban?.length&&!c.ability?.includes('Item Limit')&&!c.ability?.includes('First Strike'));
assert.ok(orb>=0&&nullify>=0&&attacker>=0&&defender>=0);
function fight(withOrb){
  const g=C.start(2,1,0,'ps2-1',C.presets.fire,C.presets.fire,0,'duel',0),lands=g.tiles.flatMap((t,i)=>typeof t.type==='number'?[i]:[]);
  const at=lands[0];Object.assign(g.tiles[at],{owner:1,level:1,unit:{id:defender,hp:C.cards[defender].hp}});
  const p=g.players[0],q=g.players[1];p.pos=at;p.cash=9000;q.cash=9000;
  p.hand=withOrb?[attacker,orb]:[attacker];q.hand=[nullify];
  g.battle={at,inv:attacker,atkItem:null,defItem:null};g.phase='attack';
  C.play(g,withOrb?C.choices(g).find(a=>a[0]==='equip'&&p.hand[a[1]]===orb||a[0]==='equip'&&a[1]===orb)||C.choices(g).find(a=>a[0]==='equip'):C.choices(g).find(a=>a[0]==='bare'));
  while(g.phase==='defend')C.play(g,C.choices(g).find(a=>a[0]==='equip')||C.choices(g)[0]);
  return g.battle;
}
const through=fight(true),held=fight(false);
assert.equal(through.atkItem,orb,'the attacker holds the black orb');assert.equal(through.defItem,nullify,'the defender holds the nullify');
const first=b=>b.strikes.find(st=>st.side===0);
assert.ok(first(through).notes.includes('무효화 할 수 없었다'),JSON.stringify(first(through)));
assert.equal(first(through).effect,'hit');
assert.equal(held.defItem,nullify);assert.equal(first(held).effect,'block');assert.ok(!first(held).notes.includes('무효화 할 수 없었다'));
console.log('Battle verdicts: a black orb gets past a nullify and the strike says so; without it the nullify holds');
