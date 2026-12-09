import assert from 'node:assert/strict'
import {profile,start,play} from '../dist/rh-game.mjs'

// Two independent browser storage maps with a shared revision-aware transport.
let device=new Map(),name='player'
const reads=[]
const server=new Map()
Object.assign(globalThis,{
 location:{protocol:'https:',reload(){}},document:{querySelector:()=>null,addEventListener(){}},addEventListener(){},
 Wallet:{
  get name(){return name},
  onChange(){},
  async loadRecord(slot,options){reads.push([slot,options?.save]);return structuredClone(server.get(name+':'+slot)||null)},
  async compareRecord(slot,owner,expected,value){
   const key=owner+':'+slot
   if(owner!==name||(server.get(key)?.rev??null)!==expected)return false
   server.set(key,structuredClone(value))
   return true
  }
 }
})
Object.defineProperty(globalThis.navigator,'onLine',{value:true})
Object.defineProperty(globalThis,'localStorage',{value:{
 getItem:key=>device.get(key)??null,
 setItem:(key,v)=>device.set(key,String(v)),
 removeItem:key=>device.delete(key)
}})
const {openSave}=await import('../dist/rh-save.mjs')
const p=profile()
const r=start(p,0,73,true)
play(r,r.hand[0].id)
localStorage.setItem('roguehanafuda-v1',JSON.stringify(p))
const first=device
let a=openSave()
assert.deepEqual(a.data,p)
await a.start()
assert.equal(a.checked,true)
a.stop()

device=new Map()
let b=openSave()
await b.start()
assert.deepEqual(b.data,p)
assert.equal(b.data.run.phase,'resolve')
// The shared transport reloads after installing a remote revision.
b.stop()
b=openSave()
await b.start()
const changed={...p,volume:17}
b.save(changed)
await b.sync()
assert.equal(b.pending,false)
b.stop()

device=first
a=openSave()
await a.start()
assert.deepEqual(a.data,changed)
a.stop()
name='other'
a=openSave()
await a.start()
assert.deepEqual(a.data,{})
a.stop()
console.log('Log Hanafuda legacy migration, second-device turn recovery, return and account isolation passed')
// Every save read asks wallet.js for the bounded HTTPS fallback that reports damaged records.
assert.ok(reads.some(([slot])=>slot==='roguehanafuda-v2'))
assert.ok(reads.some(([slot])=>slot==='sync-roguehanafuda-v1'))
assert.ok(reads.every(([,save])=>save===true),JSON.stringify(reads))
