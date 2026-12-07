const E=require('../dist/cloverpit-engine.js')
const priority='evil pentagram pet calendar cart sand wallet hamsa rotated shoe food cat fake chili pepper crystal gabi aceH aceD aceC king dealer capital stocks member shadow possess ankh ring smoke voucher house case rock discA discB trainer click basket midas pot d6 calc abstract stain tomato soup'.split(' ')
let s=E.start(E.fresh(),'plain',1),wins=[]
function act(a,k){if(!E.act(s,a,k))throw Error([a,k,s.day,s.left,s.cash,s.bank,E.debt(s),s.msg,s.expires].join(' '))}
for(let seed=1;seed<=4000&&!s.meta.dawn;seed++){
 if(seed>1)s=E.restart(s,s.meta.drawers>=2?'wounds':s.meta.best>=2?'mint':'plain',seed)
 if(s.fx.filter!=='원작')throw Error('unexpected pool')
 for(let step=0;step<100&&!s.end;step++){
  if(s.expires){act('fall');break}
  if(s.keys)act('drawer')
  while(s.shelves.includes('bone'))act('bone')
  if(s.meta.drawers===4&&!s.skull&&s.tickets)act('skull')
  if(s.keyDay&&s.day>s.keyDay&&(!s.meta.loop||s.white)){
   for(const k of [...s.bag])E.act(s,'store',k)
   act('key');act('exit');break
  }
  if(s.call){
   const options=['strong','pattern','again','long','line','long1','short1','fruit','green','gem','seven','tickets','space','jack','fast','sacred']
   act('answer',s.call.kind==='red'?(s.meta.loop?'skip':['money','day','bet3','crypt','shiny','mould','free','head','curse'].find(k=>s.call.choices.includes(k))):options.find(k=>s.call.choices.includes(k))||'skip')
  }
  for(let i=0;i<4;i++){
   for(const k of priority)if(E.X.canBuy(s,k))act('buy',k)
   if(!s.left||s.tickets<2||s.cash<E.reroll(s)+7n*E.cost(s))break
   act('roll')
  }
  if(s.opened&&s.bag.length>=s.meta.drawers){for(const k of [...s.bag])E.act(s,'store',k);break}
  if(s.bank+s.cash>=E.debt(s)+(s.left?7n*E.cost(s):0n)){
   const n=E.debt(s)-s.bank;if(n>0n)act('deposit',n)
   // Chasing the white phone: keep playing paid-up rounds so a late 666 turns the next call red.
   if(s.meta.loop&&!s.white&&!s.red&&s.left&&s.day>=3&&s.cash>=E.cost(s)){act('start',E.packages(s).length-1);while(s.spins){E.act(s,'activate');act('spin')};continue}
   act('pay');continue
  }
  if(s.cash>7n*E.cost(s))act('deposit',s.cash-7n*E.cost(s))
  act('start',E.packages(s).length-1)
  while(s.spins){if(s.spins===1)E.act(s,'activate');act('spin')}
 }
 if(s.opened||s.end==='loop'||s.end==='dawn')wins.push([seed,s.meta.drawers,s.end,s.day])
 s=E.decode(E.encode(s))
}
console.log(wins.slice(-12),s.meta.loop,s.meta.dawn,s.meta.runs)


require('node:assert/strict')(s.meta.loop && s.meta.dawn, 'Both endings must be reachable with the reference pool')
