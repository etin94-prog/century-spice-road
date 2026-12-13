// Run from the repository root: node qa/strategy-tactics.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
function load(names,fields){
  const src=names.split(' ').map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
  return Function(src+'\nreturn {apply,chooseMove,'+fields+'}')();
}
const gem=load('splendor-data splendor-engine splendor-expansions','newGame,rankings');
const g=gem.newGame(['Hard'],()=>.5,'cities');
g.cities=[2];g.market=[[0],[42],[73]];g.decks=[[],[],[]];g.bank=[2,4,4,0,4,2];
Object.assign(g.players[1],{cards:[71,75,79],bonus:[1,1,0,0,1],tokens:[2,0,0,4,0,3]});
// The same public five-point card must be blocked or bought according to seat.
for(const i of [0,1]){
  const trial=structuredClone(g);trial.turn=i;
  const a=gem.chooseMove(trial,'Hell');
  assert.equal(a.kind,i?'buy':'reserve');assert.equal(a.i,73);
  assert(gem.apply(trial,a));
  if(i)assert(gem.rankings(trial)[0].city);
}
const mix=load('cards expedition-data expedition-engine combinations combination-ai expedition-ai','newMix,mixScore,mixSites,mixOptions');
for(const combo of [12,123]){
  let seed=431;
  const game=mix.newMix(combo,['Hard'],()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
  while(game.departures)assert(mix.apply(game,mix.chooseMove(game,'Hell')));
  game.turn=1;
  game.players[0].won=game.deck.splice(0,combo===12?4:8);
  game.players[1].bag=[1,3,3,3];
  const score=move=>{
    const copy=structuredClone(game);
    assert(mix.apply(copy,move));assert(copy.over);
    return mix.mixScore(copy,copy.players[1]);
  };
  const values=mix.mixSites(game).flatMap((_,i)=>mix.mixOptions(game,i).flatMap((c,option)=>
    c.kind==='refresh'?[]:[score({edition:game.edition,combo,i,kind:c.kind,option})]));
  assert(values.length>1);
  assert.equal(score(mix.chooseMove(game,'Hell')),Math.max(...values));
}
console.log('City denial, winning purchase and final delivery scoring passed');
