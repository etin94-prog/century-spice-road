// Computer symbol trading at temples (Culdcept Central, Culdscience 4: buy the colour you are building with spare cash,
// keep cash for the tolls on the board, stop near the goal, sell only to refill a short purse).
const assert=require('node:assert/strict');
const ps2=require('../dist/cept-engine');
const WATER=1,FIRE=0;
function table(C,{cash,waterLevel=2,chain=3,fireOwner=-1,fireLevel=1,held=0,rivalHeld=0,goal=false}={}){
  Math.random=(()=>{let n=7;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32);})();
  const s=C.start(4,0,5000,C.edition==='ps2'?'ps2-17':'dc-17',C.presets.fire,C.presets.fire,2,'duel');
  const unit=C.presets.fire.find(id=>C.cards[id].kind==='creature');
  const types=s.tiles.map(t=>t.type);
  const water=types.flatMap((t,i)=>t===WATER?[i]:[]),fire=types.flatMap((t,i)=>t===FIRE?[i]:[]);
  // Seat 0 holds a three-land water chain with room to level; the fourth water land is free.
  for(const i of water.slice(0,chain))Object.assign(s.tiles[i],{owner:0,level:waterLevel,unit:{id:unit,hp:C.cards[unit].hp}});
  if(fireOwner>=0)for(const i of fire)Object.assign(s.tiles[i],{owner:fireOwner,level:fireLevel,unit:{id:unit,hp:C.cards[unit].hp}});
  const p=s.players[0];
  Object.assign(p,{cash,pos:types.indexOf('신전')});
  p.symbols[WATER]=held;s.players[1].symbols=s.players[1].symbols.map(()=>rivalHeld);
  if(goal)p.cash+=s.target;
  s.turn=0;s.phase='temple';
  return {s,p};
}
const lot=(C,s)=>{const a=C.ai(s);return a[0]==='buySymbol'?a:null;};

// Spare cash and a chain to build: a bigger lot than the earlier scoring allowed (at most 40% of cash, 40 held).
{
  const {s,p}=table(ps2,{cash:1200});
  const a=lot(ps2,s);
  assert.ok(a,'spare cash and an own chain should buy symbols');
  assert.equal(a[1],WATER,'buys the colour of its own chain');
  assert.ok(a[2]>Math.min(40,Math.floor(p.cash*.4/s.prices[WATER])),'buys a bigger lot than the earlier ceiling: '+a);
  const small=table(ps2,{cash:500}).s,b=lot(ps2,small);
  assert.ok(!b||b[2]<a[2],'lot size grows with spare cash');
}
// The worst enemy toll on the board is kept in cash: no purchase that would leave the purse short of it.
{
  const {s,p}=table(ps2,{cash:700,fireOwner:1,fireLevel:5});
  const threat=Math.max(...s.tiles.map(t=>t.owner===1?ps2.toll(s,t):0));
  assert.ok(threat>1000,'test board has a heavy enemy toll');
  const a=lot(ps2,s);
  assert.ok(!a||p.cash-a[2]*s.prices[a[1]]>=threat*.35,'bought into toll risk: '+a);
}
// At the goal the computer heads home instead of investing.
assert.equal(lot(ps2,table(ps2,{cash:1200,goal:true}).s),null);
// Short of cash with heavy tolls about: sell only about what refills the purse.
{
  const {s,p}=table(ps2,{cash:20,held:40,fireOwner:1,fireLevel:4});
  const a=ps2.ai(s);
  assert.equal(a[0],'sellSymbol','refills cash from symbols');
  const threat=Math.max(...s.tiles.map(t=>t.owner===1?ps2.toll(s,t):0));
  assert.ok(a[2]*s.prices[a[1]]<=threat*.5-p.cash+s.prices[a[1]],'sold more than the shortfall: '+a);
}
// Without land of its own to build, the lap bonus is the draw: open colours are bought, ones a rival dominates are not.
{
  assert.ok(lot(ps2,table(ps2,{cash:1200,chain:0}).s),'open colours with spare cash');
  assert.equal(lot(ps2,table(ps2,{cash:1200,chain:0,rivalHeld:60}).s),null,'bought into colours a rival dominates');
}
// DC prices drop each change's last 99G and barely move: the cautious rule stays (at most 40% of cash).
{
  const dc=ps2.createEdition('dc');
  const {s,p}=table(dc,{cash:1200});
  const a=lot(dc,s);
  assert.ok(!a||a[2]*s.prices[a[1]]<=p.cash*.4,'DC lot over the cautious ceiling: '+a);
}
console.log('cept-ai-symbols ok');
