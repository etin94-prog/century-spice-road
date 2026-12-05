const assert=require('node:assert/strict');
const C=require('../dist/cept-engine');
const story=require('../dist/cept-ps2-progress');

let profile=story.initial();
const id=key=>C.cards.findIndex(card=>C.combo.key(card)===key);
function clear(stage,ally){
  const game=story.start(C,profile,stage,undefined,{},ally);
  game.phase='over';game.winner=0;game.reward=[id('fighter')];
  const updated=story.finish(C,profile,game);
  assert.ok(updated,stage);
  assert.equal(story.finish(C,updated,JSON.parse(JSON.stringify(game))),null,'a saved result can only be recorded once');
  profile=updated;
  return game;
}
assert.deepEqual(story.next(profile),[1]);
assert.throws(()=>story.start(C,profile,16));
const tied=story.start(C,profile,1);
Object.assign(tied,{phase:'over',winner:-1,leaders:[0,1]});
const shared=story.finish(C,profile,tied);
assert.deepEqual(shared.cleared,[]);
assert.equal(shared.wins,0);
assert.equal(story.finish(C,shared,tied),null);
assert.equal(clear(1).players[1].name.split(' · ')[0],'Ryvern');
assert.deepEqual(story.next(profile),[2,3]);
clear(3);assert.deepEqual(story.next(profile),[2]);
clear(2);assert.deepEqual(story.next(profile),[4]);
clear(4);clear(5);
assert.deepEqual(story.next(profile),[6,7]);
clear(7);assert.deepEqual(story.next(profile),[6]);
clear(6);assert.ok(profile.extra.includes('erasure')&&profile.extra.includes('rainbowpiece'));
assert.equal(clear(8).teams.length,4);
assert.equal(story.canStart(profile,3),false);
const nine=clear(9);
assert.equal(nine.teams,null);assert.equal(nine.players.length,3);
clear(10);clear(11);assert.deepEqual(story.next(profile),[]);profile=story.chooseCompanion(profile,'leo');assert.deepEqual(story.next(profile),[12,13]);
assert.ok(story.canStart(profile,3));assert.ok(profile.extra.includes('lanceofodin'));
clear(13);assert.deepEqual(story.next(profile),[12]);
assert.match(clear(13).players[2].name,/Leo/);
clear(12);assert.deepEqual(story.next(profile),[14]);

const failed=story.start(C,profile,14,undefined,{},'leo');
Object.assign(failed,{phase:'over',winner:1});
const retry=story.start(C,profile,14,undefined,{},'leo',JSON.parse(JSON.stringify(failed.ps2Story)));
assert.deepEqual(retry.players.map(p=>p.template),failed.players.map(p=>p.template));
assert.match(retry.players[2].name,/Leo/);
const losing=story.finish(C,profile,failed);
assert.equal(losing.cleared.includes(14),false);assert.equal(losing.wins,profile.wins);
clear(14,'leo');clear(15);clear(16);
assert.deepEqual(story.next(profile),[]);
assert.ok(profile.medals.includes(1));
assert.equal(profile.cards.fighter,17+C.presets.intro.filter(i=>i===id('fighter')).length);
assert.equal(story.supportedMedals.length,50);

const newProfile=story.initial(),eBook=C.presets.intro.slice();
eBook[0]=id('sanctumguard');
assert.throws(()=>story.start(C,newProfile,1,eBook),/아직 해금하지 않은/);
newProfile.extra.push('sanctumguard');
assert.ok(story.start(C,newProfile,1,eBook));

const medals=story.start(C,story.initial(),1);
Object.assign(medals,{phase:'over',winner:0,round:25});
medals.ps2Story.stats={peakST:200,peakHP:199,largestToll:3000,paid:2999,receipts:20,payments:19,massDefeat:10};
for(const [type,tile] of medals.tiles.filter(t=>C.territoryType(t.type)).slice(0,4).entries())Object.assign(tile,{type,owner:0,level:5});
const result=story.finish(C,story.initial(),medals);
for(const key of [35,36,38,47,49])assert.ok(result.medals.includes(key),key);
for(const key of [37,39,40,41,50])assert.ok(!result.medals.includes(key),key);
assert.equal(story.finish(C,result,medals),null);
// All four challenges use real PS2 rules without advancing story route.
for(const [key,award] of [['two',7],['three',8],['friendship',9]]){
  const trial=story.startTrial(C,profile,key);
  Object.assign(trial,{phase:'over',winner:0});
  const earned=story.finish(C,profile,trial);
  assert.ok(earned.medals.includes(award),key);
  assert.deepEqual(earned.cleared,profile.cleared);
}
{
  const trial=story.startTrial(C,profile,'friendship');
  const tile=trial.tiles.findIndex(t=>C.territoryType(t.type));
  Object.assign(trial.tiles[tile],{owner:2,level:1,unit:{id:id('fighter'),hp:40}});
  Object.assign(trial.players[1],{pos:tile,cash:500,hand:[]});
  Object.assign(trial,{turn:1,phase:'land'});
  assert.ok(C.play(trial,['pay']));
  assert.equal(trial.ps2Story.stats.allyPaid,true);
  Object.assign(trial,{phase:'over',winner:0});
  assert.ok(!story.finish(C,profile,trial).medals.includes(9));
}
{
  const trial=story.startTrial(C,profile,'sudden');
  const tile=trial.tiles.findIndex(t=>C.territoryType(t.type));
  Object.assign(trial.tiles[tile],{owner:0,level:1,unit:{id:id('fighter'),hp:40}});
  Object.assign(trial.players[0],{cash:trial.target/2});
  Object.assign(trial.players[1],{pos:tile,cash:0,hand:[]});
  Object.assign(trial,{turn:1,phase:'land'});
  assert.ok(C.play(trial,['pay']));
  assert.equal(trial.endReason,'suddenDeath');
  assert.deepEqual(C.outcome(trial).winners,[0]);
  const earned=story.finish(C,profile,trial);
  assert.ok(earned.medals.includes(10)&&earned.medals.includes(43));
}
// Collecting every creature of one element earns that element's E card: Selenear for earth, Terrair for wind (culdceptcentral FAQ).
{
  const earth=story.initial();
  for(const card of C.cards)if(card.catalog&&!card.unlisted&&card.kind==='creature'&&card.element===2&&card.catalog.rarity!=='E')earth.cards[C.combo.key(card)]=1;
  const game=story.start(C,earth,1);game.phase='over';game.winner=0;game.reward=[id('fighter')];
  const got=story.finish(C,earth,game).extra;
  assert.ok(got.includes('selenear')&&!got.includes('terrair'),'all earth creatures give Selenear: '+got);
}
console.log('PS2 route branches, seats, ally retry, story rewards and 50 medal rules registered; boundary and trial cases passed');
