import {connect} from './balatro-save.mjs?v=sync-limit-1'

const record='gambonanza-v1'
const game={
 id:'gambonanza',record,legacyRecord:'sync-gambonanza-v1',
 valid:value=>!!value&&Array.isArray(value.seen)&&(!value.run||typeof value.run.phase==='string'),
 legacy:keys=>keys?.[record]?.v?JSON.parse(keys[record].v):null,
 migrate(owner,key,fresh){
  const guest='__'+record+':'
  const previous=localStorage.getItem(record)
  const by=JSON.parse(localStorage.getItem('account-sync-v1')||'{}')[record]?.by||''
  if(previous&&by===owner&&!localStorage.getItem(key)&&!localStorage.getItem('__gambonanza-imported')){
   localStorage.setItem(key,JSON.stringify(fresh(JSON.parse(previous))))
   localStorage.setItem('__gambonanza-imported','1')
  }
  if(owner&&!localStorage.getItem(key)&&localStorage.getItem(guest)){
   localStorage.setItem(key,localStorage.getItem(guest))
   localStorage.removeItem(guest)
  }
 }
}
export function connectGame(notify){
 if(location.protocol!=='file:')return connect({game,notify})
 let data={}
 try{data=JSON.parse(localStorage.getItem(record)||'{}')}catch{}
 return {data,status:'이 기기에 저장',start(){},save(value){
  try{localStorage.setItem(record,JSON.stringify(value))}
  catch{this.status='저장 실패 · 기기 저장 공간을 확인하세요';notify()}
 }}
}
if(typeof Wallet!=='undefined'&&document.querySelector('script[data-gambonanza-lobby]')){
 let session,owner
 function resume(){
  session?.stop()
  owner=Wallet.name
  if(owner){session=connect({game,lobby:true});session.start()}
 }
 Wallet.onChange(()=>{if(owner!==Wallet.name)resume()})
 addEventListener('online',resume)
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
}
