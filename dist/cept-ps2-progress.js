const CepterPS2Progress=(()=>{
  const requirements=[[],[1],[1],[2,3],[4],[5],[5],[6,7],[8],[9],[10],[11],[11],[12,13],[14],[15]];
  const lineups=[
    ['Ryvern · Conserve'],['Zagol · Beat You!'],['Selena · Castle Guard'],['Leo · Pursuit'],
    ['Luthien · Angel Dance','Ryvern · Conserve'],['Pickett · Commoners','Ryvern · Conserve'],['Aldha · Meditation','Leo · Revenge'],
    ['Ryvern · Conserve','Selena · Castle Guard','Zagol · Beat You!'],['Selena · Gladiator','Pickett · I Won\'t Lose'],
    ['Leo · Cyclone','Dr. Morroc · Science'],['Ryvern · Strong','Gemmory · Cruelty'],['Dr. Morroc · Science'],
    ['Whirlwind · Arrow','Ryvern · Conserve'],['Gamygin · Detonation','Selena · Castle Guard','Mullyn · Frozen Bind'],
    ['Balberit · Dragon Tamer','Selena · Castle Guard','Ryvern · Conserve'],['Goligan · Staff of God','Balberit · The Abyss']
  ];
  const initial=()=>({cleared:[],played:{},wins:0,soloWins:0,starterSaved:false,cards:{},extra:[],medals:[],recent:null});
  const stages=()=>requirements.map((_,index)=>index+1);
  function canStart(profile,stage){
    const needed=requirements[stage-1];
    if(stage>=12&&profile.awaitingCompanion)return false;
    if(!needed||!needed.every(id=>profile.cleared.includes(id)))return false;
    if(profile.cleared.includes(8)&&!profile.cleared.includes(11)&&stage>1&&stage<9)return false;
    return stage!==4||!profile.cleared.includes(4)||profile.cleared.includes(11);
  }
  const next=profile=>stages().filter(stage=>canStart(profile,stage)&&!profile.cleared.includes(stage));
  function start(engine,profile,stage,book,options={},ally=stage>=12?(profile.companion||'selena'):'selena',retry=null){
    if(engine.edition!=='ps2'||!canStart(profile,stage))throw Error('잠긴 스토리 장입니다.');
    if(!['selena','leo'].includes(ally)||ally==='leo'&&stage<12)throw Error('이 장에서 선택할 수 없는 동료입니다.');
    const revisit=profile.cleared.includes(stage);
    let opponents=lineups[stage-1].slice(),teams=[8,14,15].includes(stage);
    if(stage===1&&revisit)opponents=[profile.cleared.includes(11)?'Zeneth · Ruedo':'Goligan · For Practice'];
    if(stage===5&&revisit)opponents=['Luthien · Angel Dance'];
    if(stage===6&&revisit)opponents=['Pickett · Commoners'];
    if(stage===13&&revisit)opponents[1]='Leo · Whirlwind';
    if((stage===14||stage===15)&&ally==='leo')opponents[1]='Leo · Revenge';
    if(stage===15&&revisit){opponents=['Balberit · Dragon Tamer','Ryvern · Strong'];teams=false;}
    // A replay of the same failed attempt keeps the exact seats, ally and books.
    if(retry){opponents=retry.lineup.slice();teams=retry.teams;}
    const cast=opponents.map((book,index)=>({book,name:stage===16&&index===0?'사악한 마음':book}));
    const count=1+opponents.length,map='ps2-'+stage;
    const game=engine.start(count,1,0,map,book,engine.presets.intro,1,teams?'teams':'duel',0,cast);
    const startCash={5:300,7:300,13:300,15:600}[stage];
    if(startCash)for(const p of game.players)p.cash=startCash;
    if(stage===12)game.target=8000;
    // What the Korean PS2 story screens show and the free-battle map tables do not (full video audit, 2026-11-30):
    // the Rabbid mine rolls up to 10. The Temple of the Medium 1 keeps the map's fort bonus: a 600G fort ended every
    // computer match by round 10-19 with the last seat above 5,000G, while the recorded match ran 40 rounds and its
    // last seat held 862G; the map's own bonus gives a median of 38 rounds.
    if(stage===6)game.dieSides=10;
    return track(engine,profile,game,{stage,ally,lineup:opponents,teams,revisit,retry:!!retry,opening:true},options);
  }
  const trials={
    two:{title:'혼자서 2인 동맹 상대',stage:3,books:['Zagol · Beat You!','Ryvern · Conserve'],teams:[0,1,1]},
    three:{title:'혼자서 3인 동맹 상대',stage:3,books:['Zagol · Beat You!','Ryvern · Conserve','Leo · Revenge'],teams:[0,1,1,1]},
    friendship:{title:'말세스부르크 우정 도전',stage:3,books:['Selena · Castle Guard','Zagol · Beat You!'],teams:[0,0,1]},
    sudden:{title:'마력 고갈 서든데스',stage:3,books:['Zagol · Beat You!'],teams:null}
  };
  function startTrial(engine,profile,key,book,options={}){
    if(!Object.hasOwn(trials,key)||!canStart(profile,trials[key].stage)||engine.edition!=='ps2')throw Error('잠긴 메달 도전입니다.');
    const trial=trials[key],cast=trial.books.map(book=>({book,name:book}));
    const game=engine.start(trial.books.length+1,1,0,'ps2-'+trial.stage,book,engine.presets.intro,1,'duel',0,cast);
    game.teams=trial.teams?.slice()||null;
    return track(engine,profile,game,{stage:trial.stage,trial:key},options);
  }
  function track(engine,profile,game,scenario,options){
    if(game.players[0].template.some(id=>engine.cards[id]?.catalog?.rarity==='E'&&!profile.extra.includes(engine.combo.key(engine.cards[id]))))
      throw Error('이 스토리 북에 아직 해금하지 않은 E 카드가 있습니다.');
    // Once the cepter has a collection, the story book is made only of cards it owns.
    const short=profile.starterSaved?missing(engine,profile,game.players[0].template):[];
    if(short.length)throw Error('스토리 북에 보유하지 않은 카드가 있습니다: '+short.slice(0,3).map(([key,n])=>(engine.cards.find(c=>c&&engine.combo.key(c)===key)?.name||key)+' '+n+'장').join(', ')+(short.length>3?' 외 '+(short.length-3)+'종':''));
    const id=Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
    game.ps2Story={...scenario,id,stats:{}};
    return engine.configureMatch(game,options);
  }
  const supportedMedals=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,
    31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50];
  const milestones={10:['leoknight'],15:['polymorph'],25:['astralqueen','dragonhelm'],30:['lightcraft'],
    40:['tetramorph','energyflash'],45:['talisman','darkcraft']};
  function medalResults(engine,profile,game,won){
    const {stage,stats={}}=game.ps2Story,book=game.players[0].template.map(id=>engine.cards[id]);
    const catalog=engine.cards.filter(card=>card.catalog&&!card.unlisted&&card.catalog.rarity!=='E');
    const has=card=>profile.cards[engine.combo.key(card)]>0;
    const hasAll=kind=>catalog.filter(card=>card.kind===kind).every(has);
    const count=Object.values(profile.cards).reduce((sum,copies)=>sum+copies,profile.extra.length);
    const rank=engine.total(game,0),symbols=game.players[0].symbols;
    const symbolCount=symbols.reduce((sum,n)=>sum+n,0),symbolValue=symbols.reduce((sum,n,k)=>sum+n*game.prices[k],0);
    const owned=game.tiles.filter(tile=>tile.owner===0),chainCounts=new Map();
    for(const tile of owned)if(typeof tile.type==='number'){
      const chain=tile.area+':'+tile.type;
      chainCounts.set(chain,(chainCounts.get(chain)||0)+1);
    }
    const extra=new Set(profile.extra);
    for(const [element,card] of ['bistair','iksear','selenear','terrair'].entries()){
      if(catalog.filter(c=>c.kind==='creature'&&c.element===element).every(has))extra.add(card);
    }
    // Soltis: own all 480 cards other than the 12 E cards (medal reward cards count; FAQ 'Collect all 480 cards').
    const ownsCard=card=>has(card)||extra.has(engine.combo.key(card));
    const achieved=[[1,profile.cleared.length===16],[2,count>=500],[3,count>=1000],[4,hasAll('creature')],[5,hasAll('item')],[6,hasAll('spell')],
      [12,profile.wins>=50],[13,profile.wins>=100]];
    const trial=game.ps2Story.trial;
    achieved.push([7,won&&trial==='two'&&!symbolCount&&!stats.usedSymbols],
      [8,won&&trial==='three'],[9,won&&trial==='friendship'&&!stats.allyPaid],
      [10,won&&trial==='sudden'&&game.endReason==='suddenDeath']);
    if(!game.teams){
      const zeneth=game.players.findIndex(player=>player.name.startsWith('Zeneth ·'));
      const nonSudden=game.endReason!=='suddenDeath'&&!game.overtime;
      const rarity=kind=>won&&rank>=10000&&book.every(card=>card.catalog?.rarity===kind);
      achieved.push([11,won&&zeneth>=0&&rank-engine.total(game,zeneth)>=5000],[14,won&&rank>=90000],
        [15,stats.allIdols],[16,!won&&!game.leaders?.length&&stage===3&&rank<100&&nonSudden],
        [17,won&&book.every(card=>card.kind!=='creature')],
        [18,won&&book.every(card=>card.kind!=='item')&&stats.received>=10000],
        [19,won&&book.every(card=>card.kind!=='spell')],
        [20,won&&new Set(game.players[0].template).size===book.length],
        [21,won&&book.some(card=>card.kind==='creature')&&book.every(card=>card.kind!=='creature'||card.element===-1)],
        [22,stats.quakeLevels>=4],[23,stats.powderDragon],[24,stats.bundleGears>=3],[25,stats.exiled],
        [26,stats.allGooba],[27,stats.allPowder],[28,rarity('N')],[29,rarity('S')],[30,rarity('R')],
        [31,won&&game.tiles.every(tile=>tile.level===1)],[32,won&&!symbolCount&&!stats.usedSymbols&&!owned.length],
        [33,won&&nonSudden&&!game.tiles.some(tile=>tile.owner>0)],
        [34,won&&[...chainCounts.values()].some(count=>count>=10)],
        [35,stats.levelFive||owned.some(tile=>tile.level===5)],
        [36,stats.largestToll>=3000],[37,stats.paid>=3000],
        [38,stats.receipts>=20],[39,stats.payments>=20],[40,won&&!stats.payments],[41,won&&nonSudden&&game.round<=20],
        [42,won&&symbolValue>=3000&&!engine.board(game).types.includes('신전')],
        [43,stats.tollBankruptedRival],[44,stats.tollBankruptedPlayer],
        [45,stats.captures>=20],[46,stats.defenses>=20],[47,stats.massDefeat>=10],[48,stats.threeOnes===true],
        [49,stats.peakST>=200],[50,stats.peakHP>=200]);
    }
    for(const [id,earned] of achieved)if(earned&&!profile.medals.includes(id))profile.medals.push(id);
    for(const [threshold,cards] of Object.entries(milestones))if(profile.medals.length>=Number(threshold))
      for(const card of cards)extra.add(card);
    // Include cards unlocked by this very match.
    if(engine.cards.filter(card=>card.catalog&&!card.unlisted&&(card.catalog.rarity!=='E'||card.catalog.path.startsWith('medal/'))).every(ownsCard))extra.add('soltis');
    profile.extra=[...extra];
  }
  function finish(engine,profile,game){
    const story=game.ps2Story,verdict=engine.outcome(game);
    if(!story||!verdict.over||!canStart(profile,story.stage))return null;
    if(Object.hasOwn(profile.played,story.id))return null;
    const updated=structuredClone(profile),won=verdict.winners.includes(0),first=won&&!story.trial&&!updated.cleared.includes(story.stage);
    updated.played[story.id]=story.stage;
    if(first)updated.cleared.push(story.stage);
    if(first&&story.stage===11)updated.awaitingCompanion=true;
    if(first&&story.stage===14)updated.companion=story.ally;
    const collect=ids=>{
      for(const id of ids){
        const card=engine.cards[id];
        if(!card)continue;
        const key=engine.combo.key(card)||'starter:'+id;
        updated.cards[key]=(updated.cards[key]||0)+1;
      }
    };
    if(!updated.starterSaved){
      collect(game.players[0].template.filter(id=>engine.cards[id]?.catalog?.rarity!=='E'));
      updated.starterSaved=true;
    }
    // The book just played stays the story book.
    const played=game.players[0].template.map(id=>engine.combo.key(engine.cards[id]));
    if(played.every(Boolean)&&!missing(engine,updated,game.players[0].template).length)updated.storyBook=played;
    updated.updatedAt=Date.now();
    if(won){
      updated.wins++;
      if(!game.teams)updated.soloWins++;
      collect(game.reward||[]);
      const guaranteed={6:'rainbowpiece',7:'erasure',11:'lanceofodin'};
      const reward=first?guaranteed[story.stage]:!story.trial&&story.stage===13?'sanctumguard':null;
      if(reward&&!updated.extra.includes(reward))updated.extra.push(reward);
    }
    medalResults(engine,updated,game,won);
    updated.recent={id:story.id,first,medals:updated.medals.filter(id=>!profile.medals.includes(id)),extra:updated.extra.filter(key=>!profile.extra.includes(key))};
    return updated;
  }
  function chooseCompanion(profile,ally){
    if(!profile.awaitingCompanion||!['selena','leo'].includes(ally))return null;
    return {...profile,companion:ally,awaitingCompanion:false,updatedAt:Date.now()};
  }
  // A new cepter is dealt one of the two original starter books at random (official guide p.10):
  // book 1 neutral/fire/earth, book 2 neutral/water/air. Its 50 cards become the collection and the story book.
  const starterNames={fire:'Starter (NRG, 28/9/13)',water:'Starter (NBY, 28/9/13)'};
  function starterBook(engine,archive,choice){
    const row=archive.books.find(b=>b.group==='Player'&&b.name===starterNames[choice]);
    const index=new Map(engine.cards.flatMap((c,id)=>c?.catalog&&!c.unlisted?[[c.catalog.path,id]]:[]));
    const book=row?Object.entries(row.cards).flatMap(([path,n])=>Array(n).fill(index.get(path))):[];
    if(!engine.validBook(book))throw Error('초기 북 자료를 읽지 못했습니다.');
    return book;
  }
  function begin(engine,profile,archive,choice=Math.random()<.5?'fire':'water'){
    if(profile.starterSaved)return profile;
    const updated=structuredClone(profile),book=starterBook(engine,archive,choice),keys=book.map(id=>engine.combo.key(engine.cards[id]));
    for(const key of keys)updated.cards[key]=(updated.cards[key]||0)+1;
    return Object.assign(updated,{starter:choice,starterSaved:true,storyBook:keys,updatedAt:Date.now()});
  }
  const owned=(profile,key)=>(profile.cards?.[key]||0)+(profile.extra?.includes(key)?1:0);
  // Cards of the book beyond what the cepter owns: [[key, copies short], ...].
  function missing(engine,profile,book){
    const counts=new Map();
    for(const id of book){const key=engine.combo.key(engine.cards[id])||'starter:'+id;counts.set(key,(counts.get(key)||0)+1);}
    return [...counts].flatMap(([key,n])=>n>owned(profile,key)?[[key,n-owned(profile,key)]]:[]);
  }
  // The saved story book as card ids, or null when it no longer fits the collection.
  function storyBook(engine,profile){
    const index=new Map(engine.cards.flatMap((c,id)=>c&&!c.unlisted&&engine.combo.key(c)?[[engine.combo.key(c),id]]:[]));
    const book=(profile.storyBook||[]).map(key=>index.get(key));
    return book.length&&book.every(id=>id!=null)&&engine.validBook(book)&&!missing(engine,profile,book).length?book:null;
  }
  // Two copies of one profile (this device and the account on the server) become one.
  // Progress only grows, so lists are joined and counts take the larger; choices take the newer copy.
  function merge(a,b){
    if(!a)return b;if(!b)return a;
    const [old,recent]=(a.updatedAt||0)>(b.updatedAt||0)?[b,a]:[a,b];
    const union=k=>[...new Set([...(old[k]||[]),...(recent[k]||[])])];
    const cards={...old.cards};for(const [k,n] of Object.entries(recent.cards||{}))cards[k]=Math.max(cards[k]||0,n);
    return {...old,...recent,cleared:union('cleared'),medals:union('medals').sort((x,y)=>x-y),extra:union('extra'),
      played:{...old.played,...recent.played},cards,wins:Math.max(old.wins||0,recent.wins||0),soloWins:Math.max(old.soloWins||0,recent.soloWins||0),
      starterSaved:!!(old.starterSaved||recent.starterSaved),starter:recent.starter||old.starter,storyBook:recent.storyBook||old.storyBook,
      updatedAt:Math.max(old.updatedAt||0,recent.updatedAt||0)};
  }
  return {chooseCompanion,initial,stages,canStart,next,start,finish,supportedMedals,startTrial,trials,begin,starterBook,missing,storyBook,merge};
})();
if(typeof module!=='undefined')module.exports=CepterPS2Progress;
