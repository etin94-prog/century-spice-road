import {connect} from './balatro-save.mjs?v=sync-limit-1'

const legacyKey='roguehanafuda-v1',record='roguehanafuda-v2',guest='__'+record+':'
const parse=value=>{try{return JSON.parse(value)}catch{return null}}
const get=key=>parse(localStorage.getItem(key))
const valid=data=>!!data&&typeof data==='object'&&Number.isFinite(data.petals)&&Array.isArray(data.awards)
 &&(data.run===null||Array.isArray(data.run?.deck)&&typeof data.run.phase==='string')
const legacy=keys=>{
 const value=parse(keys?.[legacyKey]?.v)
 return valid(value)?value:null
}
function migrate(owner,key,fresh){
 if(get(key))return
 const stamp=get('account-sync-v1')?.[legacyKey]?.by||''
 const used='__rh-legacy-imported'
 const active=(!stamp||stamp===owner)&&!get(used)?get(legacyKey):null
 const parked=owner?legacy(get('__table-saves:'+owner)):null
 const data=stamp===owner&&active||parked||active
 if(valid(data)){
  localStorage.setItem(key,JSON.stringify(fresh(data)))
  if(data===active)localStorage.setItem(used,'true')
 }else if(owner&&get(guest)){
  localStorage.setItem(key,localStorage.getItem(guest))
  localStorage.removeItem(guest)
 }
}
const game={id:'roguehanafuda',record,legacyRecord:'sync-roguehanafuda-v1',valid,legacy,migrate}
export function openSave(notify){return connect({game,notify})}

if(document.querySelector('script[data-rh-lobby]')&&typeof Wallet!=='undefined'){
 let session
 function resume(){
  session?.stop()
  session=Wallet.name?connect({game,lobby:true}):null
  session?.start()
 }
 Wallet.onChange(()=>{if((session?.owner||'')!==Wallet.name)resume()})
 addEventListener('online',resume)
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
}
