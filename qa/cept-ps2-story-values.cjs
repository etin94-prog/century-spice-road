// Story battle values read from the Korean PS2 screens (full video audit, 2026-11-30), where the free-battle map
// tables differ: starting magic of chapters 5, 7 and 15, the Temple of the Medium 1 fort bonus, the Rabbid die and
// the Cratos final goal. Free battles on the same maps keep the map tables.
const assert=require('node:assert/strict');
const C=require('../dist/cept-engine');
const P=require('../dist/cept-ps2-progress.js');

const profile=P.initial();profile.cleared=[...Array(15)].map((_,i)=>i+1);
const story=stage=>P.start(C,profile,stage,C.presets.intro);
const expect={5:{cash:300,target:8000},6:{cash:200,target:8000},7:{cash:300,target:9000},11:{cash:250,target:10000},15:{cash:600,target:10000}};
for(const [stage,want] of Object.entries(expect)){
  const g=story(+stage);
  assert.deepEqual({cash:g.players[0].cash,target:g.target},want,'chapter '+stage);
}

// The Rabbid mine rolls 1 to 10 in the story; a free battle there keeps the map's die.
{
  const seen=new Set();
  for(let i=0;i<400;i++){const g=story(6);g.phase='roll';C.play(g,['roll']);seen.add(g.die);}
  assert.equal(Math.max(...seen),10);assert.equal(Math.min(...seen),1);
  const free=C.start(2,1,0,'ps2-6',C.presets.fire,C.presets.fire),most=new Set();
  for(let i=0;i<400;i++){const g=structuredClone(free);g.phase='roll';C.play(g,['roll']);most.add(g.die);}
  assert.equal(Math.max(...most),C.maps['ps2-6'].die);
}

// The Temple of the Medium 1 pays the map's fort bonus in the story as in a free battle (a 600G fort, once read from
// the footage, ended computer matches in a third of the recorded 40 rounds).
for(const [game,pay] of [[story(5),C.maps['ps2-5'].fortBonus],[C.start(2,1,0,'ps2-5',C.presets.fire,C.presets.fire),C.maps['ps2-5'].fortBonus]]){
  const m=C.board(game),p=game.players[game.turn],fort=m.checkpoints[0];
  const before=m.links[fort].find(n=>n!==fort&&typeof game.tiles[n].type==='number')??m.links[fort][0];
  p.pos=before;p.previous=null;p.flags=[];game.phase='roll';game.fixed=1;
  const cash=p.cash;C.play(game,['roll']);
  for(let i=0;i<4&&['fork','direction'].includes(game.phase);i++){const toFort=C.choices(game).find(a=>a[0]==='route'&&a[1]===fort)||C.choices(game).find(a=>a[0]==='direction'&&(a[1]===1?m.links[before][0]:m.links[before].at(-1))===fort);C.play(game,toFort||C.choices(game)[0]);}
  assert.equal(p.pos,fort,'reached the fort');assert.ok(p.flags.includes(fort));
  assert.equal(p.cash-cash,pay);
}
// What the screens show of land values and terrain changes, which the web already does: a second land of an element
// lifts both to 1.5 times (Dunnan 80G to 120G, Malthesburg 100G to 150G), and a terrain change costs 300G on a
// level 1 elemental land, 400G at level 2 and 100G on a neutral or multi-element land.
{
  const creature=C.cards.findIndex(c=>c&&c.kind==='creature'&&c.element===3);
  for(const [map,one,two] of [['ps2-1',80,120],['ps2-3',100,150]]){
    const s=C.start(2,1,0,map,C.presets.fire,C.presets.fire),lands=s.tiles.flatMap((t,i)=>t.type===3?[i]:[]);
    Object.assign(s.tiles[lands[0]],{owner:0,level:1,unit:{id:creature,hp:30}});assert.equal(C.value(s,s.tiles[lands[0]]),one,map);
    Object.assign(s.tiles[lands[1]],{owner:0,level:1,unit:{id:creature,hp:30}});assert.equal(C.value(s,s.tiles[lands[0]]),two,map);
  }
  const s=C.start(2,1,0,'ps2-4',C.presets.fire,C.presets.fire),p=s.players[0];
  const cost=(type,level)=>{const n=s.tiles.findIndex(t=>t.type===type||type==='other'&&typeof t.type!=='number'&&['무속성','복합'].includes(t.type));if(n<0)return null;
    Object.assign(s.tiles[n],{owner:0,level,unit:{id:creature,hp:30}});p.pos=n;p.cash=5000;s.phase='land';
    const before=p.cash,choice=C.choices(s).find(a=>a[0]==='element'&&a[1]===n);if(!choice)return null;
    const g=structuredClone(s);C.play(g,choice);return before-g.players[0].cash;};
  assert.equal(cost(0,1),300);assert.equal(cost(0,2),400);
}
console.log('PS2 story values: start magic, goals, Rabbid die 1-10 in the story; the Temple fort pays the map bonus; map values in free battles');
