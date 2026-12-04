// Measures how varied the computer's play is across decks.
// node qa/cept-tactics-mix.cjs [edition] [games] [output.json]
// deckExplains: share of each action's variance explained by the deck (eta squared); chanceFloor is its expected value with no real effect.
// CEPT_MIX_STYLE=half lets two seats lean and two play plain in every game (strength check).
// Env: CEPT_MIX_DECKS (deck set size, default 32), CEPT_MIX_LEVEL (AI level, default 2), CEPT_MIX_SEED (default 551200), CEPT_MIX_STYLE=off (ignore deck styles).
const fs=require('node:fs');
const base=require('../dist/cept-engine');
const W=require('../dist/cept-new-world');
const all=require('../dist/cept-new-books.json');

const PATHS=['raid','chain','tower','symbol','spell','spread'];
const PATH_NAMES={raid:'침략',chain:'연쇄',tower:'거점 레벨',symbol:'호부',spell:'주문 운영',spread:'영지 확장'};
const MIX=['summon','level','invade','cast','equip','symbol'];

function seeded(seed){
  let r=seed>>>0;
  Math.random=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296);
}
function mapsFor(C,edition){
  const own=Object.keys(C.maps).filter(k=>k.startsWith(edition+'-')&&!C.maps[k].storyGoal);
  return own.length?own:Object.keys(C.maps).filter(k=>k.startsWith(edition+'-'));
}
function leaningOf(C,book){
  const st=C.deckStyle?.(book);if(!st)return null;
  const keys=['raid','tower','chain','spell','move','symbol'],top=keys.reduce((a,b)=>st[b]>st[a]?b:a);
  return st[top]>=.5?top:'balanced';
}
function blank(){return {summon:0,level:0,invade:0,cast:0,equip:0,symbol:0,captures:0,attacked:0,lost:0,movement:0};}

function playOne(C,edition,decks,mapId,seed,level){
  seeded(seed);
  const s=C.start(4,0,0,mapId,decks[0].deck,decks[0].deck,level,'duel',40);
  decks.forEach((b,i)=>{if(!C.setOpeningBook(s,i,b.deck,true))throw Error('book '+b.id);});
  if(process.env.CEPT_MIX_STYLE==='off')s.players.forEach(p=>{p.aiStyle='plain';});
  // half: two seats lean with their books and two play plain, alternating by game, to compare strength.
  if(process.env.CEPT_MIX_STYLE==='half')s.players.forEach((p,i)=>{if((i+seed)%2)p.aiStyle='plain';});
  const stats=decks.map(blank);
  for(let i=0;i<20000&&s.phase!=='over';i++){
    const seat=C.actor(s),action=C.ai(s),p=s.players[seat];
    const owners=s.tiles.map(t=>t.owner);
    const k=action[0];
    if(k==='summon')stats[seat].summon++;
    else if(k==='level')stats[seat].level++;
    else if(k==='invade'){
      stats[seat].invade++;
      const at=s.towerAt??p.pos,owner=s.tiles[at].owner;
      if(owner>=0&&owner!==seat)stats[owner].attacked++;
    }else if(k==='cast'){
      stats[seat].cast++;
      if(W.movementCard(C.cards[p.hand[action[1]]]))stats[seat].movement++;
    }else if(k==='equip')stats[seat].equip++;
    else if(k==='buySymbol'||k==='buyGem')stats[seat].symbol++;
    if(!C.play(s,action))throw Error('illegal '+JSON.stringify(action));
    s.tiles.forEach((t,j)=>{
      const before=owners[j];
      if(before>=0&&t.owner>=0&&t.owner!==before){stats[t.owner].captures++;stats[before].lost++;}
    });
  }
  if(s.phase!=='over')throw Error('unfinished '+mapId+' '+seed);
  const out=C.outcome(s);
  const seats=s.players.map((q,i)=>{
    const lands=s.tiles.filter(t=>t.owner===i);
    const landValue=lands.reduce((sum,t)=>sum+C.value(s,t),0);
    const symbolValue=q.symbols.reduce((sum,n,e)=>sum+n*(s.prices[e]||0),0);
    const chains=lands.map(t=>C.chain(s,t)||1);
    return {deck:decks[i].id,style:q.aiStyle||leaningOf(C,q.template),win:out.winners.includes(i),total:C.total(s,i),
      lands:lands.length,landValue,symbolValue,maxChain:Math.max(0,...chains),
      topLevel:Math.max(0,...lands.map(t=>t.level||1)),...stats[i]};
  });
  return {mapId,seed,rounds:s.round,endReason:s.endReason||'goal',seats};
}

function features(seat){
  const share=seat.symbolValue/Math.max(1,seat.total);
  return {raid:seat.captures,chain:seat.maxChain,tower:seat.topLevel,symbol:share*10,spell:seat.cast,spread:seat.lands};
}
function analyse(games){
  const rows=games.flatMap(g=>g.seats);
  const median=f=>{const v=rows.map(r=>features(r)[f]).sort((a,b)=>a-b);return Math.max(.5,v[Math.floor(v.length/2)]);};
  const mid=Object.fromEntries(PATHS.map(f=>[f,median(f)]));
  const pathOf=r=>{const x=features(r);return PATHS.reduce((best,f)=>x[f]/mid[f]>x[best]/mid[best]?f:best,PATHS[0]);};
  const wins={};for(const f of PATHS)wins[f]=0;
  let winners=0;
  for(const g of games)for(const r of g.seats)if(r.win){wins[pathOf(r)]++;winners++;}
  const p=PATHS.map(f=>wins[f]/Math.max(1,winners)).filter(Boolean);
  const entropy=-p.reduce((sum,x)=>sum+x*Math.log(x),0)/Math.log(PATHS.length);
  // Share of the action mix explained by which deck was played (eta squared, averaged over the six shares).
  const mix=r=>{const n=MIX.reduce((sum,k)=>sum+r[k],0)||1;return MIX.map(k=>r[k]/n);};
  const byDeck=new Map();for(const r of rows){if(!byDeck.has(r.deck))byDeck.set(r.deck,[]);byDeck.get(r.deck).push(mix(r));}
  const vectors=rows.map(mix),grand=MIX.map((_,j)=>vectors.reduce((s,v)=>s+v[j],0)/vectors.length);
  const eta=MIX.map((_,j)=>{
    const total=vectors.reduce((s,v)=>s+(v[j]-grand[j])**2,0)||1;
    let between=0;for(const list of byDeck.values()){const m=list.reduce((s,v)=>s+v[j],0)/list.length;between+=list.length*(m-grand[j])**2;}
    return between/total;
  });
  const deckWins=new Map();for(const r of rows){const d=deckWins.get(r.deck)||{games:0,wins:0};d.games++;d.wins+=r.win;deckWins.set(r.deck,d);}
  const styles={};
  for(const r of rows){const k=r.style||'none';styles[k]=styles[k]||{seats:0,wins:0,mix:MIX.map(()=>0)};styles[k].seats++;styles[k].wins+=r.win;mix(r).forEach((v,j)=>styles[k].mix[j]+=v);}
  for(const v of Object.values(styles))v.mix=Object.fromEntries(MIX.map((k,j)=>[k,+(v.mix[j]/v.seats).toFixed(3)]));
  const mean=k=>+(rows.reduce((s,r)=>s+r[k],0)/rows.length).toFixed(2);
  return {
    games:games.length,seats:rows.length,
    winPaths:Object.fromEntries(PATHS.map(f=>[PATH_NAMES[f],wins[f]])),
    pathEntropy:+entropy.toFixed(3),
    deckExplains:Object.fromEntries(MIX.map((k,j)=>[k,+eta[j].toFixed(3)])),
    deckExplainsMean:+(eta.reduce((a,b)=>a+b,0)/eta.length).toFixed(3),
    perSeat:Object.fromEntries(['summon','level','invade','captures','cast','movement','equip','symbol','maxChain','topLevel'].map(k=>[k,mean(k)])),
    decksSeen:deckWins.size,decksNeverWon:[...deckWins.values()].filter(d=>d.games>=3&&!d.wins).length,
    roundLimitShare:+(games.filter(g=>g.endReason==='roundLimit').length/games.length).toFixed(3),
    styles
  };
}

function run(edition='ps2',count=120,level=Number(process.env.CEPT_MIX_LEVEL??2),seedStart=Number(process.env.CEPT_MIX_SEED)||551200){
  const C=base.createEdition(edition);
  const pool=all.filter(b=>b.versions[edition]).map(b=>({id:b.id,...b.versions[edition]})).filter(b=>C.validBook(b.deck));
  const maps=mapsFor(C,edition);
  // A fixed set of decks, each played many times, so that the deck's effect on play can be told from chance.
  seeded(seedStart);
  const size=Math.min(pool.length,Number(process.env.CEPT_MIX_DECKS)||32),chosen=[];
  while(chosen.length<size){const b=pool[Math.floor(Math.random()*pool.length)];if(!chosen.includes(b))chosen.push(b);}
  const games=[];
  for(let g=0;g<count;g++){
    seeded(seedStart+g*7919);
    const picks=[];while(picks.length<4){const b=chosen[Math.floor(Math.random()*chosen.length)];if(!picks.includes(b))picks.push(b);}
    games.push(playOne(C,edition,picks,maps[g%maps.length],seedStart+g,level));
  }
  return {edition,level,seedStart,pool:pool.length,decks:size,maps:maps.length,chanceFloor:+((size-1)/(count*4-1)).toFixed(3),...analyse(games)};
}
module.exports={run,analyse,PATHS,PATH_NAMES};
if(require.main===module){
  const [edition='ps2',count='120',file]=process.argv.slice(2);
  const t=Date.now(),result=run(edition,Number(count));
  result.seconds=+((Date.now()-t)/1000).toFixed(1);
  const json=JSON.stringify(result,null,1);
  if(file)fs.writeFileSync(file,json);
  console.log(json);
}
