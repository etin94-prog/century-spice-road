'use strict';
// One chip balance shared by the 51 Worldwide money tables (blackjack, hold'em).
// It always lives in localStorage. With an ID it is also kept on the server at
// wallets/<token>, where the token is derived from ID + password on the device,
// so the same ID restores the balance on another phone. The password itself is
// never stored or sent.
// The token alone does not open the account: each Firebase session (one per
// browser) needs walletAccess/<token>/<uid>, granted only after a password check
// written to walletTry/<name hash>. The rules allow one check per name every
// 2 seconds, or every minute after 10 failures, so guessing a password online is slow.
// Ordinary play uploads only what was won or lost since the device last agreed
// with the server (chips - base). An explicit reset sets a new server baseline. A phone left open with an old number
// therefore cannot wipe out what another phone won. Each upload carries an id
// (pending.id, kept in localStorage until the answer is stored), so an upload
// whose answer was lost to a closed tab is recognised instead of counted twice.
const Wallet=(()=>{
  const key='worldwide-wallet-v1',START=1000,REFILL=500,MAX=1e9,LOW=10;
  // A reserved entry in the existing per-device operation map marks a reset.
  const RESET_EPOCH='0000000000000000';
  const epochOf=wallet=>wallet?.op?.[RESET_EPOCH]||'';
  const state={chips:START,base:START,name:'',token:'',guest:START,pending:null,device:'',moving:'',epoch:''};
  const listeners=new Set();
  let service,timer,running=null,queued=false,last=0,note='',saved=true;
  const clamp=n=>Math.max(0,Math.min(MAX,Math.round(n)));
  const count=n=>Number.isInteger(n)&&n>=0&&n<=MAX;
  const dirty=()=>!!state.token&&(state.chips!==state.base||!!state.pending);
  const opId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
  // A stake is out while a saved table is mid-hand. The saved games are the record,
  // so every page and tab agrees, and a hand abandoned in a closed tab still counts.
  const tables=['worldwide-blackjack-v1','worldwide-holdem-v1'];
  // A table asking about itself passes its own key: its in-memory phase is the
  // truth for it, even when its own save could not be written.
  function holding(own){
    try{const b=own!==tables[0]&&JSON.parse(localStorage.getItem(tables[0]));if(b&&Number.isInteger(b.base)&&!['bet','result'].includes(b.phase))return true;}catch{}
    try{const h=own!==tables[1]&&JSON.parse(localStorage.getItem(tables[1]));if(h&&Number.isInteger(h.players?.[0]?.buyin)&&h.phase!=='result')return true;}catch{}
    return false;
  }
  // Every write starts from what is in storage now, so two tabs never overwrite
  // each other's chips with a stale copy. While storage refuses writes, memory is
  // the only up-to-date copy and storage is not read back.
  function read(){
    if(!saved)return;
    try{
      const s=JSON.parse(localStorage.getItem(key));
      if(s&&count(s.chips)){
        const signed=typeof s.name==='string'&&/^[a-f0-9]{64}$/.test(s.token||'');
        const p=s.pending;
        Object.assign(state,{chips:s.chips,name:signed?s.name:'',token:signed?s.token:'',
          base:signed&&count(s.base)?s.base:s.chips,guest:count(s.guest)?s.guest:START,
          epoch:signed&&/^[a-f0-9]{16}$/.test(s.epoch||'')?s.epoch:'',
          pending:signed&&p&&typeof p.id==='string'&&count(p.chips)&&count(p.base)?p:null,
          device:s.device!==RESET_EPOCH&&/^[a-f0-9]{16}$/.test(s.device||'')?s.device:state.device,
          moving:/^[a-f0-9]{64}$/.test(s.moving||'')?s.moving:''});
      }
    }catch{}
  }
  function store(){try{localStorage.setItem(key,JSON.stringify({...state,dirty:dirty()}));saved=true;}catch{saved=false;}}
  function emit(){paint();listeners.forEach(f=>f());}
  function soon(){clearTimeout(timer);timer=setTimeout(sync,700);}
  function set(n){
    if(!Number.isFinite(n))return state.chips;
    const change=clamp(n)-state.chips;
    if(!change)return state.chips;
    read();state.chips=clamp(state.chips+change);store();emit();
    if(state.token)soon();
    return state.chips;
  }
  let connecting;
  async function db(){
    if(service)return service;
    if(!connecting)connecting=connectDatabase().finally(()=>{connecting=null;});
    return connecting;
  }
  async function connectDatabase(){
    const local=['127.0.0.1','localhost'].includes(location.hostname)&&new URL(location.href).searchParams.has('emulator');
    const config=local?{projectId:'demo-century',apiKey:'demo-key',databaseURL:'https://demo-century-default-rtdb.firebaseio.com'}:await fetch('./firebase-config.json').then(r=>{if(!r.ok)throw Error('서버 설정을 불러오지 못했습니다.');return r.json();});
    const base='https://www.gstatic.com/firebasejs/13.0.0/';
    const [app,auth,d]=await Promise.all(['firebase-app','firebase-auth','firebase-database'].map(n=>import(base+n+'.js')));
    const instance=app.getApps()[0]||app.initializeApp(config);
    const a=auth.getAuth(instance),database=d.getDatabase(instance);
    if(local&&!a.emulatorConfig){auth.connectAuthEmulator(a,'http://127.0.0.1:9099',{disableWarnings:true});d.connectDatabaseEmulator(database,'127.0.0.1',9000);}
    await a.authStateReady();if(!a.currentUser)await auth.signInAnonymously(a);
    // An embedded browser can lose its realtime transport while ordinary
    // HTTPS still works. Reuse the current Firebase session for that path.
    const recordRequest=async path=>{
      if(!a.currentUser)throw Error('auth-unavailable');
      const base=local?'http://127.0.0.1:9000':config.databaseURL;
      const url=new URL(path+'.json',base+'/');
      if(local)url.searchParams.set('ns','demo-century-default-rtdb');
      url.searchParams.set('auth',await a.currentUser.getIdToken());
      const response=await fetch(url,{cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw Error(response.status===401||response.status===403?'permission-denied':'server-unavailable');
      return response.json();
    };
    service={recordRequest,uid:()=>a.currentUser?.uid||'',offset:()=>new Promise(done=>{setTimeout(()=>done(0),2000);d.onValue(d.ref(database,'.info/serverTimeOffset'),v=>done(v.val()||0),{onlyOnce:true});}),get:path=>d.get(d.ref(database,path)),update:values=>d.update(d.ref(database),values),transact:(path,change)=>d.runTransaction(d.ref(database,path),change),now:d.serverTimestamp};
    return service;
  }
  const hex=buffer=>Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
  const bytes=text=>new TextEncoder().encode(text);
  async function derive(name,password){
    const material=await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveBits']);
    return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes('worldwide-wallet:'+name.toLowerCase()),iterations:150000},material,256));
  }
  const nameKey=async name=>hex(await crypto.subtle.digest('SHA-256',bytes('worldwide-name:'+name.toLowerCase())));
  // Ask the server to let this Firebase session use the account. A session that was
  // let in before is remembered by the server; otherwise one password check is spent.
  let granted='',oldRules=false;
  const denied=error=>/PERMISSION_DENIED|permission/i.test(error?.message||'');
  const pause=ms=>new Promise(done=>setTimeout(done,ms));
  async function grant(s,token,name){
    const uid=s.uid();
    if(!uid)throw Error('auth-unavailable');
    if(granted===token+':'+uid)return;
    const access='walletAccess/'+token+'/'+uid;
    // The rules always let a session read its own access entry. A refusal means the
    // server still runs the older rules, which need no access entry.
    let known;
    try{known=(await s.get(access)).exists();}
    catch(error){if(denied(error)){granted=token+':'+uid;oldRules=true;return;}throw error;}
    if(known){granted=token+':'+uid;return;}
    const key=await nameKey(name),attempt='walletTry/'+key;
    for(let round=0;round<3;round++){
      const [at,n,offset]=await Promise.all([s.get(attempt+'/at'),s.get(attempt+'/n'),s.offset()]);
      const last=at.val(),count=Number.isInteger(n.val())?n.val():0;
      const wait=last?last+(count>=10?60000:2000)-(Date.now()+offset):0;
      if(wait>4000)throw Error('로그인 시도가 너무 잦습니다. '+Math.ceil(wait/1000)+'초 뒤에 다시 시도하세요.');
      if(wait>0)await pause(wait+150);
      const fresh=!last||Date.now()+offset>=last+3600000;
      try{await s.update({[attempt]:{uid,token,at:s.now(),n:fresh?1:count+1}});}
      catch(error){
        if(!denied(error))throw error;
        // Another tab of this browser may have just been let in.
        if((await s.get(access)).exists()){granted=token+':'+uid;return;}
        continue;
      }
      try{await s.update({['wallets/'+token+'/key']:key,[access]:key,[attempt]:null});}
      catch(error){if(denied(error))throw Error('wrong-password');throw error;}
      granted=token+':'+uid;
      return;
    }
    throw Error('로그인 시도가 너무 잦습니다. 잠시 뒤에 다시 시도하세요.');
  }
  function check(name,password){
    if(!/^[0-9A-Za-z가-힣_]{2,12}$/.test(name))throw Error('아이디는 한글·영문·숫자 2~12자입니다.');
    if(password.length<6||password.length>64)throw Error('비밀번호는 6자 이상입니다.');
    if(!globalThis.crypto?.subtle)throw Error('이 주소에서는 계정을 쓸 수 없습니다. HTTPS로 접속하세요.');
  }
  // One reconcile at a time, across tabs too: two tabs must not both upload the
  // same winnings.
  const exclusive=work=>navigator.locks?navigator.locks.request(key,work):work();
  async function reconcile(){
    read();
    if(!state.token&&state.moving)await settleMove(await db());
    const token=state.token,before=state.chips;
    if(!token)return;
    try{
      const s=await db(),path='wallets/'+token;
      await grant(s,token,state.name);
      const key=await nameKey(state.name);
      let local=state.chips,server;
      if(dirty()){
        // Upload only under an id that is in storage: a reload must find the same id,
        // or the same win would go up again under a new one.
        if(!state.pending){state.pending={id:opId(),chips:state.chips,base:state.base,epoch:state.epoch};store();if(!saved){state.pending=null;throw Error('storage');}}
        const p=state.pending,epoch=p.epoch??state.epoch;local=p.chips;
        // The first run may see an empty cache; the server then replays it with the
        // real wallet. Each device's last upload id is kept under op/<device>, so a
        // retry is recognised even after other devices have written since.
        const device=state.device;
        const done=await s.transact(path,wallet=>{
          const ops=wallet&&wallet.op&&typeof wallet.op==='object'?wallet.op:{};
          // A phone that last played before a reset cannot add its old balance delta to the reset wallet.
          if(ops[device]===p.id||(wallet&&epochOf(wallet)!==epoch))return;
          return {name:wallet?wallet.name:state.name,...(oldRules?{}:{key:wallet?.key||key}),chips:clamp((wallet?wallet.chips:p.base)+p.chips-p.base),at:s.now(),op:{...ops,[device]:p.id}};
        });
        server=done.snapshot.val();
      }else{
        const snap=await s.get(path);
        server=snap.exists()?snap.val():null;
      }
      read();
      if(state.token!==token||!count(server?.chips))return;
      // Preserve edits made while syncing only if they belong to the same reset epoch.
      const epoch=epochOf(server),unposted=state.epoch===epoch?state.chips-local:0;
      state.chips=clamp(server.chips+unposted);state.base=server.chips;state.epoch=epoch;
      state.pending=null;store();note='';last=Date.now();
    }catch{note='서버 연결 안 됨 · 이 기기에 보관 중';}
    if(state.chips!==before)emit();
  }
  function sync(){
    clearTimeout(timer);
    if(!state.token&&!state.moving)return Promise.resolve();
    if(running){queued=true;return running;}
    running=Promise.resolve().then(()=>exclusive(reconcile)).catch(()=>{}).then(()=>{
      running=null;paint();
      if(queued||(dirty()&&!note)){queued=false;soon();}
    });
    return running;
  }
  // A register whose answer never came: if the server took the chips, finish that
  // sign-in; otherwise forget it. Until then the guest chips are not used again.
  async function settleMove(s){
    read();
    if(state.token||!state.moving)return;
    const token=state.moving;
    let snap;
    try{snap=await s.get('wallets/'+token);}
    catch(error){if(!denied(error))throw error;snap=null;}
    read();
    if(state.token||state.moving!==token)return;
    const wallet=snap?.exists()?snap.val():null;
    if(wallet&&Number.isInteger(wallet.chips))Object.assign(state,{name:wallet.name,token,chips:wallet.chips,base:wallet.chips,guest:START,pending:null,moving:'',epoch:epochOf(wallet)});
    else state.moving='';
    store();emit();
  }
  // An account needs storage for its upload ids; without it, stay a guest.
  function writable(){
    try{localStorage.setItem(key+'-probe','1');localStorage.removeItem(key+'-probe');return true;}catch{return false;}
  }
  async function register(name,password){
    check(name,password);
    if(!writable())throw Error('이 브라우저는 저장이 막혀 있어 아이디를 쓸 수 없습니다.');
    const s=await db(),token=await derive(name,password),key=await nameKey(name),taken='walletNames/'+key,uid=s.uid();
    if(!uid)throw Error('서버에 연결하지 못했습니다.');
    await settleMove(s);
    if(state.token)throw Error('이미 로그인되어 있습니다.');
    if((await s.get(taken)).exists())throw Error('이미 있는 아이디입니다. 로그인하세요.');
    read();
    if(state.token)throw Error('이미 로그인되어 있습니다.');
    const chips=state.chips;
    // Marked first: if the answer is lost after the server took the chips, the next
    // visit finishes this sign-in instead of keeping the chips as a guest too.
    state.moving=token;store();
    // The ID and its wallet are written together, so a dropped connection cannot
    // leave an ID that nobody can use.
    try{
      try{await s.update({[taken]:true,['wallets/'+token]:{name,key,chips,at:s.now()},['walletAccess/'+token+'/'+uid]:key});}
      catch(error){
        // The older rules know neither the access entry nor the name hash.
        if(!denied(error)||(await s.get(taken).then(v=>v.exists(),()=>true)))throw error;
        await s.update({[taken]:true,['wallets/'+token]:{name,chips,at:s.now()}});
        oldRules=true;
      }
    }
    catch(error){
      let made=false;
      try{made=(await s.get('wallets/'+token)).exists();}catch{}
      if(!made){read();state.moving='';store();throw error;}
    }
    granted=token+':'+uid;
    // The guest chips moved into the account; logging out later starts a fresh guest.
    read();
    // Another tab logged in meanwhile: keep that login; the guest chips are spent.
    if(state.token&&state.token!==token){state.guest=START;state.moving='';store();emit();return;}
    Object.assign(state,{name,token,base:chips,guest:START,pending:null,moving:'',epoch:''});store();emit();
    if(dirty())soon();
  }
  async function login(name,password){
    check(name,password);
    if(!writable())throw Error('이 브라우저는 저장이 막혀 있어 아이디를 쓸 수 없습니다.');
    const s=await db();
    await settleMove(s);
    const token=await derive(name,password);
    if(!(await s.get('walletNames/'+await nameKey(name))).exists())throw Error('없는 아이디입니다. 새 아이디로 만들어 주세요.');
    try{await grant(s,token,name);}
    catch(error){if(error.message==='wrong-password')throw Error('비밀번호가 다릅니다.');throw error;}
    const snap=await s.get('wallets/'+token);
    if(!snap.exists())throw Error('비밀번호가 다릅니다.');
    read();
    const saved=snap.val(),chips=Number.isInteger(saved.chips)?saved.chips:state.chips;
    const guest=state.token?state.guest:state.moving===token?START:state.chips;
    Object.assign(state,{name:saved.name,token,guest,chips,base:chips,pending:null,moving:'',epoch:epochOf(saved)});store();emit();
  }
  // The account's chips stay with the account. The device goes back to the guest
  // balance it had before logging in, so logging out cannot copy chips into a new ID.
  async function logout(){
    read();
    if(dirty())await Promise.race([sync(),new Promise(done=>setTimeout(done,6000))]);
    if(dirty())throw Error('칩이 아직 서버에 저장되지 않았습니다. 연결을 확인한 뒤 다시 로그아웃하세요.');
    read();
    if(dirty())throw Error('칩이 아직 서버에 저장되지 않았습니다. 연결을 확인한 뒤 다시 로그아웃하세요.');
    Object.assign(state,{name:'',token:'',chips:state.guest,base:state.guest,pending:null,epoch:''});store();emit();
  }
  function resetChips(){
    return exclusive(async()=>{
      read();
      const {token,device}=state;
      if(!token)throw Error('아이디로 로그인한 뒤 칩을 초기화할 수 있습니다.');
      const s=await db(),path='wallets/'+token;
      await grant(s,token,state.name);
      const key=await nameKey(state.name);
      const existing=await s.get(path);
      if(!existing.exists())throw Error('서버에 계정이 없습니다. 다시 로그인해 주세요.');
      const epoch=opId();
      const done=await s.transact(path,wallet=>{
        // The transaction may initially run before Firebase fills its local cache.
        const current=wallet??existing.val();
        return {name:current.name,...(oldRules?{}:{key:current.key||key}),chips:REFILL,at:s.now(),op:{...current.op,[RESET_EPOCH]:epoch,[device]:epoch}};
      });
      const current=done.snapshot.val();
      if(!done.committed||current?.chips!==REFILL||epochOf(current)!==epoch)
        throw Error('서버에서 칩 초기화를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      read();
      if(state.token===token){
        Object.assign(state,{chips:REFILL,base:REFILL,pending:null,epoch});
        store();note='';last=Date.now();emit();
      }
    });
  }
  // Other games keep their own record with the same ID, at accountData/<token>/<record>
  // (for example the Culdcept story's cards and books). Without an ID there is nothing on the server.
  const recordName=name=>{if(!/^[a-z0-9-]{1,32}$/.test(name))throw Error('기록 이름이 올바르지 않습니다.');return name;};
  function bounded(task,ms){
    let timer;
    return Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('sync-timeout')),ms);})]).finally(()=>clearTimeout(timer));
  }
  const parsed=text=>{try{const v=JSON.parse(text);return v&&typeof v==='object'?v:null;}catch{return null;}};
  // The revision a stored entry claims, or 'damaged' when it has none.
  const revision=entry=>{const v=parsed(entry?.data);return typeof v?.rev==='string'&&v.rev?v.rev:'damaged';};
  // Game saves (balatro-save.mjs connect(), which passes {save:true}) read over HTTPS first,
  // with a bounded realtime fallback, and report an unreadable record as {damaged:true}.
  // The names stay listed for pages still holding an older balatro-save.mjs.
  const saves=['inscryption-v2','sync-board-inscryption','balatro-v2','sync-bt-balatro','landlord-v2','sync-landlord-run','dng-v2','sync-dng-run','passant-v2','sync-passant-v1','gambonanza-v1','sync-gambonanza-v1','roguehanafuda-v2','sync-roguehanafuda-v1'];
  async function loadRecord(name,options){
    read();if(!state.token)return null;
    const token=state.token,path='accountData/'+token+'/'+recordName(name),s=await db();
    await grant(s,token,state.name);
    if(options?.save===true||saves.includes(name)){
      let entry;
      try{entry=await s.recordRequest(path);}
      catch(error){
        if(error.message==='permission-denied')throw error;
        const connected=await bounded(s.get('.info/connected'),12000);
        if(!connected.val())throw error;
        entry=(await bounded(s.get(path),12000)).val();
      }
      // A record that cannot be read is reported, not thrown, so the game can replace it.
      return entry?parsed(entry.data)??{damaged:true,raw:String(entry.data??'').slice(0,200000)}:null;
    }
    const snap=await s.get(path);
    if(!snap.exists())return null;
    try{return JSON.parse(snap.val().data);}catch{return null;}
  }
  // Every record of the ID at once, in one read: {record: value}.
  async function loadRecords(){
    read();if(!state.token)return null;
    const s=await db();await grant(s,state.token,state.name);
    const snap=await s.get('accountData/'+state.token),all=snap.exists()?snap.val():{},out={};
    for(const [name,entry] of Object.entries(all||{})){try{out[name]=JSON.parse(entry.data);}catch{/* A damaged record is skipped. */}}
    return out;
  }
  async function saveRecord(name,value,owner){
    read();if(!state.token||(owner&&owner!==state.name))return false;
    const token=state.token,owned=state.name,s=await db();
    if(state.token!==token)return false;
    await grant(s,token,owned);
    await s.update({['accountData/'+token+'/'+recordName(name)]:{data:JSON.stringify(value),at:s.now()}});
    return true;
  }
  // A resumable game must not overwrite a different device's newer turn. Pin the
  // destination before awaiting Firebase, and compare revisions inside its transaction.
  async function compareRecord(name,owner,expected,value){
    read();
    if(!state.token||state.name!==owner)throw Error('로그인 계정이 변경되었습니다.');
    const token=state.token,path='accountData/'+token+'/'+recordName(name);
    const s=await db(),data=JSON.stringify(value);
    await grant(s,token,owner);
    if(data.length>200000)throw Error('기록이 서버 저장 한도를 넘었습니다.');
    const initial=(await s.get(path)).val();
    read();
    if(state.token!==token)throw Error('로그인 계정이 변경되었습니다.');
    const result=await s.transact(path,current=>{
      const entry=current??initial;
      if(entry&&revision(entry)!==expected)return;
      if(!entry&&expected!==null)return;
      return {data,at:s.now()};
    });
    return result.committed;
  }
  // No free refill while a stake is out anywhere; otherwise an all-in would be free.
  function refill(own){return state.chips<LOW&&!holding(own)?set(REFILL):state.chips;}
  // ---- account dialog, shared by the lobby and the tables ----
  const css='#walletDialog{width:min(380px,94vw);max-height:90dvh;overflow:auto;overscroll-behavior:contain;padding:16px;background:#192f28;color:#f7efdf;border:1px solid #af996d;border-radius:12px;font:15px/1.4 system-ui,sans-serif}#walletDialog::backdrop{background:#081612bf}#walletDialog h2{margin:0 0 4px;font:600 20px Georgia,serif;color:#e6ca90}#walletDialog .sum{font-size:13px;color:#d5cdb9;margin:0 0 10px}#walletDialog .sum b{font-size:24px;color:#fff2ce;font-variant-numeric:tabular-nums;margin-right:4px}#walletDialog label{display:block;font-size:13px;margin-top:8px}#walletDialog input{display:block;width:100%;min-height:44px;margin-top:3px;padding:6px 10px;font:16px system-ui,sans-serif;color:#18282a;background:#fffdf5;border:1px solid #af996d;border-radius:8px}#walletDialog .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#walletDialog button{flex:1 1 auto;min-height:44px;padding:6px 12px;font:inherit;color:inherit;background:#20332d;border:1px solid #476053;border-radius:8px;cursor:pointer;touch-action:manipulation}#walletDialog button.primary{background:#edd29c;border-color:#ebd7ad;color:#252e22;font-weight:700}#walletDialog button:disabled{opacity:.55}#walletDialog #walletNote{min-height:1.4em;margin:8px 0 0;font-size:13px;color:#ffcf8a}#walletDialog small{display:block;margin-top:8px;font-size:12px;color:#b9c2b2}';
  let dialog;
  function build(){
    if(dialog)return dialog;
    document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
    dialog=document.createElement('dialog');dialog.id='walletDialog';dialog.setAttribute('aria-labelledby','walletTitle');
    dialog.innerHTML='<h2 id="walletTitle">내 칩 · 계정</h2><p class="sum"><b id="walletChips"></b>칩 · <span id="walletWho"></span></p>'
      +'<form id="walletForm"><label>아이디<input id="walletName" name="username" autocomplete="username" maxlength="12" required></label><label>비밀번호<input id="walletPass" name="password" type="password" autocomplete="current-password" maxlength="64" required></label>'
      +'<div class="acts"><button class="primary" type="submit" value="login">로그인</button><button type="submit" value="register">새 아이디 만들기</button></div>'
      +'<small>아이디를 만들면 지금 가진 칩과 모든 게임의 기록(진행·북·설정)이 그 아이디로 서버에 저장되고, 다른 기기에서도 같은 아이디로 이어서 쓸 수 있습니다. 로그아웃해도 기록은 아이디에 남습니다. 비밀번호는 다시 찾을 수 없으니 기억해 두세요.</small></form>'
      +'<div class="acts"><button type="button" id="walletRefill">무료 리필 '+REFILL+'칩</button><button type="button" id="walletReset">칩 초기화</button><button type="button" id="walletOut">로그아웃</button><button type="button" id="walletClose">닫기</button></div><p id="walletNote" role="status"></p>';
    document.body.appendChild(dialog);
    const q=id=>dialog.querySelector('#'+id),say=text=>{q('walletNote').textContent=text;};
    q('walletForm').onsubmit=async e=>{
      e.preventDefault();
      const make=dialog.dataset.mode?dialog.dataset.mode==='register':e.submitter?.value==='register',buttons=dialog.querySelectorAll('button');
      buttons.forEach(b=>b.disabled=true);say(make?'아이디를 만드는 중…':'로그인하는 중…');
      try{
        await (make?register:login)(q('walletName').value.trim(),q('walletPass').value);
        q('walletPass').value='';say(make?'아이디를 만들었습니다. 칩이 서버에 저장됩니다.':'로그인했습니다. 서버의 칩을 불러왔습니다.');
      }catch(error){say(/PERMISSION_DENIED|permission/i.test(error.message)?'서버가 계정 저장을 아직 허용하지 않습니다.':error.message||'서버에 연결하지 못했습니다.');}
      buttons.forEach(b=>b.disabled=b.type==='submit'&&b.hidden);paint();
    };
    const toggle=document.createElement('button');toggle.type='button';toggle.id='walletSwitch';
    toggle.onclick=()=>setMode(dialog.dataset.mode==='register'?'login':'register');
    q('walletForm').append(toggle);
    q('walletRefill').onclick=()=>{say(refill()>=LOW?'칩을 '+REFILL+'개로 채웠습니다.':'진행 중인 판에 건 칩이 있어 지금은 채울 수 없습니다.');};
    q('walletReset').onclick=async()=>{
      if(!window.confirm('칩이 500으로 초기화됩니다.'))return;
      const buttons=[q('walletReset'),q('walletOut')];
      buttons.forEach(button=>button.disabled=true);
      say('칩을 초기화하는 중…');
      try{await resetChips();say('칩을 500으로 초기화했습니다.');}
      catch(error){say(error.message||'서버에 연결하지 못했습니다.');}
      finally{buttons.forEach(button=>button.disabled=false);paint();}
    };
    q('walletOut').onclick=async()=>{
      q('walletOut').disabled=true;say('서버에 저장하는 중…');
      try{await logout();say('로그아웃했습니다. 칩은 아이디에 저장되어 있습니다.');}catch(error){say(error.message);}
      q('walletOut').disabled=false;
    };
    q('walletClose').onclick=()=>dialog.close();
    return dialog;
  }
  function paint(){
    if(state.name&&dialog?.dataset.mode)setMode('');
    const label=state.name||'게스트';
    document.querySelectorAll('[data-wallet-chips]').forEach(el=>{el.textContent=state.chips.toLocaleString('ko-KR');});
    document.querySelectorAll('[data-wallet-name]').forEach(el=>{el.textContent=state.name?state.name+(note?' · '+note:''):'게스트 · 아이디 만들기';});
    if(!dialog)return;
    const q=id=>dialog.querySelector('#'+id);
    q('walletChips').textContent=state.chips.toLocaleString('ko-KR');
    q('walletWho').textContent=state.name?label+' · 칩·게임 기록 서버 저장'+(note?' ('+note+')':''):'게스트 · 이 기기에만 저장';
    q('walletForm').hidden=!!state.name;q('walletOut').hidden=!state.name;q('walletReset').hidden=!state.name;q('walletRefill').hidden=state.chips>=LOW||holding();
  }
  function setMode(mode){
    const q=id=>dialog.querySelector('#'+id),split=mode==='login'||mode==='register',make=mode==='register';
    dialog.dataset.mode=split?mode:'';
    q('walletTitle').textContent=split?(make?'새 아이디 만들기':'기존 아이디로 로그인'):'내 칩 · 계정';
    q('walletNote').textContent='';
    q('walletPass').value='';q('walletPass').autocomplete=make?'new-password':'current-password';
    q('walletPass').placeholder=make?'6자 이상':'다른 기기에서 쓰던 비밀번호';
    q('walletName').placeholder=make?'한글·영문·숫자·밑줄 2~12자':'Board Game Table 아이디';
    for(const button of q('walletForm').querySelectorAll('button[type=submit]')){
      button.hidden=split&&button.value!==mode;button.disabled=button.hidden;
      button.classList.toggle('primary',button.value===(make?'register':'login'));
    }
    const primary=q('walletForm').querySelector('button.primary');
    primary.parentElement.prepend(primary);
    q('walletSwitch').hidden=!split;
    q('walletSwitch').textContent=make?'이미 아이디가 있어요 · 로그인':'처음 오셨나요? 새 아이디 만들기';
    if(dialog.open)q('walletName').focus();
  }
  function open(mode){build();setMode(state.name?'':mode);paint();dispatchEvent(new CustomEvent('walletopen',{detail:dialog}));if(!dialog.open)dialog.showModal();}

  read();
  if(!state.device&&globalThis.crypto?.getRandomValues){
    do {state.device=opId();} while(state.device===RESET_EPOCH);
    store();
  }
  addEventListener('storage',e=>{
    if(e.key===key||e.key===null){read();emit();}
    // A hand started or finished in another tab changes whether refills are held.
    else if(tables.includes(e.key)){paint();listeners.forEach(f=>f());}
  });
  addEventListener('pagehide',()=>{if(dirty())sync();});
  // A page that comes back (tab switch, unlocked phone, back/forward cache) may be
  // behind another tab or another device.
  addEventListener('pageshow',e=>{if(e.persisted){read();emit();sync();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden?dirty():dirty()||Date.now()-last>10000)sync();});
  document.addEventListener('click',e=>{if(e.target.closest('[data-wallet-open]'))open();});
  if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',paint);else paint();}
  const ready=sync();
  return {get chips(){return state.chips;},get name(){return state.name;},loadRecord,loadRecords,saveRecord,compareRecord,set,refill,open,onChange:f=>listeners.add(f),get held(){return holding();},heldBy:own=>holding(own),sync,ready,register,login,logout,START,REFILL,LOW};
})();
