import {connect} from './balatro-save.mjs?v=sync-limit-1'

const old='dng-run-v1',guest='__dng-v2:'
const read=k=>JSON.parse(localStorage.getItem(k)||'null')
const valid=m=>m?.version===1&&Array.isArray(m.seen)&&Array.isArray(m.routes)&&!!m.wins&&(!m.run||Array.isArray(m.run.deck))
function legacy(keys){
 const raw=keys?.[old]?.v
 if(!raw)return null
 const data=JSON.parse(raw)
 if(!valid(data))throw Error('invalid legacy DNG save')
 return data
}
function migrate(owner,key,fresh){
 // The active v1 slot and parked slots can belong to different accounts.
 const by=read('account-sync-v1')?.[old]?.by||''
 const marker='__dng-imported:'+by
 if(!read(marker)&&!read(guest)&&!by){
  const data=read(old)
  if(valid(data)){
   localStorage.setItem(guest,JSON.stringify(fresh(data)))
   localStorage.setItem(marker,'true')
  }
 }
 if(!owner||read(key))return
 const active=by===owner?read(old):null
 const parked=legacy(read('__table-saves:'+owner))
 if(valid(active)||parked)localStorage.setItem(key,JSON.stringify(fresh(valid(active)?active:parked)))
 else if(read(guest)){
  localStorage.setItem(key,localStorage.getItem(guest))
  localStorage.removeItem(guest)
 }
}
// Large decks repeat card descriptions across several piles. Keep the revision
// readable by Wallet's transaction even when the profile needs compression.
export async function encode(entry){
 if(typeof CompressionStream==='undefined'||JSON.stringify(entry).length<150000)return entry
 const stream=new Blob([JSON.stringify(entry.data)]).stream().pipeThrough(new CompressionStream('gzip'))
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
 let binary=''
 for(const byte of bytes)binary+=String.fromCharCode(byte)
 return {rev:entry.rev,at:entry.at,gzip:btoa(binary)}
}
export async function decode(entry){
 if(!entry.gzip)return entry
 const bytes=Uint8Array.from(atob(entry.gzip),c=>c.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 return {rev:entry.rev,at:entry.at,data:await new Response(stream).json()}
}
const game={id:'dng',record:'dng-v2',legacyRecord:'sync-dng-run',legacy,migrate,valid,encode,decode}
let session
export const openSave=notify=>(session=connect({game,notify}))

// Wallet normally flushes chips only. Give the last move time to commit too.
// An offline player can still sign out and retry on this device later.
let warned
document.addEventListener('click',async e=>{
 const button=e.target.closest('#walletOut'),s=session
 if(!button||!s?.pending)return
 if(warned===s){warned=null;return}
 e.preventDefault()
 e.stopImmediatePropagation()
 const note=document.querySelector('#walletNote')
 button.disabled=true
 note.textContent='모험을 서버에 저장하는 중입니다.'
 const until=Date.now()+6000
 while(session===s&&s.pending&&!s.conflict&&navigator.onLine&&Date.now()<until){
  s.sync()
  await new Promise(done=>setTimeout(done,200))
 }
 button.disabled=false
 if(session!==s||!button.closest('dialog[open]'))return
 if(!s.pending){button.click();return}
 warned=s
 note.textContent='모험이 아직 이 기기에만 있습니다. 다시 로그아웃을 누르면 이 기기에 보관합니다. 같은 아이디로 돌아와 저장 상태를 확인하세요.'
},true)

// Complete pending writes after navigating straight back to the table.
if(document.querySelector('script[data-dng-lobby]')&&typeof Wallet!=='undefined'){
 function resume(){
  session?.stop()
  session=Wallet.name?connect({game,lobby:true}):null
  session?.start()
 }
 Wallet.onChange(()=>{if(Wallet.name!==(session?.owner||''))resume()})
 addEventListener('online',resume)
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
}
