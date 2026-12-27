'use strict';
const Blackjack=(()=>{
  const rank=id=>id%13;
  const pip=id=>Math.min(rank(id)+1,10);
  function score(cards){
    let total=cards.reduce((n,id)=>n+pip(id),0);
    const soft=cards.some(id=>rank(id)===0)&&total+10<=21;
    return {total:total+(soft?10:0),soft};
  }
  const shoeSize=6*52, defaultCut=64, cutChoices=[64,52,78];
  const cutOf=value=>cutChoices.includes(value)?value:defaultCut;
  const remainingToCut=g=>Math.max(0,g.shoe.length-cutOf(g.cut));
  const needsShuffle=g=>remainingToCut(g)===0;
  function shuffle(){
    const cards=Array.from({length:shoeSize},(_,i)=>i%52);
    for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
    return cards;
  }
  // limit 0 is an open-ended table: nobody is ranked and broke AI seats buy back in.
  function table(count=1,chips=500,limit=5){return {bots:Array.from({length:count-1},()=>({chips:500,hand:null})),phase:'bet',chips,base:chips,limit,stake:10,round:0,shoe:[],cut:defaultCut,shuffleCount:0,runningCount:0,holeDown:false,hands:[],dealer:[],index:0,insurance:0,net:0};}
  // Hi-Lo tag of one card: 2-6 is +1, 10s and aces are -1.
  const hiLo=id=>{const p=pip(id);return p>=2&&p<=6?1:p===1||p===10?-1:0;};
  const countCard=(g,id)=>{g.runningCount=(g.runningCount||0)+hiLo(id);};
  // The dealer's hole card joins the count only once it is turned over.
  function revealHole(g){
    if(!g.holeDown)return;
    g.holeDown=false;
    if(g.dealer.length>1)countCard(g,g.dealer[1]);
  }
  function drawCard(g,faceDown=false){
    if(!g.shoe.length){
      // A long round can reach the end of the shoe. Only cards from previous hands may re-enter play.
      const inUse=g.dealer.concat(...g.hands.map(h=>h.cards),...g.bots.map(bot=>bot.hand?.cards||[]));
      const counts=Array(52).fill(0);
      for(const id of inUse)counts[id]++;
      g.shoe=shuffle().filter(id=>{
        if(!counts[id])return true;
        counts[id]--;
        return false;
      });
      g.shuffleCount=(g.shuffleCount||0)+1;
      // Fresh shoe, fresh count: only the face-up cards still on the table are known to be out of it.
      g.runningCount=0;
      inUse.forEach((id,i)=>{if(!(g.holeDown&&i===1))countCard(g,id);});
    }
    const id=g.shoe.pop();
    if(!faceDown)countCard(g,id);
    return id;
  }
  function deal(g,nextCut=g.cut,level='Medium'){
    if(g.phase!=='bet'||!Number.isInteger(g.stake)||g.stake<2||g.stake%2||g.stake>g.chips)return false;
    if(needsShuffle(g)){
      g.shoe=shuffle();
      g.cut=cutOf(nextCut);
      g.shuffleCount=(g.shuffleCount||0)+1;
      g.runningCount=0;
    }
    g.holeDown=false;
    g.round++;g.before=g.chips;g.chips-=g.stake;g.index=0;g.insurance=0;
    const cards=[];g.hands=[{cards,bet:g.stake}];g.dealer=[];
    for(const bot of g.bots){
      if(!g.limit&&bot.chips<2)bot.chips=500;
      // Size from the visible count before dealing. Ease off on a negative
      // shoe and protect a lead late in a fixed-length session.
      const count=(g.runningCount||0)/Math.max(1,g.shoe.length/52);
      const lead=g.limit&&g.limit-g.round<3&&bot.chips>500;
      const stake=level!=='Hell'?10:lead?4:count>=3?20:count>=2?14:count< -1?6:10;
      const bet=Math.min(stake,bot.chips);
      bot.hand=bet>=2?{cards:[],bet}:null;
      if(bot.hand)bot.chips-=bet;
    }
    for(let i=0;i<2;i++){
      cards.push(drawCard(g));for(const bot of g.bots)if(bot.hand)bot.hand.cards.push(drawCard(g));
      g.dealer.push(drawCard(g,i===1));
    }
    g.holeDown=true;
    g.phase=rank(g.dealer[0])===0?'insurance':'play';
    if(g.phase==='play')peek(g);return true;
  }
  function peek(g){
    if(score(g.dealer).total===21)settle(g);
    else if(score(g.hands[0].cards).total===21)finishHand(g);
    else g.phase='play';
  }
  function settle(g){
    revealHole(g);
    const dealer=score(g.dealer).total,natural=dealer===21&&g.dealer.length===2;
    const seats=[{hands:g.hands,owner:g},...g.bots.filter(b=>b.hand).map(b=>({hands:[b.hand],owner:b}))];
    for(const {hands,owner} of seats)for(const h of hands){
      if(h.surrendered)continue;
      const v=score(h.cards).total,bj=hands.length===1&&v===21&&h.cards.length===2;
      let factor=0;
      if(v>21)h.result='버스트';
      else if(natural&&!bj)h.result='딜러 블랙잭';
      else if(bj&&!natural){h.result='블랙잭';factor=2.5;}
      else if(v===dealer){h.result='무승부';factor=1;}
      else if(dealer>21||v>dealer){h.result='승리';factor=2;}
      else h.result='패배';
      owner.chips+=h.bet*factor;
    }
    if(natural)g.chips+=3*g.insurance;
    g.net=g.chips-g.before;g.phase='result';
  }
  function actions(g){
    if(g.phase==='insurance')return g.chips>=g.stake/2?['decline','insure']:['decline'];
    if(g.phase!=='play')return [];
    const h=g.hands[g.index],options=['hit','stand'];
    if(h.cards.length===2&&g.chips>=h.bet){
      options.push('double');
      if(g.hands.length<4&&pip(h.cards[0])===pip(h.cards[1]))options.push('split');
    }
    // Late surrender is an opt-in table rule (g.surrender): first two cards of an unsplit hand.
    if(g.surrender&&g.hands.length===1&&h.cards.length===2)options.push('surrender');
    return options;
  }
  function finishHand(g){
    if(g.index+1<g.hands.length){
      g.index++;const h=g.hands[g.index];
      if(h.cards.length===1)h.cards.push(drawCard(g));
      if(h.splitAce||score(h.cards).total>=21)finishHand(g);
    }else {g.botIndex=0;g.phase=g.bots.length?'bots':'dealer';}
  }
  function play(g,action){
    if(!actions(g).includes(action))return false;
    const h=g.hands[g.index];
    if(g.phase==='insurance'){
      if(action==='insure'){g.insurance=g.stake/2;g.chips-=g.insurance;}
      peek(g);
    }else if(action==='surrender'){
      g.chips+=h.bet/2;h.surrendered=true;h.result='서렌더';finishHand(g);
    }else if(action==='split'){
      const ace=rank(h.cards[0])===0;
      g.chips-=h.bet;g.hands.splice(g.index+1,0,{cards:[h.cards.pop()],bet:h.bet,splitAce:ace});
      h.cards.push(drawCard(g));h.splitAce=ace;
      if(ace||score(h.cards).total===21)finishHand(g);
    }else{
      if(action==='double'){g.chips-=h.bet;h.bet*=2;}
      if(action!=='stand')h.cards.push(drawCard(g));
      if(action!=='hit'||score(h.cards).total>=21)finishHand(g);
    }
    return true;
  }
  function dealerStep(g,level="Medium"){
    if(g.phase==='bots'){
      const bot=g.bots[g.botIndex],h=bot.hand;
      let hit=false;
      if(h){
        const {total,soft}=score(h.cards),up=pip(g.dealer[0])||10;
        if(level==='Hell'&&h.cards.length===2&&bot.chips>=h.bet&&up!==1){
          const double=soft
            ? total>=13&&total<=18&&up<=6&&up>=(total>=17?3:total>=15?4:5)
            : total===11||total===10&&up<=9||total===9&&up>=3&&up<=6;
          if(double||total===10&&!soft&&up===10&&(g.runningCount||0)>=4*Math.max(1,g.shoe.length/52)){
            bot.chips-=h.bet;h.bet*=2;h.cards.push(drawCard(g));g.botIndex++;
            if(g.botIndex===g.bots.length)g.phase='dealer';
            return;
          }
        }
        hit=total<17;
        if(level==="Easy")hit=total<12||(total<19&&Math.random()<.45);
        if(level==="Hard"||level==="Hell"){
          hit=soft?(total<=17||(total===18&&(up>=9||up===1))):total<=11||(total===12?(up<4||up>6):total<17&&(up===1||up>=7));
          if(level==="Hell"&&!soft&&total>=12&&total<=16){
            // Hi-Lo true count: every card exposed since the last shuffle, per deck left in the shoe.
            const count=(g.runningCount||0)/Math.max(1,g.shoe.length/52);
            if(total===16&&up===10)hit=count<0;
            if(total===15&&up===10)hit=count<4;
            // Count deviations use exposed cards only; the dealer still follows the table rule.
            if(total===16&&up===9)hit=count<5;
            if(total===16&&up===1)hit=count<8;
            if(total===15&&up===9)hit=count<8;
            if(total===13&&up===2)hit=count< -1;
            if(total===13&&up===3)hit=count< -2;
            if(total===12&&up>=2&&up<=6)hit=count<[3,2,0,-2,-1][up-2];
          }
        }
      }
      if(h&&hit)h.cards.push(drawCard(g));
      else g.botIndex++;
      if(g.botIndex===g.bots.length)g.phase='dealer';
      return;
    }
    if(g.phase!=='dealer')return;
    revealHole(g);
    if([...g.hands,...g.bots.filter(b=>b.hand).map(b=>b.hand)].some(h=>!h.surrendered&&score(h.cards).total<=21 && !(h.cards.length===2&&score(h.cards).total===21&&(g.hands.length===1||!g.hands.includes(h))))&&score(g.dealer).total<17)g.dealer.push(drawCard(g));
    else settle(g);
  }
  const over=g=>g.limit>0&&g.round>=g.limit;
  // Winnings since the table opened: seats are ranked by these, not by bankroll.
  const gains=g=>[g.chips-g.base,...g.bots.map(bot=>bot.chips-500)];
  // Friend tables share one shoe and dealer. Stakes belong to the room,
  // never the solo wallet. Each seat uses the local split and hit rules.
  function shared(s,a){
    const g=s.g,n=s.n;
    if(g.phase==='bet'){
      const i=s.bets.length;
      if(!g.seats)g.seats=Array.from({length:n},()=>({chips:500}));
      if(!Number.isInteger(a)||a<2||a%2||a>g.seats[i].chips)return false;
      s.bets.push(a);
      if(skipBroke(s)<n)return true;
      if(needsShuffle(g)){g.shoe=shuffle();g.runningCount=0;g.shuffleCount++}
      g.round++;g.dealer=[];g.bots=[];g.holeDown=false;
      g.seats.forEach((p,j)=>{
        p.before=p.chips;p.stake=s.bets[j];p.chips-=p.stake;p.insurance=0;
        p.hands=p.stake?[{cards:[],bet:p.stake}]:[];
      });
      for(let k=0;k<2;k++){
        for(const p of g.seats)p.hands[0]?.cards.push(drawCard(g));
        g.dealer.push(drawCard(g,k===1));
      }
      g.holeDown=true;g.active=seated(g,0);
      g.phase=pip(g.dealer[0])===1?'insurance':'peek';
    }else if(g.phase==='insurance'){
      const p=g.seats[g.active];
      if(a==='insure'&&p.chips>=p.stake/2){p.insurance=p.stake/2;p.chips-=p.insurance}
      else if(a!=='decline')return false;
      g.active=seated(g,g.active+1);
      if(g.active<n)return true;
      g.active=0;g.phase='peek';
    }else{
      if(g.phase!=='play'||!play(g,a))return false;
      Object.assign(g.seats[g.active],{chips:g.chips,hands:g.hands});
      if(g.phase==='play')return true;
      g.active++;
    }
    const natural=score(g.dealer).total===21;
    while(!natural&&g.active<n){
      const p=g.seats[g.active];
      if(p.hands.length&&score(p.hands[0].cards).total<21){
        Object.assign(g,p,{phase:'play',index:0});return true;
      }
      g.active++;
    }
    revealHole(g);
    if(g.seats.some(p=>p.hands.some(h=>score(h.cards).total<=21)))
      while(score(g.dealer).total<17)g.dealer.push(drawCard(g));
    for(const p of g.seats){
      const result={...p,bots:[],dealer:g.dealer};
      settle(result);p.chips=result.chips;
    }
    g.phase='result';
    if(!s.hold&&g.round<5&&g.seats.every(p=>p.chips>=2)){g.phase='bet';s.bets=[]}
    return true;
  }
  // Playing on until the chips are gone (hold.rounds 0): a seat that cannot bet any more sits the round out.
  const seated=(g,i)=>{while(i<g.seats.length&&!g.seats[i].hands.length)i++;return i;};
  function skipBroke(s){
    while(s.hold?.rounds===0&&s.bets.length<s.n&&s.g.seats&&s.g.seats[s.bets.length].chips<2)s.bets.push(0);
    return s.bets.length;
  }
  function sharedAI(s,level){
    const g=s.g;
    if(g.phase==='bet'){
      const p=g.seats?.[s.bets.length],count=g.runningCount/Math.max(1,g.shoe.length/52);
      return Math.min(2*Math.floor((p?.chips??500)/2),level==='Hell'&&count>=2?20:10);
    }
    if(g.phase==='insurance')return 'decline';
    const {total,soft}=score(g.hands[g.index].cards),up=pip(g.dealer[0]);
    if(level==='Easy')return total<13||total<18&&Math.random()<.4?'hit':'stand';
    if(level==='Medium')return total<17?'hit':'stand';
    if(level==='Hell'){
      const legal=actions(g),v=pip(g.hands[g.index].cards[0]);
      if(legal.includes('split')&&(v===1||v===8))return 'split';
      if(legal.includes('double')&&!soft&&up!==1&&(total===11||total===10&&up<10))return 'double';
    }
    return (soft?total<=17||total===18&&(up>=9||up===1):total<=11||total===12&&(up<4||up>6)||total<17&&(up===1||up>=7))?'hit':'stand';
  }
  return {shared,skipBroke,sharedAI,table,over,gains,score,rank,pip,deal,actions,play,dealerStep,shoeSize,defaultCut,cutChoices,cutOf,remainingToCut};
})();
if(typeof module!=='undefined')module.exports=Blackjack;
