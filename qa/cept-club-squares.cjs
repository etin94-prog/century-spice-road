// Special squares of the imported Begins, Revolt and Saga maps (morph, magic circle, mana trap, command tower,
// branch switch, fountain), restored from the culdcept.club map documents: the counts match the site, every
// switch's exits are neighbours, and AI-only matches on every map that has them visit those squares and finish.
// node qa/cept-club-squares.cjs
const assert=require('node:assert/strict');
const engines=require('../dist/cept-engine');
// Totals from culdcept.club api/maps-json for the maps we import (2026-12-05).
const expected={begins:{'모프':12},revolt:{'모프':161,'마법진':13,'마력 트랩':8,'사령탑':3,'분기 스위치':8},saga:{'모프':30,'분수':8}};
let seeded=7;Math.random=()=>(seeded=(seeded*16807)%2147483647)/2147483647;
for(const [edition,totals] of Object.entries(expected)){
  const C=engines.createEdition(edition);
  const imported=Object.entries(C.maps).filter(([,m])=>m.source?.startsWith('https://culdcept.club/'));
  const counts={};
  for(const [,m] of imported)for(const t of m.types)if(t in totals)counts[t]=(counts[t]||0)+1;
  assert.deepEqual(counts,totals,edition+' special squares');
  assert.equal(imported.flatMap(([,m])=>m.types).filter(t=>t==='다리').length,edition==='saga'?3:0,edition+' bridges left (Saga Kaningun switches only)');
  const visited={};let games=0;
  for(const [id,m] of imported){
    if(!m.types.some(t=>t in totals))continue;
    for(const [at,paths] of Object.entries(m.pathSwitches||{})){
      assert.equal(m.types[at],'분기 스위치',id+' switch '+at);
      for(const j of paths)assert.ok(m.links[at].includes(j),id+' switch '+at+' exit '+j);
    }
    for(const players of [2,4]){
      const s=C.start(players,0,0,id,C.presets.fire);
      let actions=0;
      while(s.winner<0&&actions++<20000){
        const t=s.tiles[s.players[s.turn].pos]?.type;
        if(t in totals)visited[t]=(visited[t]||0)+1;
        assert.ok(C.play(s,C.ai(s)),id+' '+s.phase);
      }
      assert.ok(s.winner>=0,id+' '+players+' players: unfinished at round '+s.round);
      for(const tile of s.tiles)if(tile.owner>=0&&m.types[s.tiles.indexOf(tile)]==='모프')assert.notEqual(tile.type,'모프',id+' a claimed morph square takes an element');
      games++;
    }
  }
  for(const t of Object.keys(totals))assert.ok(visited[t]>0,edition+' AI never stood on '+t);
  console.log(edition.padEnd(7),JSON.stringify(counts),games+' AI matches, squares visited '+JSON.stringify(visited));
}
console.log('club squares: counts match culdcept.club, switches lead to neighbours, AI matches play through them');
