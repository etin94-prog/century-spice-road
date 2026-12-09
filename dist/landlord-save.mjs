// Reuse the lobby's loaded module so it only registers its listeners once.
const {connect}=await import(document.querySelector('script[data-balatro-lobby]')?.src||'./balatro-save.mjs?v=sync-limit-1')

const old='landlord-run-v1',record='landlord-v2',guest='__'+record+':'
const valid=d=>d&&Array.isArray(d.seen)&&(!d.run||Array.isArray(d.run.bag))
const game={
 id:'landlord',record,valid,legacyRecord:'sync-landlord-run',
 // Keep small saves readable. A long settlement replay can exceed the
 // record limit, so compress the complete snapshot without dropping fields.
 async encode(entry){
  if(JSON.stringify(entry).length<=190000||!globalThis.CompressionStream)return entry
  const stream=new Blob([JSON.stringify(entry.data)]).stream().pipeThrough(new CompressionStream('gzip'))
  const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
  let binary=''
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return {...entry,data:{gzip:btoa(binary)}}
 },
 async decode(entry){
  let data=entry.data
  if(data?.gzip){
   const bytes=Uint8Array.from(atob(data.gzip),c=>c.charCodeAt(0))
   const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
   data=await new Response(stream).json()
  }
  if(!valid(data))throw Error('invalid save')
  return {...entry,data}
 },
 legacy(keys){
  const raw=keys?.[old]?.v
  if(!raw)return null
  const data=JSON.parse(raw)
  if(!valid(data))throw Error('invalid legacy save')
  return data
 },
 migrate(owner,key,fresh){
  const get=k=>JSON.parse(localStorage.getItem(k)||'null')
  const put=(k,value)=>localStorage.setItem(k,JSON.stringify(value))
  // The old site synchronizer parks signed-out records by owner. Never
  // import a different account's legacy slot into the current game.
  const source=get('account-sync-v1')?.[old]?.by||''
  const marker='__landlord-imported:'+owner
  if(!get(key)&&!get(marker)&&source===owner&&!(owner&&get(guest)&&get('__landlord-imported:'))){
   const data=get(old)
   if(valid(data)){put(key,fresh(data));put(marker,true)}
  }
  if(owner&&!get(key)&&get(guest)){
   put(key,get(guest))
   localStorage.removeItem(guest)
  }
 }
}
export const openSave=options=>connect({...options,game})

// Finish pending writes when the player returns directly to the lobby.
if(document.querySelector('script[data-landlord-lobby]')&&typeof Wallet!=='undefined'){
 let current,name
 function resume(){
  current?.stop()
  name=Wallet.name
  if(!name)return
  current=openSave({lobby:true})
  current.start()
 }
 Wallet.onChange(()=>{if(Wallet.name!==name)resume()})
 addEventListener('online',resume)
 addEventListener('pageshow',e=>{if(e.persisted)resume()})
 resume()
}
