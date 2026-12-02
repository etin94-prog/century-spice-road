const NewWorld = (() => {
  const titles = ['꺼진 등대','밀물의 봉인','재가 된 정원','바람의 고개','유리 수로','잿빛 관문','쌍둥이 숲','먼바다 교역로','돌아오는 폭풍','균열의 시장','침묵의 성채','네 봉화','마지막 해협','새벽의 왕좌'];
  const stories = [
    '등대가 꺼진 밤, 첫 봉화를 찾아 항구를 한 바퀴 돈다. 작은 영지부터 연결하자.',
    '물이 빠진 여울에서 봉인의 조각이 드러났다. 물 영지를 지킬 수비대를 준비하자.',
    '불탄 정원 아래 뿌리가 살아 있다. 땅 영지를 이어 복구 자금을 모으자.',
    '전령이 고개 너머로 사라졌다. 바람길의 지름길을 선점하자.',
    '수로를 점거한 두 길드가 통행료를 요구한다. 요새와 귀환로를 함께 살피자.',
    '닫힌 관문을 열려면 화염 지대에서 버텨야 한다. 침략 장비를 비축하자.',
    '두 숲의 수호자가 서로 다른 길을 가리킨다. 중앙 교차로에서 진로를 바꾸자.',
    '봉화 연료를 실은 상선이 떠난다. 신전에서 호부와 현금의 비율을 조절하자.',
    '폭풍이 돌아와 항로가 갈라졌다. 방어하기 힘든 영지는 우회하자.',
    '균열을 건너온 세 상단이 마지막 시장에 모였다. 상대의 투자 속도를 읽자.',
    '침묵의 성채가 연쇄 영지에 둘러싸였다. 핵심 수비대를 무너뜨리자.',
    '네 봉화를 동시에 밝힐 때다. 여러 속성의 영지를 돌아볼 경로를 확보하자.',
    '마지막 해협에서 경쟁 함대가 길을 막는다. 귀환 직전까지 이동 주문을 남기자.',
    '모든 항로가 새벽의 왕좌로 이어진다. 세 경쟁자를 넘어 등대 군도를 다시 연결하자.'
  ];
  const affinities=[0,1,2,3,1,0,2,1,3,0,2,3,1,0];
  const difficulties=['쉬움','중간','어려움','헬'];
  function runId(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');}
  // Raised whenever a chart's shape changes: a match saved on an older chart cannot be laid on the new one.
  const chartRevision=2;
  // The fourteen charts, drawn by hand, one shape and one device to a chapter. Lands that touch are linked.
  //   C castle · N, S the two forts · # a land (its element follows the chapter) · 0-3 a land of that element
  //   T temple · F fortune-teller · A/a and B/b a pair of warp circles (stopping on one carries to the other)
  const charts=[
    ['C###N','#...#','#...#','#...#','####S'],                                             // 1 a plain ring
    ['C###N','#...#','#111#','#...#','#...#','####S'],                                     // 2 the shoal across the middle
    ['C#####N','#..2..#','#..2..#','S######'],                                             // 3 the root path between two gardens
    ['C#A####N','#......#','S###a###'],                                                    // 4 the wind road over the pass
    ['C##1#N','#..1.#','#..1.#','111T1#','#..1.#','S##1##'],                               // 5 crossing canals and the temple
    ['C###.###N','#..#.#..#','#..#0#..#','#..#.#..#','####.###S'],                         // 6 two wards and the one gate
    ['N##...##F','#.#...#.#','#.##C##.#','#.#...#.#','F##...##S'],                         // 7 twin woods around the crossroads
    ['C###A###N','#.......#','#.......#','T.......#','#.......#','S###a####'],             // 8 the long trade ring and its sea lane
    ['C#####N','#..#..#','#.###.#','#.#.#.#','#.###.#','#..#..#','S######'],               // 9 the eye of the storm
    ['C###F###N','#...#...#','####T####','#...#...#','S###F####'],                         // 10 the market at the crossing
    ['C##2##2#N','#..2..2.#','#..2..2.#','S##2##2##'],                                     // 11 the keep's two walls
    ['N00.111','0.0.1.1','000F111','...C...','222T333','2.2.3.3','222.33S'],               // 12 four beacons, one element each
    ['C######N','#......#','########','..1..1..','########','#......#','S#######'],        // 13 two shores and two crossings
    ['C###A###N','#...#...#','#...F...#','####T####','#...#...#','S###a####']              // 14 every road to the throne
  ];
  const devices=['한 바퀴 도는 고리','물 여울 · 4라운드마다 밀물이 들어 여울 영지 소유자에게 80G','두 정원 사이의 뿌리길','바람길 전송진 · 6라운드마다 돌풍이 불어 모두 방향을 바꿈','십자 수로와 가운데 신전','두 구역을 잇는 관문 한 칸','성을 가운데 둔 두 숲과 점술관','먼 길을 잇는 뱃길 전송진과 신전','바깥 고리 안의 폭풍의 눈','교차로 한가운데의 신전과 점술관','땅 속성 성벽 두 줄','속성이 하나씩인 네 고리','두 해안을 잇는 물길 두 곳','신전·점술관·전송진이 모인 왕좌길'];
  // Where the road is long for its lands, the goal is nearer, so a match still ends by its goal and not by the round limit.
  const goalShift={3:-350,12:-500};
  const marks={C:'성',N:'북쪽 요새',S:'남쪽 요새',T:'신전',F:'점술관',A:'전송진',a:'전송진',B:'전송진',b:'전송진'};
  function board(index, edition){
    const chart=charts[index],h=chart.length,w=chart[0].length,cells=new Map();
    chart.forEach((line,r)=>[...line].forEach((mark,c)=>{if(mark!=='.')cells.set((r+1)+','+(c+1),mark);}));
    // Lands are numbered along the road from the castle, clockwise first, so a number tells how far a land is.
    const start=[...cells].find(([,mark])=>mark==='C')[0],position=[],seen=new Set(),stack=[start];
    while(stack.length){
      const at=stack.pop();if(seen.has(at))continue;seen.add(at);
      const [r,c]=at.split(',').map(Number);position.push([r,c]);
      for(const [dr,dc] of [[-1,0],[0,-1],[1,0],[0,1]]){const next=(r+dr)+','+(c+dc);if(cells.has(next)&&!seen.has(next))stack.push(next);}
    }
    const links=position.map(([y,x])=>position.flatMap(([r,c],j)=>Math.abs(y-r)+Math.abs(x-c)===1?[j]:[]));
    const element=affinities[index],transit={},pairs={};
    const types=position.map(([r,c],i)=>{
      const mark=cells.get(r+','+c);
      if(/[AaBb]/.test(mark)){const key=mark.toLowerCase();if(pairs[key]==null)pairs[key]=i;else{transit[i]=pairs[key];transit[pairs[key]]=i;}}
      return marks[mark]||(mark==='#'?(i%5===4?element:(i+index)%4):Number(mark));
    });
    const forts=[types.indexOf('북쪽 요새'),types.indexOf('남쪽 요새')];
    const checkpoints=edition==='revolt'?[0,...forts]:forts;
    // The shoal of chapter 2: the lands of the chord across the middle.
    const shoal=index===1?position.flatMap(([r,c],i)=>r===3&&c>1&&c<w?[i]:[]):null;
    return {name:titles[index],device:devices[index],...(shoal?{shoal}:{}),graph:true,position,links,types,rows:h,cols:w,areas:types.map(()=>0),areaCount:1,
      ...(Object.keys(transit).length?{transit}:{}),
      forts,checkpoints,castles:[0],gates:Object.fromEntries(checkpoints.map(id=>[id,id])),gateNames:{0:'시작 게이트',[forts[0]]:'북쪽 게이트',[forts[1]]:'남쪽 게이트'},
      base:80+Math.floor(index/4)*10,die:6+Math.floor(index/5),bonus:200,startCash:300,storyGoal:3000+250*index+(goalShift[index]||0)};
  }
  // The round limit of a chapter: thirty for the three short duels, forty from the wind pass on.
  function rounds(stage){return stage<3?30:40;}
  function install(engine){titles.forEach((_,i)=>{engine.maps['new-'+(i+1)]=board(i,engine.edition);});}
  function rank(book,map){
    const total=book.counts.reduce((a,b)=>a+b,0);
    const terrain=map.types.filter(Number.isInteger);
    const affinity=terrain.reduce((sum,t)=>sum+book.elements[t],0)/terrain.length;
    const [units,gear,spells]=book.counts;
    return 4*affinity/total+Math.min(units/total,.46)+Math.min(gear/total,.18)+Math.min(spells/total,.3)
      +Math.min(book.early/total,.28)+book.power/total/140;
  }
  function rivals(pool,player,map,index,level,amount){
    const choices=pool.filter(b=>b.id!==player.id).sort((a,b)=>rank(a,map)-rank(b,map)||a.id.localeCompare(b.id));
    const picked=[];
    for(let seat=0;seat<amount;seat++){
      const diversity=b=>picked.some(p=>p.style===b.style)?0.15:0;
      const deckTier=level===3?2:index<3&&level===0?1:level;
      const target=Math.min(.99,.07+deckTier*.215+index*.018);
      const ordered=choices.map((b,i)=>({b,cost:Math.abs(i/Math.max(1,choices.length-1)-target)+diversity(b)}))
        .filter(({b})=>!picked.includes(b)).sort((a,b)=>a.cost-b.cost);
      picked.push(ordered[0]?.b||player);
    }
    return picked;
  }
  // Start funds by difficulty and chapter: a positive number goes to the reader, a negative one to each rival. This
  // one table is the whole of the difficulty's money; there are no refunds or lap grants for single chapters. The
  // numbers are found by qa/cept-new-calibrate.cjs, which seeks the win share aimed at for each difficulty. What it
  // finds is then bounded (0 to 300 on easy, -300 to 400 above) and, from the middle difficulty up, made to fall
  // with difficulty, so a harder setting never starts the reader with more.
  const handicap=[
    [0,300,300,300,0,0,0,300,0,300,300,300,70,300],
    [-90,130,-20,20,240,290,400,400,-300,340,400,400,-40,400],
    [-90,10,-20,20,-300,220,160,210,-300,30,330,-300,-60,400],
    [-90,-150,-20,20,-300,130,160,-40,-300,-270,120,-300,-300,30]
  ];
  // The win share aimed at for a player of middling judgement, by the number of rivals.
  const aims={1:[75,60,45,30],2:[62,45,32,20],3:[55,38,25,15]};
  function reserves(level,stage){const h=handicap[level][stage];return h>=0?[h,0]:[0,-h];}
  // Kept for the engine's call; no chapter refunds a toll any more.
  function tollSupport(){return 0;}
  function provision(engine,game,level){
    const stage=Number(game.mapId.slice(4))-1;
    const funds=reserves(level,stage);
    if(level===0){
      const player=game.players[0];
      const ready=id=>{const c=engine.cards[id];return c.kind==='creature'&&c.cost<=80&&!c.catalog?.additionalCost;};
      if(!player.hand.some(ready)){
        const i=player.book.findIndex(ready);
        if(i>=0){const slot=player.hand.length-1;[player.hand[slot],player.book[i]]=[player.book[i],player.hand[slot]];}
      }
    }
    game.players.forEach((p,i)=>{p.cash+=funds[i===0?0:1];});
    game.graph[0]=game.players.map((_,i)=>engine.total(game,i));
  }
  // One contract per seat per game. Rewards enter the same economy as land and tolls.
  const contracts=[
    ['첫 거점', '영지 2곳 점유',2],['밀물 방벽','물 영지 한 곳을 레벨 2로',2],
    ['뿌리망','땅 영지 2곳 점유',2],['전령의 귀환','첫 바퀴 완주',1],
    ['수로 통제','요새에 인접한 영지 2곳 점유',2],['돌파','적 영지 1곳 탈취',1],
    ['교차로','갈림길 또는 인접 영지 3곳 점유',3],['상선 조합','물 호부 8개 또는 물 영지 레벨 3',1],
    ['풍향계','바람 영지 점유 중 한 바퀴 완주',1],['시장 분산','서로 다른 두 속성의 호부 또는 레벨 2 이상 영지 두 곳',2],
    ['성채 공략','적 영지 탈취 후 점유한 영지 한 곳을 레벨 3 이상으로 유지',1],
    ['네 봉화','서로 다른 네 속성 영지 동시 점유',4],['귀항 준비','2주 완주 후 현금 600G 확보',1],
    ['군도의 맹주','영지 4곳·레벨 3 거점·1주 완주 달성',3]
  ];
  function objective(state,seat,map){
    const p=state.players[seat],stage=state.newVoyage.stage;
    const owned=state.tiles.flatMap((t,i)=>t.owner===seat?[{...t,i}]:[]);
    const on=e=>owned.filter(t=>t.type===e),height=e=>Math.max(0,...on(e).map(t=>t.level));
    const captured=state.newVoyage.captures?.[seat]||0;
    switch(stage){
      case 0:return owned.length;
      case 1:return height(1);
      case 2:return on(2).length;
      case 3:return p.lap;
      case 4:return owned.filter(t=>map.links[t.i].some(n=>map.forts.includes(n))).length;
      case 5:return captured;
      case 6:return owned.filter(t=>[t.i,...map.links[t.i]].some(n=>map.links[n].length>2)).length;
      case 7:return Number((p.symbols[1]||0)>=8||height(1)>=3);
      case 8:return Number(on(3).length>0&&p.lap>=1);
      case 9:return Math.max(p.symbols.filter(n=>n>0).length,owned.filter(t=>t.level>=2).length);
      case 10:return Number(captured>0&&owned.some(t=>t.level>=3));
      case 11:return new Set(owned.map(t=>t.type).filter(Number.isInteger)).size;
      case 12:return Number(p.lap>=2&&p.cash>=600);
      case 13:return Number(owned.length>=4)+Number(owned.some(t=>t.level>=3))+Number(p.lap>0);
    }
  }
  function reward(stage){return 120+stage*15;}
  // Devices that turn with the rounds. The tide of chapter 2 comes in every fourth round and pays the holders of the
  // shoal lands; the gust of chapter 4 blows every sixth round and turns every cepter about at its next move.
  const turning={1:{every:4,name:'밀물',note:'여울 영지 한 곳마다 소유자에게 80G'},3:{every:6,name:'돌풍',note:'모든 셉터가 다음 이동에서 방향을 바꿈'}};
  function turns(state,map){
    const v=state.newVoyage,device=turning[v.stage];
    if(!device||state.phase==='over'||state.round<=(v.deviceRound||1))return;
    v.deviceRound=state.round;
    if((state.round-1)%device.every)return;
    let line;
    if(v.stage===1){
      const paid=state.players.map(()=>0);
      for(const at of map.shoal||[]){const owner=state.tiles[at].owner;if(owner>=0){paid[owner]+=80;state.players[owner].cash+=80;}}
      const who=state.players.flatMap((p,seat)=>paid[seat]?[p.name.split(' · ')[0]+' +'+paid[seat]+'G']:[]);
      line='밀물 · '+(who.length?'여울 영지 수입 · '+who.join(' · '):'여울에 주인이 없어 아무도 받지 못했습니다');
    }else{
      for(const p of state.players)if(p.previous!=null)p.reverse=true;
      line='돌풍 · 모든 셉터가 다음 이동에서 방향을 바꿉니다';
    }
    state.log.unshift(line);state.log.length=Math.min(16,state.log.length);state.logSequence=(state.logSequence||0)+1;
    v.deviceNote={round:state.round,text:line};
  }
  // What the turning device will do and when, for the line under the chart's name.
  function forecast(state){
    const device=turning[state.newVoyage?.stage];if(!device||state.phase==='over')return '';
    const left=(device.every-(state.round-1)%device.every)%device.every;
    return state.newVoyage.deviceNote?.round===state.round?state.newVoyage.deviceNote.text:device.name+'까지 '+(left||device.every)+'라운드';
  }
  function settle(state,map,previous,move){
    const v=state.newVoyage;
    v.claimed??={};v.captures??={};v.feats??={};
    turns(state,map);
    if(v.level===0&&move?.seat===0&&state.tiles.some((t,i)=>t.owner===0&&previous[i]<0&&t.unit)&&(v.grants||0)<2&&state.phase!=='over'){
      v.grants=(v.grants||0)+1;state.players[0].cash+=120;
      state.log.unshift('개척 지원 · 빈 영지 두 곳까지 120G씩 지급 ('+v.grants+'/2)');state.logSequence=(state.logSequence||0)+1;
    }
    if(move?.seat===0&&move.kind==='cast'&&move.mobility)v.feats.travel=(v.feats.travel||0)+1;
    const holdings=state.tiles.filter(t=>t.owner===0);
    if(state.round<=6&&holdings.length>=2)v.feats.expand=true;
    if(holdings.some(t=>t.level>=3))v.feats.guard=true;
    state.tiles.forEach((tile,i)=>{
      if(previous[i]>=0&&tile.owner>=0&&previous[i]!==tile.owner)
        v.captures[tile.owner]=(v.captures[tile.owner]||0)+1;
    });
    for(let i=0;i<state.players.length;i++){
      if(v.claimed[i]||objective(state,i,map)<contracts[v.stage][2])continue;
      v.claimed[i]=true;
      if(state.phase==='over')continue;
      const gold=reward(v.stage);state.players[i].cash+=gold;
      state.log.unshift(state.players[i].name+' · '+contracts[v.stage][0]+' 달성 +'+gold+'G');state.log.length=Math.min(16,state.log.length);state.logSequence=(state.logSequence||0)+1;
    }
  }
  function ledger(state){
    return state.newVoyage.review??={early:0,defense:0,raids:0,symbols:0,moves:0};
  }
  function tollEvent(state,amount,at,payer,owner,before,after,support=0){
    if(!amount)return;
    const log=ledger(state),leader=values=>{
      const max=Math.max(...values),seat=values.indexOf(max);
      return values.lastIndexOf(max)===seat?seat:null;
    };
    const event={round:state.round,at,amount,payer,owner,support,from:leader(before),to:leader(after)};
    if(!log.toll||amount>log.toll.amount)log.toll=event;
    if(event.from!==event.to&&event.to!==null&&(!log.swing||amount>log.swing.amount))log.swing=event;
  }
  function reviewAction(state,owners,chains,move,round){
    const r=ledger(state);
    state.tiles.forEach((t,i)=>{
      if(owners[i]!==0&&t.owner===0){
        if(owners[i]>=0)r.raids++;
        if(round<=6&&owners[i]<0)r.early++;
      }
      if(owners[i]===0&&t.owner!==0&&chains[i]>1&&(!r.break||chains[i]>r.break.size))
        r.break={round,at:i,size:chains[i],by:t.owner};
      if(t.owner===0)r.defense=Math.max(r.defense,t.level);
    });
    r.symbols=Math.max(r.symbols,state.players[0].symbols.reduce((a,b)=>a+b,0));
    if(move?.seat===0&&move.mobility)r.moves++;
  }
  const strategies=['선점','수비 성공','적지 획득','호부 투자','이동 후 역전'];
  function signals(r){return [r.early>=2,(r.holds||0)>0,r.raids>=1,r.symbols>=5,(r.comebacks||0)>0];}
  function reviewLines(state){
    const r=state.newVoyage.review;if(!r)return ['복기 기록을 수집하기 전에 저장한 경기입니다.'];
    const lines=[],event=r.swing||r.toll;
    if(event){
      const seat=i=>state.players[i].name;
      lines.push(event.round+'라운드 · '+(event.at+1)+'번 영지에서 '+seat(event.payer)+' → '+seat(event.owner)+' 통행료 '+event.amount+'G'+(event.support?' · 환급 '+event.support+'G':'')+(r.swing?' · '+seat(event.to)+' 단독 선두':''));
    }
    if(r.break)lines.push(r.break.round+'라운드 · '+(r.break.at+1)+'번 영지 '+(r.break.converted?'속성 변경 전 ':'상실 전 ')+r.break.size+'연쇄'+(r.break.converted?'':r.break.by>=0?' · 새 소유자 '+state.players[r.break.by].name:' · 빈 영지'));
    if(r.goalRound!=null)lines.push(r.goalRound+'라운드 · 내 목표 마력 첫 도달 · '+(r.homeRound!=null?(r.waitTurns||0)+'번의 추가 내 턴 뒤 귀환 승리':'경기 종료까지 귀환 승리 미달'));
    else lines.push('경기 종료까지 내 목표 마력 미도달');
    if(state.winner>=0&&state.winner!==0){if(r.swing?.payer===0)lines.push('재도전 단서 · 선두를 바꾼 '+(r.swing.at+1)+'번 영지 앞에서 우회로와 이동 주문을 확인하세요.');else if(r.break)lines.push('재도전 단서 · 연쇄가 무너진 '+(r.break.at+1)+'번 영지에 수비 장비를 남겨 두세요.');else if(r.goalRound!=null)lines.push('재도전 단서 · 목표 마력에 도달하면 다음 귀환에 쓸 이동 주문을 남겨 두세요.');}
    lines.push('6라운드까지 선점 '+r.early+'회 · 최고 영지 Lv.'+r.defense+' · 수비 성공 '+(r.holds||0)+'회 · 이동 후 선두 '+(r.comebacks||0)+'회 · 적 영지 획득 '+r.raids+'회 · 최대 호부 '+r.symbols+'개 · 이동 주문 '+r.moves+'회');
    return lines;
  }
  const approaches=['초반 선점','거점 수비','이동 역전'];
  const movementCard=c=>c?.kind==='spell'&&/holyword|word[0-9]|haste|teleport|leap|fly|escape|recall|backward|pilgrim|magicdie|magicdice/i.test((c.catalog?.path||'')+' '+(c.effect||''));
  function stamps(v){
    const f=v.feats||{};return [f.expand?'개척':null,f.guard?'수비':null,f.travel>=2?'항해':null].filter(Boolean);
  }
  function profiles(cards){
    return [cards.filter(c=>c.kind==='creature'&&c.cost<=60&&!c.catalog?.additionalCost).length,
      cards.filter(c=>c.kind==='creature'&&c.hp>=50||c.kind==='item'&&c.hp>=30).length,
      cards.filter(movementCard).length];
  }
  function recommend(pool,map,study,edition){
    const selected=[];
    const used=new Set();
    return approaches.flatMap((name,index)=>{
      const available=pool.filter(b=>!used.has(b.id)&&b.profile[index]>0);
      const balanced=available.filter(b=>b.counts[0]>=b.deck.length*.38&&b.profile[0]>=4&&(b.counts[1]>=3||b.profile[1]>=7));
      const eligible=balanced.length?balanced:available;
      const observed=b=>{
        const sample=study?.[b.id],source=b.sourceEdition||edition;
        if(!sample||sample.edition!==source)return 0;
        const axis=[0,1,4][index];
        const separation=selected.length?Math.min(...selected.map(other=>{
          const prior=study[other.id];if(!prior||prior.edition!==sample.edition)return 0;
          return sample.all.reduce((sum,n,j)=>sum+Math.abs(n/sample.games-prior.all[j]/prior.games),0)/5;
        })):0;
        return sample.all[axis]/(sample.games+4)+separation*.4;
      };
      const score=b=>b.profile[index]/b.deck.length*(study?8:12)+rank(b,map)+observed(b)*4;
      eligible.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
      const book=eligible[0];if(!book)return [];
      selected.push(book);used.add(book.id);return [{book,name,reason:['저비용 즉시 소환','고체력 수비·방어 장비','주사위·이동 주문'][index]+' '+book.profile[index]+'장'}];
    });
  }
  function intent(book){
    const [cheap,guard,travel]=book.profile;
    if(travel>=5)return '항해사';
    if(guard>cheap*.8)return '수호자';
    return book.counts[1]>=10?'침략자':'개척자';
  }
  function tactics(state,seat,action,map,cards,preview,base){
    const v=state.newVoyage,level=v.level,role=v.roles?.[seat];
    if(!role||base<-25)return 0;
    if(!level){
      if(v.stage<3&&state.round<=5&&['invade','transfer'].includes(action[0]))return -80;
      return action[0]==='level'&&state.tiles[action[1]].level>=2?-32:0;
    }
    const [kind,x]=action,p=state.players[seat],at=state.towerAt??p.pos,tile=state.tiles[at];
    const policy=v.studyPolicy;
    if(policy&&policy!=='all'){
      const family=['direction','route'].includes(kind)?'route':kind==='invade'?'raid':['summon','level','buySymbol'].includes(kind)?'invest':null;
      if(policy!==family)return 0;
    }
    const affinity=affinities[v.stage],card=cards[p.hand[x]];
    let bias=0;
    if(kind==='summon')bias+=(card.element===tile.type?5:0)+(role==='개척자'?5:0);
    if(kind==='level')bias+=role==='수호자'?6:0;
    if(kind==='invade'&&role==='침략자')bias+=7;
    if(kind==='buySymbol'&&[7,9].includes(v.stage)&&p.cash>250&&!v.claimed?.[seat])bias+=x===1?6:2;
    if(kind==='level'&&!v.claimed?.[seat]&&[1,7,9,10,13].includes(v.stage)){
      const land=state.tiles[x];if(land.type===affinity||v.stage>=9)bias+=5;
    }
    if(kind==='invade'&&level>=2&&tile.owner>=0){
      // React to the revealed board. A losing forecast still outranks any aggression bonus.
      if(base>=0&&(tile.level>=3||v.stage===5||v.stage===10))bias+=10;
    }
    if(level===3&&kind==='buySymbol'&&p.cash>300&&x<4){
      const rivalCapital=state.tiles.filter(t=>t.owner>=0&&t.owner!==seat&&t.type===x&&t.level>=3).length;
      if(rivalCapital&&p.symbols[x]<8&&action[2]<=5)bias+=5;
    }
    if(kind==='direction'||kind==='route'){
      const route=preview(state,action),dest=state.tiles[route.at];
      if(level>=2&&(route.phase!=='land'||p.cash>=state.target||p.flags.length===map.checkpoints.length))return bias;
      if(dest.owner<0&&Number.isInteger(dest.type))bias+=dest.type===affinity?6:2;
      if(role==='항해사'&&route.cashGain>0)bias+=5;
      if(level===3&&dest.owner<0&&Number.isInteger(dest.type)){
        const guarded=map.links[route.at].some(i=>state.tiles[i].owner>=0&&state.tiles[i].owner!==seat&&state.tiles[i].level>=3);
        if(guarded&&p.hand.some(id=>cards[id].kind==='creature'&&cards[id].cost<=p.cash))bias+=9;
      }
      if(level>=2&&route.toll>p.cash*.5)bias-=Math.min(12,route.toll/30);
      if(level===3&&dest.owner>=0&&dest.owner!==seat&&route.phase==='land'){
        const striking=p.hand.some(id=>cards[id].kind==='creature'&&cards[id].st>=(dest.unit?.hp||Infinity)&&cards[id].cost<=p.cash);
        bias+=striking&&dest.level<=2?8:-8;
      }
    }
    return bias;
  }
  function positionScore(s,total){
    return {magic:total(s,0),lands:s.tiles.filter(t=>t.owner===0).length};
  }
  function decision(s,action,seat,choices,total,cards,map){
    const v=s.newVoyage;
    if(v.practice||seat!==0||s.players[0].ai||s.turn!==0)return;
    const [kind,x]=action;
    const route=kind==='direction'||kind==='route';
    const encounter=s.phase==='land'&&['invade','pay'].includes(kind);
    if(!route&&!encounter)return;
    const options=choices(s);
    if(!options.some(a=>a[0]===kind&&a[1]===x))return;
    if(route?options.filter(a=>a[0]===kind).length<2:!options.some(a=>a[0]==='invade'))return;
    const pos=s.players[0].pos;
    const at=route?(kind==='route'?x:(x===1?map.links[pos][0]:map.links[pos].at(-1))):pos;
    const priority=kind==='invade'?3:route?2:1;
    if(v.pendingPoint?.priority>=priority)return;
    const {pendingPoint,bestPoint,...voyage}=v;
    const {replay,...state}=s;
    const original=route?(at+1)+'번 칸 방향':kind==='pay'?'통행료 지불':cards[s.players[0].hand[x]].name+' 침략';
    return {snapshot:structuredClone({...state,newVoyage:voyage}),round:s.round,priority,original,
      label:s.round+'라운드 · '+(pos+1)+'번 칸 '+(route?'경로 선택':'침략 결정'),before:positionScore(s,total)};
  }
  function finishDecision(s,candidate,total){
    const v=s.newVoyage;
    if(v.practice){
      if(s.turn!==0||s.round!==v.practice.round||s.phase==='over')v.practice.done=true;
      return;
    }
    if(candidate)v.pendingPoint=candidate;
    const point=v.pendingPoint;if(!point||s.turn===0&&s.round===point.round&&s.phase!=='over')return;
    delete v.pendingPoint;point.after=positionScore(s,total);
    const swing=v.review?.swing||v.review?.toll;
    point.weight=Math.abs(point.before.magic-point.after.magic)+Math.abs(point.before.lands-point.after.lands)*100+
      (swing?.round===point.round&&swing.payer===0?swing.amount:0);
    if(!v.bestPoint||point.weight>v.bestPoint.weight)v.bestPoint=point;
  }
  function changedCopies(before,after){
    const counts=new Map();for(const id of before)counts.set(id,(counts.get(id)||0)+1);
    for(const id of after)counts.set(id,(counts.get(id)||0)-1);
    return [...counts.values()].reduce((sum,n)=>sum+Math.max(n,0),0);
  }
  return {chartRevision,rounds,handicap,aims,forecast,turning,positionScore,decision,finishDecision,changedCopies,tollSupport,ledger,tollEvent,reviewAction,strategies,signals,reviewLines,runId,movementCard,stamps,contracts,objective,settle,reward,approaches,profiles,recommend,intent,tactics,titles,stories,difficulties,affinities,board,install,rank,rivals,reserves,provision};
})();
if(typeof module!=='undefined')module.exports=NewWorld;