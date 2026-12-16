// Serial rule and save checkpoints. Exercise payment, rewards, shop and ending transitions.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import * as E from '../dist/balatro-engine.mjs'
import {profile} from '../dist/balatro-progress.mjs'
for(const id of ['dng','ins','cloverpit','gambonanza','rh','landlord','balatro','guseulbi','passant']){
 if(process.argv.includes('--cash-only'))break
 const script=fileURLToPath(new URL('./'+id+'-p3.'+(id==='cloverpit'?'cjs':'mjs'),import.meta.url))
 const check=spawnSync(process.execPath,[script,'1','1','--check'],{windowsHide:true,encoding:'utf8'})
 assert.equal(check.status,0,id+' '+(check.error||check.stderr||check.stdout.slice(-250)))
 const result=check.stdout.split(/\r?\n/).find(s=>s.includes('OK'))
 assert(result,id+' missing check result')
 console.log(id,result)
}
const copy=s=>JSON.parse(JSON.stringify(s))
for(const blind of [0,2]){
 const s=E.start('red','P4PAY',0,profile())
 E.begin(s)
 Object.assign(s,{phase:'cash',blind,ante:blind===2?8:1,pay:[['기본',3],['이자',1]]})
 const saved=copy(s),expected=s.money+4
 E.cash(s);E.cash(saved)
 assert.equal(saved.money,expected)
 assert.equal(saved.phase,blind===2?'won':'shop')
 assert.deepEqual(copy(saved),copy(s))
 E.cash(saved)
 assert.equal(saved.money,expected)
}
console.log('Balatro shop and victory payments restored once')
