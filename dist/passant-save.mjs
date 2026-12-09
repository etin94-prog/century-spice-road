import {connect} from './balatro-save.mjs?v=sync-limit-1'

const legacy='passant-v1',guest='__passant-v2:'
function read(text){
 const value=JSON.parse(text||'null')
 return value&&typeof value==='object'&&!Array.isArray(value)?value:null
}
// Keep undo history, RNG and profile in one transaction. Large repeated boards
// compress well. A failed conversion never replaces a server save with a blank run.
export async function encode(value){
 const json=JSON.stringify(value.data)
 if(json.length<120000||typeof CompressionStream==='undefined')return value
 const stream=new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
 let binary=''
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return {rev:value.rev,at:value.at,gzip:btoa(binary)}
}
export async function decode(value){
 if(!value.gzip)return value
 const bytes=Uint8Array.from(atob(value.gzip),c=>c.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 return {rev:value.rev,at:value.at,data:read(await new Response(stream).text())}
}
const game={
 id:'passant',record:'passant-v2',legacyRecord:'sync-passant-v1',encode,decode,
 valid:data=>!!data&&typeof data==='object'&&!Array.isArray(data)&&(!data.run||typeof data.run.phase==='string'),
 legacy:keys=>read(keys?.[legacy]?.v),
 migrate(owner,key,fresh){
  const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
  const by=get('account-sync-v1')?.[legacy]?.by||''
  const importOnce=(id,value)=>{
   const mark='__passant-imported:'+id
   if(!value||get(mark))return
   if(!get(guest+id))put(guest+id,fresh(value))
   put(mark,true)
  }
  if(!by||by===owner)importOnce(by,get(legacy))
  if(owner){
   const parked=get('__table-saves:'+owner)?.[legacy]
   if(parked?.v)importOnce(owner,read(parked.v))
   if(!get(key)&&get(guest)){put(key,get(guest));localStorage.removeItem(guest)}
  }
 }
}
export function connectPassant(options={}){
 if(location.protocol==='file:'){
  let status='오프라인 파일 · 이 기기에 저장'
  return {file:true,owner:'',checked:true,backups:[],get status(){return status},
   get data(){try{return read(localStorage.getItem(legacy))||{}}catch{return {}}},
   start(){},save(value){
    try{localStorage.setItem(legacy,JSON.stringify(value))}
    catch{status='저장 실패 · 기기 저장 공간을 확인하세요';options.notify?.()}
   }}
 }
 return connect({...options,game})
}
// Finish queued uploads when the player immediately returns to the lobby.
if(typeof Wallet!=='undefined'&&document.querySelector('script[data-passant-lobby]')){
 let session,name
 const resume=()=>{
  session?.stop();name=Wallet.name
  if(name){session=connectPassant({lobby:true});session.start()}
 }
 Wallet.onChange(()=>{if(Wallet.name!==name)resume()})
 addEventListener('online',resume)
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
}
