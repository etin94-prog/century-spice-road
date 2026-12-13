(()=>{
 'use strict';
 const ui=id=>document.getElementById(id),W=NewWorld;
 const names={ps2:'PS2',dc:'드림캐스트',saturn:'새턴',ps1:'PS1',saga:'사가','3ds':'3DS',revolt:'리볼트',begins:'비긴즈'};
 const elements=['불','물','땅','바람'],colors=['#ea805e','#68bce9','#a0ce83','#ddbf74'];
 const STORE='cept-new-hub',PAGE=40,CHAPTERS=W.titles.length;
 const navigation=new URLSearchParams(location.search);
 // Island centres in percent of the sea box: [x,y] for portrait and for landscape charts.
 const course={
   portrait:[[16,100],[50,96],[84,100],[84,76],[50,72],[16,76],[16,52],[50,48],[84,52],[84,28],[50,24],[16,28],[16,4],[50,0]],
   landscape:[[6,100],[20.5,84],[35,100],[49.5,84],[64,100],[78.5,84],[93,100],[93,16],[78.5,0],[64,16],[49.5,0],[35,16],[20.5,0],[6,16]]
 };
 const state={level:1,origin:'',stage:-1,books:[],byId:new Map(),study:{},ready:false,failed:false,
   chosen:null,blocked:false,picked:{},recs:[],recKey:'',pools:new Map(),search:'',shown:PAGE,opener:null,
   alternatives:null,alternativeStage:-1,launching:false,starters:new Set()};
 const known=(table,key)=>typeof key==='string'&&Object.hasOwn(table,key);
 function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!=null)node.textContent=text;return node;}

 // ── 저장소: 읽기·쓰기 모두 실패해도 지도는 계속 동작한다 ──
 function saved(key){try{return localStorage.getItem(key)}catch{return null}}
 function savedJSON(key,fallback){try{const value=JSON.parse(localStorage.getItem(key));return value==null?fallback:value}catch{return fallback}}
 function store(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
 function prefs(){const p=savedJSON(STORE,null);return p&&typeof p==='object'&&!Array.isArray(p)?p:{};}
 function remember(patch){store(STORE,JSON.stringify({...prefs(),...patch}));}
 function lastDeck(stage){const decks=prefs().decks,entry=decks&&typeof decks==='object'?decks[stage]:null;return entry&&typeof entry.id==='string'?entry:null;}
 function cleared(level=state.level){return Math.min(CHAPTERS,Math.max(0,Number(saved('cept-new-clear-'+level))||0));}
 function stampsOf(stage){const list=savedJSON('cept-new-stamps-'+state.level+'-'+stage,[]);return Array.isArray(list)?[...new Set(list.filter(name=>typeof name==='string'))]:[];}
 function sealsOf(stage){const seals=savedJSON('cept-new-seals-'+state.level+'-'+stage,{});return seals&&typeof seals==='object'&&!Array.isArray(seals)?seals:{};}
 function bestOf(stage){const rounds=Number(saved('cept-new-best-'+state.level+'-'+stage));return Number.isFinite(rounds)&&rounds>0?rounds:0;}

 // ── 상단: 이어하기 · 난이도 · 진행도 ──
 function renderResume(){
   const link=ui('resume'),editions=['ps2','dc','saturn','ps1','saga','3ds','revolt','begins'],recent=saved('cept-new-last');link.hidden=true;
   // The match begun last comes first; one left unfinished in another edition is offered when that one is over.
   for(const last of [recent,...editions.filter(e=>e!==recent)]){
   if(!editions.includes(last))continue;
   const match=savedJSON('cept-new-match-'+last,null);
   if(match?.newVoyage&&W.sound(match)&&match.phase!=='over'&&!W.obsoleteChart(match)){link.href='cept.html?mode=new&edition='+encodeURIComponent(last)+'&resume=1';link.hidden=false;return;}
   }
 }
 function renderLevels(){
   const host=ui('levels');
   if(!host.children.length)W.difficulties.forEach((name,level)=>{
     const button=el('button','seg',name);button.type='button';button.dataset.level=level;button.onclick=()=>setLevel(level);host.append(button);
   });
   Array.from(host.children,(button,level)=>button.setAttribute('aria-pressed',String(level===state.level)));
   ui('progress').replaceChildren(el('span','progress-level',W.difficulties[state.level]+' · '),cleared()+' / 14장 완료');
 }
 function setLevel(level){
   if(level===state.level)return;
   state.level=level;remember({level});renderLevels();renderMap();reveal();
   const n=cleared();say(W.difficulties[level]+' 난이도 · '+(n>=CHAPTERS?'모든 항로 완료':'다음 항로 '+(n+1)+'장 「'+W.titles[n]+'」'));
 }
 function say(text){ui('status').textContent=text;}

 // ── 항해도 ──
 // 섬 중심을 지나는 부드러운 항로. legs를 주면 앞에서부터 그만큼의 구간만 그린다(전체 항로와 정확히 겹친다).
 function curve(points,legs=points.length-1){
   if(legs<1)return '';
   let d='M'+points[0].join(' ');
   for(let i=0;i<legs;i++){
     const a=points[i-1]||points[i],b=points[i],c=points[i+1],e=points[i+2]||c;
     d+=' C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(n=>+n.toFixed(2)).join(' ');
   }
   return d;
 }
 function buildMap(){
   const sea=ui('sea'),list=el('ol','isles');
   for(const layout of Object.keys(course)){
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
     svg.setAttribute('class','route-line route-'+layout);svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
     for(const kind of ['all','sailed']){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('class','route-'+kind);path.dataset.layout=layout;svg.append(path);}
     svg.querySelector('.route-all').setAttribute('d',curve(course[layout]));sea.append(svg);
   }
   W.titles.forEach((title,stage)=>{
     const item=el('li'),button=el('button','isle');button.type='button';button.dataset.stage=stage;
     const [px,py]=course.portrait[stage],[lx,ly]=course.landscape[stage];
     button.style.cssText='--px:'+px+';--py:'+py+';--lx:'+lx+';--ly:'+ly;
     const terrain=W.board(stage,'ps2').types.filter(Number.isInteger),main=[0,1,2,3].sort((a,b)=>terrain.filter(t=>t===b).length-terrain.filter(t=>t===a).length)[0];
     button.style.setProperty('--tone',colors[main]);
     const disc=el('span','isle-disc');disc.append(el('span','isle-num',stage+1),el('span','isle-badge'));
     const stars=el('span','isle-stars');stars.setAttribute('aria-hidden','true');for(let n=0;n<3;n++)stars.append(el('span','star','★'));
     const flag=el('span','isle-flag','출항');flag.setAttribute('aria-hidden','true');
     button.append(flag,disc,stars,el('span','isle-name',title));
     button.onclick=()=>{if(!openChapter(stage))deny(button);};
     item.append(button);list.append(item);
   });
   sea.append(list);
 }
 function island(stage){return ui('sea').querySelector('.isle[data-stage="'+stage+'"]');}
 function renderMap(){
   const n=cleared(),next=n<CHAPTERS?n:-1;
   ui('sea').querySelectorAll('.isle').forEach((button,stage)=>{
     const locked=stage>n,done=stage<n,earned=Math.min(3,stampsOf(stage).length);
     button.classList.toggle('is-locked',locked);button.classList.toggle('is-cleared',done);button.classList.toggle('is-next',stage===next);
     button.querySelectorAll('.star').forEach((star,i)=>star.classList.toggle('on',i<earned));
     button.setAttribute('aria-label',(stage+1)+'장 '+W.titles[stage]+' · '+(locked?'잠김':done?'완료':'도전 가능')+(stage===next?' · 다음 항로':'')+' · 전술 인장 '+earned+'/3');
   });
   for(const path of ui('sea').querySelectorAll('.route-sailed'))path.setAttribute('d',curve(course[path.dataset.layout],Math.min(CHAPTERS-1,n)));
 }
 // 지도가 화면보다 클 때(아주 작은 화면)만: 다음 항로가 보이도록 지도 영역 안에서만 스크롤한다.
 function reveal(){
   const map=ui('voyageMap'),target=ui('sea').querySelector('.is-next')||island(0);
   if(!target||(map.scrollWidth<=map.clientWidth&&map.scrollHeight<=map.clientHeight))return;
   const area=map.getBoundingClientRect(),box=target.getBoundingClientRect();
   map.scrollLeft+=box.left+box.width/2-area.left-area.width/2;map.scrollTop+=box.top+box.height/2-area.top-area.height/2;
 }
 function explain(stage){
   const n=cleared();
   say((stage+1)+'장은 잠겨 있습니다 · '+W.difficulties[state.level]+' '+(n<stage-1?(n+1)+'장 「'+W.titles[n]+'」부터 차례로 승리하세요':stage+'장 「'+W.titles[stage-1]+'」에서 승리하면 열립니다'));
 }
 function deny(button){button.classList.remove('is-denied');void button.offsetWidth;button.classList.add('is-denied');}

 // ── 출전 카드(바텀 시트) ──
 function chart(map){
   const canvas=ui('chart'),ratio=Math.min(3,Math.max(1,Math.round(window.devicePixelRatio||1)));
   if(canvas.width!==340*ratio){canvas.width=340*ratio;canvas.height=190*ratio;}
   const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,340,190);
   const scale=Math.min(295/map.cols,165/map.rows),points=map.position.map(([r,c])=>[170+(c-(map.cols+1)/2)*scale,95+(r-(map.rows+1)/2)*scale]);
   ctx.strokeStyle='#718790';ctx.lineWidth=2;
   map.links.forEach((links,i)=>links.filter(j=>j>i).forEach(j=>{ctx.beginPath();ctx.moveTo(...points[i]);ctx.lineTo(...points[j]);ctx.stroke();}));
   points.forEach(([x,y],i)=>{ctx.fillStyle=colors[map.types[i]]||'#f9eee2';ctx.fillRect(x-5,y-5,10,10);if(!i){ctx.strokeStyle='#ffcf77';ctx.strokeRect(x-8,y-8,16,16);}});
 }
 function openChapter(stage,options={}){
   stage=Number(stage);
   if(!Number.isInteger(stage)||stage<0||stage>=CHAPTERS)return false;
   if(stage>cleared()){explain(stage);return false;}
   const sheet=ui('sheet');
   state.stage=stage;state.opener=island(stage);state.blocked=false;
   if(!sheet.open)sheet.showModal();
   renderSheet();
   for(const id of ['sheetBody','sheetInfo','sheetDecks'])ui(id).scrollTop=0;
   const first=options.focusPick?ui('picks').querySelector('.deck[data-kind="rec"]'):null;
   (first||ui('sheetClose')).focus();
   document.dispatchEvent(new CustomEvent('newhub:chapter',{detail:{stage,level:state.level}}));
   return true;
 }
 function closeChapter(){if(ui('finder').open)ui('finder').close();if(ui('sheet').open)ui('sheet').close();}
 function renderSheet(){
   const stage=state.stage,contract=W.contracts[stage];
   ui('sheetKicker').textContent='출전 카드 · '+(stage+1)+'장 · '+W.difficulties[state.level];
   ui('sheetTitle').textContent=W.titles[stage];
   ui('story').textContent=W.stories[stage];
   ui('contract').replaceChildren(el('span','contract-label','이번 의뢰 · '+contract[0]),el('span','contract-goal',contract[1]),el('span','contract-reward','달성 시 +'+W.reward(stage)+'G'));
   const best=bestOf(stage),medals=sealsOf(stage),wins=Object.keys(medals).length,stamps=stampsOf(stage);
   ui('record').textContent=(best?'최단 승리 기록 · '+best+'라운드 · ':'')+'승리 덱 '+wins+'종 · 의뢰 승리 '+Object.values(medals).filter(Boolean).length+'종'+(wins>=3?' · 삼색 항해장 획득':' · 서로 다른 덱 3종 승리 시 삼색 항해장');
   ui('stamps').textContent='전술 인장 '+stamps.length+'/3 · '+(stamps.join(' · ')||'미획득');
   pickDefault();renderChips();renderDecks();renderChosen();
 }

 // ── 덱 선택 ──
 const editionFor=book=>state.origin||Object.keys(book.versions)[0];
 // 견본 덱은 수집 대상이다. 판본별 시작 덱은 늘 쓸 수 있고, 그 장의 추천 덱 세 개는 빌려 쓸 수 있다. 그 밖의 덱은
 // 그 덱을 쓰는 상대를 이기거나 열쇠로 열어야 고를 수 있다.
 const vault=typeof NewVault!=='undefined'?NewVault:null;
 const owned=id=>!vault||state.starters.has(id)||vault.hasDeck(id);
 const lent=id=>recommendations().some(rec=>rec.id===id);
 const selectable=id=>owned(id)||lent(id);
 function collection(){return vault?'보유 덱 '+state.books.filter(b=>owned(b.id)).length+' / '+state.books.length+' · 열쇠 '+vault.keys()+'개':'';}
 function usable(entry){
   const book=entry&&state.byId.get(entry.id);if(!book||!selectable(book.id))return null;
   const edition=state.origin||(book.versions[entry.edition]?entry.edition:Object.keys(book.versions)[0]);
   return book.versions[edition]?{book,edition}:null;
 }
 function excluded(){return state.stage===state.alternativeStage?state.alternatives:null;}
 function recommendations(){
   if(!state.ready||state.stage<0)return [];
   const skip=excluded(),key=[state.stage,state.origin,skip].join('|');
   if(state.recKey===key)return state.recs;
   state.recs=W.recommendations(state.books,state.stage,state.study,state.origin,skip).map(({book,name,reason})=>{
     const sample=state.study[book.id],axis=[0,1,4][W.approaches.indexOf(name)];
     const evidence=sample?.edition===book.sourceEdition?W.strategies[axis]+' '+sample.all[axis]+'/'+sample.games+'경기':'';
     return {id:book.id,edition:book.sourceEdition,approach:name,reason,evidence};
   });
   const last=vault?.career().last;
   if(last&&!last.won&&last.stage===state.stage){
     const pick=state.recs.find(r=>r.approach===W.approaches[last.prefer]&&r.id!==last.book);
     if(pick){
       state.recs.splice(state.recs.indexOf(pick),1);state.recs.unshift(pick);
       pick.reason=['초반 영지 부족','연쇄 붕괴 대비','이동 선택 확대'][last.prefer]+' · '+pick.reason;
     }
   }
   state.recKey=key;return state.recs;
 }
 function pickDefault(){
   state.chosen=null;if(!state.ready||state.stage<0)return;
   const recs=recommendations(),first=recs[0]&&usable(recs[0]);
   const remembered=lastDeck(state.stage)?.id===excluded()?null:usable(lastDeck(state.stage));
   const fallback=()=>{const book=state.books.find(b=>owned(b.id)&&(!state.origin||b.versions[state.origin]));return book?{book,edition:editionFor(book)}:null;};
   state.chosen=usable(state.picked[state.stage])||(excluded()?first:remembered||first)||first||fallback();
 }
 function current(){return state.blocked?null:state.chosen;}
 function choose(id,edition){
   const book=state.byId.get(id);if(!book||state.stage<0)return false;
   if(!selectable(id)){offerKey(book,edition);return false;}
   const version=book.versions[edition]?edition:editionFor(book);if(!book.versions[version])return false;
   state.chosen={book,edition:version};state.picked[state.stage]={id,edition:version};state.blocked=false;
   renderDecks();renderChosen();
   document.dispatchEvent(new CustomEvent('newhub:deck',{detail:{stage:state.stage,book:id,edition:version}}));
   return true;
 }
 function setOrigin(origin){
   if(origin===state.origin)return;
   state.origin=origin;state.shown=PAGE;remember({origin});
   pickDefault();renderChips();renderDecks();
   if(ui('finder').open)renderFinder();else renderChosen();
 }
 function renderChips(){
   for(const host of [ui('editionChips'),ui('finderChips')]){
     if(!host.children.length)[['','전체 판본'],...Object.entries(names)].forEach(([key,label])=>{
       const chip=el('button','chip edition-chip',label);chip.type='button';chip.dataset.edition=key;chip.onclick=()=>setOrigin(key);host.append(chip);
     });
     for(const chip of host.children){
       const on=chip.dataset.edition===state.origin;chip.setAttribute('aria-pressed',String(on));
       if(on&&host.scrollWidth>host.clientWidth){const c=chip.getBoundingClientRect(),h=host.getBoundingClientRect();host.scrollLeft+=c.left-h.left-(h.width-c.width)/2;}
     }
   }
 }
 function deckCard({kind,id,edition,tags=[],why,label},pressed){
   const version=state.byId.get(id).versions[edition],card=el('button','deck');
   card.type='button';card.dataset.book=id;card.dataset.edition=edition;card.dataset.kind=kind;card.setAttribute('aria-pressed',String(pressed));
   const head=el('span','deck-head');for(const tag of tags)head.append(el('span','deck-tag',tag));head.append(el('span','deck-ed',names[edition]));
   if(!owned(id)){const loan=lent(id);card.classList.add(loan?'is-lent':'is-locked');head.append(el('span','deck-tag deck-lock',loan?'추천 대여':'잠김'));}
   card.append(head,el('strong','deck-name',version.name),el('span','deck-why',why));
   card.setAttribute('aria-label',(label||tags.concat(names[edition],version.name).join(' · ')+' · '+why)+(owned(id)?'':lent(id)?' · 추천 대여':' · 잠김')+(pressed?' · 선택됨':''));
   return card;
 }
 const summary=version=>version.style+' · 크리처 '+version.counts[0]+' / 장비 '+version.counts[1]+' / 주문 '+version.counts[2];
 function renderDecks(){
   const host=ui('picks'),keep=host.contains(document.activeElement)?document.activeElement.dataset:null;
   ui('findDeck').disabled=!state.ready;
   if(!state.ready){host.replaceChildren(el('p','deck-note',state.failed?'덱을 불러오지 못했습니다. 페이지를 새로고침하세요.':'통합 덱을 불러오는 중…'));return;}
   const same=(a,b)=>a&&b&&a.id===b.id&&a.edition===b.edition;
   const mine=state.chosen&&{id:state.chosen.book.id,edition:state.chosen.edition};
   const before=usable(lastDeck(state.stage)),prior=before&&before.book.id!==excluded()?{id:before.book.id,edition:before.edition}:null;
   const entries=recommendations().map(rec=>{
     const version=state.byId.get(rec.id).versions[rec.edition];
     return {kind:'rec',id:rec.id,edition:rec.edition,tags:[rec.approach].concat(same(rec,prior)?['지난번 덱']:[]),why:rec.reason+(rec.evidence?' · '+rec.evidence:''),
       label:rec.approach+' · '+names[rec.edition]+' · '+version.name+' ('+rec.reason+')'+(rec.evidence?' · '+rec.evidence:'')};
   });
   const extra=(entry,kind,tag)=>{if(!entry||entries.some(e=>same(e,entry)))return;entries.unshift({kind,...entry,tags:[tag],why:summary(state.byId.get(entry.id).versions[entry.edition])});};
   extra(prior,'last','지난번 덱');extra(mine,'own','고른 덱');
   if(!entries.length){host.replaceChildren(el('p','deck-note','조건에 맞는 덱이 없습니다.'));return;}
   host.replaceChildren(...entries.map(entry=>deckCard(entry,same(entry,mine))));
   if(keep)(host.querySelector('.deck[data-book="'+keep.book+'"][data-edition="'+keep.edition+'"]')||host.querySelector('.deck'))?.focus();
 }
 function pool(edition){
   if(!state.pools.has(edition))state.pools.set(edition,state.books.filter(x=>x.versions[edition]||x.compatible?.[edition]).map(x=>({id:x.id,...(x.versions[edition]||x.compatible[edition])})));
   return state.pools.get(edition);
 }
 function renderChosen(){
   const stage=state.stage;if(stage<0)return;
   const chosen=current(),level=state.level,edition=chosen?.edition||state.origin||'ps2',map=W.board(stage,edition);
   chart(map);
   ui('terrain').textContent=(map.device?'지도 · '+map.device+' · ':'')+'목표 '+map.storyGoal+'G 달성 후 '+(edition==='revolt'?'게이트 통과':'성으로 귀환')+' · '+elements.map((e,k)=>e+' '+map.types.filter(t=>t===k).length).join(' / ');
   ui('launch').disabled=!chosen||state.launching;ui('handbook').replaceChildren();ui('fieldStats').textContent='';ui('enemy').textContent='';
   if(!chosen){
     const note=!state.ready?(state.failed?'덱을 불러오지 못했습니다. 페이지를 새로고침하세요.':'통합 덱을 불러오는 중…'):'조건에 맞는 덱이 없습니다.';
     ui('stats').textContent=note;ui('chosenLine').textContent=note;return;
   }
   const b=chosen.book.versions[edition];
   ui('handbook').replaceChildren(...b.handbook.map(name=>el('li','',name)));
   ui('stats').textContent=names[edition]+' 규칙 · 크리처 '+b.counts[0]+' / 장비 '+b.counts[1]+' / 주문 '+b.counts[2]+' · '+b.style;
   ui('chosenLine').textContent=names[edition]+' · '+b.name;
   const run=state.study[chosen.book.id];
   if(run){
     const active=W.strategies.map((label,j)=>label+' '+run.all[j]+'회 (승리 중 '+run.won[j]+'회)');
     ui('fieldStats').textContent=names[run.edition]+' 규칙 · 8장 동자금 1대1 '+run.games+'회 중 '+run.wins+'승 · '+active.join(' / ');
   }else ui('fieldStats').textContent='이 덱의 모의전 기록이 아직 없습니다.';
   const rivals=W.rivals(pool(edition),chosen.book,map,stage,level,1+Number(stage>=4)+Number(stage>=9));
   const [own,ai]=W.reserves(level,stage);
   ui('enemy').textContent='상대 전략 · '+rivals.map(r=>W.intent(r)+' ('+r.style+')').join(' / ')+' · 출전 지원금 '+(own?'내 덱 +'+own+'G':ai?'상대당 +'+ai+'G':'없음')+(level===0?' · 가능하면 시작 손패에 저비용 크리처 '+(stage===10?'2장':'1장')+' 확보 · 빈 영지 선점 두 번까지 각 120G 지원':'');
   if(vault){
     const c=vault.career(),row=c.books[edition+'/'+chosen.book.id];
     const rival=c.rivals[edition+'/'+level+'/'+stage];
     const elite=level>=2&&cleared(level)>=14;
     const mark=c.marks[(elite?'elite/':'trial/')+stage];
     const quest=(mark?'✓ ':'')+(elite?'등대지기 · 의뢰와 함께 ':'도전 · ')+vault.trials[stage]+' 후 승리';
     ui('record').textContent=ui('record').textContent.split(' ｜ ')[0]+' ｜ '+quest;
     ui('stats').textContent+=' · '+(row?row.games+'전 '+row.wins+'승'+(row.wins>=5?' · 숙련':''):'첫 출전');
     if(rival&&rivals.some(b=>b.id===rival.id))ui('enemy').textContent='복수전 · '+rival.name+' · '+ui('enemy').textContent;
     const box=ui('stamps').parentElement;
     let extra=box.querySelector('.career-history');
     if(!extra){extra=el('p','career-history','');box.append(extra);}
     extra.textContent='현재 '+c.streak+'연승 · 최고 '+c.best+'연승 · '+W.strategies.map((name,i)=>name+' '+c.styles[i]+'회').join(' / ')+
       ' · 등대지기 '+Object.keys(c.marks).filter(k=>k.startsWith('elite/')).length+'/14 · 어려움 또는 헬 14장 완주 후 해당 난이도에서 도전과 의뢰 동시 달성 승리';
   }
 }

 // ── 다른 덱 찾기(두 번째 시트) ──
 function matches(){
   const origin=state.origin,q=state.search.trim().toLowerCase();
   return state.books.filter(b=>{const v=b.versions[origin||Object.keys(b.versions)[0]];return v&&Object.values(origin?{v}:b.versions).some(x=>(x.name+' '+x.style).toLowerCase().includes(q));});
 }
 // 잠긴 덱을 누르면: 열쇠가 있으면 그 자리에서 열 수 있고, 없으면 얻는 길을 알려 준다.
 function offerKey(book,edition){
   document.getElementById('keyOffer')?.remove();
   const version=book.versions[edition]||book.versions[editionFor(book)],keys=vault?vault.keys():0;
   const bar=el('div','key-offer');bar.id='keyOffer';bar.setAttribute('role','status');
   bar.append(el('p','','「'+version.name+'」은 잠긴 덱입니다. '+(keys?'열쇠 1개로 열 수 있습니다 (보유 '+keys+'개).':'열쇠가 없습니다. 대국에서 이기면 열쇠를 얻고, 이긴 상대의 덱은 바로 열립니다.')));
   if(keys){
     const open=el('button','ghost key-open','열쇠로 열기');open.type='button';
     open.onclick=()=>{if(vault.unlockWithKey(book.id)){bar.remove();renderFinder();if(choose(book.id,edition))ui('finder').close();}else bar.firstChild.textContent='이 기기에 저장할 수 없어 덱을 열지 못했습니다.';};
     bar.append(open);
   }
   (ui('finder').open?ui('finderStatus'):ui('picks')).after(bar);bar.querySelector('button')?.focus();
 }
 function openFinder(){
   if(!state.ready||ui('finder').open)return;
   state.shown=PAGE;ui('search').value=state.search;ui('finder').showModal();renderChips();renderFinder();ui('finderBody').scrollTop=0;ui('finderClose').focus();
 }
 function renderFinder(){
   const list=matches().sort((a,b)=>Number(selectable(b.id))-Number(selectable(a.id))),shown=list.slice(0,state.shown),mine=state.chosen;
   ui('results').replaceChildren(...shown.map(book=>{
     const edition=editionFor(book),others=Object.keys(book.versions).filter(e=>e!==edition).map(e=>names[e]);
     return deckCard({kind:'find',id:book.id,edition,why:summary(book.versions[edition])+(others.length?' · '+others.join('·')+' 판본도 있음':'')},mine?.book===book&&mine.edition===edition);
   }));
   ui('more').hidden=list.length<=shown.length;ui('more').textContent='더 보기 · '+(list.length-shown.length)+'개 남음';
   // 검색 결과가 없으면 출전할 덱도 없다: 검색을 고칠 때까지 출전 버튼을 잠근다.
   state.blocked=!list.length;
   ui('finderStatus').textContent=list.length?'덱 '+list.length+'개 중 '+shown.length+'개 표시'+(collection()?' · '+collection():''):'조건에 맞는 덱이 없습니다. 검색어를 지우거나 판본을 바꾸세요.';
   document.getElementById('keyOffer')?.remove();
   renderChosen();
 }
 function closeFinder(){
   if(state.blocked){state.blocked=false;state.search='';}
   renderDecks();renderChosen();
   (ui('picks').querySelector('.deck[aria-pressed="true"]')||ui('findDeck')).focus();
 }

 // ── 출전 ──
 function launch(){
   const chosen=current();if(!chosen||state.stage<0||state.launching)return false;
   const detail={mode:'new',edition:chosen.edition,stage:String(state.stage),level:String(state.level),book:chosen.book.id,run:W.runId()};
   if(!owned(chosen.book.id)){
     detail.loan='1';detail.origin=state.origin;
     if(excluded())detail.alternatives=excluded();
   }
   if(!document.dispatchEvent(new CustomEvent('newhub:launch',{cancelable:true,detail})))return false;
   const decks=prefs().decks;
   remember({level:state.level,origin:state.origin,decks:{...(decks&&typeof decks==='object'?decks:{}),[state.stage]:{id:chosen.book.id,edition:chosen.edition}}});
   state.launching=true;ui('launch').disabled=true;
   location.assign('cept.html?'+new URLSearchParams(detail));
   return true;
 }
 function refresh(){
   state.launching=false;renderResume();renderLevels();renderMap();
   if(ui('sheet').open){if(state.stage>cleared())closeChapter();else{renderSheet();if(ui('finder').open)renderFinder();}}
 }
 function modal(dialog,onClose){
   dialog.addEventListener('click',event=>{
     if(event.target!==dialog)return;
     const box=dialog.getBoundingClientRect();
     if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();
   });
   dialog.addEventListener('close',onClose);
 }
 function wire(){
   ui('sheetClose').onclick=()=>ui('sheet').close();ui('finderClose').onclick=()=>ui('finder').close();
   modal(ui('sheet'),()=>{state.blocked=false;(state.opener||ui('sea').querySelector('.isle'))?.focus();});
   modal(ui('finder'),closeFinder);
   ui('findDeck').onclick=openFinder;ui('launch').onclick=launch;
   ui('picks').addEventListener('click',event=>{const card=event.target.closest('.deck');if(card)choose(card.dataset.book,card.dataset.edition);});
   ui('results').addEventListener('click',event=>{const card=event.target.closest('.deck');if(card&&choose(card.dataset.book,card.dataset.edition))ui('finder').close();});
   ui('search').oninput=()=>{state.search=ui('search').value;state.shown=PAGE;renderFinder();ui('finderBody').scrollTop=0;};
   ui('more').onclick=()=>{const from=state.shown;state.shown+=PAGE;renderFinder();ui('results').children[from]?.focus();};
   ui('sea').addEventListener('animationend',event=>event.target.classList?.remove('is-denied'));
   addEventListener('pageshow',event=>{if(event.persisted)refresh();});
   addEventListener('storage',refresh);
   matchMedia('(orientation:landscape)').addEventListener?.('change',reveal);
 }
 function start(){
   const stored=prefs(),level=navigation.get('level'),origin=navigation.get('origin');
   state.level=/^[0-3]$/.test(level||'')?Number(level):[0,1,2,3].includes(stored.level)?stored.level:1;
   state.origin=known(names,origin)?origin:known(names,stored.origin)?stored.origin:'';
   if(navigation.has('alternatives')&&navigation.has('stage')){state.alternatives=navigation.get('alternatives');state.alternativeStage=Number(navigation.get('stage'));}
   if(level!==null||origin!==null)remember({level:state.level,origin:state.origin});
   buildMap();wire();renderResume();renderLevels();renderMap();renderChips();reveal();
   const measurements=fetch('cept-new-field-study.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
   Promise.all([fetch('cept-new-books.json').then(r=>{if(!r.ok)throw Error();return r.json()}),measurements]).then(([data,measured])=>{
     state.books=data;state.byId=new Map(data.map(book=>[book.id,book]));
     for(const edition of Object.keys(names)){const first=data.find(book=>book.versions[edition]);if(first)state.starters.add(first.id);}
state.study=measured&&typeof measured==='object'?measured:{};state.ready=true;
     const n=cleared();
     say((collection()||data.length+'개 고유 덱')+' · '+(n>=CHAPTERS?'모든 항로 완료 · 섬을 눌러 다시 도전':'섬을 눌러 출전 · 다음 항로 '+(n+1)+'장 「'+W.titles[n]+'」'));
     if(ui('sheet').open)renderSheet();
     if(navigation.has('stage')){
       const stage=Number(navigation.get('stage'));
       if(navigation.get('stage')!==''&&Number.isInteger(stage)&&stage>=0&&stage<CHAPTERS)openChapter(stage,{focusPick:navigation.has('alternatives')});
     }
   },()=>{state.failed=true;say('덱을 불러오지 못했습니다. 페이지를 새로고침하세요.');if(ui('sheet').open)renderSheet();});
 }
 // 이후 변경(내 덱, 일일 도전 등)이 끼어들 수 있는 공개 지점.
 window.NewHub={openChapter,closeChapter,refresh,choose,launch,owned,selectable,
   get state(){const chosen=current();return {level:state.level,stage:state.stage,origin:state.origin,ready:state.ready,book:chosen?.book.id||null,edition:chosen?.edition||null};}};
 start();
})();
