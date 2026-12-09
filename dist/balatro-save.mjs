// One revision covers the whole table. A hand, RNG and collection from different
// turns must never be merged. Keep the last acknowledged revision across reloads.
const file=location.protocol==='file:', wallet=!file&&typeof Wallet!=='undefined'?Wallet:null
const old='bt-balatro-1-', record='balatro-v2', prefix='__balatro-v2:', guest=prefix
const parse=v=>{try{return JSON.parse(v)}catch{return null}}
const get=k=>parse(localStorage.getItem(k))
const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
const id=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('')
const fresh=(data,base=null)=>({rev:id(),at:Date.now(),base,data})
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const dirty=x=>!!x&&x.rev!==x.base
const payload=({rev,at,data})=>({rev,at,data})
function legacy(read){
 const run=read('run'),stats=read('stats'),options=read('options')
 if(!run&&!stats&&!options)return null
 if(run?.profile&&stats){stats.progress=run.profile;delete run.profile}
 return {run,stats,options,sel:read('sel')||[],packIndex:read('packIndex')??-1}
}
function migrate(owner,key){
 const meta=get('account-sync-v1')||{}
 const fields=['run','stats','options']
 const owners=fields.map(k=>meta[old+k]?.by).filter(Boolean)
 if(!get('__balatro-migrated')&&owners.every(n=>n===owner)){
  const data=legacy(k=>get(old+k))
  if(data&&!get(key))put(key,fresh(data))
  if(data)put('__balatro-migrated',true)
 }
 // Claim guest play only once. If this ID already has a local save, leave
 // guest play available when signed out.
 if(owner&&!get(key)&&get(guest)){put(key,get(guest));localStorage.removeItem(guest)}
}
export function connect({lobby=false,notify=()=>{},reload=()=>location.reload(),game=null}={}){
 const owner=wallet?.name||'',root=game?.id||'balatro',slot=game?.record||record
 const key=(game?'__'+slot+':':prefix)+owner,backup='__'+root+'-backup:'+owner
 let status=file?'이 파일을 연 기기에 저장':owner?'서버 확인 중':'게스트 · 이 기기에 저장'
 let current=null,conflict=null,active=true,running,again=false,timer,started=false
 let verified=false
 const resetKey='__'+root+'-reset:'+owner
 const damagedKey='__'+root+'-damaged:'+owner
 const valid=()=>active&&(wallet?.name||'')===owner
 const announce=message=>{status=message;if(started&&valid())notify()}
 const failed=()=>announce('저장 실패 · 기기 저장 공간을 확인하세요')
 const changed=()=>{if(active){active=false;clearTimeout(timer);if(!lobby)reload()}}
 const write=value=>{put(key,value);current=value}
 try{
  if(file)current={data:legacy(k=>get(old+k))}
  else {if(game)game.migrate(owner,key,fresh);else migrate(owner,key);current=get(key)}
 }catch{failed()}
 function latest(){
  const value=get(key)
  if(value?.rev!==current?.rev){changed();return false}
  current=value
  return valid()
 }
 // Retain the previous single-slot backup when another device writes again.
 const historyKey='__'+root+'-history:'+owner
 function backups(){
  if(file)return []
  const entries=[get(backup),...(get(historyKey)||[])]
  return entries.filter((v,i)=>v?.rev&&v.data&&entries.findIndex(x=>x?.rev===v.rev)===i).slice(0,5)
 }
 // Keep the unchosen branch recoverable from Settings.
 function choose(value,other,base){
  put(historyKey,backups().filter(x=>x.rev!==other.rev&&x.rev!==value.rev).slice(0,4))
  put(backup,payload(other))
  write(value.rev===base?{...payload(value),base}:fresh(value.data,base))
  conflict=null
  changed()
 }
 async function reconcile(){
  if(!valid()||!latest())return
  if(!navigator.onLine)throw Error('offline')
  const wire=await wallet.loadRecord(slot,{save:true})
  // Only an unreadable record counts as damaged. A browser that cannot unzip keeps retrying.
  if(wire?.gzip&&game?.decode&&typeof DecompressionStream==='undefined')throw Error('unsupported browser')
  let remote=null,damaged=!!wire?.damaged
  if(wire&&!damaged){try{remote=game?.decode?await game.decode(wire):wire}catch{damaged=true}}
  if(remote&&(!remote.rev||!remote.data||typeof remote.data!=='object'||game&&!game.valid(remote.data)))damaged=true
  let base=damaged?(typeof wire?.rev==='string'&&wire.rev?wire.rev:'damaged'):remote?.rev??null
  if(!valid())return
  if(damaged){
   // Keep the raw record on this device, then replace the server copy with this device's save.
   remote=null
   try{put(damagedKey,{at:Date.now(),wire})}catch{}
   announce('서버 기록 손상 · 이 기기 기록으로 복구 중')
   if(current&&current.base!==base)write({...current,base,sending:null})
  }
  if(!remote&&!damaged){
   const oldCloud=(await wallet.loadRecord(game?.legacyRecord||'sync-bt-balatro',{save:true}))?.keys
   const data=game?game.legacy(oldCloud):legacy(k=>parse(oldCloud?.[old+k]?.v))
   if(data&&valid()){
    // Promote the older server format once, then compare both branches normally.
    const imported=payload(fresh(data))
    await wallet.compareRecord(slot,owner,null,game?.encode?await game.encode(imported):imported)
    again=true
    return
   }
  }
  if(!valid()||!latest())return
  conflict=null
  if(remote&&(!current||same(current.data,remote.data)||(!dirty(current)&&base!==current.base))){
   const different=!same(current?.data,remote.data)
   write({...payload(remote),base})
   if(different&&!lobby){changed();return}
  }
  if(!current){verified=true;announce(damaged?'서버 기록 손상 · 첫 플레이부터 새로 저장':'서버 연결됨 · 첫 플레이부터 자동 저장');return}
  // The page may have closed between the server commit and its acknowledgement.
  if(base&&current.sending===base)write({...current,base,sending:null})
  if(current.base!==base){
   if(!remote)throw Error('missing save')
   conflict={local:current,remote,base}
   announce('저장 기록 선택 필요')
   return
  }
  if(!dirty(current)){verified=true;announce('서버 저장 완료');return}
  announce('기기에 저장됨 · 서버 저장 중')
  const outgoing=payload(current)
  const encoded=game?.encode?await game.encode(outgoing):outgoing
  if(!valid()||!latest())return
  if(current.rev!==outgoing.rev){again=true;return}
  if(JSON.stringify(encoded).length>200000){
   announce('서버 용량 초과 · 이 기기에만 저장됨')
   return
  }
  write({...current,sending:outgoing.rev})
  const ok=await wallet.compareRecord(slot,owner,base,encoded)
  if(!valid()||!latest())return
  if(!ok){
   // Re-read after a competing commit. Avoid a tight retry loop on a
   // damaged record or an unavailable server.
   announce('다른 저장 기록 확인 중')
   timer=setTimeout(sync,500)
   return
  }
  write({...current,base:outgoing.rev,sending:null})
  if(dirty(current))again=true
  else {verified=true;announce('서버 저장 완료')}
 }
 function sync(){
  if(!owner||!valid())return
  clearTimeout(timer)
  if(running){again=true;return running}
  const slow=setTimeout(()=>{if(valid())announce('서버 응답 대기 · 동기화 미확인')},8000)
  const work=()=>reconcile()
  running=(navigator.locks?navigator.locks.request(key,work):work()).catch(error=>{
   verified=false
   const why=String(error?.code||error?.message||'')
   announce(/permission/i.test(why)?'서버 저장 권한 확인 필요':/auth|IndexedDB/i.test(why)?'인증 연결 실패 · 계정에서 다시 확인하세요':!navigator.onLine?'오프라인 · 이 기기에 보관 중':'서버 연결 대기 · 동기화 미확인')
   if(valid())timer=setTimeout(sync,15000)
  }).finally(()=>{clearTimeout(slow);running=null;if(again){again=false;sync()}})
  return running
 }
 function save(data){
  if(!valid())return
  try{
   if(file){
    for(const [k,v] of Object.entries(data))put(old+k,k==='run'&&v?{...v,profile:data.stats.progress}:v)
    return
   }
   if(!latest()||same(current?.data,data))return
   write({...fresh(JSON.parse(JSON.stringify(data)),current?.base),sending:current?.sending})
   if(owner){announce('기기에 저장됨 · 서버 저장 대기');clearTimeout(timer);timer=setTimeout(sync,160)}
  }catch{failed()}
 }
 // A reset is a new revision, never a database deletion. The backup is
 // separate from the conflict backup, scoped to this browser and account.
 function reset(data){
  try{
   if(!valid()||conflict||(!file&&!latest())||(owner&&(!verified||dirty(current)||!navigator.onLine)))return false
   const previous=file?legacy(k=>get(old+k)):current?.data
   if(previous)put(resetKey,{at:Date.now(),data:previous})
   else localStorage.removeItem(resetKey)
   if(file){
    for(const [k,v] of Object.entries(data))put(old+k,v)
   }else write(fresh(data,current?.base))
   changed()
   return true
  }catch{failed();return false}
 }
 const wake=()=>{if(valid()&&!file&&latest())sync()}
 if(!file&&!lobby){
  wallet?.onChange(()=>{if(!valid())changed()})
  addEventListener('storage',e=>{if(active&&(e.key===key||!e.key))latest()})
  addEventListener('online',wake)
  addEventListener('pageshow',e=>{if(e.persisted){if(!valid())changed();else wake()}})
  addEventListener('pagehide',sync)
  document.addEventListener('visibilitychange',()=>document.hidden?sync():wake())
 }
 return {
  reset,get resetBackup(){try{return get(resetKey)}catch{return null}},
  get pending(){return !!owner&&dirty(current)},get checked(){return !owner||verified&&!conflict},
  get backups(){try{return backups()}catch{return []}},
  owner,file,get status(){return status},get data(){return current?.data||{}},
  get conflict(){return conflict},get backup(){try{return !file&&get(backup)}catch{return null}},
  start(){started=true;return sync()},sync,save,stop(){active=false;clearTimeout(timer)},
  resolve(local){
   try{
    if(!conflict||!valid()||!latest())return
    const {remote,base}=conflict
    choose(local?current:remote,local?remote:current,base)
   }catch{failed()}
  },
  restore(rev){
   try{
    const entry=rev?backups().find(x=>x.rev===rev):get(backup)
    if(valid()&&!conflict&&latest()&&current&&entry)choose(entry,current,current.base)
   }catch{failed()}
  }
 }
}

// The lobby can finish a pending upload after immediate navigation or sign-in.
if(wallet&&document.querySelector('script[data-balatro-lobby]')){
 let session
 function resume(){
  session?.stop()
  if(!wallet.name)return
  session=connect({lobby:true})
  session.start()
 }
 let name=wallet.name
 wallet.onChange(()=>{if(wallet.name!==name){name=wallet.name;resume()}})
 addEventListener('online',resume)
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
}
