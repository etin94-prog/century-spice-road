// Story and card collection for the editions other than PS2, built like the PS2 story:
// a new cepter is dealt the edition's starter book, plays the story chapters in order against
// the chapter's opponents, and each win adds reward cards to the collection. Cards not owned are
// hidden in the catalog and cannot be put in a story book. Each edition keeps its own save
// (localStorage cept-story-v1-<edition>), which follows the site ID through account-sync.js.
// The chapter data (maps, opponents, rewards, starters) is in CepterEditionStoryData.
const CepterEditionStory=(()=>{
  const data=typeof CepterEditionStoryData!=='undefined'?CepterEditionStoryData:typeof module!=='undefined'?require('./cept-edition-story-data.js'):{};
  const has=edition=>edition!=='ps2'&&!!data[edition]?.stages?.length;
  const story=edition=>{if(!has(edition))throw Error('이 판본에는 스토리가 없습니다.');return data[edition];};
  const initial=()=>({cleared:[],played:{},wins:0,gp:0,starterSaved:false,cards:{},recent:null});
  const stages=edition=>story(edition).stages.map((_,i)=>i+1);
  // A chapter opens when the ones it needs are cleared (by default the one before it).
  function canStart(edition,profile,n){
    const stage=story(edition).stages[n-1];if(!stage)return false;
    const needed=stage.requires??(n>1?[n-1]:[]);
    return needed.every(id=>profile.cleared.includes(id));
  }
  const next=(edition,profile)=>stages(edition).filter(n=>canStart(edition,profile,n)&&!profile.cleared.includes(n));
  const key=(engine,id)=>engine.combo.key(engine.cards[id])||'starter:'+id;
  // Card ids by key or by the catalog's English name (the research notes use names), with the few spellings that differ.
  const aliases={mana:'manna','wing boots':'winged boots','rainbow shard':'rainbow piece','living helm':'living helmet','stone wall':'wall of stone','ice wall':'wall of ice',hope:'wind of hope'};
  function cardId(engine,name){
    const plain=String(name).toLowerCase(),wanted=aliases[plain]||plain;
    return engine.cards.findIndex(c=>c&&!c.unlisted&&c.catalog&&(engine.combo.key(c)===name||c.catalog.name.toLowerCase()===wanted));
  }
  const owned=(profile,k)=>profile.cards?.[k]||0;
  function missing(engine,profile,book){
    const counts=new Map();
    for(const id of book){const k=key(engine,id);counts.set(k,(counts.get(k)||0)+1);}
    return [...counts].flatMap(([k,n])=>n>owned(profile,k)?[[k,n-owned(profile,k)]]:[]);
  }
  // The edition's starter book as card ids: a preset book, or a list of [card key, copies].
  function starterBook(engine,choice){
    const s=story(engine.edition),starter=s.starters?.[choice]??Object.values(s.starters||{})[0];
    let book=null;
    if(typeof starter==='string')book=engine.presets[starter]?.slice();
    else if(Array.isArray(starter))book=starter.flatMap(([name,n])=>{const id=cardId(engine,name);return Array(n).fill(id<0?null:id);});
    if(!book||book.some(id=>id==null)||!engine.validBook(book))throw Error('초기 북 자료를 읽지 못했습니다.');
    return book;
  }
  function begin(engine,profile,choice){
    if(profile.starterSaved)return profile;
    const options=Object.keys(story(engine.edition).starters||{});
    choice=choice&&options.includes(choice)?choice:options[Math.floor(Math.random()*options.length)];
    const updated=structuredClone(profile),book=starterBook(engine,choice),keys=book.map(id=>key(engine,id));
    for(const k of keys)updated.cards[k]=(updated.cards[k]||0)+1;
    return Object.assign(updated,{starter:choice,starterSaved:true,storyBook:keys,updatedAt:Date.now()});
  }
  function storyBook(engine,profile){
    const index=new Map(engine.cards.flatMap((c,id)=>c&&!c.unlisted&&engine.combo.key(c)?[[engine.combo.key(c),id]]:[]));
    const book=(profile.storyBook||[]).map(k=>index.get(k));
    return book.length&&book.every(id=>id!=null)&&engine.validBook(book)&&!missing(engine,profile,book).length?book:null;
  }
  function start(engine,profile,n,book,options={}){
    const edition=engine.edition;
    if(!has(edition)||!canStart(edition,profile,n))throw Error('잠긴 스토리 장입니다.');
    const short=profile.starterSaved?missing(engine,profile,book):[];
    if(short.length)throw Error('스토리 북에 보유하지 않은 카드가 있습니다: '+short.slice(0,3).map(([k,c])=>(engine.cards.find(card=>card&&engine.combo.key(card)===k)?.name||k)+' '+c+'장').join(', ')+(short.length>3?' 외 '+(short.length-3)+'종':''));
    const stage=story(edition).stages[n-1];
    const cast=stage.rivals.map(r=>({book:r.book,name:r.name}));
    const game=engine.start(1+cast.length,1,stage.goal||0,stage.map,book,engine.presets.intro,stage.level??1,stage.teams?'teams':'duel',stage.rounds||0,cast);
    const id=Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    game.editionStory={edition,stage:n,id,revisit:profile.cleared.includes(n)};
    return engine.configureMatch(game,options);
  }
  // Reward cards: for each rarity N, S, R the chapter's count, drawn from the edition's cards of that rarity
  // (narrowed to the chapter's categories when it has them), then the chapter's guaranteed cards on the first win.
  function draw(engine,reward,first,random=Math.random){
    if(!reward)return [];
    const pool=engine.cards.flatMap((c,id)=>c&&c.catalog&&!c.unlisted&&!c.generatedOnly&&!c.catalogOnly?[[c,id]]:[]);
    // Categories are the catalog's (fire, weapon, sflash …): a list, or weights {category: share} as in the reward charts.
    const weights=Array.isArray(reward.categories)?Object.fromEntries(reward.categories.map(k=>[k,1])):reward.categories||null;
    // 'spell' stands for every spell, since some editions file all spells under one catalog heading.
    const catOf=c=>weights?.spell&&c.kind==='spell'?'spell':c.catalog.category;
    const out=[];
    (reward.counts||[]).forEach((count,i)=>{
      const rarity=['N','S','R'][i],choices=pool.filter(([c])=>c.catalog.rarity===rarity&&(!weights||weights[catOf(c)]));
      for(let n=0;n<count&&choices.length;n++){
        let pick=choices;
        if(weights){
          const cats=[...new Set(choices.map(([c])=>catOf(c)))],sum=cats.reduce((t,k)=>t+weights[k],0);
          let roll=random()*sum,cat=cats[cats.length-1];for(const k of cats){roll-=weights[k];if(roll<0){cat=k;break;}}
          pick=choices.filter(([c])=>catOf(c)===cat);
        }
        out.push(pick[Math.floor(random()*pick.length)][1]);
      }
    });
    if(first)for(const name of reward.guaranteed||[]){const id=cardId(engine,name);if(id>=0)out.push(id);}
    return out;
  }
  // Local story distinctions. Recalculate from the collection so old saves qualify too.
  function titles(engine,p){
    if(engine.edition!=='begins')return [];
    const owned=engine.cards.filter(c=>c.catalog&&!c.unlisted&&!c.generatedOnly&&p.cards[engine.combo.key(c)]>0);
    const rows=[['start','첫 발걸음','스토리 시작',true]];
    for(const [n,name] of [[1,'첫 승의 증표'],[4,'길을 여는 자'],[8,'황혼의 순례자'],[12,'별길의 수호자'],[16,'여정의 완성자']])
      rows.push(['chapter'+n,name,n+'장 클리어',p.cleared.includes(n)]);
    for(const [n,name] of [[50,'기록가'],[100,'북 연구가'],[200,'비전 수집가']])
      rows.push(['cards'+n,name,'카드 '+n+'종 수집',owned.length>=n]);
    const regular=engine.cards.filter(c=>c.catalog&&!c.unlisted&&!c.generatedOnly&&!c.catalogOnly&&['N','S','R'].includes(c.catalog.rarity));
    rows.push(['library','대도서관장','N·S·R 카드 '+regular.length+'종 수집',regular.length>0&&regular.every(c=>p.cards[engine.combo.key(c)]>0)]);
    for(const [element,name] of ['홍염','심해','대지','창공'].entries())
      rows.push(['element'+element,name+'의 소환사',name+' 계열 크리처 10종 수집',owned.filter(c=>c.kind==='creature'&&c.element===element).length>=10]);
    rows.push(['arcane','금술 연구자','금술 크리처 3종 수집',owned.filter(c=>c.innateScroll).length>=3]);
    return rows.map(([id,name,goal,open])=>({id,name,goal,open}));
  }
  function receipt(engine,profile,ids){
    const reward=ids.map(id=>key(engine,id));
    return {reward,fresh:[...new Set(reward.filter(k=>!profile.cards[k]))]};
  }
  function finish(engine,profile,game,random){
    const tag=game.editionStory,verdict=engine.outcome(game);
    if(!tag||tag.edition!==engine.edition||!verdict.over||Object.hasOwn(profile.played,tag.id))return null;
    const updated=structuredClone(profile),won=verdict.winners.includes(0),first=won&&!updated.cleared.includes(tag.stage);
    updated.played[tag.id]=tag.stage;
    if(first)updated.cleared.push(tag.stage);
    const played=game.players[0].template.map(id=>engine.combo.key(engine.cards[id]));
    if(played.every(Boolean)&&!missing(engine,updated,game.players[0].template).length)updated.storyBook=played;
    let reward=[];
    if(won){
      updated.wins++;
      reward=draw(engine,story(engine.edition).stages[tag.stage-1].reward,first,random);
      for(const id of reward){const k=key(engine,id);updated.cards[k]=(updated.cards[k]||0)+1;}
      // Coins (Begins) or Gp (Revolt) for the shop; a repeat clear pays less, as in Revolt.
      const gp=story(engine.edition).stages[tag.stage-1].reward?.gp||0;
      if(gp)updated.gp=(updated.gp||0)+Math.round(first?gp:gp*(story(engine.edition).repeatGp??.8));
    }
    updated.recent={id:tag.id,first,...receipt(engine,profile,reward)};
    updated.updatedAt=Date.now();
    return updated;
  }
  // The shop: packs open with the chapters, cost coins/Gp, and draw like a reward.
  const packs=edition=>story(edition).packs||[];
  const packOpen=(edition,profile,pack)=>!pack.unlock||profile.cleared.includes(pack.unlock);
  function buy(engine,profile,index,random){
    const pack=packs(engine.edition)[index];
    if(!pack||!packOpen(engine.edition,profile,pack))throw Error('아직 열리지 않은 팩입니다.');
    if((profile.gp||0)<pack.price)throw Error(story(engine.edition).currency+'이 모자랍니다.');
    const cards=draw(engine,pack,false,random),updated=structuredClone(profile);
    updated.gp-=pack.price;
    for(const id of cards){const k=key(engine,id);updated.cards[k]=(updated.cards[k]||0)+1;}
    updated.recent={pack:index,...receipt(engine,profile,cards)};updated.updatedAt=Date.now();
    return updated;
  }
  return {data,has,titles,packs,packOpen,buy,cardId,initial,stages,canStart,next,missing,starterBook,begin,storyBook,start,draw,finish};
})();
if(typeof module!=='undefined')module.exports=CepterEditionStory;
