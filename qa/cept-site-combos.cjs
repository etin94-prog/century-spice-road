// Revolt and Saga combos from Culdcept Central: every listed combo is a recipe the computer plans around,
// its practice book is legal, the creature can hold the item in battle, and a practice match plays out.
// node qa/cept-site-combos.cjs
const assert=require('node:assert/strict');
const base=require('../dist/cept-engine');

function seeded(seed){let r=seed>>>0;Math.random=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296);}
const expected={revolt:{site:44,total:53},saga:{site:132,total:159}};
for(const edition of ['revolt','saga']){
  const C=base.createEdition(edition),key=c=>C.combo.key(c);
  const id=new Map(C.cards.flatMap((c,i)=>c.catalog&&!c.unlisted&&!c.catalogOnly?[[key(c),i]]:[]));
  const site=C.battleCombos.filter(c=>c.site);
  assert.equal(site.length,expected[edition].site,edition+' site combos');
  assert.equal(C.battleCombos.length,expected[edition].total,edition+' combos in all');
  assert.equal(new Set(site.map(c=>c.site)).size,site.length,'each site combo appears once');
  let battles=0,matches=0;
  for(const [index,combo] of C.battleCombos.entries()){
    assert.ok(combo.hint&&/[가-힣]/.test(combo.hint),edition+' '+index+' has a Korean hint');
    for(const group of combo.groups){assert.ok(group.length);for(const n of group)assert.ok(id.has(n),edition+' '+index+' '+n);}
    const book=C.practiceBook(index);
    assert.ok(book&&C.validBook(book),edition+' practice book '+index);
    // A creature with its item: equip is legal and the battle settles.
    const creature=combo.groups.flat().find(n=>C.cards[id.get(n)].kind==='creature'),item=combo.groups.flat().find(n=>C.cards[id.get(n)].kind==='item');
    if(creature&&item&&combo.groups.some(g=>g.includes(creature))&&combo.groups.some(g=>g.includes(item)&&!g.includes(creature))){
      const pairs=combo.groups.find(g=>g.includes(creature)).filter(n=>C.cards[id.get(n)].kind==='creature');
      const items=combo.groups.find(g=>g.includes(item)).filter(n=>C.cards[id.get(n)].kind==='item');
      const holder=pairs.find(n=>items.some(i=>C.canEquip(C.cards[id.get(n)],C.cards[id.get(i)])));
      assert.ok(holder,edition+' '+index+' some creature of the combo can hold its item');
      const gear=items.find(i=>C.canEquip(C.cards[id.get(holder)],C.cards[id.get(i)]));
      seeded(7100+index);
      const s=C.start(2,0,8000,undefined,book,book,2);
      const at=s.tiles.findIndex(t=>C.territoryType(t.type)&&t.owner<0);
      Object.assign(s.tiles[at],{owner:1,type:0,level:2,unit:{id:id.get('goblin')??id.get('fighter'),hp:30}});
      Object.assign(s.players[0],{hand:[id.get(gear)],cash:2000,pos:at});s.players[1].hand=[];
      s.turn=0;s.phase='attack';s.battle={at,inv:id.get(holder),atkItem:null,defItem:null};
      const equip=C.choices(s).find(a=>a[0]==='equip');
      assert.ok(equip,edition+' '+index+' '+holder+' may equip '+gear);
      assert.ok(C.play(s,equip),edition+' equip '+index);
      for(let i=0;i<40&&s.phase!=='move'&&s.phase!=='over'&&s.battle;i++){const a=C.choices(s).find(x=>x[0]==='bare')||C.ai(s);assert.ok(C.play(s,a));if(s.battle?.settled)break;}
      battles++;
    }
    // The practice book plays a full match against itself.
    seeded(9100+index);
    const s=C.start(2,0,3000,undefined,book,book,2,'duel',40);
    for(let i=0;i<20000&&s.phase!=='over';i++)assert.ok(C.play(s,C.ai(s)),edition+' match '+index);
    assert.equal(s.phase,'over',edition+' match '+index+' ends');
    matches++;
  }
  console.log(edition+': '+C.battleCombos.length+' combos ('+site.length+' added from Culdcept Central), '+battles+' equip battles, '+matches+' practice matches');
}
console.log('site combos OK');
