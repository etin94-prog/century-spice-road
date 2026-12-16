// P32 combinations of three or more cards, each checked against controls that drop one effect at a time.
// Expectations come from the printed card text (see the comments), never from the engine's output.
// node qa/cept-p32-combos.cjs [out.json]
const assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core');
const rows=[];
function seeded(seed,fn){
  const original=Math.random;let x=seed>>>0;
  Math.random=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
  try{return fn()}finally{Math.random=original}
}
function setup(C,L,{defender,right=null,terrain=1,level=1}){
  const g=C.start(2,2,12000,Object.keys(C.maps)[0],undefined,undefined,1,'duel');
  const lands=g.tiles.flatMap((t,i)=>C.territoryType(t.type)?[i]:[]);
  // The caster's own land is kept away from the battle: in some editions each adjacent allied land adds ST+10.
  const at=lands[0],links=C.board(g).links[at],home=lands.find(i=>i!==at&&!links.includes(i));
  const place=(i,id,owner)=>Object.assign(g.tiles[i],{owner,type:terrain,level,unit:{id,hp:C.cards[id].hp}});
  place(at,defender,1);place(home,L.defaults.attacker,0);
  g.players.forEach((p,i)=>{p.cash=9000;p.pos=i?home:at;p.hand=[]});
  g.players[1].hand=right==null?[]:[right];
  return {g,at};
}
function cast(C,g,id,at,target=1){
  g.turn=0;g.phase='spell';g.players[0].hand.unshift(id);
  const a=C.choices(g).find(a=>a[0]==='cast'&&a[1]===0);
  assert(a&&C.play(g,a),'cast '+C.cards[id].name);
  for(let n=0;g.phase!=='roll'&&n<16;n++){
    const choices=C.choices(g);
    const b=choices.find(([k,i])=>k==='targetLand'&&i===at||k==='targetPlayer'&&i===target)||choices[0];
    assert(b&&C.play(g,b),'resolve '+C.cards[id].name+' '+g.phase);
  }
}
function battle(C,g,at,attacker,right){
  g.turn=0;g.phase='attack';g.battle={at,inv:attacker,atkItem:null,defItem:null};
  for(const id of [null,right]){
    const a=C.choices(g).find(a=>id==null?a[0]==='bare':a[0]==='equip'&&a[1]===0);
    assert(a&&C.play(g,a),'battle step');
  }
  return g.battle;
}
function check(edition,label,cases){
  const C=E.createEdition(edition),L=lab(C),find=k=>L.all.find(i=>L.key(i)===k);
  const out=[];
  for(const [name,expected,run] of cases(find)){
    const actual=seeded(42,()=>run(C,L));
    out.push({name,expected,actual,pass:expected===actual});
  }
  rows.push({edition,label,cases:out});
  const bad=out.filter(c=>!c.pass);
  console.log(edition,label,out.map(c=>(c.pass?'ok ':'FAIL ')+c.name+' '+c.actual).join(' | '));
  if(bad.length)process.exitCode=1;
}

// 1. Weakness (ST=0 to target creature) before a battle against Chain Mail (HP+30).
// Fighter ST40/HP40 attacks a Fighter on a land of another element, so no land bonus applies.
// all three: the defender survives on 70-40=30 and strikes back for 0 → "40/30".
// no Weakness: the defender strikes back for 40 → "0/30". no Chain Mail: 40 destroys the defender first → "40/0".
for(const edition of ['ps2','dc','begins']){
  check(edition,'Weakness + Chain Mail + battle',find=>{
    const weak=find('weakness'),mail=find('chainmail'),fighter=find('fighter');
    const run=(spell,armor)=>(C,L)=>{
      const {g,at}=setup(C,L,{defender:fighter,right:armor});
      if(spell)cast(C,g,weak,at);
      const b=battle(C,g,at,fighter,armor);
      return b.finalHP.join('/');
    };
    return [['all three','40/30',run(true,mail)],['no Weakness','0/30',run(false,mail)],['no Chain Mail','40/0',run(true,null)]];
  });
}

// 2. Anti-Magic then Life Force then Pain on the same enemy Cepter.
// Anti-Magic neutralises the next spell aimed at that Cepter, once: Life Force is lost, Pain (100G) lands.
// no Anti-Magic: Life Force lands, then Pain → "8900/lifeforce". no Life Force: Anti-Magic eats Pain → "9000/none".
for(const edition of ['ps2','dc']){
  check(edition,'Anti-Magic + Life Force + Pain',find=>{
    const anti=find('antimagic'),life=find('lifeforce'),pain=find('pain'),fighter=find('fighter');
    const run=list=>(C,L)=>{
      const {g,at}=setup(C,L,{defender:fighter});
      g.players[0].hand=[fighter,fighter,fighter];
      for(const id of list)cast(C,g,id,at);
      const p=g.players[1];
      return p.cash+'/'+(p.status||'none');
    };
    return [['all three','8900/none',run([anti,life,pain])],['no Anti-Magic','8900/lifeforce',run([life,pain])],['no Life Force','9000/none',run([anti,pain])]];
  });
}

// 3. Alliance scope: Pain targets an enemy Cepter, so a teammate is never offered in a 2v2 game,
// while both opponents are. In a free-for-all every other Cepter is an enemy.
for(const edition of ['ps2','dc','saga']){
  check(edition,'Pain target scope',find=>{
    const pain=find('pain');
    const run=alliance=>(C)=>{
      const g=C.start(4,4,12000,Object.keys(C.maps)[0],undefined,undefined,1,alliance);
      g.turn=0;g.phase='spell';g.players[0].hand=[pain];g.players[0].cash=9000;
      assert(C.play(g,['cast',0]),'cast Pain');
      const seats=C.choices(g).filter(a=>a[0]==='targetPlayer').map(a=>a[1]);
      const ally=[1,2,3].find(n=>C.allied(g,0,n));
      return seats.join(',')+(ally==null?'':' ally '+ally);
    };
    return [['teams','1,3 ally 2',run('teams')],['free for all','1,2,3',run('duel')]];
  });
}

if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(rows,null,1));
