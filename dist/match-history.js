'use strict';
// Results are independent of save slots and chips. One revision per account/game.
// Only the local outbox and read cache live under __ (excluded by AccountSync).
window.MatchHistory=(()=>{
  const titles={century:'센추리',splendor:'스플랜더',catan:'카탄',blackjack:'블랙잭',poker:'포커',hula:'훌라',tichu:'티츄',gostop:'고스톱'};
  const outcome={win:'승',draw:'무',loss:'패'};
  const names={base:'기본',classic:'기본',friendly:'친절한 도둑',ports:'항구왕',sea:'항해자',knights:'도시와 기사',posts:'교역소',cities:'도시',orient:'동방',forts:'성채'};
  function modeName(id,m){
    if(id==='century')return String(m).split('').join('+')+'편';
    const [base,variant]=String(m).split('-');
    const suffix={shared:' · 같이 하기',nl:' · 노리밋',limit:' · 리밋'}[variant]||'';
    return (names[base]||(+base?base+'인':base))+suffix;
  }
  const uuid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join("-");
  const owner=()=>typeof Wallet==='undefined'?'':Wallet.name||'';
  const prefix=(user,id)=>'__matches.v1.'+(user||'@guest')+'.'+id;
  const record=id=>'matches-v1-'+id;
  const empty=()=>({rev:null,clear:0,groups:{},seen:[],last:[]});
  const read=(k,fallback=null)=>{try{return JSON.parse(localStorage.getItem(k))||fallback;}catch{return fallback;}};
  const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
  const current=()=>location.pathname.split('/').pop();
  const initial=()=>({'spice.html':'century','expedition.html':'century','catan.html':'catan','splendor.html':'splendor','blackjack.html':'blackjack','card-table.html':new URLSearchParams(location.search).get('game')==='hula'?'hula':'poker','tichu.html':'tichu','gostop.html':'gostop'})[current()]||'century';
  const labels=id=>({century:'점',splendor:'점',catan:'점',blackjack:'칩',poker:'칩',hula:'승',tichu:'점',gostop:'점'})[id];
  const count=g=>(g?.win||0)+(g?.loss||0)+(g?.draw||0);
  const stamp=()=>new Date().toLocaleDateString('sv-SE');
  const blank=()=>({win:0,loss:0,draw:0,run:0,record:0});
  const cache=(user,id)=>read(prefix(user,id),empty());
  const keys=pre=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(pre));}catch{return [];}};
  const pending=(user,id)=>keys(prefix(user,id)+'.pending.').map(k=>[k,read(k)]).filter(([,v])=>v).sort((a,b)=>a[1].at-b[1].at);
  function add(s,event){
    if(event.at<=s.clear||s.seen.includes(event.id))return;
    const {mode,kind,level,peers,result,points,day}=event;
    const groups=['all','mode/'+mode,'type/'+kind,'level/'+level,...peers.map(p=>'peer/'+p)];
    for(const name of new Set(groups)){
      const g=s.groups[name]??=blank();
      g[result]++;g.run=result==='win'?g.run+1:0;g.record=Math.max(g.record,g.run);
      if(Number.isFinite(points))g.high=Math.max(g.high??points,points);
      if(!g.day||day>=g.day){g.today=g.day===day?g.today+1:1;g.day=day;}
    }
    // Keep the account document below Wallet's 200k limit, including long-running accounts.
    const opponents=Object.keys(s.groups).filter(k=>k.startsWith('peer/'));
    while(opponents.length>400)delete s.groups[opponents.shift()];
    s.last=[event,...s.last].sort((a,b)=>b.at-a.at).slice(0,20);
    s.seen.push(event.id);
    if(s.seen.length>2500)s.seen.shift();
  }
  // Old notes kept aggregate results per mode. Import only a verified server
  // snapshot on a signed-in account. Do not infer opponents or dates.
  function legacy(id,entries){
    const s=empty(),start='table-notes.v1.'+id+'.';
    for(const [key,value] of Object.entries(entries)){
      if(!key.startsWith(start))continue;
      let old;try{old=JSON.parse(value.v);}catch{continue;}
      if(!old||!['win','loss','draw'].every(k=>Number.isSafeInteger(old[k]??0)&&(old[k]??0)>=0))continue;
      const mode=key.slice(start.length);
      for(const bucket of ['all','mode/'+mode]){
        const g=s.groups[bucket]??=blank();
        for(const k of ['win','draw','loss'])g[k]+=old[k]||0;
        g.record=Math.max(g.record,Number(old.record)||0);
      }
      s.imported=(s.imported||0)+count(old);
    }
    return s;
  }
  function local(user,id){
    const key=prefix(user,id);
    if(!user&&!read(key)){
      const items=Object.fromEntries(keys('table-notes.v1.'+id+'.').map(k=>[k,{v:localStorage.getItem(k)}]));
      put(key,legacy(id,items));
    }
    const data=cache(user,id);
    for(const [,event] of pending(user,id))add(data,event);
    return data;
  }
  const running=new Map();
  const failures=new Set();
  async function sync(id,reset=false){
    const user=owner(),key=prefix(user,id);
    if(!user){
      const data=reset?{...empty(),seen:cache(user,id).seen,clear:Date.now()}:local(user,id);
      if(!put(key,data))throw Error('기기에 기록을 저장할 수 없습니다.');
      for(const [k] of pending(user,id))localStorage.removeItem(k);
      return Promise.resolve(data);
    }
    const clearAt=reset?Date.now():0;
    const task=(running.get(key)||Promise.resolve()).catch(()=>{}).then(async()=>{
      for(let attempt=0;attempt<8;attempt++){
        if(owner()!==user)throw Error('계정 변경');
        const existing=await Wallet.loadRecord(record(id));
        if(owner()!==user)throw Error('계정 변경');
        if(existing&&(!existing.rev||!existing.groups||!Array.isArray(existing.seen)))throw Error('기록 형식 오류');
        let data=existing;
        if(!data&&!reset)data=legacy(id,(await Wallet.loadRecord('sync-table-notes'))?.keys||{});
        if(reset)data={...empty(),seen:existing?.seen||[],clear:Math.max(clearAt,existing?.clear||0)};
        const jobs=pending(user,id);
        for(const [,event] of jobs)add(data,event);
        if(owner()!==user)throw Error('계정 변경');
        if(reset||jobs.length||(!existing&&data.imported)){
          const rev=existing?.rev??null;
          data.rev=uuid();
          if(!await Wallet.compareRecord(record(id),user,rev,data))continue;
        }
        if(!put(key,data))throw Error("기기 저장 공간이 부족합니다.");
        for(const [k] of jobs)localStorage.removeItem(k);
        failures.delete(key);
        return data;
      }
      throw Error('다른 기기와 동기화 중입니다.');
    }).catch(e=>{failures.add(key);throw e;}).finally(()=>{
      if(running.get(key)===task)running.delete(key);
      notify(id);
    });
    running.set(key,task);
    return task;
  }
  function notify(id){window.dispatchEvent(new CustomEvent('matchhistory',{detail:id}));}
  // Do not send room links or Firebase UIDs. Labels identify the same
  // anonymous browser on later visits, even when its seat changes.
  function tag(value){
    let a=2166136261,b=5381;
    for(const ch of String(value)){a=Math.imul(a^ch.charCodeAt(0),16777619);b=Math.imul(b,33)^ch.charCodeAt(0);}
    return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');
  }
  function seats(room){return [room.host,room.guest||room.seats?.[1],room.seats?.[2],room.seats?.[3]].map(v=>v?'친구 '+tag(v).slice(0,8).toUpperCase():null);}
  function ensure(g){g.historyId??=uuid();}
  function board(g,seat,online,points){
    const players=g.players;
    const humans=online?.config?.humans??(online?2:1);
    const bots=players.slice(humans).map(p=>p.level||'Medium');
    return {game:g,room:online?.id,points,n:players.length,level:[...new Set(bots)].sort().join(' + ')||'사람',peers:online?.opponents?.slice(0,humans).filter((v,i)=>i!==seat&&v)||[],friend:!!online};
  }
  let active=null;
  function capture(id,mode,summary,result,level,ctx){
    if(!ctx||!titles[id])return;
    const key=prefix(owner(),id);
    if(!ctx.room)ensure(ctx.game);
    const ident=tag(id+'|'+(ctx.room||ctx.game.roundId||ctx.game.historyId)+'|'+(ctx.round??''));
    if(!result){
      if(!active||active.id!==ident||active.key!==key)active={id:ident,key};
      return;
    }
    if(!active||active.key!==key||active.id!==ident||active.finished)return;
    active.finished=true;
    const kind=ctx.friend?'친구':'AI',difficulty=ctx.level||level||'기본';
    const peers=ctx.friend?ctx.peers||[]:[];
    const event={id:ident,at:Date.now(),day:stamp(),mode:String(mode),kind,level:difficulty,n:ctx.n,
      peers:peers.length?peers:[ctx.friend?'친구':id==='blackjack'&&ctx.n===1?'딜러':'AI '+difficulty],
      points:ctx.points,result,summary:String(summary).slice(0,130)};
    if(!put(key+'.pending.'+ident,event)){failures.add(key);notify(id);return;}
    sync(id).catch(()=>{});notify(id);
  }
  function retry(){
    const user=owner();if(!user)return;
    for(const id of Object.keys(titles))if(pending(user,id).length&&!running.has(prefix(user,id)))sync(id).catch(()=>{});
  }
  addEventListener('online',retry);
  addEventListener('DOMContentLoaded',()=>{
    if(typeof Wallet==='undefined')return;
    const pull=()=>{retry();if(owner()&&current()&&!running.has(prefix(owner(),initial())))sync(initial()).catch(()=>{});};
    let account=owner();Wallet.onChange(()=>{if(account!==owner()){account=owner();panel?.close();pull();}});
    Wallet.ready.then(pull).catch(()=>{});
  });
  let panel,selection,tab,request=0;
  function node(parent,tag,text,cls){
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(text!=null)el.textContent=text;parent.append(el);return el;
  }
  function rate(g){return count(g)?(100*g.win/count(g)).toFixed(1)+'%':'—';}
  function paint(){
    if(!panel?.open)return;
    const id=selection,user=owner(),key=prefix(user,id),s=local(user,id);
    const body=panel.querySelector('.mhBody'),stats=s.groups.all||blank();
    const status=panel.querySelector('.mhStatus');
    status.textContent=(user||'게스트')+' · '+(failures.has(key)?'동기화 확인 필요':!user?'이 기기에 저장':running.has(key)?'동기화 중…':pending(user,id).length?'전송 대기':'서버 확인 완료');
    body.replaceChildren();
    const row=node(body,'div',null,'mhStats');
    for(const [title,value] of [['승률',rate(stats)],['현재 연승',stats.run],['최고 연승',stats.record],['최고 기록',stats.high==null?'—':stats.high+labels(id)]]){
      const box=node(row,'div');node(box,'small',title);node(box,'b',value);
    }
    node(body,'p',count(stats)+'전  ·  '+stats.win+'승  '+stats.draw+'무  '+stats.loss+'패','mhTotal');
    const nav=node(body,'div',null,'mhTabs');
    for(const [value,title] of Object.entries({last:'최근 20',mode:'모드',type:'대전',level:'난이도',peer:'상대'})){
      const btn=node(nav,'button',title);btn.type='button';btn.setAttribute('aria-pressed',tab===value);
      btn.onclick=()=>{tab=value;paint();};
    }
    const list=node(body,'div',null,'mhRows');
    if(tab==='last'){
      for(const e of s.last){
        const line=node(list,'div',null,'mhRow');node(line,'b',outcome[e.result],e.result);
        const detail=node(line,'div');
        node(detail,'strong',modeName(id,e.mode)+(['century','catan','splendor'].includes(id)?' · '+e.n+'인':'')+' · '+e.kind+' · '+e.level);
        node(detail,'small',e.summary+(e.kind==='친구'?' · '+e.peers.join(', '):''));
        node(line,'time',new Date(e.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}));
      }
    }else{
      for(const [name,g] of Object.entries(s.groups).filter(([k])=>k.startsWith(tab+'/')).sort((a,b)=>count(b[1])-count(a[1]))){
        const value=name.slice(tab.length+1);
        const line=node(list,'div',null,'mhRow');
        node(line,'strong',tab==='mode'?modeName(id,value):value);
        node(line,'small',g.win+'승 '+g.draw+'무 '+g.loss+'패');node(line,'b',rate(g));
      }
    }
    if(!list.children.length)node(list,'p','표시할 전적이 없습니다.');
    if(tab==='peer')node(body,'small','친구 번호는 상대 브라우저별로 부여됩니다. 여러 명이 함께한 판은 각 상대와 함께한 대국 결과로 집계합니다.');
    if(s.imported)node(body,'small','이전 기록 '+s.imported+'판은 전체와 모드별 집계에 포함됩니다.');
    node(body,'small',({blackjack:'한 손의 순손익 기준입니다. 최고 기록은 한 손의 최대 순이익입니다.',poker:'각 판의 순손익 기준입니다. 최고 기록은 보유 칩입니다.',hula:'라운드별 승패를 집계합니다. 최고 기록은 한 대국 내 승수입니다.',tichu:'팀 기준 라운드 결과와 누적 점수를 기록합니다.',catan:'같이 쓰는 기기에서는 첫 번째 사람 자리를 기준으로 합니다.'})[id]||'최종 순위를 기준으로 기록합니다.');
    const reset=node(body,'button',titles[id]+' 전적 초기화','mhReset');
    reset.type='button';reset.disabled=running.has(key);
    reset.onclick=async()=>{
      if(!confirm(titles[id]+'의 모든 모드 전적을 초기화할까요? 칩과 진행 중인 게임은 유지됩니다.'))return;
      reset.disabled=true;
      try{await sync(id,true);if(!user)paint();}
      catch{if(selection===id)status.textContent='초기화 실패 · 연결 후 다시 시도하세요.';reset.disabled=false;}
    };
  }
  function refresh(){
    const id=selection,seq=++request;
    const task=sync(id);
    paint();task.then(()=>{if(seq===request)paint();}).catch(()=>{if(seq===request)paint();});
  }
  function open(id=initial()){
    if(!panel){
      panel=node(document.body,'dialog',null,'mhPanel');panel.id='matchHistory';panel.setAttribute('aria-label','내 전적');
      const head=node(panel,'div',null,'mhHead');
      node(head,'b','내 전적');const select=node(head,'select');select.setAttribute('aria-label','전적 게임');
      for(const [value,title] of Object.entries(titles))node(select,'option',title).value=value;
      select.onchange=()=>{selection=select.value;tab='last';refresh();};
      node(head,'button','새로고침').onclick=refresh;
      node(head,'button','닫기').onclick=()=>panel.close();
      node(panel,'div',null,'mhStatus').setAttribute('role','status');
      node(panel,'div',null,'mhBody');
    }
    selection=id;tab='last';panel.querySelector('select').value=id;
    if(!panel.open)panel.showModal();refresh();
  }
  addEventListener('walletopen',({detail:box})=>{
    if(box.querySelector('.mhOpen'))return;
    const btn=document.createElement('button');btn.type='button';btn.className='mhOpen';btn.textContent='내 전적 보기';
    btn.onclick=()=>open();box.querySelector('.sum').after(btn);
  });
  addEventListener('matchhistory',e=>{if(selection===e.detail)paint();});
  addEventListener('storage',e=>{if(panel?.open&&e.key===prefix(owner(),selection))paint();});
  return {capture,open,board,seats,ensure,sync,stats:(id,mode)=>{
    const data=local(owner(),id);
    return {...(data.groups['mode/'+mode]||blank()),last:data.last.filter(e=>e.mode===String(mode))};
  }};
})();
