'use strict';
// Account settings for a game page that uses the site ID. For now only 로그 화투
// (roguehanafuda.html) loads it; the per-page rules below are ready for other games.
// A small gear opens "설정 · 계정": signed out it offers 로그인 / 새 아이디 만들기,
// signed in it offers 로그아웃 and a reset of this page's game records.
// A page can place the gear itself with an element marked [data-account-settings];
// otherwise a thin tab sits on the left edge, at a height where it covers no control.
const AccountSettings=(()=>{
  if(typeof Wallet==='undefined'||typeof document==='undefined')return null;
  const page=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
  const params=new URLSearchParams(location.search);
  const pick=(...names)=>{for(const n of names){const v=params.get(n);if(v)return v;}return (location.hash||'').replace(/^#/,'');};
  const esc=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const title=()=>(document.querySelector('h1')?.textContent||document.title||'').replace(/\s+/g,' ').trim().slice(0,40);

  // Records of games that keep their progress in plain localStorage keys. Removing a
  // key is stamped by account-sync.js, so the deletion reaches the server copy too.
  // Preferences (sound, theme, AI level, header) are kept.
  const keyed={
    spice:()=>({title:'센추리 · 향신료의 길',keys:/^century-duel-1/}),
    expedition:()=>{
      const combo=[12,13,123].includes(Number(params.get('combo')))?Number(params.get('combo')):0;
      return params.get('table')||params.get('room')?null:{keys:new RegExp('^century-expedition-v1-'+(combo||(params.get('edition')==='3'?3:2))+'$')};
    },
    catan:()=>({title:'카탄',keys:/^catan-table-v1/}),
    splendor:()=>({title:'스플랜더',keys:/^splendor-solo-v1/}),
    vegas:()=>({keys:/^vegas-solo-v1/}),
    tichu:()=>({keys:/^worldwide-tichu-v1/}),
    blackjack:()=>({keys:/^worldwide-blackjack-(v1|stats-v1)$/,stake:true}),
    'card-table':()=>params.get('game')==='hula'?{keys:/^worldwide-hula-v1$/}:{keys:/^worldwide-holdem-(v1|last-v1)$/,stake:true},
    'world-table':()=>{const id=Number(params.get('game'));return id?{keys:new RegExp('^ww-(save-v1:'+id+'|stats-v1:'+id+':.*)$')}:null;},
    second:()=>{const id=Number(params.get('game'));return id?{keys:new RegExp('^second-table-v1-'+id+'($|-)')}:null;},
    salon:()=>{const id=params.get('game');return id?{keys:new RegExp('^salon-v1-'+esc(id)+'$')}:null;},
    // Culdcept: campaign, stories, matches and travels. Card books, rule presets and
    // play settings stay. The PS2 story also has its own server record.
    cept:()=>({title:'컬드셉트',keys:ceptKeys,records:{'cept-ps2':ps2Fresh}}),
    'cept-new':()=>({title:'NEW 컬드셉트',keys:ceptKeys,records:{'cept-ps2':ps2Fresh}}),
  };
  const ceptKeys=/^(cept-lantern-campaign-v1|cept-ps2-route-v1(:.*)?|cept-ps2-route-seen-v1|cept-story-v1-.*|cept-evo-revolt-v1|cept-local-v1(-.*)?|cept-new-match-.*|cept-replay-shelf-v1|cept-new-vault|cept-new-hub|cept-new-(clear|best|seals|stamps)-.*|cept-new-last)$/;
  const ps2Fresh=()=>globalThis.CepterPS2Progress?.initial?.()||{cleared:[],played:{},wins:0,soloWins:0,starterSaved:false,cards:{},extra:[],medals:[],recent:null};
  // A game module with its own save (Balatro, 로그 화투 …) sets
  // globalThis.AccountGameReset={title,reset} (this file may load after it) or calls register.
  function register(game){globalThis.AccountGameReset=game;paint();}
  function current(){
    if(globalThis.AccountGameReset)return globalThis.AccountGameReset;
    const pageRules=globalThis.AccountSettingsGames?.[page]||keyed[page];
    const rule=typeof pageRules==='function'?pageRules({pick,esc}):pageRules;
    if(!rule)return null;
    return {title:rule.title||title(),keys:rule.keys,reset:()=>clearKeys(rule)};
  }
  async function clearKeys({keys:pattern,stake,records={}}){
    if(stake&&Wallet.held)throw Error('진행 중인 판에 칩이 걸려 있습니다. 판을 끝낸 뒤 초기화하세요.');
    // Before the account's first pull a deletion counts as older than the server copy
    // (account-sync.js), so wait for that pull before removing anything.
    const sync=typeof AccountSync!=='undefined'?AccountSync:null;
    if(sync){
      await Promise.race([sync.ready,new Promise(done=>setTimeout(done,8000))]);
      if(sync.note)throw Error('서버에 연결되지 않아 지금은 초기화할 수 없습니다. ('+sync.note+')');
    }
    const found=[];
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(pattern.test(k))found.push(k);}
    // The page keeps its game in memory and may save it again while closing:
    // from here until the reload, writes to these keys are dropped.
    const proto=Storage.prototype,set=proto.setItem;
    proto.setItem=function(key,value){if(this===localStorage&&pattern.test(key))return;return set.call(this,key,value);};
    for(const k of found)localStorage.removeItem(k);
    // A game that keeps its own server record gets a fresh one, and may not write the old one back.
    const names=Object.keys(records);
    if(names.length){
      const save=Wallet.saveRecord;
      for(const name of names)await save(name,records[name]());
      Wallet.saveRecord=(name,...rest)=>names.includes(name)?Promise.resolve(false):save(name,...rest);
    }
    if(sync){
      await Promise.race([sync.push(),new Promise(done=>setTimeout(done,6000))]);
      if(sync.pending.length)throw Error('이 기기에서는 지웠지만 서버에 아직 반영되지 않았습니다. 연결되면 자동으로 반영됩니다.');
    }
    return true;
  }

  // A thin tab on the left edge. It moves up or down to a height where it covers no control.
  const css='#acctGear{position:fixed;z-index:9990;left:0;top:calc(50% - 22px);width:24px;height:44px;padding:0 0 0 2px;display:grid;place-items:center;border-radius:0 10px 10px 0;border:1px solid #af996d;border-left:0;background:#192f28e6;color:#f1dca8;font:16px/1 system-ui,sans-serif;box-shadow:0 3px 12px #0007;cursor:pointer;touch-action:manipulation;margin-left:env(safe-area-inset-left)}'
    +'#acctGear:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}[data-account-settings]{cursor:pointer}'
    +'.acct-entry{margin-top:10px;min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid #af996d;background:#192f28;color:#f1dca8;font:600 14px system-ui,sans-serif;touch-action:manipulation}'
    +'#acctDialog{width:min(360px,94vw);max-height:90dvh;overflow:auto;padding:16px;background:#192f28;color:#f7efdf;border:1px solid #af996d;border-radius:12px;font:15px/1.45 system-ui,sans-serif}#acctDialog::backdrop{background:#081612bf}'
    +'#acctDialog h2{margin:0 0 6px;font:600 20px Georgia,serif;color:#e6ca90}#acctDialog h3{margin:14px 0 4px;font:600 15px system-ui,sans-serif;color:#e6ca90}#acctDialog p{margin:0;font-size:13px;color:#d5cdb9}'
    +'#acctDialog .who{font-size:14px;color:#f7efdf}#acctDialog .who b{color:#fff2ce}#acctDialog .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'
    +'#acctDialog button{flex:1 1 auto;min-height:44px;padding:6px 12px;font:inherit;color:inherit;background:#20332d;border:1px solid #476053;border-radius:8px;cursor:pointer;touch-action:manipulation}'
    +'#acctDialog button.primary{background:#edd29c;border-color:#ebd7ad;color:#252e22;font-weight:700}#acctDialog button.danger{background:#5a2620;border-color:#a85a4c;color:#ffe2d8}#acctDialog button:disabled{opacity:.55}'
    +'#acctDialog [hidden]{display:none!important}#acctDialog [role=status]{min-height:1.4em;margin-top:8px;font-size:13px;color:#ffcf8a}';
  let dialog,gear;
  function build(){
    if(dialog)return dialog;
    document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
    dialog=document.createElement('dialog');dialog.id='acctDialog';dialog.setAttribute('aria-labelledby','acctTitle');
    dialog.innerHTML='<h2 id="acctTitle">설정 · 계정</h2><p class="who" id="acctWho"></p>'
      +'<div class="acts" id="acctOut"><button type="button" class="primary" id="acctLogin">로그인</button><button type="button" id="acctJoin">새 아이디 만들기</button></div>'
      +'<div class="acts" id="acctIn"><button type="button" id="acctChips">내 칩 · 계정</button><button type="button" id="acctLogout">로그아웃</button></div>'
      +'<section id="acctGame"><h3>이 게임 기록</h3><p id="acctGameText"></p><div class="acts"><button type="button" class="danger" id="acctReset"></button></div></section>'
      +'<p role="status" id="acctNote"></p><div class="acts"><button type="button" id="acctClose">닫기</button></div>';
    document.body.appendChild(dialog);
    const q=id=>dialog.querySelector('#'+id),say=t=>{q('acctNote').textContent=t;};
    const toWallet=mode=>{dialog.close();Wallet.open(mode);};
    q('acctLogin').onclick=()=>toWallet('login');
    q('acctJoin').onclick=()=>toWallet('register');
    q('acctChips').onclick=()=>toWallet();
    q('acctClose').onclick=()=>dialog.close();
    q('acctLogout').onclick=async()=>{
      q('acctLogout').disabled=true;say('서버에 저장하는 중…');
      try{await Wallet.logout();say('로그아웃했습니다. 기록은 아이디에 남아 있습니다.');}
      catch(error){say(error.message||'로그아웃하지 못했습니다.');}
      q('acctLogout').disabled=false;paint();
    };
    q('acctReset').onclick=async()=>{
      const game=current();if(!game||!Wallet.name)return;
      if(!window.confirm('「'+game.title+'」 기록을 처음 상태로 초기화합니다.\n이 아이디의 다른 기기 기록도 함께 초기화됩니다. 칩과 다른 게임 기록은 그대로입니다.'))return;
      const buttons=dialog.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
      say('초기화하는 중…');
      try{
        if(await game.reset()===false)throw Error('서버 저장이 끝난 뒤 다시 시도하세요. (오프라인이거나 저장 중입니다)');
        say('초기화했습니다. 다시 불러옵니다…');
        setTimeout(()=>location.reload(),400);
        return;
      }catch(error){say(error.message||'초기화하지 못했습니다.');}
      buttons.forEach(b=>b.disabled=false);paint();
    };
    return dialog;
  }
  function paint(){
    if(gear)gear.title=gear.ariaLabel='설정 · 계정 ('+(Wallet.name||'게스트')+')';
    if(!dialog)return;
    const q=id=>dialog.querySelector('#'+id),signed=!!Wallet.name,game=current();
    q('acctWho').innerHTML=signed?'<b></b> 로그인 중 · 기록을 서버에 저장':'게스트 · 이 기기에만 저장';
    if(signed)q('acctWho').querySelector('b').textContent=Wallet.name;
    q('acctOut').hidden=signed;q('acctIn').hidden=!signed;
    q('acctGame').hidden=!signed||!game;
    if(game){
      q('acctReset').textContent='「'+game.title+'」 기록 초기화';
      q('acctGameText').textContent=game.note||'이 게임의 진행·기록만 지웁니다. 칩, 소리·테마 설정, 다른 게임은 그대로입니다.';
    }
  }
  function open(){build();dialog.querySelector('#acctNote').textContent='';paint();if(!dialog.open)dialog.showModal();}
  let placing;
  const control='button,a[href],input,select,textarea,[role=button],[data-a],[tabindex]:not([tabindex="-1"])';
  function covers(top){
    const x=[2,12,22],y=[top+3,top+22,top+41];
    for(const px of x)for(const py of y)for(const el of document.elementsFromPoint(px,py)){
      if(el===gear||el===document.body||el===document.documentElement)continue;
      if(el.closest(control)&&!el.closest('#acctGear'))return true;
    }
    return false;
  }
  function place(){
    if(!gear)return;
    const h=innerHeight;
    for(const f of [.5,.42,.58,.34,.66,.26,.74,.18,.82])
      {const top=Math.round(h*f-22);if(!covers(top)){gear.style.top=top+'px';return;}}
    gear.style.top='';
  }
  function mount(){
    document.addEventListener('click',e=>{if(e.target.closest('[data-account-settings]'))open();});
    build();
    if(!document.querySelector('[data-account-settings]')){
      gear=document.createElement('button');gear.type='button';gear.id='acctGear';gear.textContent='⚙';
      gear.setAttribute('aria-haspopup','dialog');gear.onclick=open;
      document.body.appendChild(gear);
      place();
      addEventListener('resize',()=>{clearTimeout(placing);placing=setTimeout(place,250);});
      addEventListener('load',()=>setTimeout(place,600));
    }
    paint();
  }
  Wallet.onChange(paint);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  return {open,register,paint,get game(){return current();}};
})();
