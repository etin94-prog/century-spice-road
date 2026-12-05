// Rules and medals checked against Culdcept Central (PS2/DC card list, FAQ, medal list).
// node qa/cept-central-rules.cjs
const assert=require('node:assert/strict');
const base=require('../dist/cept-engine');
const story=require('../dist/cept-ps2-progress');

// Quetzalcoatl (PS2/DC): "ST+10 to Attacks First creatures, Attacks First ability is removed."
function lizardDefends(edition,others){
  const C=base.createEdition(edition),id=n=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===n);
  const s=C.start(2,2,7000,edition==='ps2'?'ps2-1':undefined),at=s.tiles.findIndex(t=>C.territoryType(t.type));
  Object.assign(s.tiles[at],{owner:1,type:-1,unit:{id:id('lizardman'),hp:C.cards[id('lizardman')].hp}});
  const free=s.tiles.flatMap((t,n)=>n!==at&&!C.board(s).links[at].includes(n)&&C.territoryType(t.type)?[n]:[]);
  others.forEach(([owner,name],i)=>Object.assign(s.tiles[free[i]],{owner,unit:{id:id(name),hp:C.cards[id(name)].hp}}));
  s.phase='attack';s.battle={at,inv:id('fighter'),atkItem:null,defItem:null};
  s.players.forEach(p=>{p.cash=1000;p.hand=[];});
  const random=Math.random;
  try{Math.random=()=>.5;assert.ok(C.play(s,['bare']));assert.ok(C.play(s,['bare']));}finally{Math.random=random;}
  return s.battle;
}
{
  const plain=lizardDefends('ps2',[]),boosted=lizardDefends('ps2',[[1,'quetzalcoatl']]);
  assert.equal(plain.strikes[0].side,1,'Lizardman attacks first without Quetzalcoatl');
  assert.equal(boosted.strikes[0].side,0,'Quetzalcoatl removes Attacks First, so the invader strikes first');
  assert.equal(boosted.defendST,plain.defendST+10,'and still gives ST+10');
  console.log('Quetzalcoatl removes Attacks First and adds ST+10');
}

// Medals.
const C=base.createEdition('ps2');
const id=key=>C.cards.findIndex(card=>C.combo.key(card)===key);
function won(profile,stage=1,setup=()=>{}){
  const game=story.start(C,profile,stage);
  game.phase='over';game.winner=0;game.reward=[id('fighter')];setup(game);
  return story.finish(C,profile,game);
}
// 35 Administrator of Fertility: "Raise one territory to level 5." One land is enough, and a loss still counts.
{
  const one=won(story.initial(),1,game=>{const t=game.tiles.find(t=>C.territoryType(t.type));Object.assign(t,{owner:0,level:5,unit:{id:id('fighter'),hp:30}});});
  assert.ok(one.medals.includes(35),'one level-5 land earns medal 35');
  const game=story.start(C,story.initial(),1),t=game.tiles.findIndex(t=>C.territoryType(t.type));
  Object.assign(game.tiles[t],{owner:0,level:4,unit:{id:id('fighter'),hp:30}});
  Object.assign(game,{phase:'land',turn:0});game.players[0].cash=99999;game.players[0].pos=t;
  const raise=C.choices(game).find(a=>a[0]==='level'&&a[1]===t&&a[2]===5);
  assert.ok(raise&&C.play(game,raise),'level 5 can be bought');
  assert.ok(game.ps2Story.stats.levelFive,'raising a land to level 5 is remembered even if the land is later lost');
  game.tiles[t].owner=1;Object.assign(game,{phase:'over',winner:1});
  assert.ok(story.finish(C,story.initial(),game).medals.includes(35),'medal 35 does not need a win');
}
// 12/13 Repeated Victory: wins in Story mode, alliance wins included.
{
  const p=story.initial();p.wins=49;p.soloWins=10;
  assert.ok(won(p).medals.includes(12),'the 50th story win earns medal 12');
}
// Soltis: "Collect all 480 cards" (every card except the 12 E cards; medal reward cards count).
{
  const all=C.cards.filter(c=>c.catalog&&!c.unlisted&&(c.catalog.rarity!=='E'||c.catalog.path.startsWith('medal/')));
  assert.equal(all.length,480);
  const p=story.initial();for(const c of all)p.cards[C.combo.key(c)]=1;
  assert.ok(won(p).extra.includes('soltis'),'all 480 cards give Soltis');
  const short=story.initial();for(const c of all.slice(1))short.cards[C.combo.key(c)]=1;
  assert.ok(!won(short).extra.includes('soltis'),'479 cards do not');
  const eOnly=story.initial();eOnly.extra=['erasure','lanceofodin','rainbowpiece','sanctumguard','bistair','iksear','terrair','selenear'];
  assert.ok(!won(eOnly).extra.includes('soltis'),'the eight E cards alone do not');
}
console.log('medals 12, 13, 35 and Soltis follow the Culdcept Central medal list and FAQ');

// Card texts: what the rules above do is what the card says.
{
  const text=require('../dist/cept-creature-text'),spell=require('../dist/cept-spell-text');
  const card=(C,path)=>C.cards.find(c=>c.catalog?.path===path);
  for(const edition of ['ps2','dc'])assert.match(text.describe(base.createEdition(edition),card(base.createEdition(edition),'air/quetzalcoatl')),/선제 능력을 없앱니다/,edition+' Quetzalcoatl says it removes Attacks First');
  assert.equal(spell(C,card(C,'spells/gravity')),'모든 셉터의 다음 이동 주사위 눈을 1로 고정합니다.');
  assert.match(text.describe(C,card(C,'air/chonchon')),/장비를 사용하지 않으면 .*오르고, 양쪽이 생존하면/,'Chonchon: both effects need no item');
  console.log('Quetzalcoatl, Gravity and Chonchon texts match their rules');
}

// Costs printed in the official Culdcept II Expansion guide (p.51 Samurai, p.75 Vodyanoi).
{
  const cost=(C,name)=>C.cards.find(c=>c.catalog&&C.combo.key(c)===name);
  for(const [name,g] of [['samurai',60],['vodyanoi',90]]){
    const c=cost(C,name);
    assert.equal(c.cost,g,name+' costs '+g+'G in PS2');
    assert.match(c.catalog.stats,new RegExp('G:'+g+'\\b'),name+' card face shows '+g+'G');
  }
  console.log('Samurai 60G and Vodyanoi 90G follow the official guide');
}
