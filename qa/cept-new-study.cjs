// node qa/cept-new-study.cjs catchup | curve | transitions | policy | decks | limits [output.json]
const fs=require('node:fs');
const assert=require('node:assert/strict');
const W=require('../dist/cept-new-world'),base=require('../dist/cept-engine');
const all=require('../dist/cept-new-books.json');
const cache=new Map();
function environment(edition){
  if(!cache.has(edition)){
    const C=base.createEdition(edition);W.install(C);
    const pool=all.filter(b=>b.versions[edition]||b.compatible?.[edition]).map(b=>({id:b.id,...(b.versions[edition]||b.compatible[edition])}));
    cache.set(edition,{C,pool});
  }
  return cache.get(edition);
}
function play(C,stage,level,player,enemies,seed,options={}){
  let random=seed;
  Math.random=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
  const s=C.start(1+enemies.length,1,0,'new-'+(stage+1),player.deck,enemies[0].deck,level,'duel',options.roundLimit??W.rounds(stage));
  enemies.forEach((b,i)=>assert(C.setOpeningBook(s,i+1,b.deck,true)));
  assert.deepEqual(s.players[0].template,player.deck);
  s.newVoyage={stage,level,roles:[null,...enemies.map(W.intent)]};
  if(options.policy)s.newVoyage.studyPolicy=options.policy;
  if(!options.equalCash)W.provision(C,s,level);
  else s.players.forEach(p=>{p.cash=300;});
  if(options.previousFunds){s.players[0].cash+=50-W.reserves(1,stage)[0];s.newVoyage.studyLegacy=true;}
  s.players[0].ai=true;
  for(let i=0;i<10000&&s.phase!=='over';i++){
    s.aiLevel=C.actor(s)===0?1:level;
    if(!C.play(s,C.ai(s)))throw Error('Illegal AI action');
  }
  assert.equal(s.phase,'over',C.edition+' '+stage+' '+player.name);
  return {win:C.outcome(s).winners.includes(0),limited:s.endReason==='roundLimit',review:s.newVoyage.review};
}
const {C,pool}=environment('ps2');
const player=pool[0],plans=[player,...W.recommend(pool,W.board(0,'ps2')).map(x=>x.book)];
const samples=Number(process.env.CEPT_STUDY_SAMPLES)||12;
const mode=process.argv[2],out={},seedStart=Number(process.env.CEPT_SEED_OFFSET)||381020;
function batch(stage,level,book,enemies,options={},n=samples){
  let wins=0;
  for(let i=0;i<n;i++)wins+=Number(play(C,stage,level,book,enemies,seedStart+i,options).win);
  return wins;
}
if(mode==='catchup'){
  // Pair identical starts and reverse both books. Count a comeback only if the
  // outright winner trailed by 500G or more at the start of a prior round.
  Object.assign(out,{seedStart,samples,stages:[]});
  for(let stage=0;stage<4;stage++){
    const mapId='new-'+(stage+1),map=C.maps[mapId],rate=map.catchUp;
    assert(rate>0);
    const row={chapter:stage+1};
    for(const enabled of [false,true]){
      map.catchUp=enabled?rate:0;
      const stats={played:0,limited:0,comebacks:0,firstWins:0,draws:0};
      for(let n=0;n<samples;n++)for(const reverse of [false,true]){
        let random=seedStart+n;
        Math.random=()=>((random=Math.imul(random,1664525)+1013904223>>>0)/4294967296);
        const pair=[player,plans[1+n%(plans.length-1)]];
        if(reverse)pair.reverse();
        const s=C.start(2,1,0,mapId,pair[0].deck,pair[1].deck,1,'duel',W.rounds(stage));
        assert(C.setOpeningBook(s,1,pair[1].deck,true));
        s.newVoyage={stage,level:1,roles:[null,null]};
        s.players[0].ai=true;
        const behind=[false,false];let round=-1;
        for(let i=0;i<10000&&s.phase!=='over';i++){
          if(s.round!==round){
            round=s.round;
            const gap=C.total(s,0)-C.total(s,1);
            if(Math.abs(gap)>=500)behind[gap<0?0:1]=true;
          }
          assert(C.play(s,C.ai(s)));
        }
        assert.equal(s.phase,'over');
        const winners=C.outcome(s).winners;
        stats.played++;
        if(s.endReason==='roundLimit')stats.limited++;
        if(winners.length!==1)stats.draws++;
        else{
          if(behind[winners[0]])stats.comebacks++;
          if(winners[0]===0)stats.firstWins++;
        }
      }
      row[enabled?'on':'off']=stats;
    }
    map.catchUp=rate;
    out.stages.push(row);
  }
}else if(mode==='limits'){
  const stage=3,level=1,roundLimits=Array.from(new Set([30,W.rounds(stage)]));
  Object.assign(out,{stage:stage+1,level:W.difficulties[level],seedStart,seedsPerBook:samples,edition:C.edition,
    commit:process.env.CEPT_BUILD||null,results:[]});
  for(const roundLimit of roundLimits){
    const byBook=plans.map(book=>{
      const rivals=W.rivals(pool,book,C.maps['new-'+(stage+1)],stage,level,1),limitedSeeds=[];
      for(let i=0;i<samples;i++){
        const seed=seedStart+i;
        if(play(C,stage,level,book,rivals,seed,{roundLimit}).limited)limitedSeeds.push(seed);
      }
      return {book:book.id,limitedSeeds};
    });
    out.results.push({roundLimit,games:plans.length*samples,endedByLimit:byBook.reduce((sum,b)=>sum+b.limitedSeeds.length,0),byBook});
  }
}else if(mode==='fine'){
  for(const i of [2,9,10]){
    out[i+1]={};
    for(const level of (i===9?[1,2,3]:[2,3])){
      out[i+1][level]=plans.map(b=>batch(i,level,b,W.rivals(pool,b,C.maps['new-'+(i+1)],i,level,1+Number(i>=4)+Number(i>=9))));
    }
  }
}else if(mode==='curve'||mode==='middle'){
  for(let i=0;i<14;i++)out[i+1]=(mode==='middle'?[1]:[0,1,2,3]).map(level=>plans.reduce((w,b)=>{
    const rivals=W.rivals(pool,b,C.maps['new-'+(i+1)],i,level,1+Number(i>=4)+Number(i>=9));
    return w+batch(i,level,b,rivals);
  },0));
}else if(mode==='transitions'){
  for(const i of [4,9]){
    const map=C.maps['new-'+(i+1)],size=i===4?2:3;
    out[i+1]={};
    for(const b of plans){
      const enemies=W.rivals(pool,b,map,i,1,size),priorMap=C.maps['new-'+i];
      const prior=W.rivals(pool,b,priorMap,i-1,1,size-1);
      out[i+1][b.id]={
        regular:batch(i,1,b,enemies),oneFewer:batch(i,1,b,enemies.slice(0,-1)),
        equalFunds:batch(i,1,b,enemies,{equalCash:true}),
        previousBooks:batch(i,1,b,[...prior,enemies.at(-1)])
      };
    }
  }
}else if(mode==='funding'){
  for(const i of [4,9,13]){
    const counts=[0,0];
    for(const b of plans){
      const enemies=W.rivals(pool,b,C.maps['new-'+(i+1)],i,1,1+Number(i>=4)+Number(i>=9));
      counts[0]+=batch(i,1,b,enemies,{previousFunds:true});
      counts[1]+=batch(i,1,b,enemies);
    }
    out[i+1]=counts;
  }
}else if(mode==='policy'){
  for(const i of [0,7,13]){
    out[i+1]={};
    const enemies=W.rivals(pool,player,C.maps['new-'+(i+1)],i,3,1+Number(i>=4)+Number(i>=9));
    for(const policy of ['base','route','raid','invest','all'])out[i+1][policy]=batch(i,3,player,enemies,{equalCash:true,policy});
  }
}else if(mode==='decks'){
  for(const row of all){
    const edition=Object.keys(row.versions)[0],env=environment(edition),b={id:row.id,...row.versions[edition]};
    const candidates=env.pool.filter(other=>other.id!==row.id);
    const rivals=[candidates[0],candidates.find(x=>x.style!==candidates[0].style)||candidates.at(-1)];
    const record={edition,games:samples,wins:0,all:[0,0,0,0,0],won:[0,0,0,0,0]};
    for(let i=0;i<samples;i++){
      const result=play(env.C,7,1,b,[rivals[i%2]],187010+Math.floor(i/2),{equalCash:true});
      if(result.win)record.wins++;
      W.signals(result.review).forEach((observed,j)=>{
        if(observed){record.all[j]++;if(result.win)record.won[j]++;}
      });
    }
    out[row.id]=record;
  }
}else throw Error('Unknown study');
const json=JSON.stringify(out);
if(process.argv[3])fs.writeFileSync(process.argv[3],json);
else console.log(json);