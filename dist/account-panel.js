'use strict';
// The shared account window (wallet.js) gains two parts for every table:
// options that apply to all games (game speed) and the saved games that follow the ID.
// Saves are ordinary localStorage keys; account-sync.js already keeps them on the server
// per ID, so this only lists them, says where each is kept, and lets one be deleted.
const AccountPanel=(()=>{
  if(typeof document==='undefined'||typeof localStorage==='undefined')return null;
  const TITLES='save-titles-v1';
  // Keys that hold a game in progress, with a fallback name when no title was recorded.
  const families=[
    [/^ww-save-v1:(\d+)$/,m=>'월드 테이블 '+m[1]+'번'],
    [/^worldwide-blackjack-v1$/,()=>'22 · 블랙잭'],
    [/^worldwide-holdem-v1$/,()=>'23 · 텍사스 홀덤'],
    [/^worldwide-hula-v1$/,()=>'훌라'],
    [/^worldwide-tichu-v1$/,()=>'티츄'],
    [/^vegas-solo-v1$/,()=>'라스베이거스'],
    [/^catan-table-v1$/,()=>'카탄'],
    [/^splendor-solo-v1$/,()=>'스플렌더'],
    [/^century-duel-1$/,()=>'센추리: 향신료의 길'],
    [/^century-expedition-v1-(.+)$/,m=>'센추리 원정 · '+m[1]],
    [/^salon-v1-(.+)$/,m=>'살롱 · '+m[1]],
    [/^second-table-v1-(.+)$/,m=>'세컨드 테이블 · '+m[1]],
  ];
  const isSave=k=>families.some(([re])=>re.test(k));
  const fallbackName=k=>{for(const [re,name] of families){const m=k.match(re);if(m)return name(m);}return k;};
  const readTitles=()=>{try{return JSON.parse(localStorage.getItem(TITLES))||{};}catch{return {};}};
  const saveKeys=()=>{const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&isSave(k))out.push(k);}return out.sort();};
  const pageTitle=()=>document.title.replace(/\s*·\s*51 Worldwide Games$/,'').replace(/\s*·\s*Board Game Table$/,'').trim();

  // Remember which game wrote each save, so the list can name it from any page.
  const before=new Map(saveKeys().map(k=>[k,localStorage.getItem(k)]));
  function noteTitles(){
    const titles=readTitles();let changed=false;
    for(const k of saveKeys()){
      if(before.get(k)===localStorage.getItem(k)||titles[k]===pageTitle())continue;
      titles[k]=pageTitle();changed=true;before.set(k,localStorage.getItem(k));
    }
    if(changed)try{localStorage.setItem(TITLES,JSON.stringify(titles));}catch{}
  }
  addEventListener('pagehide',noteTitles);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)noteTitles();});

  const css='#walletDialog .acctPart{margin-top:14px;padding-top:10px;border-top:1px solid #476053}#walletDialog .acctPart h3{margin:0 0 6px;font:600 15px system-ui,sans-serif;color:#e6ca90}'
    +'#walletDialog .game-speed-option{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0}#walletDialog .game-speed-option select{min-height:44px;flex:1 1 150px;font:15px system-ui,sans-serif;border-radius:8px;border:1px solid #af996d;background:#fffdf5;color:#18282a;padding:4px 8px}#walletDialog .game-speed-option small{flex-basis:100%;margin-top:2px}'
    +'#walletDialog .acctSaves{list-style:none;margin:0;padding:0;display:grid;gap:6px}#walletDialog .acctSaves li{display:flex;align-items:center;gap:8px;padding:6px 8px;background:#20332d;border-radius:8px}#walletDialog .acctSaves span{flex:1;min-width:0;font-size:14px}#walletDialog .acctSaves em{display:block;font-style:normal;font-size:12px;color:#b9c2b2}#walletDialog .acctSaves button{flex:0 0 auto;min-height:44px;min-width:64px}';
  let styled=false;
  function where(k){
    const synced=typeof AccountSync!=='undefined'&&AccountSync?.tracked?.(k);
    if(!synced)return '이 기기에만 · 칩이 걸린 판';
    return typeof Wallet!=='undefined'&&Wallet.name?'아이디 '+Wallet.name+' · 서버 저장':'게스트 · 아이디를 만들면 서버로 옮겨집니다';
  }
  function render(dialog){
    noteTitles();
    if(!styled){document.head.append(Object.assign(document.createElement('style'),{textContent:css}));styled=true;}
    let box=dialog.querySelector('#acctExtras');
    if(!box){
      box=document.createElement('div');box.id='acctExtras';
      const options=document.createElement('section');options.className='acctPart';
      options.innerHTML='<h3>모든 게임 공통 옵션</h3>';
      if(typeof GameSpeed!=='undefined')GameSpeed.mount(options);
      const note=document.createElement('small');
      note.textContent='게임마다 고른 난이도·규칙·소리 설정도 아이디에 함께 저장되어 다른 기기에서 그대로 이어집니다.';
      options.append(note);
      const saves=document.createElement('section');saves.className='acctPart';
      saves.innerHTML='<h3>저장된 게임</h3><ul class="acctSaves"></ul>';
      box.append(options,saves);
      dialog.querySelector('#walletClose').parentElement.before(box);
    }
    const list=box.querySelector('.acctSaves'),titles=readTitles();
    list.replaceChildren();
    const keys=saveKeys();
    if(!keys.length){const li=document.createElement('li');li.textContent='진행 중인 게임이 없습니다.';list.append(li);}
    for(const k of keys){
      const li=document.createElement('li'),label=document.createElement('span'),em=document.createElement('em'),del=document.createElement('button');
      label.textContent=titles[k]||fallbackName(k);em.textContent=where(k);label.append(em);
      del.type='button';del.textContent='삭제';del.setAttribute('aria-label',(titles[k]||fallbackName(k))+' 저장 삭제');
      del.onclick=()=>{
        if(!confirm((titles[k]||fallbackName(k))+'의 진행 중인 판을 지웁니다. 되돌릴 수 없습니다.'))return;
        try{localStorage.removeItem(k);}catch{}
        before.delete(k);render(dialog);
      };
      li.append(label,del);list.append(li);
    }
  }
  addEventListener('walletopen',e=>render(e.detail));
  // Logging in or out changes where each save is kept.
  if(typeof Wallet!=='undefined')Wallet.onChange(()=>{const d=document.getElementById('walletDialog');if(d?.open)render(d);});
  return {render,saveKeys};
})();
