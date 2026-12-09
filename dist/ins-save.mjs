import {connect} from './balatro-save.mjs?v=sync-limit-1'

const legacyKey='board.inscryption.v1',guest='__inscryption-v2:'
const get=k=>JSON.parse(localStorage.getItem(k)||'null')
const valid=data=>!!data&&typeof data==='object'&&['g','story','modSave'].every(k=>data[k]==null||data[k].version===1)
function legacy(keys){
 const value=keys?.[legacyKey]?.v
 if(!value)return null
 const data=JSON.parse(value)
 if(!valid(data))throw Error('invalid legacy save')
 return data
}
function migrate(owner,key,fresh){
 const stamp=get('account-sync-v1')?.[legacyKey]?.by||''
 const marker='__inscryption-imported:'+owner
 if(!get(marker)&&!get(key)){
  const parked=owner?legacy(get('__table-saves:'+owner)):null
  const data=(!stamp||stamp===owner)&&!get('__inscryption-imported-active')?get(legacyKey):null
  const value=stamp===owner&&data||parked||data
  if(valid(value)){
   localStorage.setItem(key,JSON.stringify(fresh(value)))
   if(value===data)localStorage.setItem('__inscryption-imported-active','true')
   localStorage.setItem(marker,'true')
  }
 }
 if(owner&&!get(key)&&get(guest)){
  localStorage.setItem(key,localStorage.getItem(guest))
  localStorage.removeItem(guest)
 }
}
const game={id:'inscryption',record:'inscryption-v2',legacyRecord:'sync-board-inscryption',legacy,migrate,valid}
export function openSave(notify){return connect({game,notify})}

// Finish a pending turn if the player returns to the lobby before upload.
if(document.querySelector('script[data-ins-lobby]')&&typeof Wallet!=='undefined'){
 let current
 function resume(){
  current?.stop();current=null
  if(!Wallet.name)return
  current=connect({game,lobby:true})
  current.start()
 }
 Wallet.onChange(()=>{if(Wallet.name!==(current?.owner||''))resume()})
 addEventListener('online',resume)
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
}
