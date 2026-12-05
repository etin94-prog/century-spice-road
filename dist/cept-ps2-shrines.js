/* Korean PS2 shrine stops. The older three area events share the same draw pool.
   Culdcept II Expansion guide p.17-19 adds the oracles of six gods (73 in all). Every oracle is heard once
   before any repeats in a match, so the pool is a bag kept on the state. */
const CepterPS2Shrines=(()=>{
  const legacy=['불행','생명의 조류','금색의 힘','풍작','카드도난','적색의 힘','희망','보수','축하연','호부획득','투옥','주문해제','장벽','추수감사제','침묵',
    '숲의 결속','마력 분담','재기의 지원','대지의 조정','호부 반납','통행 감면','이질의 파동','물의 안식','길잡이의 통로'];
  const colors=['적색','청색','녹색','황색'],opposite=[1,0,3,2],rises=['분화','홍수','풍작','태풍'],falls=['열파','우기','무풍','건기'];
  // Element gods share one table; only the element (and its opposing element) changes.
  const elementGod=(name,e)=>({name,element:e,oracles:[colors[e]+'의 힘',colors[e]+'의 씨앗',colors[opposite[e]]+'의 독',colors[opposite[e]]+'의 재앙',rises[e],falls[e]]});
  const gods=[
    {name:'주신 솔티스',oracles:['주문해제','가속','균형','계시','추수감사제','축하연','주문 파기','탈출','지연','소원','방축']},
    {name:'창조의 신 암바스',oracles:['생명의 조류','신들의 은혜','희망','금색의 씨앗','금색의 힘','환영의 땅','행운','호부획득','소소한 행운','자비',
      '축제','축복','장벽','존경','주운 물건','보수','마봉벽','마력의 샘','예지','네 개의 서명']},
    {name:'파괴의 신 메도로스',oracles:['산사태','카드도난','신의 은닉','휴가','공황','공포','감세','흑색의 독','흑색의 재앙','호부 도난','사악한 힘',
      '앙화','탈력','침묵','투옥','잠','불행','마력 도난']},
    elementGod('불의 신 비스테아',0),elementGod('물의 신 이크시아',1),elementGod('땅의 신 세레니아',2),elementGod('바람의 신 테레이아',3)
  ];
  const godOf={};
  for(const god of gods)for(const name of god.oracles)godOf[name]??=god.name;
  const names=[...legacy,...gods.flatMap(god=>god.oracles).filter(name=>!legacy.includes(name))];
  // Element oracles name their target element by colour: X의 힘/씨앗/독/재앙 act on X, the rise/fall names on symbol prices.
  const elementOracles={};
  colors.forEach((color,e)=>{
    elementOracles[color+'의 힘']=['power',e];elementOracles[color+'의 씨앗']=['seed',e];
    elementOracles[color+'의 독']=['poison',e];elementOracles[color+'의 재앙']=['weaken',e];
    elementOracles[rises[e]]=['rise',e];elementOracles[falls[e]]=['fall',opposite[e]];
  });
  // 소원: the cepter picks one of seven effects.
  const wishNames={luck:'행운',balance:'균형',dispel:'주문해제',purge:'주문 파기',panic:'공황',foresight:'예지',poison:'흑색의 독'};
  const wishDetails={luck:'2라운드 동안 적 영지에 멈춰도 통행료를 내지 않습니다.',balance:'모든 셉터가 순위 × 주회 × 30G를 받습니다.',
    dispel:'모든 크리처와 영지의 저주를 해제합니다.',purge:'모든 셉터의 저주를 해제합니다.',panic:'모든 호부 가치가 10% 내려갑니다.',
    foresight:'북 위 3장 중 1장을 골라 뽑습니다.',poison:'모든 크리처에 5 피해를 줍니다.'};
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  function rules(cards,{combo,fx,draw,note,total,shortWarp,board,warp,nearest,territoryType,rank}){
    function curse(p,status){fx.clearCepter(p);p.status=status;}
    // Curses that last for the cepter's next turn (cleared by endTurn), for whole rounds, or until the cepter's next turn starts.
    function nextTurn(s,p,status){curse(p,status);p.shrineTurn=combo.turnTick(s);}
    function rounds(s,p,status,count){curse(p,status);p.statusUntil=s.round+count;}
    function ownRound(p,status){curse(p,status);p.shrineRound=status;}
    const area=s=>pick([...new Set(s.tiles.map(t=>t.area))]);
    const symbolValue=(s,p)=>p.symbols.reduce((sum,n,k)=>sum+n*s.prices[k],0);
    function prices(s,factor,allow){s.prices=s.prices.map((v,k)=>allow(k)?Math.max(1,Math.floor(v*factor)):v);}
    function creatures(s,element,action,amount){
      let count=0;
      for(const t of s.tiles){
        if(!t.unit||element!=null&&!combo.hasElement(cards[t.unit.id],element))continue;
        if(action==='harm'){if(fx.damageAmount(s,t,amount)){fx.harm(s,t,amount,null);count++;}}
        else if(action==='heal'){
          if(fx.immuneHP(t))continue;
          const hp=t.unit.hp;t.unit.hp=Math.min(fx.max(t.unit),hp+amount);if(t.unit.hp!==hp)count++;
        }else{const st=fx.strength(t.unit);t.unit.st=Math.max(0,Math.min(100,st+amount));if(t.unit.st!==st)count++;}
      }
      return count;
    }
    function balance(s){
      return s.players.map((q,seat)=>{const g=30*(q.lap+1)*rank(s,seat);q.cash+=g;return q.name+' +'+g+'G';}).join(' · ');
    }
    const purge=s=>{for(const q of s.players)fx.clearCepter(q);return '모든 셉터의 저주 해제';};
    const panic=s=>{prices(s,.9,()=>true);return '모든 호부 가치 −10%';};
    const poison=s=>'모든 크리처 '+creatures(s,null,'harm',5)+'체에 5 피해';
    function foresight(s,p){
      if(!p.book.length)return '북이 비어 있습니다';
      s.shrineForesight=true;s.phase='foresightCard';return '북 위 3장 중 1장 선택';
    }
    function jump(s,p,at,missing){
      if(at==null||at===p.pos)return missing;
      s.shrineWarp=at;return (at+1)+'번 칸으로 이동';
    }
    function oracle(s,name){
      const p=s.players[s.turn],own=s.tiles.filter(t=>t.owner===s.turn&&t.unit);
      if(elementOracles[name]){
        const [kind,e]=elementOracles[name],type=['화','수','지','풍'][e];
        switch(kind){
          case 'power':return type+' 크리처 '+creatures(s,e,'st',5)+'체 · ST +5';
          case 'seed':return type+' 크리처 '+creatures(s,e,'heal',20)+'체 · HP 최대 20 회복';
          case 'poison':return type+' 크리처 '+creatures(s,e,'harm',5)+'체에 5 피해';
          case 'weaken':return type+' 크리처 '+creatures(s,e,'st',-5)+'체 · ST −5';
          case 'rise':{
            const k=area(s)*4+e,prior=s.prices[k];s.prices[k]=Math.min(99,Math.floor(prior*1.1));
            return (1+Math.floor(k/4))+'지역 '+type+' 호부 · '+prior+' → '+s.prices[k]+'G';
          }
          case 'fall':prices(s,.9,k=>k%4===e);return '모든 지역 '+type+' 호부 가치 −10%';
        }
      }
      switch(name){
        case '가속':nextTurn(s,p,'haste');return '다음 턴 주사위 6~8';
        case '지연':nextTurn(s,p,'slow');return '다음 턴 주사위 1~3';
        case '균형':return balance(s);
        case '계시':nextTurn(s,p,'enlightenment');return '이번 턴 모든 영지에 영지 명령 가능';
        case '주문 파기':return purge(s);
        case '탈출':return jump(s,p,nearest(s,p,t=>territoryType(t.type)&&t.owner<0),'빈 영지가 없습니다.');
        case '방축':{
          const spots=s.tiles.flatMap((t,at)=>at!==p.pos&&t.type!=='성소'?[at]:[]);
          return jump(s,p,pick(spots),'날아갈 칸이 없습니다.');
        }
        case '소원':
          s.shrineChoices=Object.keys(wishNames);s.phase='shrineChoice';return '일곱 효과 중 하나를 고르세요';
        case '신들의 은혜':{
          const region=area(s);for(let e=0;e<4;e++)p.symbols[region*4+e]+=5;
          return (region+1)+'지역 모든 속성 호부 +5장';
        }
        case '금색의 씨앗':return '모든 크리처 '+creatures(s,null,'heal',20)+'체 · HP 최대 20 회복';
        case '환영의 땅':rounds(s,p,'ps2Phantom',2);return '2라운드 동안 다른 셉터가 받는 통행료의 20% 획득';
        case '행운':nextTurn(s,p,'goodluck');return '다음 이동에서 적 영지 통행료 면제';
        case '소소한 행운':p.cash+=200;return '+200G';
        case '자비':{const g=rank(s,s.turn)*100;p.cash+=g;return rank(s,s.turn)+'위 · +'+g+'G';}
        case '축제':{const g=Math.floor(symbolValue(s,p)/10);p.cash+=g;return '보유 호부 가치의 10% · +'+g+'G';}
        case '축복':{
          const g=s.players.reduce((sum,q)=>{if(q===p)return sum;const n=Math.floor(Math.max(0,q.cash)/10);q.cash-=n;return sum+n;},0);
          p.cash+=g;return '모든 셉터에게서 마력 10% · +'+g+'G';
        }
        case '존경':fx.clearCepter(p);p.sagaFeast=true;return '다음 성 도착 때 주회 보너스 +50%';
        case '주운 물건':p.cash+=50;return '+50G';
        case '마봉벽':rounds(s,p,'barrier',2);return '2라운드 동안 스펠과 영지 능력의 대상이 되지 않음';
        case '마력의 샘':rounds(s,p,'sagaDeduction',2);return '2라운드 동안 크리처·아이템 사용 마력이 평소의 30%';
        case '예지':return foresight(s,p);
        case '네 개의 서명':{const m=board(s);p.flags=(m.checkpoints||m.forts).slice();return '모든 요새를 통과한 것으로 처리';}
        case '산사태':{
          const targets=s.tiles.filter(t=>t.unit&&t.level===4);
          for(const t of targets)fx.harm(s,t,10,null);
          return '레벨 4 영지 크리처 '+targets.length+'체에 10 피해';
        }
        case '신의 은닉':{
          const q=pick(s.players),indices=q.hand.flatMap((id,i)=>cards[id].kind==='creature'?[i]:[]);
          if(!indices.length)return q.name+' · 대상 없음';
          const [id]=q.hand.splice(pick(indices),1);return q.name+' · '+cards[id].name+' 분실';
        }
        case '휴가':
          for(const t of own){combo.clear(t.unit);t.unit.enchant='paralysis';t.unit.expires=s.round+1;}
          return '1라운드 동안 내 크리처 '+own.length+'체 마비';
        case '공황':return panic(s);
        case '공포':rounds(s,p,'silence',2);return '다음 라운드 크리처 소환 불가';
        case '감세':ownRound(p,'sagaTollDown');return '1라운드 동안 내 영지 통행료 −30%';
        case '흑색의 독':return poison(s);
        case '흑색의 재앙':return '모든 크리처 '+creatures(s,null,'st',-5)+'체 · ST −5';
        case '호부 도난':{
          const q=pick(s.players),held=q.symbols.flatMap((n,k)=>n>0?[k]:[]);
          if(!held.length)return q.name+' · 대상 없음';
          const k=pick(held),loss=Math.min(q.symbols[k],2+Math.floor(Math.random()*9));q.symbols[k]-=loss;
          return q.name+' · '+(1+Math.floor(k/4))+'지역 '+['화','수','지','풍'][k%4]+' 호부 −'+loss+'장';
        }
        case '사악한 힘':rounds(s,p,'sagaBreak',2);return '2라운드 동안 아이템 카드 사용 불가';
        case '앙화':{
          const targets=s.tiles.filter(t=>t.unit&&typeof t.type==='number'&&!combo.matchesTerrain(cards[t.unit.id],t.type));
          for(const t of targets)fx.harm(s,t,Math.floor(t.unit.hp/2),null);
          return '토지와 속성이 다른 크리처 '+targets.length+'체 · HP 1/2';
        }
        case '탈력':rounds(s,p,'ps2Inflation',2);return '2라운드 동안 크리처·아이템 사용 마력 +20%';
        case '잠':ownRound(p,'blackout');return '1라운드 동안 내 영지 통행료 없음';
        case '마력 도난':{
          const q=pick(s.players),loss=Math.min(10+Math.floor(Math.random()*51),Math.max(0,q.cash));q.cash-=loss;
          return q.name+' · −'+loss+'G';
        }
      }
      return '';
    }
    function announce(s,name,detail){
      s.shrineNotice='사당 · '+(godOf[name]?godOf[name]+' · ':'')+name+(detail?' · '+detail:'');note(s,s.shrineNotice);
    }
    function after(s){
      const p=s.players[s.turn];
      if(s.shrineWarp!=null){const at=s.shrineWarp;delete s.shrineWarp;warp(s,at);return;}
      if(s.phase==='land'&&p.hand.length>6){s.discardReturn='land';s.phase='discard';}
    }
    function arrive(s){
      const bag=s.ps2Oracles?.length?s.ps2Oracles:Array.from({length:names.length+3},(_,i)=>i);
      const roll=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
      s.ps2Oracles=bag;
      // Let the shared engine resolve its original area-damage and healing events.
      if(roll>=names.length)return roll-names.length;
      const name=names[roll],p=s.players[s.turn],lands=s.tiles.filter(t=>t.unit);
      if(roll>=legacy.length){announce(s,name,oracle(s,name));after(s);return null;}
      const area=()=>pick([...new Set(s.tiles.map(t=>t.area))]);
      let detail='';
      switch(name){
        case '불행':
          curse(p,'ps2Misfortune');p.shrineTurn=combo.turnTick(s);
          detail='다음 이동에서 적에게 낼 통행료 +30%';break;
        case '생명의 조류':{
          const region=area(),own=lands.filter(t=>t.area===region&&t.owner===s.turn&&!fx.immuneHP(t));
          for(const t of own)t.unit.hp=fx.max(t.unit);
          detail=(region+1)+'지역 · 내 크리처 '+own.length+'체 HP 전부 회복';break;
        }
        case '풍작':{
          const k=area()*4+2,prior=s.prices[k];s.prices[k]=Math.min(99,Math.floor(prior*1.1));
          detail=(1+Math.floor(k/4))+'지역 지 호부 · '+prior+' → '+s.prices[k]+'G';break;
        }
        case '카드도난':{
          const q=pick(s.players),indices=q.hand.flatMap((id,i)=>cards[id].kind==='creature'?[]:[i]);
          detail=q.name+' · 대상 없음';
          if(indices.length){const [id]=q.hand.splice(pick(indices),1);detail=q.name+' · '+cards[id].name+' 분실';}
          break;
        }
        case '금색의 힘':case '적색의 힘':{
          const targets=name==='금색의 힘'?lands:lands.filter(t=>combo.hasElement(cards[t.unit.id],0));
          for(const t of targets)t.unit.st=fx.strength(t.unit)+5;
          detail=(name==='금색의 힘'?'모든':'불')+' 크리처 '+targets.length+'체 · ST +5';break;
        }
        case '희망':{
          const before=p.hand.length;draw(p,s);draw(p,s);detail='북에서 '+(p.hand.length-before)+'장 뽑음';break;
        }
        case '보수':{
          const reward=(p.lap+1)*50;p.cash+=reward;detail=(p.lap+1)+'주째 · +'+reward+'G';break;
        }
        case '축하연':for(const q of s.players)q.cash+=100;detail='모든 셉터 +100G';break;
        case '호부획득':{
          const k=area()*4+pick([0,1,2,3]);p.symbols[k]+=10;
          detail=(1+Math.floor(k/4))+'지역 '+['화','수','지','풍'][k%4]+' 호부 +10장';break;
        }
        case '투옥':{
          // A release needs another cepter who can still roll. Reuse a detained target if only one roller remains.
          const free=s.players.filter(q=>q.status!=='ps2Prison');
          const q=pick(free.length===1?s.players.filter(q=>q.status==='ps2Prison'):s.players);
          curse(q,'ps2Prison');detail=q.name+' · 다른 셉터가 짝수를 굴릴 때까지 행동 불가';break;
        }
        case '주문해제':
          for(const t of s.tiles){delete t.enchant;if(t.unit)combo.clear(t.unit);}
          detail='모든 영지·크리처의 저주 해제';break;
        case '장벽':
          curse(p,'ps2Wall');detail='한 라운드 동안 내 영지 통행료 +30%';break;
        case '추수감사제':{
          const gains=s.players.map((q,i)=>{const g=lands.filter(t=>t.owner===i).length*20;q.cash+=g;return q.name+' +'+g+'G';});
          detail=gains.join(' · ');break;
        }
        case '숲의 결속':{
          const allies=lands.filter(t=>t.owner===s.turn&&combo.hasElement(cards[t.unit.id],2));
          for(const t of allies)t.unit.st=fx.strength(t.unit)+10;
          detail='내 땅 속성 크리처 '+allies.length+'체 · ST +10';break;
        }
        case '마력 분담':{
          const rivals=s.players.filter((q,seat)=>!combo.allied(s,s.turn,seat)&&q.cash>0);
          const rival=rivals.reduce((richest,q)=>!richest||q.cash>richest.cash?q:richest,null);
          if(!rival){detail='대상 없음';break;}
          const amount=Math.min(100,Math.floor(rival.cash*.2));
          rival.cash-=amount;p.cash+=amount;detail=rival.name+'에게서 '+amount+'G 획득';break;
        }
        case '재기의 지원':{
          const ownTotal=total(s,s.turn),ahead=new Set();
          for(const [seat] of s.players.entries()){
            if(!combo.allied(s,s.turn,seat)&&total(s,seat)>ownTotal)ahead.add(s.teams?.[seat]??seat);
          }
          const amount=ahead.size*75;
          p.cash+=amount;detail='앞선 상대 수에 따라 '+amount+'G 획득';break;
        }
        case '대지의 조정':{
          const region=area(),k=region*4+2,prior=s.prices[k];
          s.prices[k]=Math.max(1,Math.floor(prior*.9));
          detail=(region+1)+'지역 지 호부 · '+prior+' → '+s.prices[k]+'G';break;
        }
        case '호부 반납':{
          const count=Math.max(...p.symbols),k=p.symbols.indexOf(count),loss=Math.min(count,5);
          p.symbols[k]-=loss;detail='가장 많은 종류의 내 호부 '+loss+'장 반납';break;
        }
        case '통행 감면':
          curse(p,'ps2Relief');p.shrineTurn=combo.turnTick(s);
          detail='다음 이동에서 적에게 낼 통행료 −25%';break;
        case '이질의 파동':{
          const region=area(),targets=lands.filter(t=>t.area===region&&typeof t.type==='number'&&!combo.matchesTerrain(cards[t.unit.id],t.type));
          for(const t of targets)fx.harm(s,t,10);
          detail=(region+1)+'지역 · 토지와 속성이 다른 크리처 '+targets.length+'체에 10 피해';break;
        }
        case '물의 안식':{
          const targets=lands.filter(t=>combo.hasElement(cards[t.unit.id],1)&&!fx.immuneHP(t));
          for(const t of targets)t.unit.hp=Math.min(fx.max(t.unit),t.unit.hp+15);
          detail='물 크리처 '+targets.length+'체 · HP 최대 15 회복';break;
        }
        case '길잡이의 통로':{
          const destination=shortWarp(s);
          detail=destination==null?'세 칸 안에 빈 영지가 없습니다.':(destination+1)+'번 빈 영지로 이동';
          break;
        }
        case '침묵':
          curse(p,'silence');p.shrineTurn=combo.turnTick(s);detail='두 라운드 동안 크리처 카드 사용 불가';break;
      }
      s.shrineNotice='사당 · '+(godOf[name]?godOf[name]+' · ':'')+name+' · '+detail;note(s,s.shrineNotice);
      if(p.hand.length>6){s.discardReturn='land';s.phase='discard';}
      return null;
    }
    function choose(s,key){
      const p=s.players[s.turn];
      delete s.shrineChoices;s.phase='land';
      let detail;
      switch(key){
        case 'luck':rounds(s,p,'goodluck',2);detail='2라운드 동안 적 영지 통행료 면제';break;
        case 'balance':detail=balance(s);break;
        case 'dispel':
          for(const t of s.tiles){delete t.enchant;if(t.unit)combo.clear(t.unit);}
          detail='모든 영지·크리처의 저주 해제';break;
        case 'purge':detail=purge(s);break;
        case 'panic':detail=panic(s);break;
        case 'foresight':detail=foresight(s,p);break;
        case 'poison':detail=poison(s);break;
      }
      s.shrineNotice='사당 · 주신 솔티스 · 소원 · '+wishNames[key]+' · '+detail;note(s,s.shrineNotice);after(s);
    }
    function score(s,key){
      const p=s.players[s.turn],seat=s.turn;
      switch(key){
        case 'luck':return 25;
        case 'balance':return 30*(p.lap+1)*rank(s,seat)/10;
        case 'foresight':return p.book.length?15:-5;
        case 'purge':return ['ps2Misfortune','silence','sagaBreak','ps2Inflation','blackout','sagaTollDown'].includes(p.status)?12:-2;
        case 'panic':return -Math.floor(symbolValue(s,p)/50);
        case 'poison':{
          const mine=s.tiles.filter(t=>t.unit&&t.owner===seat).length,theirs=s.tiles.filter(t=>t.unit&&t.owner>=0&&t.owner!==seat).length;
          return (theirs-mine)*2;
        }
        default:return 0;
      }
    }
    function afterRoll(s,total){
      if(total<=0||total%2)return;
      for(const [seat,q] of s.players.entries())if(seat!==s.turn&&q.status==='ps2Prison'){
        fx.clearCepter(q);note(s,q.name+' · 짝수 주사위로 투옥 해제');
      }
    }
    function startTurn(s){
      const p=s.players[s.turn];
      if(p.status==='ps2Wall'||p.shrineRound&&p.status===p.shrineRound)fx.clearCepter(p);
      delete p.shrineRound;
    }
    function tollPaid(s,amount,owner){
      if(amount<=0)return;
      for(const [seat,q] of s.players.entries())if(seat!==owner&&q.status==='ps2Phantom'){
        const gain=Math.floor(amount/5);q.cash+=gain;note(s,q.name+' · 환영의 땅 +'+gain+'G');
      }
    }
    function endTurn(s){
      const p=s.players[s.turn],elapsed=combo.turnTick(s)-p.shrineTurn;
      if(p.status==='enlightenment'&&elapsed>=0)fx.clearCepter(p);
      if(['ps2Misfortune','ps2Relief','goodluck','haste','slow'].includes(p.status)&&elapsed>0||p.status==='silence'&&elapsed>=2*s.players.length)fx.clearCepter(p);
    }
    return {arrive,choose,score,after,afterRoll,startTurn,tollPaid,endTurn,wishNames,wishDetails};
  }
  return {names,legacy,gods,godOf,wishNames,wishDetails,rules};
})();
if(typeof module!=='undefined')module.exports=CepterPS2Shrines;
