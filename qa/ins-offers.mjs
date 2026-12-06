// Measure offers independently of survival or the bot's choices. Each
// conditional visit starts from a copy of the same newly generated first map.
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as G from '../dist/ins-game.mjs'
import {skulls,beasts,modBeasts,lootPool} from '../dist/ins-cards.mjs'
const n=10000,counts={},flags=Object.keys(skulls)
function count(k,yes){counts[k]=(counts[k]||0)+Number(yes)}
function offer(g,k,paint=0){
 const h=structuredClone(g);h.rows=[[k]];h.items=[];h.meta.paint=paint
 G.visit(h,0);return h.event.options
}
for(let i=0;i<n;i++){
 const seed=createHash('sha256').update('ins-offers-'+i).digest().readUInt32LE()
 const g=G.challenge(seed,3,flags,0,{...G.profile(),level:13},true)
 for(const k of ['fire','altar','bag','shop','trade','prospect','trial'])count('map.'+k,g.rows.slice(1).flat().includes(k))
 count('beforeFirst.fire',g.rows[1].includes('fire'))
 count('beforeFirst.bag',g.rows[1].includes('bag'))
 count('branchRestricted',g.edges.some((a,r)=>a.some(x=>x.length<g.rows[r+1].length)))
 const trade=offer(g,'trade'),cards=offer(g,'pick')
 assert.equal(new Set(trade.map(c=>c.id)).size,8)
 for(const id of ['dire','hand','magpie']){
  count('trade.'+id,trade.some(c=>c.id===id))
  count('pick.'+id,cards.some(c=>c.id===id))
 }
 count('cost.b1',offer(g,'cost').includes('b1'))
 count('tribe.insect',offer(g,'tribe').includes('곤충'))
 count('prospect.gold',offer(g,'prospect')[0].id==='gold')
 for(const paint of [0,3]){
  const a=offer(g,'bag',paint)
  assert.equal(new Set(a).size,3)
  count('bag'+paint+'.cut',a.includes('cut'))
  count('bag'+paint+'.cutOrSkip',a.includes('cut')||a.includes('skip'))
 }
}
const pools=[0,3].map(paint=>lootPool({mod:true,meta:{paint}}).length)
const result={n,common:beasts.length+modBeasts.length,bagPools:pools,counts}
writeFileSync(new URL('../docs/ins-storm-proof/offers.json',import.meta.url),JSON.stringify(result,null,1)+'\n')
console.log(result)
