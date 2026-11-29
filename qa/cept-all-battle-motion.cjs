const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=require('../dist/cept-engine'),D=require('../dist/cept-all-editions-battle-scripts');
const R=require('../dist/battle-scripts/cept-edition-battle-router');
const ctx=vm.createContext({CepterAllBattleScripts:D,CepterBattleRouter:R});
assert.equal(R.normalizeEdition('3ds'),'2012');
assert.equal(new Set(R.EDITIONS.map(edition=>R.getScript(edition).EDITION_PROFILE.visualTheme.paletteMode)).size,8);
vm.runInContext(fs.readFileSync(require.resolve('../dist/cept-battle-motion'),'utf8')+'\nglobalThis.Motion=CepterBattleMotion;',ctx);
const M=ctx.Motion;
assert.deepEqual(D.counts,{creatures:596,items:213,spells:322,total:1131});
assert.equal(Object.keys(D.MOTION_PRESETS).length,24);
for(const motion of Object.values(D.MOTION_PRESETS)){
  assert.equal(motion.keyframes[0].offset,0);
  assert.equal(motion.keyframes.at(-1).offset,1);
  for(const frame of motion.keyframes)for(const key of ['dx','dy','tyPct','sx','sy','rot','rotY'])assert.ok(Number.isFinite(frame[key]),key);
  assert.ok(motion.camera.zoom>=1&&motion.hitStopMs>0);
}
let pairs=0;
for(const key of Object.keys(D.CREATURE_SCRIPTS))for(const equip of [null,...Object.keys(D.ITEM_SCRIPTS)]){
  const script=D.resolveBattleChoreography(key,equip);
  assert.ok(script.motion&&script.fx&&script.palette.length===3&&script.sound.cast&&script.hitRhythmMs.length===script.hitCount);
  pairs++;
}
let entries=0;
for(const edition of ['ps2','dc','saturn','ps1','3ds','saga','revolt','begins']){
  const C=root.createEdition(edition),map=Object.keys(C.maps)[0];
  const key=id=>C.combo.key(C.cards[id]);
  const id=name=>C.cards.findIndex((c,i)=>!c.unlisted&&key(i)===name);
  const available=C.cards.flatMap((c,i)=>c.catalog&&!c.unlisted?[i]:[]);
  const native=R.getScript(edition);
  assert.equal(M.profile(edition),native.EDITION_PROFILE);
  const tables={creature:native.CREATURE_SCRIPTS,item:native.ITEM_SCRIPTS,spell:native.SPELL_SCRIPTS};
  const aliases={saturn:['bistair','selenear'],ps1:['bistair','selenear'],saga:['iksear','terrair'],begins:['iksear','terrair']};
  assert.deepEqual(available.filter(i=>!tables[C.cards[i].kind][key(i)]).map(key),aliases[edition]||[]);
  assert.equal(Object.values(tables).reduce((n,table)=>n+Object.keys(table).length,0),available.length);
  const fighter=id('fighter'),guard=id('wallofstone');
  const items=available.filter(i=>C.cards[i].kind==='item');
  for(const i of available){
    const c=C.cards[i],tag=edition+'/'+key(i);
    if(c.kind==='creature'){
      const resolved=M.resolve(C,i);
      assert.ok(resolved.motion,tag);
      if(native.CREATURE_SCRIPTS[key(i)]){
        assert.equal(resolved.creature,native.CREATURE_SCRIPTS[key(i)],tag);
        assert.equal(resolved.hitStopMs,Math.round(resolved.motion.hitStopMs*native.EDITION_PROFILE.visualTheme.hitStopScale),tag);
      }
    }
    else if(c.kind==='item'){
      assert.ok(D.ITEM_SCRIPTS[key(i)],tag);
      assert.ok(M.resolve(C,fighter,i).item,tag);
    }else if(c.kind==='spell'){
      const style=M.spellFor(C,i);
      assert.ok(style&&M.spellVisual(style,{type:'cast'},false)[0],tag);
    }
  }
  entries+=available.length;
  const start=()=>C.start(2,0,5000,map);
  const s=start(),at=s.tiles.findIndex(t=>t.type===2);
  Object.assign(s.tiles[at],{owner:1,level:2,unit:{id:guard,hp:C.cards[guard].hp}});
  s.players[0].pos=at;s.phase='attack';s.battle={at,inv:fighter,atkItem:null,defItem:null};
  s.players.forEach(p=>p.cash=2500);
  const namedGear=items.find(i=>key(i)==='longsword')??items.find(i=>C.cards[i].category==='weapon');
  s.players[0].hand=[namedGear];s.players[1].hand=[namedGear];
  const snapshot=JSON.stringify(s),bare=C.battleForecast(s),armed=C.battleForecast(s,namedGear);
  assert.equal(JSON.stringify(s),snapshot,edition+' preview changed state');
  assert.ok(bare.strikes.length&&armed.strikes.length,edition);
  const roomView=structuredClone(s);
  for(const p of roomView.players){p.bookCount=p.book.length;delete p.book;delete p.template;}
  assert.deepEqual(C.battleForecast(roomView,namedGear).startHP,armed.startHP,edition+' room forecast');
  assert.ok(C.play(s,['equip',0]));
  const hidden=structuredClone(s);hidden.battle.atkItem=null;
  assert.deepEqual(C.battleForecast(s,namedGear).strikes,C.battleForecast(hidden,namedGear).strikes,edition+' leaked a set card');
  assert.ok(C.play(s,['bare']));
  assert.equal(s.battle.strikes.find(r=>r.side===0).item,namedGear);
  assert.ok(s.battle.presentation.endLines>=s.battle.presentation.startLines,edition);
  const spell=id('fly');
  if(spell>=0){
    const turn=start();turn.players[0].hand=[spell];turn.players[0].cash=1000;
    assert.ok(C.play(turn,['cast',0]),edition+' cast');
    assert.equal(turn.mapEffect.spellId,spell,edition+' map visual');
  }
  console.log(edition,available.length,'mapped cards and concealed-gear forecast passed');
}
assert.equal(entries,3536);
console.log('1131 unique card scripts, '+entries+' edition entries, 24 presets and '+pairs+' creature/equipment combinations');
