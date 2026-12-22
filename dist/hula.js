'use strict';
const Hula=(()=>{
  const {rank,suit,deck,seat}=typeof module==='undefined'?CardTable:require('./card-table-engine.js');
  const points=cards=>cards.reduce((s,c)=>s+rank(c),0);
  function run(cards){
    if(!cards.every(c=>suit(c)===suit(cards[0])))return false;
    const ranks=cards.map(rank).sort((a,b)=>a-b);
    const consecutive=v=>v.every((r,i)=>!i||r===v[i-1]+1);
    return consecutive(ranks)||(ranks[0]===1&&consecutive([...ranks.slice(1),14]));
  }
  function meld(cards){
    if(!cards.length||new Set(cards).size!==cards.length)return false;
    if(cards.length===1)return rank(cards[0])===7;
    return cards.length>=3&&(cards.every(c=>rank(c)===rank(cards[0]))||run(cards));
  }
  function fits(group,card){return group.length===1?run([...group,card]):(group.length===2?run([...group,card]):meld([...group,card]));}
  function groups(cards){
    if(!cards.some(c=>completes(cards,c)))return cards.filter(c=>rank(c)===7).map(c=>[c]);
    const out=[];
    for(let mask=1;mask<2**cards.length;mask++){const set=cards.filter((_,i)=>mask&(1<<i));if(meld(set))out.push(set);}
    return out.sort((a,b)=>b.length-a.length||points(b)-points(a));
  }
  function start(count){const g={players:Array.from({length:count},()=>({wins:0})),round:0};deal(g);return g;}
  function deal(g){
    g.deck=deck();g.round++;g.turn=(g.round-1)%g.players.length;g.phase='draw';g.discard=[];g.groups=[];g.last='';g.reason='';g.thrower=-1;
    for(const p of g.players){p.cards=g.deck.splice(-7);p.open=false;}
  }
  // Any seat but the one that threw the card may call 땡큐 on it, in or out of turn.
  function thanks(g,k=g.turn){
    if(g.phase!=='draw'||!g.discard.length||k===g.thrower)return [];
    const top=g.discard.at(-1);
    if(!completes(g.players[k].cards,top))return [];
    return groups([...g.players[k].cards,top]).filter(m=>m.length>=3&&m.includes(top));
  }
  // The first computer seat after the turn seat that wants the thrown card.
  function caller(g,level="Medium"){
    if(g.phase!=='draw')return null;
    for(let i=1;i<g.players.length;i++){
      const k=(g.turn+i)%g.players.length;
      const call=k&&callMove(g,k,level);
      if(call&&!(level==='Easy'&&Math.random()<.55))return {...call,seat:k};
    }
    return null;
  }
  function finish(g,reason,winners){
    g.phase='result';g.reason=reason;
    if(!winners){const scores=g.players.map(p=>points(p.cards)),best=Math.min(...scores);winners=scores.flatMap((s,i)=>s===best?[i]:[]);}
    g.winners=winners;winners.forEach(i=>g.players[i].wins++);
  }
  function canStop(g){const p=g.players[g.turn];return g.phase==='draw'&&p.open&&points(p.cards)<=[0,0,7,10,15][g.players.length];}
  function play(g,a){
    const k=a.kind==='thanks'&&Number.isInteger(a.seat)?a.seat:g.turn;
    if(!g.players[k]||k!==g.turn&&(g.phase!=='draw'||k===g.thrower))return false;
    const p=g.players[k],chosen=a.cards||[],owns=chosen.every(c=>p.cards.includes(c))&&new Set(chosen).size===chosen.length;
    if(g.phase==='draw'){
      if(a.kind==='stop'&&canStop(g)){finish(g,'스톱');return true;}
      if(a.kind==='draw'&&g.deck.length){p.cards.push(g.deck.pop());g.phase='arrange';}
      else if(a.kind==='thanks'&&owns&&chosen.length>=2&&g.discard.length&&meld([...chosen,g.discard.at(-1)])){
        g.turn=k;g.groups.push({owner:k,cards:[...chosen,g.discard.pop()]});p.cards=p.cards.filter(c=>!chosen.includes(c));p.open=true;g.phase='arrange';
      }else return false;
    }else if(g.phase==='arrange'&&owns){
      if(a.kind==='meld'&&meld(chosen)){g.groups.push({owner:g.turn,cards:chosen.slice()});p.open=true;}
      else if(a.kind==='attach'&&chosen.length===1&&p.open&&g.groups[a.group]&&fits(g.groups[a.group].cards,chosen[0]))g.groups[a.group].cards.push(chosen[0]);
      else if(a.kind==='discard'&&chosen.length===1){g.discard.push(chosen[0]);g.thrower=g.turn;}
      else return false;
      p.cards=p.cards.filter(c=>!chosen.includes(c));
    }else return false;
    const names={draw:'한 장 받기',thanks:'땡큐 등록',meld:'등록',attach:'붙이기',discard:'한 장 버리기'};
    g.last=seat(g.turn)+' · '+names[a.kind];
    if(!p.cards.length)finish(g,'훌라',[g.turn]);
    else if(a.kind==='discard'){
      if(!g.deck.length)finish(g,'더미 소진');
      else{g.turn=(g.turn+1)%g.players.length;g.phase='draw';}
    }
    return true;
  }
  function ai(g,level="Medium"){
    const p=g.players[g.turn];
    if(level==='Hell')return expert(g,p);
    if(g.phase==='draw'){if(level==='Easy'&&Math.random()<.55)return {kind:'draw'};if(canStop(g)&&points(p.cards)<=6)return {kind:'stop'};const best=thanks(g)[0];return best?{kind:'thanks',cards:best.filter(c=>c!==g.discard.at(-1))}:{kind:'draw'};}
    const best=groups(p.cards)[0];if(best)return {kind:'meld',cards:best};
    if(p.open)for(const c of p.cards){const group=g.groups.findIndex(m=>fits(m.cards,c));if(group>=0)return {kind:'attach',cards:[c],group};}
    const value=c=>rank(c)+(level==='Easy'?Math.random()*20:0)-p.cards.filter(d=>d!==c&&(rank(d)===rank(c)||suit(d)===suit(c)&&Math.abs(rank(d)-rank(c))<=2)).length*(level==='Hard'?8:5);
    return {kind:'discard',cards:[p.cards.slice().sort((a,b)=>value(b)-value(a))[0]]};
  }

  // Three-card index also covers Q-K-A. Every longer legal meld contains
  // a triple through each member, so impossible calls can be skipped safely.
  const triples=Array.from({length:52},()=>[]);
  for(let a=0;a<52;a++)for(let b=0;b<a;b++){
    if(rank(a)!==rank(b)&&suit(a)!==suit(b))continue;
    for(let c=0;c<b;c++)if(meld([a,b,c])){
      triples[a].push([b,c]);triples[b].push([a,c]);triples[c].push([a,b]);
    }
  }
  const completes=(cards,c)=>triples[c].some(([a,b])=>cards.includes(a)&&cards.includes(b));

  // Search only our own turn. Prefer going out now, then a low stop score.
  // Keep candidates in the same order as the normal AI on equal scores.
  function plan(cards,table,open,calls=null){
    const moves=[];
    for(const set of calls||groups(cards))moves.push({kind:calls?'thanks':'meld',cards:set});
    if(!calls&&open)for(const c of cards)for(let group=0;group<table.length;group++){
      if(fits(table[group],c))moves.push({kind:'attach',group,cards:[c]});
    }
    if(!moves.length){
      const left=Math.max(0,cards.length-1);
      return {score:left?points(cards)-Math.max(...cards.map(rank))+2*left:0};
    }
    let score=Infinity,move;
    for(const m of moves){
      const rest=cards.filter(c=>!m.cards.includes(c));
      const next=table.slice();
      if(m.kind==='attach')next[m.group]=next[m.group].concat(m.cards);
      else next.push(m.cards);
      const cost=rest.length<=1?0:plan(rest,next,true).score;
      if(cost<score){score=cost;move=m;}
      if(!score)break;
    }
    return {score,move};
  }

  function callMove(g,k,level){
    const calls=thanks(g,k);
    if(!calls.length)return null;
    const best=level==='Hell'
      ?plan(g.players[k].cards,g.groups.map(m=>m.cards),false,calls).move.cards
      :calls[0];
    return {kind:'thanks',cards:best.filter(c=>c!==g.discard.at(-1))};
  }

  function expert(g,p){
    const rivals=g.players.filter(q=>q!==p);
    if(g.phase==='draw'){
      const call=callMove(g,g.turn,'Hell');
      if(call&&call.cards.length>=p.cards.length-1)return call;
      // Estimate stop exposure using only public hand sizes and open melds.
      if(canStop(g)){
        // An exposed one-card hand is usually very low. Draw for a cheaper
        // finish instead of handing the pot to it with an expensive stop.
        const worst=Math.min(...rivals.map(q=>q.cards.length*(rivals.length===1?(q.open?2.65:4.8):3)));
        if(points(p.cards)<=worst||!g.deck.length)return {kind:'stop'};
      }
      return call||{kind:'draw'};
    }
    const move=plan(p.cards,g.groups.map(m=>m.cards),p.open).move;
    if(move)return move;
    return {kind:'discard',cards:[chooseDiscard(g,p,rivals)]};
  }

  function chooseDiscard(g,p,rivals){
    const hand=p.cards,duel=rivals.length===1;
    const visible=new Set([...hand,...g.discard,...g.groups.flatMap(m=>m.cards)]);
    const canCall=rivals.some(q=>q.cards.length>=2);
    // High cards are often thrown early, while sevens can be played alone.
    // Once open in a duel, shed points quickly to beat the opponent's stop.
    const drawValue=c=>rank(c)===7?0:rank(c)>=10?13:rank(c)>=8?7:3;
    // After opening, a low stop total matters more than another long run.
    const weight=duel?(p.open?.08:rivals.some(q=>q.open&&q.cards.length<=2)?.18:.58):p.open?.38:1;
    const exposed=g.groups.map(m=>m.cards);
    const next=g.players[(g.turn+1)%g.players.length];
    const imminent=rivals.some(q=>q.open&&q.cards.length<=2);
    const value=drop=>{
      if(g.deck.length===0)return rank(drop);
      const outs=new Set();
      for(const c of hand)if(c!==drop){
        for(const [a,b] of triples[c]){
          if(a!==drop&&hand.includes(a)&&!visible.has(b))outs.add(b);
          if(b!==drop&&hand.includes(b)&&!visible.has(a))outs.add(a);
        }
      }
      let potential=0,danger=0;
      for(const c of outs)potential+=drawValue(c);
      if(canCall)for(const [a,b] of triples[drop])if(!visible.has(a)&&!visible.has(b))danger++;
      const attachable=!p.open&&g.groups.some(m=>fits(m.cards,drop));
      const left=points(hand)-rank(drop);
      const ready=p.open&&left<=[0,0,7,10,15][g.players.length];
      // A seven can open the hand, then release any cards fitting public melds.
      const release=attachable&&hand.some(c=>rank(c)===7)?10:0;
      const blocked=hand.length>3&&!p.open&&exposed.length&&danger===0;
      return rank(drop)+weight*potential-(imminent?1.8:next.open&&next.cards.length<=3?.81:.48)*danger
        -(attachable?(duel?8:2):0)-release+(ready?6:0)+(blocked?1:0);
    };
    let best=hand[0],score=-Infinity;
    for(const c of hand){const v=value(c);if(v>score){best=c;score=v;}}
    return best;
  }
  return {start,deal,play,ai,caller,callMove,groups,thanks,canStop,points,rank,meld,fits};
})();
if(typeof module!=='undefined')module.exports=Hula;
