import assert from 'node:assert/strict'
import {S,I,E} from '../dist/landlord-data.mjs'
import {fresh} from '../dist/landlord-run.mjs'
import {guideFor,guideHTML,choiceCards} from '../dist/landlord-links.mjs'

const g=fresh(7,42)
const add=k=>g.bag.push({id:++g.serial,k,age:0,plus:0,hits:0})
const guide=(k,kind='symbol')=>guideFor(g,kind,k)
const match=(k,id,kind)=>guide(k,kind).held.find(x=>x.k===id)
const icon=n=>{assert(Number.isInteger(n));return '<i></i>'}
add('flower')
assert.equal(match('sun','flower').n,2)
assert.match(match('sun','flower').why[0],/×5/)
assert.match(match('milk','cat').why[0],/파괴.*9/)
assert.equal(match('cow','cat').via,'milk')
add('cow')
assert.equal(match('cat','cow').via,'milk')
assert.equal(match('pizzaCat','cow','ess').via,'milk')
assert.match(guide('pizzaCat','ess').status,/우유 필요/)
assert.equal(match('fruitBasket','cherry','item').n,1)
assert.deepEqual(guide('luckyCat','ess').progress,{n:1,need:3})
add('bee')
assert(match('telescope','flower','item'))
g.items.push('pizzaCat')
assert(guide('cat').support.some(x=>x.id==='pizzaCat'&&!x.off))
g.off.push('pizzaCat')
assert(guide('cat').support.some(x=>x.id==='pizzaCat'&&x.off))
g.prints.push('cowStop')
assert(!match('cow','cat'))
g.prints=[]
g.board[0]={id:999,k:'milk'}
assert(!match('cat','milk'))
assert(guide('cat').missing.some(x=>x.k==='milk'))
assert(guide('target').missing.some(x=>x.k==='gold'))
g.items=Object.keys(I);g.ess=Object.keys(E).map(k=>({k,age:0}))
for(const k of Object.keys(S))add(k)
const before=structuredClone(g)
let n=0
for(const [kind,db] of Object.entries({symbol:S,item:I,ess:E})){
 for(const k of Object.keys(db)){
  const m=guide(k,kind)
  assert(m.desc?.length,k)
  for(const x of [...m.held,...m.missing])assert(S[x.k]&&(!x.via||S[x.via]),k)
  assert.doesNotMatch(guideHTML(g,kind,k,icon),/undefined|NaN|\[object Object\]/,k)
  n++
 }
 const offers=Object.keys(db)
 const cards=choiceCards({...g,phase:kind,offers},icon)
 assert.equal(cards.match(/data-a="inspect"/g).length,offers.length)
 assert.doesNotMatch(cards,/undefined|NaN|\[object Object\]/)
}
assert.deepEqual(g,before)
console.log(n,'choice guides passed')
