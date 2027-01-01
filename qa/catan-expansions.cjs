const assert=require('node:assert/strict');
const game=require('../dist/catan-engine');
let seed=20261124;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
// The corners promised to a player with nowhere to settle hold once the named roads are down; it takes no look at a hand.
{
  let shown=0,far=0,most=0;
  for(const mode of Object.keys(game.modes))for(let n=0;n<6;n++){
    const s=game.start(mode);
    for(let k=0;k<400&&s.phase!=='over';k++){
      const i=game.actor(s),p=s.players[i],open=s.phase==='turn'&&s.rolled&&k%3===0?game.openings(s,i):[];
      const rich=()=>{const t=structuredClone(s);t.players[i].hand=t.players[i].hand.map(()=>9);return t;};
      const places=t=>game.choices(t).filter(a=>a[0]==='village').map(a=>a[1]);
      if(s.phase==='turn'&&s.rolled&&k%3===0&&places(rich()).length)assert.deepEqual(open,[]);
      const shut=game.closed(s);assert.ok(game.choices(s).every(a=>a[0]!=='village'||!shut.includes(a[1])),'a closed corner can be built on');most=Math.max(most,shut.length);
      if(open.length){shown++;far+=open[0].edges.length>1;const bare=structuredClone(s);bare.players[i].hand=bare.players[i].hand.map(()=>0);assert.deepEqual(game.openings(bare,i),open);}
      if(s.nodes.filter(v=>v.owner===i&&v.level===1).length<5)for(const {node,edges} of open){
        const t=rich();
        for(const j of edges)assert.ok(['road','ship'].some(kind=>game.play(t,[kind,j])),mode+' road '+j);
        assert.ok(t.phase==='over'||places(t).includes(node),mode+' corner '+node);
      }
      assert.ok(game.play(s,game.ai(s,'Medium')));
    }
  }
  assert.ok(most>15,'closed corners seen '+most);
  assert.ok(shown>50&&far>5,'openings seen '+shown+' / two roads away '+far);
}
// Opponents' private cards become visible only after the player commits.
{
  const s=game.start('knights');s.phase='turn';s.rolled=true;
  const [me,opponent]=s.players;
  me.progress=[{track:2,card:'spy'}];
  opponent.progress=[{track:1,card:'medicine'},{track:1,card:'engineer'}];
  assert.deepEqual(game.choices(s).filter(a=>a[0]==='progress'),[['progress',0,1]]);
  assert.ok(game.play(s,['progress',0,1]));
  assert.equal(me.progress.length,0);
  assert.equal(game.readSave(JSON.stringify(s)).kind,'ready');
  assert.ok(game.play(s,['takeProgress',1]));
  assert.equal(me.progress[0].card,'engineer');
  assert.equal(s.phase,'turn');
}
{
  const s=game.start();s.phase='turn';s.rolled=true;s.players[0].hand[0]=1;
  const offers=()=>game.choices(s).filter(a=>a[0]==='offer');
  const without=offers();s.players[1].hand[3]=1;
  assert.deepEqual(offers(),without);
  assert.ok(game.play(s,['offer',0,4,1]));
  assert.deepEqual(game.choices(s),[['reject']]);
  assert.equal(game.play(s,['accept']),false);
  assert.ok(game.play(s,['reject']));
  assert.ok(game.play(s,['offer',0,3,1]));
  assert.ok(game.play(s,['accept']));
  assert.equal(s.players[0].hand[3],1);
  const invalidOffer={...s,phase:'offer',offer:{to:1,from:0,give:0,want:999}};
  assert.equal(game.readSave(JSON.stringify(invalidOffer)).kind,'invalid');
  s.respondent=2;assert.equal(game.actor(s),s.turn);
  s.phase='unknown';assert.deepEqual(game.choices(s),[]);
  assert.equal(game.readSave(JSON.stringify(s)).kind,'invalid');
  assert.equal(game.readSave(null).kind,'empty');
  assert.equal(game.readSave('{').kind,'invalid');
}
{
  const s=game.start('knights');s.phase='pillage';s.respondent=0;
  s.eventQueue=[{j:0,phase:'pillage'}];s.dice=[2,1];
  s.nodes.slice(0,6).forEach((v,n)=>{v.owner=0;v.level=n===5?2:1;});
  assert.ok(game.play(s,['pillage',5]));assert.equal(s.nodes[5].pillagedCity,true);
  s.rolled=true;s.players[0].hand[3]=2;s.players[0].hand[4]=3;
  assert.deepEqual(game.choices(s).filter(a=>a[0]==='city'),[['city',5]]);
  assert.ok(game.play(s,['city',5]));assert.equal(s.nodes[5].pillagedCity,undefined);
}
// A deal: several cards, of several kinds, on both sides.
{
  const s=game.start('classic',3,3);s.phase='turn';s.rolled=true;
  s.players[0].hand=[0,0,1,0,2];s.players[1].hand=[1,2,0,2,0];
  const deal=(give,want,to=1)=>['deal',to,game.bagCode(give),game.bagCode(want)],give=[0,0,1,0,2],want=[1,2,0,2,0];
  for(const bad of [deal(give,want,0),deal(give,want,3),deal([0,0,2,0,0],want),deal(give,[0,0,1,0,0]),deal([0,0,0,0,0],want),deal(give,[0,0,0,0,0]),['deal',1,-1,3],['deal',1,1.5,3],['deal',1,20**5,1],[...deal(give,want),1]])assert.equal(game.play(s,bad),false,bad.join());
  assert.ok(game.play(s,deal(give,want)));
  assert.equal(game.actor(s),1);assert.equal(game.readSave(JSON.stringify(s)).kind,'ready');
  assert.equal(game.readSave(JSON.stringify({...s,offer:{...s.offer,wants:[0,0,1,0,0]}})).kind,'invalid');
  const poor=structuredClone(s);poor.players[1].hand[3]=1;
  assert.deepEqual(game.choices(poor),[['reject']]);
  assert.ok(game.play(s,['accept']));
  assert.deepEqual(s.players.slice(0,2).map(p=>p.hand),[want,give]);assert.equal(s.phase,'turn');
  // The computer weighs every card of the offer, not its first one.
  for(const level of ['Easy','Medium','Hard','Hell']){
    let taken=0;
    for(let n=0;n<40;n++){const t=game.start('classic',3,1);t.phase='turn';t.rolled=true;t.difficulty=level;t.players[0].hand=[1,0,0,0,0];t.players[1].hand=[1,2,0,2,2];game.play(t,deal([1,0,0,0,0],[0,1,0,2,2]));taken+=game.ai(t,level)[0]==='accept';}
    assert.ok(taken<(level==='Easy'?25:8),level+' gives five cards for one '+taken);
  }
}
// The last settlement of the opening may be taken back until its road is down, with the cards it brought; the computer never does.
for(const mode of Object.keys(game.modes)){
  const s=game.start(mode,3,3);s.takeBack=true;
  while(s.phase!=='turn'){
    const a=game.ai(s),plain=()=>structuredClone({...s,log:0,back:0,anchor:0}),before=plain();assert.notEqual(a[0],'undo');assert.ok(game.play(s,a));
    if(a[0]!=='village'){assert.equal(s.back,undefined);continue;}
    assert.ok(game.play(s,['undo']));assert.deepEqual(plain(),before);
    assert.ok(!game.choices(s).some(c=>c[0]==='undo'));assert.ok(game.play(s,a));
    assert.equal(game.readSave(JSON.stringify(s)).kind,'ready');
  }
  const shared=game.start(mode,3,3);game.play(shared,game.ai(shared));assert.ok(!game.choices(shared).some(c=>c[0]==='undo'));
}
for(const mode of Object.keys(game.modes)){
  for(const count of [3,4]){
    for(let match=0;match<(mode==='knights'||mode==='sea'?15:1);match++){
      let s=game.start(mode,count);
      if(mode==='knights')assert.deepEqual(s.progressDecks.map(deck=>deck.length),[18,18,18]);
      if(mode==='sea'){
        assert.equal(s.tiles.filter(t=>t.res===-2).length,18);
        assert.equal(new Set(s.tiles.filter(t=>t.island>0).map(t=>t.island)).size,3);
      }
      let step=0;
      while(s.phase!=='over'&&step++<8000){
        const action=game.ai(s);assert.ok(action,mode+' · '+s.phase);
        assert.ok(game.play(s,action));
        if(step===count*4&&mode==='knights')assert.equal(s.nodes.filter(v=>v.level===2).length,count);
        if(step===40){
          const snapshot=game.readSave(JSON.stringify(s));assert.equal(snapshot.kind,'ready');
          const restored=snapshot.game;
          assert.deepEqual(game.choices(restored),game.choices(s));s=restored;
        }
        s.bank.forEach((n,r)=>{
          assert.ok(n>=0&&s.players.every(p=>p.hand[r]>=0));
          assert.equal(s.players.reduce((v,p)=>v+p.hand[r],n),r<5?19:12);
        });
        if(mode==='knights')assert.equal(s.progressDecks.flat().length+s.players.reduce((n,p)=>n+p.progress.length+p.progressVP,0),54);
      }
      assert.ok(s.winner>=0,mode+' did not finish');
      assert.ok(game.points(s,s.winner)>=game.target(s));
    }
    console.log(mode,count,'passed');
  }
}