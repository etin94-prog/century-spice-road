'use strict';
// Room actions are replayed against the same rules as the local tables.
// All randomness is scoped to one synchronous decision or state transition.
const FriendRules=(()=>{
 const load=typeof module==='undefined'?null:require;
 const P=load?load('./poker'):Poker,H=load?load('./hula'):Hula,T=load?load('./tichu'):Tichu,
 B=load?load('./blackjack-engine'):Blackjack,C=load?load('./catan-engine'):Catan;
 const modes=['poker','nl','hula','tichu','blackjack',...Object.keys(C.modes)];
 const levels=['Easy','Medium','Hard','Hell'];
 const sizes=mode=>mode==='tichu'?[4]:C.modes[mode]?[3,4]:[2,3,4];
 const gameId=mode=>C.modes[mode]?'catan':mode==='nl'?'poker':mode;
 const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 function seeded(seed,work){
  const was=Math.random;
  try{Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);return work()}
  finally{Math.random=was}
 }
 // hold (TV mode, card-tv-rules.mjs): stop at every round's result until next() deals again, and play to
 // hold.rounds rounds or, in Tichu, hold.target points. Rooms without it keep their own rules unchanged.
 function start(mode,n,seed,round=1,hold=null){
  if(!modes.includes(mode)||!sizes(mode).includes(n))throw Error('잘못된 방 설정');
  const id=gameId(mode),s={id,mode,n,seed,round,steps:0,queue:[],ready:[],...(hold?{hold}:{})};
  seeded(seed,()=>{
   if(id==='catan')s.g=C.start(mode,n,n);
   if(id==='poker'){s.g=P.start(n,200,5);if(mode==='nl'){s.g.noLimit=true;s.g.lastRaise=10}}
   if(id==='hula')s.g=H.start(n);
   if(id==='tichu'){s.g=T.start();s.grand=[];s.exchange=[]}
   if(id==='blackjack'){s.g=B.table(n,500,5);s.bets=[]}
  });
  return s
 }
 function actor(s){
  const {id,g}=s;
  if(s.scores||s.hold&&g.phase==='result')return -1;
  if(s.queue.length)return s.queue[0];
  if(id==='catan')return C.actor(g);
  if(id==='blackjack')return g.phase==='bet'?s.bets.length:g.active;
  if(id==='tichu'){
   if(g.phase==='grand')return s.grand.length;
   if(g.phase==='exchange')return s.exchange.length;
  }
  return g.turn;
 }
 function score(s){
  const {g,id}=s;
  if(id==='catan'&&g.phase==='over')return g.players.map((_,i)=>C.points(g,i));
  if(g.phase!=='result')return;
  if(id==='hula')return g.players.map(p=>p.wins);
  if(id==='tichu')return g.p.map((_,i)=>g.totals[i%2]);
  if(id==='poker')return g.players.map(p=>p.chips-p.buyin);
  if(id==='blackjack')return g.seats.map(p=>p.chips-500*(1+(p.refill||0)));
 }
 function over(s){
  const {g,id,hold}=s;
  if(id==='tichu')return Math.max(...g.totals)>=hold.target&&(g.totals[0]!==g.totals[1]||!hold.target);
  // hold.rounds 0: play on until one seat (or, against the dealer, nobody) still has chips.
  if(id==='blackjack'&&!hold.rounds)return g.seats.filter(p=>p.chips>=2).length<2;
  return hold.rounds>0&&g.round>=hold.rounds||id==='poker'&&g.players.filter(p=>p.chips>0).length<2;
 }
 function next(s){
  const {g,id}=s;
  if(!s.hold||s.scores||g.phase!=='result')return false;
  return seeded(s.seed+Math.imul(1+s.steps,0x9e3779b9),()=>{
   if(id==='poker')P.deal(g);
   if(id==='hula')H.deal(g);
   if(id==='tichu'){T.deal(g);s.grand=[];s.exchange=[]}
   if(id==='blackjack'){
    if(s.hold.rounds)for(const p of g.seats)if(p.chips<2){p.chips+=500;p.refill=(p.refill||0)+1}
    g.phase='bet';s.bets=[];B.skipBroke(s)
   }
   s.queue=[];s.steps++;return true
  })
 }
 function winner(s,i){
  if(s.id==='catan')return s.g.winner===i?'win':'loss';
  const top=Math.max(...s.scores);
  return s.scores[i]!==top?'loss':s.id!=='tichu'&&s.scores.filter(x=>x===top).length>1?'draw':'win';
 }
 function gifts(s,a){
  const g=s.g,p=g.p[actor(s)];
  if(!Array.isArray(a)||a.length!==3||new Set(a).size!==3||!a.every(c=>p.hand.includes(c)))return false;
  s.exchange.push(a);
  if(s.exchange.length===4){
    s.exchange.forEach((v,i)=>{g.p[i].hand=g.p[i].hand.filter(c=>!v.includes(c))});
    s.exchange.forEach((v,i)=>v.forEach((c,j)=>{const q=g.p[(i+j+1)%4];q.hand.push(c);q.received.push({from:i,c})}));
    g.turn=g.p.findIndex(p=>p.hand.includes(T.M));g.phase='play'
  }
  return true
 }
 function tichu(s,a,i){
  const {g}=s;
  if(g.phase==='grand'){
   if(!['grand','skip'].includes(a))return false;
   s.grand.push(a==='grand');
   if(s.grand.length===4){
    g.p.forEach((p,j)=>{p.call=s.grand[j]?200:0;p.hand.push(...p.later);p.later=[]});g.phase='exchange'
   }
   return true
  }
  if(g.phase==='exchange')return a==='small'?T.small(g,i):gifts(s,a);
  if(g.phase==='dragon')return Number.isInteger(a)&&a>=0&&a<4&&T.gift(g,a);
  if(s.queue.length&&a==='skip'){s.queue.shift();return true}
  if(a==='small')return T.small(g,i);
  if(a==='pass')return !s.queue.length&&T.pass(g,i);
  const move=T.legal(g,i).find(m=>eq(m.cards,a?.cards)&&m.type===a.type&&m.high===a.high);
  if(!move||!T.play(g,i,move,a.wish||0))return false;
  s.queue=[];
  if(g.phase==='play'&&g.top)for(let j=1;j<4;j++){
   const k=(i+j)%4;
   if(k!==g.turn&&T.legal(g,k).some(m=>m.type==='bomb'))s.queue.push(k);
  }
  return true
 }
 function apply(s,a){
  const {g,id,n}=s,i=actor(s);
  if(i<0||a==null)return false;
  return seeded(s.seed+Math.imul(1+s.steps,0x9e3779b9),()=>{
   if(id==='catan'){
    if(!C.choices(g).some(x=>eq(x,a))||!C.play(g,a))return false
   }else if(id==='poker'){
    if(!P.play(g,a))return false;
    if(!s.hold&&g.phase==='result'&&g.round<5&&g.players.filter(p=>p.chips>0).length>=2)P.deal(g);
   }else if(id==='blackjack'){
    if(!B.shared(s,a))return false
   }else if(id==='hula'){
    if(s.queue.length&&a==='skip')s.queue.shift();
    else{
     if(a.seat!==undefined&&a.seat!==i||s.queue.length&&a.kind!=='thanks')return false;
     if(!H.play(g,a.kind==='thanks'?{...a,seat:i}:a))return false;
     s.queue=[];
     if(g.phase==='draw')for(let j=1;j<n;j++){
      const k=(g.turn+j)%n;if(H.thanks(g,k).length)s.queue.push(k)
     }
    }
   }else{
    if(!tichu(s,a,i))return false;
    if(!s.hold&&g.phase==='result'&&(Math.max(...g.totals)<1000||g.totals[0]===g.totals[1])){
      T.deal(g);s.grand=[];s.exchange=[];s.queue=[]
    }
   }
   s.steps++;s.scores=s.hold&&(g.phase!=='result'||!over(s))?undefined:score(s);
   return true
  })
 }
 function auto(s,level='Medium'){
  const {id,g}=s,i=actor(s);
  return seeded(s.seed+Math.imul(s.steps+1,70157),()=>{
   if(id==='catan')return C.ai(g,level);
   if(id==='poker')return P.ai(g,level);
   if(id==='blackjack')return B.sharedAI(s,level);
   if(id==='hula')return s.queue.length?(H.callMove(g,i,level)||'skip'):H.ai(g,level);
   const p=g.p[i],power=p.hand.reduce((v,c)=>v+(c===T.DR?3:c===T.PH?2:T.rank(c)>=13?1:0),0);
   if(g.phase==='grand')return (T.callGrand?T.callGrand(p.hand,level):power>=6)?'grand':'skip';
   if(g.phase==='exchange')return !p.call&&level!=='Hell'&&power>=8?'small':T.giftsFor(p,level);
   if(g.phase==='dragon'){const a=(i+1)%4,b=(i+3)%4;return g.p[a].hand.length>=g.p[b].hand.length?a:b}
   if(s.queue.length){
    const bomb=T.legal(g,i)[0];
    return bomb&&g.leader%2!==i%2&&(bomb.cards.length===p.hand.length||g.p[g.leader].hand.length<=2)?bomb:'skip'
   }
   if(T.callSmall?.(g,i,level))return 'small';
   const m=T.ai(g,i,level);
   return m?{...m,wish:m.cards.includes(T.M)?14:0}:'pass'
  })
 }
 return {start,actor,auto,apply,next,winner,modes,sizes,levels,gameId}
})();
if(typeof module!=='undefined')module.exports=FriendRules;
