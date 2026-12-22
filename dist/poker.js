'use strict';
const Poker=(()=>{
  const {seat,rank,suit,deck,after}=typeof module==='undefined'?CardTable:require('./card-table-engine.js');
  const names=['하이 카드','원 페어','투 페어','트리플','스트레이트','플러시','풀 하우스','포 카드','스트레이트 플러시'];
  function evaluate(cards){
    const vals=cards.map(id=>rank(id)===1?14:rank(id)).sort((a,b)=>b-a);
    const byCount=[...new Set(vals)].map(r=>[vals.filter(n=>n===r).length,r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    function straight(v){const s=new Set(v);if(s.has(14))s.add(1);for(let hi=14;hi>=5;hi--)if([0,1,2,3,4].every(n=>s.has(hi-n)))return hi;return 0;}
    const flush=[0,1,2,3].map(c=>cards.filter(id=>suit(id)===c)).find(x=>x.length>=5);
    const fv=(flush||[]).map(id=>rank(id)===1?14:rank(id)).sort((a,b)=>b-a);
    const [n,r]=byCount[0],subs=byCount.slice(1),kickers=vals.filter(v=>v!==r);
    let value;
    if(straight(fv))value=[8,straight(fv)];
    else if(n===4)value=[7,r,kickers[0]];
    else if(n===3&&subs[0]?.[0]>=2)value=[6,r,subs[0][1]];
    else if(flush)value=[5,...fv.slice(0,5)];
    else if(straight(vals))value=[4,straight(vals)];
    else if(n===3)value=[3,r,...kickers.slice(0,2)];
    else if(n===2&&subs[0]?.[0]===2)value=[2,r,subs[0][1],kickers.find(v=>v!==subs[0][1])];
    else if(n===2)value=[1,r,...kickers.slice(0,3)];
    else value=[0,...vals.slice(0,5)];
    while(value.length<6)value.push(0);
    return {category:names[value[0]],score:value.reduce((s,v)=>s*15+v,0)};
  }
  // Seven-card simulations need only a sortable score. Rank masks avoid
  // allocating and sorting groups for every opponent in every trial.
  function runHigh(mask){
    if(mask&(1<<14))mask|=2;
    const end=mask&(mask<<1)&(mask<<2)&(mask<<3)&(mask<<4);
    return end?31-Math.clz32(end):0;
  }
  function topRanks(mask,n){
    let score=0;
    for(let i=0;i<n;i++){
      const hi=31-Math.clz32(mask);
      score=15*score+hi;mask^=1<<hi;
    }
    return score;
  }
  function trialScore(a,b,board){
    let ranks=0,pairs=0,trips=0,quads=0;
    const suits=[0,0,0,0],counts=[0,0,0,0];
    for(let j=0;j<7;j++){
      const id=j<5?board[j]:j===5?a:b,r=rank(id),bit=1<<(r===1?14:r),s=suit(id);
      quads|=trips&bit;trips|=pairs&bit;pairs|=ranks&bit;ranks|=bit;
      suits[s]|=bit;counts[s]++;
    }
    const unit=15**5,trip=trips?31-Math.clz32(trips):0;
    for(let s=0;s<4;s++)if(counts[s]>=5){
      // At most two off-suit cards remain, excluding a full house or quads.
      const hi=runHigh(suits[s]);
      return hi?8*unit+hi*15**4:5*unit+topRanks(suits[s],5);
    }
    if(quads)return 7*unit+topRanks(quads,1)*15**4+topRanks(ranks^quads,1)*15**3;
    if(trip&&(pairs^(1<<trip)))return 6*unit+trip*15**4+topRanks(pairs^(1<<trip),1)*15**3;
    const high=runHigh(ranks);
    if(high)return 4*unit+high*15**4;
    if(trip)return 3*unit+trip*15**4+topRanks(ranks^trips,2)*15**2;
    if(pairs){
      const first=31-Math.clz32(pairs),rest=pairs^(1<<first);
      if(rest){
        const second=31-Math.clz32(rest);
        return 2*unit+first*15**4+second*15**3+topRanks(ranks^(1<<first)^(1<<second),1)*15**2;
      }
      return unit+first*15**4+topRanks(ranks^pairs,3)*15;
    }
    return topRanks(ranks,5);
  }
  const streets=['프리플롭','플롭','턴','리버'];
  // buyin is what a seat has put on the table; chips-buyin is its result. On an
  // open-ended table (limit 0) a broke AI seat buys in again instead of sitting out.
  function start(count,mine=200,limit=5){const g={players:Array.from({length:count},(_,i)=>({chips:i?200:mine,buyin:i?200:mine})),button:-1,round:0,limit};deal(g);return g;}
  function pay(p,n){n=Math.min(p.chips,n);p.chips-=n;p.bet+=n;p.paid+=n;}
  function deal(g){
    if(g.limit===0)for(const p of g.players.slice(1))if(!p.chips){p.chips=200;p.buyin+=200;}
    g.round++;g.street=0;g.phase='bet';g.board=[];g.report=[];g.deck=deck();g.price=10;g.raises=1;if(g.noLimit)g.lastRaise=10;
    g.button=after(g,g.button,p=>p.chips>0);
    for(const p of g.players)Object.assign(p,{cards:[],fold:!p.chips,bet:0,paid:0,last:'',pending:p.chips>0,capped:false});
    const seated=g.players.filter(p=>!p.fold);
    for(let k=0;k<2;k++)for(const p of seated)p.cards.push(g.deck.pop());
    const sb=seated.length===2?g.button:after(g,g.button,p=>!p.fold),bb=after(g,sb,p=>!p.fold);
    pay(g.players[sb],5);pay(g.players[bb],10);g.players[sb].last='SB';g.players[bb].last='BB';advance(g,bb);
  }
  function settle(g){
    const live=g.players.filter(p=>!p.fold),levels=[...new Set(g.players.map(p=>p.paid).filter(Boolean))].sort((a,b)=>a-b);
    let prev=0;
    for(const limit of levels){
      const contributors=g.players.filter(p=>p.paid>=limit),pot=(limit-prev)*contributors.length;prev=limit;
      let eligible=contributors.filter(p=>!p.fold);
      if(!eligible.length)eligible=contributors;
      const score=p=>live.length===1||eligible.length===1?0:evaluate([...p.cards,...g.board]).score;
      const best=Math.max(...eligible.map(score)),winners=eligible.filter(p=>score(p)===best);
      const ids=winners.map(p=>g.players.indexOf(p)).sort((a,b)=>(a-g.button-1+g.players.length)%g.players.length-(b-g.button-1+g.players.length)%g.players.length);
      ids.forEach((id,i)=>{const n=Math.floor(pot/ids.length)+(i<pot%ids.length?1:0);g.players[id].chips+=n;g.report.push({id,n});});
    }
    g.phase='result';g.showdown=live.length>1;
  }
  function advance(g,from){
    const live=g.players.filter(p=>!p.fold);
    if(live.length===1){settle(g);return;}
    const solvent=live.filter(p=>p.chips>0);
    if(solvent.length===1&&solvent[0].bet>=g.price)solvent[0].pending=false;
    g.turn=after(g,from,p=>p.pending&&!p.fold&&p.chips>0);if(g.turn!==-1)return;
    if(g.street===3){settle(g);return;}
    g.street++;g.deck.pop();for(let i=0;i<(g.street===1?3:1);i++)g.board.push(g.deck.pop());
    g.price=0;g.raises=0;if(g.noLimit)g.lastRaise=10;
    for(const p of g.players){p.bet=0;p.capped=false;p.pending=solvent.length>=2&&!p.fold&&p.chips>0;if(!p.fold)p.last=p.chips?'':'올인';}
    advance(g,g.button);
  }
  const unit=g=>g.street<2?10:20;
  // No-limit (opt-in, g.noLimit): a raise names the street's new price, from one full raise
  // above the current price (the last raise or the big blind) up to all-in, with no cap.
  function raiseRange(g){
    const p=g.players[g.turn],most=p.bet+p.chips;
    return {min:Math.min(most,g.price+Math.max(10,g.lastRaise||0)),max:most};
  }
  function actions(g){
    if(g.phase!=='bet')return [];
    const p=g.players[g.turn],owe=g.price-p.bet,options=[owe?'call':'check','fold'];
    const rivals=g.players.some(other=>other!==p&&!other.fold&&other.chips>0);
    if(g.noLimit?p.chips>owe&&rivals&&!p.capped:g.raises<4&&p.chips>=owe+unit(g)&&rivals)options.push('raise');
    return options;
  }
  function play(g,a){
    // A no-limit raise may come as {act:'raise',to}; a bare 'raise' is the minimum.
    let to;if(a&&typeof a==='object'){to=a.to;a=a.act;}
    if(!actions(g).includes(a))return false;
    const p=g.players[g.turn];
    if(a==='raise'&&g.noLimit){
      const r=raiseRange(g);to=Math.round(Number.isFinite(+to)?+to:r.min);
      if(to<r.min||to>r.max)return false;
      // An all-in short of a full raise does not reopen the betting: seats that have already
      // acted may only call or fold until someone makes a full raise.
      const full=to-g.price>=Math.max(10,g.lastRaise||0);
      if(full)g.lastRaise=to-g.price;
      p.aggression=(p.aggression||0)+1;p.pending=false;g.price=to;pay(p,to-p.bet);g.raises++;
      for(const other of g.players)if(other!==p&&!other.fold&&other.chips){if(full)other.capped=false;else if(!other.pending)other.capped=true;other.pending=true;}
      p.last=p.chips?'레이즈':'올인';
      advance(g,g.turn);return true;
    }
    p.pending=false;
    if(a==='fold'){p.fold=true;p.last='폴드';}
    else if(a==='raise'){p.aggression=(p.aggression||0)+1;g.price+=unit(g);pay(p,g.price-p.bet);g.raises++;for(const other of g.players)if(other!==p&&!other.fold&&other.chips)other.pending=true;p.last=p.chips?'레이즈':'올인';}
    else{pay(p,g.price-p.bet);p.last=p.chips?(a==='check'?'체크':'콜'):'올인';}
    advance(g,g.turn);return true;
  }
  function ai(g,level="Medium"){
    const legal=actions(g);
    if(level==="Easy"&&Math.random()<.5)return legal[Math.floor(Math.random()*legal.length)];
    if(level==="Hard"||level==="Hell"){
      const p=g.players[g.turn],seen=new Set([...p.cards,...g.board]);
      const pool=Array.from({length:52},(_,i)=>i).filter(c=>!seen.has(c));
      const rivals=g.players.filter(q=>q!==p&&!q.fold).length;
      let wins=0;const trials=level==="Hell"?240:48;
      for(let t=0;t<trials;t++){
        const sample=pool.slice(),take=()=>{const i=Math.floor(Math.random()*sample.length),c=sample[i];sample[i]=sample.at(-1);sample.pop();return c};
        const board=[...g.board];while(board.length<5)board.push(take());
        const own=trialScore(p.cards[0],p.cards[1],board);let best=-1,ties=0;
        for(let r=0;r<rivals;r++){const score=trialScore(take(),take(),board);best=Math.max(best,score);if(score===own)ties++}
        wins+=own<best?0:1/(ties+1);
      }
      // The seat's style moves the equity thresholds: how far above a fair share it raises,
      // how much of the pot odds it demands to call, and how often it bets a weak but live hand
      // into a small price.
      const eq=wins/trials,cost=Math.min(p.chips,g.price-p.bet),pot=g.players.reduce((n,q)=>n+q.paid,0);
      const t=edges[g.styles?.[g.turn]]||edges.basic,fair=1/(rivals+1);
      if(level==='Hell'){
        // Discount raw equity against repeated aggression. Do not price chips outside the eligible side pots.
        const eligible=g.players.reduce((s,q)=>s+Math.min(q.paid,p.paid+cost),0);
        const odds=cost/Math.max(1,eligible+cost);
        const pressure=Math.max(0,g.raises-(g.street===0?1:0));
        // Only use public raises from completed decisions in this session.
        const frequent=g.round>=5&&g.players.some(q=>q!==p&&!q.fold&&q.bet===g.price&&(q.aggression||0)>g.round*1.4);
        const adjusted=eq/(1+(1-eq)*pressure*(g.street===3?1.35:.8)*(frequent?.88:1));
        const position=g.players.filter(q=>q!==p&&q.pending&&!q.fold).length;
        // Live opponents can still fold. A player who already committed
        // their entire stack cannot be driven out of the pot by a bluff.
        const closing=position<=1&&rivals===1;
        const live=g.players.every(q=>q===p||q.fold||q.chips>0);
        // On four-seat tables an uncontested pot and a late re-raise
        // imply very different ranges. Keep inexpensive steals, but avoid
        // committing a stack to marginal equity against a second bet.
        if(g.players.length===4){
          if(cost&&pressure){
            const premium=g.street<2?0:.045;
            if(adjusted<odds*(g.noLimit?.95:.80)+premium)return 'fold';
          }
          if(!pressure&&legal.includes('raise')&&live&&eq>fair+(position<=1?-.05:.025)){
            return g.noLimit?sized(g,p,eq>.82):'raise';
          }
        }
        if(g.noLimit){
          const late=g.street>=2&&!pressure;
          const value=adjusted>fair+t.raise-(late?.11:.06)+(pressure?.12:0);
          const steal=live&&!pressure&&!cost&&position<=1&&g.street>=1&&eq<fair&&
            Math.random()<(rivals===1?.46:.1);
          if(legal.includes('raise')&&(value||steal)){
            // Size a last-position steal to the eligible pot. Don't bluff
            // a side pot when a short stack is already committed.
            if(steal&&position===0){
              const range=raiseRange(g);
              const size=5*Math.round(eligible*(g.street===3?.17:.13));
              return {act:'raise',to:Math.max(range.min,Math.min(range.max,g.price+size))};
            }
            return sized(g,p,adjusted>.76);
          }
          if(cost&&adjusted<odds*t.call*(rivals>1?.84:1))return 'fold';
          return legal[0];
        }
        const value=adjusted>fair+t.raise-(closing?.14:.1)+(pressure?.1:0);
        const steal=live&&!pressure&&position<=1&&!cost&&g.street>=1&&eq<fair&&
          Math.random()<(closing?(g.street===3?.52:.29):.08);
        if(legal.includes('raise')&&(value||steal))return 'raise';
        const draw=g.street<3&&strength(g,p)===1;
        // Multi-way limit pots before the flop pay several callers. Folding there
        // too often gave up first place in single hands without saving chips.
        const price=odds*t.call*(rivals>1?(g.street===0?.5:.78):closing?.78:1);
        if(cost&&adjusted<price*(draw?.89:1))return 'fold';
        return legal[0];
      }
      if(legal.includes("raise")&&(eq>fair+t.raise-(g.raises===0?.13:.05)||eq<fair&&eq>fair/2&&cost<=10&&Math.random()<t.bluff))return g.noLimit?sized(g,p,eq>fair+t.raise+.15):"raise";
      if(cost&&eq<t.call*cost/Math.max(1,pot+cost)*(g.noLimit?1:.63))return "fold";
      return legal[0];
    }
    if(g.styles||g.noLimit)return styled(g);
    const p=g.players[g.turn],options=actions(g),v=p.cards.map(id=>rank(id)===1?14:rank(id));
    const strong=g.board.length?evaluate([...p.cards,...g.board]).score>=15**5:v[0]===v[1]||Math.min(...v)>=10;
    if(options.includes('raise')&&Math.random()<(strong?.52:.07))return 'raise';
    if(options[0]==='call'&&!strong&&Math.random()<.23)return 'fold';return options[0];
  }
  // Seat personalities (opt-in, g.styles[seat]): tight folds weak hands and raises only strong
  // ones, loose plays almost everything, the bluffer raises weak hands too. Strength is 2 for
  // a made pair or better (a pocket pair or two broadway cards before the flop), 1 for an
  // ace, a draw or connected suited cards, else 0. A seat without a style plays 'basic', the
  // fixed-limit table's original odds.
  // Hard/Hell read the same styles as equity margins (see ai).
  const edges={basic:{raise:.22,call:1,bluff:0},tight:{raise:.18,call:1.05,bluff:0},loose:{raise:.12,call:.85,bluff:0},bluff:{raise:.15,call:1,bluff:.08}};
  const styles={basic:{raise:[.07,.07,.52],fold:[.23,.23,0]},tight:{raise:[0,.05,.6],fold:[.6,.25,0]},loose:{raise:[.08,.2,.45],fold:[.08,.03,0]},bluff:{raise:[.3,.18,.5],fold:[.18,.12,0]}};
  function strength(g,p){
    const v=p.cards.map(id=>rank(id)===1?14:rank(id)),suited=suit(p.cards[0])===suit(p.cards[1]);
    if(!g.board.length)return v[0]===v[1]||Math.min(...v)>=10?2:Math.max(...v)===14||(suited&&Math.abs(v[0]-v[1])<=2)?1:0;
    const all=[...p.cards,...g.board],made=evaluate(all).score>=15**5;
    if(made)return 2;
    const flushDraw=[0,1,2,3].some(c=>all.filter(id=>suit(id)===c).length===4),vals=new Set(all.map(id=>rank(id)===1?14:rank(id)));
    const straightDraw=[...vals].some(lo=>[0,1,2,3].every(n=>vals.has(lo+n)));
    return g.board.length<5&&(flushDraw||straightDraw)||Math.max(...v)===14?1:0;
  }
  // A no-limit raise as a share of the pot after calling: a strong hand bets half to the whole
  // pot and now and then shoves, anything else half to four fifths of it.
  function sized(g,p,strong){
    const r=raiseRange(g),pot=g.players.reduce((n,q)=>n+q.paid,0)+g.price-p.bet;
    const share=strong&&Math.random()<.15?99:strong?.5+Math.random()*.5:.5+Math.random()*.3;
    return {act:'raise',to:Math.max(r.min,Math.min(r.max,5*Math.round((g.price+pot*share)/5)))};
  }
  function styled(g){
    const p=g.players[g.turn],options=actions(g),style=styles[g.styles?.[g.turn]]||styles.basic,s=strength(g,p);
    if(options.includes('raise')&&Math.random()<style.raise[s])return g.noLimit?sized(g,p,s===2):'raise';
    // A big no-limit bet asks more of a hand: fold more often when the call is large.
    const owe=g.price-p.bet,big=g.noLimit&&owe>Math.max(30,p.chips/3)?.25:0;
    if(options[0]==='call'&&s<2&&Math.random()<style.fold[s]+big)return 'fold';
    return options[0];
  }
  return {start,deal,actions,play,ai,evaluate,streets,unit,raiseRange,styles:Object.keys(styles)};
})();
if(typeof module!=='undefined')module.exports=Poker;
