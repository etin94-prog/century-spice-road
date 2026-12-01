// Fixed seeds and an unchanged player policy allow comparisons across difficulty settings.
const engine=require('../dist/cept-engine');
const world=require('../dist/cept-new-world');
const books=require('../dist/cept-new-books.json');
const pool=books.filter(row=>row.versions.ps2||row.compatible?.ps2)
  .map(row=>({id:row.id,...(row.versions.ps2||row.compatible.ps2)}));
world.install(engine);
const plan=Number(process.argv[2]);
const player=Number.isInteger(plan)&&plan>=0&&plan<3?world.recommend(pool,world.board(0,'ps2'))[plan].book:pool[0];
const samples=Number(process.env.CEPT_SAMPLES)||(Number.isInteger(plan)?32:96);
const seedOffset=Number(process.env.CEPT_SEED_OFFSET)||0;
const comparePolicies=process.env.CEPT_COMPARE_AI==='1';
console.log('Player book:',player.name);
for(const stage of [0,13]){
  const mapId='new-'+(stage+1),map=engine.maps[mapId];
  for(let level=comparePolicies?3:0;level<4;level++)for(const nativePolicy of comparePolicies?[true,false]:[false]){
    const rivals=world.rivals(pool,player,map,stage,level,stage?3:1);
    let wins=0;
    for(let sample=1;sample<=samples;sample++){
      let seed=seedOffset+sample;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const state=engine.start(rivals.length+1,0,0,mapId,player.deck,rivals[0].deck,level,'duel',stage?40:30);
      if(!engine.setOpeningBook(state,0,player.deck,true))throw Error('Player opening failed');
      require('node:assert/strict').deepEqual(state.players[0].template,player.deck);
      rivals.forEach((book,i)=>engine.setOpeningBook(state,i+1,book.deck,true));
      state.newVoyage={stage,level,roles:nativePolicy?[]:[null,...rivals.map(world.intent)]};world.provision(engine,state,level);
      for(let step=0;step<10000&&state.phase!=='over';step++){
        state.aiLevel=engine.actor(state)===0?1:level;
        engine.play(state,engine.ai(state));
      }
      if(state.phase!=='over')throw Error('Simulation did not finish');
      if(engine.outcome(state).winners.includes(0))wins++;
    }
    console.log(stage+1,world.difficulties[level],nativePolicy?'기본 AI':'원정 AI',wins+'/'+samples);
  }
}