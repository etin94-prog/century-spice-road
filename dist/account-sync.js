'use strict';
// Every game's saved data follows the site ID (the Wallet account), so logging in once
// at the board game table carries progress, books and settings to every game and device.
// Games keep writing localStorage as before. This script watches those writes and keeps
// each key, with the time it was written, in a server record accountData/<token>/sync-<group>,
// where the group is the first two words of the key (cept-new, catan-table, ww-save …).
// Per key the newer write wins, so two devices playing different games never undo each other.
// Without an ID nothing leaves the device.
const AccountSync=(()=>{
  if(typeof Wallet==='undefined'||typeof localStorage==='undefined')return null;
  const META='account-sync-v1',LIMIT=190000;
  // Not synced: the chips (Wallet keeps them itself), the PS2 story (it has its own record),
  // a money table's hand in play (its stake is already in the chips), seats in a live room,
  // storage probes and backups, and library internals such as Firebase's __sak.
  const skip=/^(__|worldwide-wallet-v1|account-sync-v1|cept-ps2-route-v1|cept-room-seat-|firebase:|worldwide-blackjack-v1$|worldwide-holdem-v1$)|-(backup|probe)$/;
  // Balatro now migrates these legacy keys into one versioned, account-scoped save.
  const tracked=key=>typeof key==='string'&&key.length>0&&key!=='gambonanza-v1'&&key!=='passant-v1'&&key!=='dng-run-v1'&&key!=='board.inscryption.v1'&&!key.startsWith('bt-balatro-1-')&&!skip.test(key);
  const recordOf=key=>('sync-'+key.toLowerCase().replace(/[^a-z0-9]+/g,'-').split('-').filter(Boolean).slice(0,2).join('-')).slice(0,32);
  const proto=Storage.prototype,rawSet=proto.setItem,rawRemove=proto.removeItem,rawGet=proto.getItem;
  const script=document.currentScript,reloadable=script?.dataset.reload!=='off';
  const started=Date.now();
  let pulled=false,timer,touched=false,pushing=null,note='';
  const dirty=new Set();

  const readMeta=()=>{try{return JSON.parse(rawGet.call(localStorage,META))||{};}catch{return {};}};
  const writeMeta=meta=>{try{rawSet.call(localStorage,META,JSON.stringify(meta));}catch{/* Stamps are lost; the server copy wins next time. */}};
  // A stamp counts only for the account that wrote it, or for a guest (whose play moves into the ID).
  const localAt=(meta,key)=>{const m=meta[key];return m&&(m.by===''||m.by===Wallet.name)?m.at:0;};
  function keys(){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(tracked(k))out.push(k);}return out;}

  // Games use fixed storage keys. Park them by ID before changing the active
  // account, including offline writes and deletion stamps that still need upload.
  // Legacy Balatro stamps stay intact for its separate importer.
  function switchOwner(who){
    const meta=readMeta(),changed=[],prefix='__table-saves:';
    const readShelf=id=>JSON.parse(rawGet.call(localStorage,prefix+id)||'{}');
    const shelves=new Map();
    for(const k of new Set([...keys(),...Object.keys(meta).filter(tracked)])){
      const by=meta[k]?.by||'';
      if(!by||by===who){
        if(who)meta[k]={by:who,at:meta[k]?.at||1};
        continue;
      }
      if(!shelves.has(by))shelves.set(by,readShelf(by));
      shelves.get(by)[k]={v:rawGet.call(localStorage,k),at:meta[k].at};
    }
    // If quota is exhausted, never remove the active copy before parking it.
    for(const [id,values] of shelves)rawSet.call(localStorage,prefix+id,JSON.stringify(values));
    for(const k of Object.keys(meta)){
      if(!tracked(k)||!meta[k].by||meta[k].by===who)continue;
      rawRemove.call(localStorage,k);delete meta[k];changed.push(k);
    }
    if(who){
      for(const [k,e] of Object.entries(readShelf(who))){
        if(!tracked(k)||meta[k]?.at>e.at)continue;
        if(e.v===null)rawRemove.call(localStorage,k);else rawSet.call(localStorage,k,e.v);
        meta[k]={by:who,at:e.at};changed.push(k);
      }
    }
    rawSet.call(localStorage,META,JSON.stringify(meta));
    if(who){
      // Dedicated game importers still need legacy entries parked under this ID.
      const parked=Object.fromEntries(Object.entries(readShelf(who)).filter(([k])=>!tracked(k)));
      if(Object.keys(parked).length)rawSet.call(localStorage,prefix+who,JSON.stringify(parked));
      else rawRemove.call(localStorage,prefix+who);
    }
    return changed;
  }
  function activate(who){
    try{return switchOwner(who);}
    catch{note='기기 저장 공간 부족 · 계정 동기화 대기';return null;}
  }
  function stamp(key,value){
    const meta=readMeta();
    // Before the first pull a page's own start-up writes are weak: the server copy still wins.
    meta[key]={at:pulled||!Wallet.name?Date.now():(localAt(meta,key)||1),by:Wallet.name||''};
    writeMeta(meta);    if(Wallet.name){dirty.add(recordOf(key));soon();}
  }
  proto.setItem=function(key,value){
    const same=this===localStorage&&tracked(key)&&rawGet.call(this,key)===String(value);
    rawSet.call(this,key,value);
    if(this===localStorage&&tracked(key)&&!same)stamp(key,value);
  };
  proto.removeItem=function(key){
    const had=this===localStorage&&tracked(key)&&rawGet.call(this,key)!==null;
    rawRemove.call(this,key);
    if(had)stamp(key,null);
  };

  function soon(){clearTimeout(timer);timer=setTimeout(push,1500);}
  // The record as this device has it: every tracked key of the group with its stamp.
  function localRecord(name,meta){
    const out={};
    for(const k of keys())if(recordOf(k)===name)out[k]={v:rawGet.call(localStorage,k),at:localAt(meta,k)||1};
    for(const [k,m] of Object.entries(meta))if(m.by===Wallet.name&&recordOf(k)===name&&rawGet.call(localStorage,k)===null&&tracked(k))out[k]={v:null,at:m.at};
    return out;
  }
  // Newer per key wins.
  function combine(a,b){
    const out={...a};
    for(const [k,e] of Object.entries(b||{}))if(!out[k]||e.at>out[k].at)out[k]=e;
    return out;
  }
  const sizeOf=v=>JSON.stringify(v).length;
  // A group over the server's limit moves out only values this device wrote (newer than the
  // server's, or missing there), largest first; the server's own copy of such a key stays.
  // Entries that came from the server are never dropped: they may be another device's save.
  function fit(server,local){
    const merged=combine(server,local),moved=[];
    if(sizeOf(merged)<=LIMIT)return {merged,moved};
    const mine=Object.keys(merged).filter(k=>merged[k]===local[k]).sort((x,y)=>sizeOf(merged[y])-sizeOf(merged[x]));
    for(const k of mine){
      if(sizeOf(merged)<=LIMIT)break;
      if(server[k])merged[k]=server[k];else delete merged[k];
      moved.push(k);
    }
    return {merged,moved};
  }
  // A moved value gets a record of its own, sync-x-<hash of the key>; pull reads every sync- record.
  function solo(key){
    let a=0x811c9dc5,b=0x9747b28c^key.length;
    for(let i=0;i<key.length;i++){const c=key.charCodeAt(i);a=Math.imul(a^c,0x01000193)>>>0;b=Math.imul(b^c,0x5bd1e995)>>>0;}
    return 'sync-x-'+a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');
  }
  // Keys too big even for a record of their own stay on this device, per ID, until they fit.
  const KEPT='__account-sync-kept';
  const readKept=()=>{try{return JSON.parse(rawGet.call(localStorage,KEPT))||{};}catch{return {};}};
  function setKept(who,name,list){
    const all=readKept(),before=JSON.stringify(all[who]||[]);
    const mine=(all[who]||[]).filter(k=>recordOf(k)!==name).concat(list);
    if(JSON.stringify(mine)===before)return;
    if(mine.length)all[who]=mine;else delete all[who];
    try{if(Object.keys(all).length)rawSet.call(localStorage,KEPT,JSON.stringify(all));else rawRemove.call(localStorage,KEPT);}catch{}
    dispatchEvent(new CustomEvent('accountsyncnote'));
  }
  async function push(){
    clearTimeout(timer);
    if(!Wallet.name||!pulled||!dirty.size)return;
    if(pushing)return pushing.then(()=>dirty.size&&soon());
    const names=[...dirty];dirty.clear();
    const who=Wallet.name;
    pushing=(async()=>{
      for(const name of names){
        try{
          const server=(await Wallet.loadRecord(name))?.keys||{};
          if(Wallet.name!==who)return;
          const local=localRecord(name,readMeta()),{merged,moved}=fit(server,local),kept=[];
          for(const k of moved){
            const own=solo(k),value={v:1,keys:{[k]:local[k]}};
            if(sizeOf(value.keys)>LIMIT){kept.push(k);continue;}
            const there=(await Wallet.loadRecord(own))?.keys?.[k];
            if(Wallet.name!==who)return;
            if(!there||local[k].at>there.at)await Wallet.saveRecord(own,value,who);
          }
          // Left over 'too big' only when the server copy alone already was: nothing new to send.
          if(sizeOf(merged)<=LIMIT)await Wallet.saveRecord(name,{v:1,keys:merged},who);
          setKept(who,name,kept);
        }catch{dirty.add(name);note='서버 연결 안 됨 · 이 기기에 보관 중';}
      }
    })().finally(()=>{pushing=null;});
    return pushing;
  }

  // Bring the account's records down. Keys newer on the server replace this device's copy;
  // keys newer here (or missing there) go up.
  async function pull(){
    const who=Wallet.name;    if(!who||activate(who)===null){pulled=false;return 0;}
    let records;
    try{records=await Wallet.loadRecords();}catch{note='서버 연결 안 됨 · 이 기기에 보관 중';return 0;}
        if(Wallet.name!==who||!records)return 0;
    const meta=readMeta(),changed=[],remote={};
    for(const [name,record] of Object.entries(records)){
      if(!name.startsWith('sync-'))continue;
      for(const [k,e] of Object.entries(record?.keys||{})){
        // A key may sit in its group and in a record of its own (sync-x-…): the newest counts.
        if(e&&!(remote[k]?.at>=e.at))remote[k]=e;
        if(!tracked(k)||!(e.at>localAt(meta,k)))continue;
        const now=rawGet.call(localStorage,k);
        try{if(e.v===null)rawRemove.call(localStorage,k);else if(now!==e.v)rawSet.call(localStorage,k,e.v);}catch{continue;}
        meta[k]={at:e.at,by:who};
        if(now!==e.v)changed.push(k);
      }
    }
    writeMeta(meta);
    for(const k of keys()){
      const name=recordOf(k),theirs=remote[k];
      if(!theirs||localAt(meta,k)>theirs.at||!localAt(meta,k)&&!theirs)dirty.add(name);
    }
    for(const [k,m] of Object.entries(meta))if(m.by===who&&rawGet.call(localStorage,k)===null&&remote[k]?.v!==null&&tracked(k))dirty.add(recordOf(k));
    pulled=true;note='';
    if(dirty.size)soon();
    if(changed.length)refresh(changed);
    return changed.length;
  }

  // A game page read its save before the account's copy arrived: reload it while the
  // player has not started, otherwise offer to.
  function refresh(changed){
    dispatchEvent(new CustomEvent('accountsync',{detail:{changed}}));
    if(!reloadable)return;
    if(!touched&&Date.now()-started<8000&&!sessionStorage.getItem('account-sync-reloaded')){
      try{sessionStorage.setItem('account-sync-reloaded','1');}catch{}
      location.reload();return;
    }
    let bar=document.getElementById('accountSyncBar');
    if(!bar){
      bar=document.createElement('div');bar.id='accountSyncBar';bar.setAttribute('role','status');
      bar.style.cssText='position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;display:flex;gap:8px;align-items:center;padding:8px 10px;background:#192f28;color:#f7efdf;border:1px solid #af996d;border-radius:10px;font:14px system-ui,sans-serif;box-shadow:0 6px 20px #0008';
      const go=document.createElement('button'),no=document.createElement('button');
      go.textContent='새로고침';no.textContent='나중에';
      for(const b of [go,no])b.style.cssText='min-height:44px;padding:4px 12px;font:inherit;border-radius:8px;border:1px solid #476053;background:#20332d;color:inherit;touch-action:manipulation';
      go.style.background='#edd29c';go.style.color='#252e22';
      go.onclick=()=>location.reload();no.onclick=()=>bar.remove();
      bar.append('다른 기기의 기록을 불러왔습니다.',go,no);document.body.appendChild(bar);
    }
  }

  for(const type of ['pointerdown','keydown'])addEventListener(type,()=>{touched=true;},{once:true,capture:true});
  addEventListener('pagehide',()=>{push();});
  let lastPull=0,account=Wallet.name;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)push();
    else if(Wallet.name&&Date.now()-lastPull>30000){lastPull=Date.now();pull();}
  });
  const initialChanges=activate(account);
  if(initialChanges?.length)refresh(initialChanges);
  Wallet.onChange(()=>{
    if(Wallet.name===account)return;
    const previous=account;
    account=Wallet.name;pulled=false;dirty.clear();
    const changes=activate(account);
    // The chip tables and PS2 story change accounts in place. Navigation
    // would interrupt their Wallet listeners and any hand already in play.
    // Offer their usual refresh banner for other records. On pages that
    // read saves only at startup, discard the old in-memory game on logout.
    if(script?.hasAttribute('data-live-account'))touched=true;
    else if(reloadable&&previous){location.reload();return;}
    if(changes?.length)refresh(changes);
    if(account){lastPull=Date.now();pull();}
  });
  addEventListener('online',()=>{if(Wallet.name)pull();});
  // Another tab of this site wrote a key: its stamp is in the shared meta already.
  const ready=Promise.resolve(Wallet.ready).catch(()=>{}).then(()=>{lastPull=Date.now();return pull();});
  try{if(sessionStorage.getItem('account-sync-reloaded'))setTimeout(()=>{try{sessionStorage.removeItem('account-sync-reloaded');}catch{}},10000);}catch{}
  return {ready,pull,push,recordOf,tracked,get note(){return note;},get kept(){return Wallet.name?(readKept()[Wallet.name]||[]).slice():[];},get pending(){return [...dirty];}};
})();
