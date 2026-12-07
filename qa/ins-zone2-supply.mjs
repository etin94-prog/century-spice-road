// Per-run supply audit for region two, from qa/ins-zone2.mjs output.
// Did the first wall use up the scissors or skinning knife, could the region-two
// map refill them before the second wall, and did the automatic route take it?
// node qa/ins-zone2-supply.mjs <json,...> [--out file.json]
import {readFileSync,writeFileSync} from 'node:fs'
const files=process.argv[2].split(',')
const outI=process.argv.indexOf('--out')
const r=files.flatMap(f=>JSON.parse(readFileSync(f)))
const cut=x=>x==='cut'||x==='skin'
// Nodes of a kind reachable from the region start before the boss row.
function anyPath(map,edges,kinds){
 let frontier=new Set(map[0].map((_,i)=>i)),hit=map[0].some(k=>kinds.includes(k))
 for(let k=1;k<map.length-1;k++){
  const next=new Set()
  for(const j of frontier)for(const t of edges[k-1][j]||[])next.add(t)
  if([...next].some(t=>kinds.includes(map[k][t])))hit=true
  frontier=next
 }
 return hit
}
const rows=[]
for(const x of r){
 if(!x.entry)continue
 const ev=x.events||[]
 const consumed=!!x.entry.consumedAtWall0?.some(cut)
 const bags=ev.filter(e=>e.kind==='bag')
 const bagCut=bags.some(e=>e.options?.some(cut))
 const shops=ev.filter(e=>e.kind==='shop')
 const shopBuyable=shops.some(e=>!e.boughtSkin&&e.money>=7&&e.items.length<2)
 const visitedKinds=x.route?.map(s=>s.chosen)||[]
 const bagOnMap=anyPath(x.map,x.edges,['bag']),shopOnMap=anyPath(x.map,x.edges,['shop'])
 const wall=x.walls.find(w=>w.zone===1)
 rows.push({seed:x.seed,outcome:x.zone>1?'pass':x.fights<=7?'normal'+(x.fights-4):x.phase===1?'boss1':'wall',
  entryItems:x.entry.items,consumedCutAtWall0:consumed,bagOnMap,shopOnMap,
  bagVisited:visitedKinds.includes('bag'),shopVisited:visitedKinds.includes('shop'),bagOfferedCut:bagCut,
  bagTookCut:bags.some(e=>e.options?.some(cut))&&!!(wall?.items.some(cut)||x.battles.some(b=>b.items.some(cut))),
  shopCouldBuySkin:shopBuyable,skinAlreadyBought:x.entry.boughtSkin,
  // offered on the walked route but passed over
  missedBag:x.route?.some(s=>s.offered.includes('bag')&&s.chosen!=='bag'&&s.row<x.map.length-1),
  missedShop:x.route?.some(s=>s.offered.includes('shop')&&s.chosen!=='shop'&&s.row<x.map.length-1),
  wallItems:wall?.items,wallDirect:wall?.direct})
}
const c=f=>rows.filter(f).length
const consumed=rows.filter(x=>x.consumedCutAtWall0)
const summary={runs:rows.length,
 consumedCutAtWall0:consumed.length,
 consumed_bagOrShopOnMap:consumed.filter(x=>x.bagOnMap||x.shopOnMap).length,
 consumed_visitedBag:consumed.filter(x=>x.bagVisited).length,
 consumed_bagOfferedCut:consumed.filter(x=>x.bagOfferedCut).length,
 consumed_visitedShop:consumed.filter(x=>x.shopVisited).length,
 consumed_shopCouldBuySkin:consumed.filter(x=>x.shopCouldBuySkin).length,
 consumed_skinAlreadyBought:consumed.filter(x=>x.skinAlreadyBought).length,
 consumed_missedBagOrShopOnRoute:consumed.filter(x=>x.missedBag||x.missedShop).length,
 consumed_reachedWall:consumed.filter(x=>x.wallItems).length,
 consumed_reachedWallWithCut:consumed.filter(x=>x.wallItems?.some(cut)).length,
 consumed_diedBeforeWall:consumed.filter(x=>!x.wallItems).length,
 reachedWall:c(x=>x.wallItems),reachedWallWithCut:c(x=>x.wallItems?.some(cut)),
 passedWithCut:c(x=>x.outcome==='pass'&&x.wallItems?.some(cut)),passedWithoutCut:c(x=>x.outcome==='pass'&&!x.wallItems?.some(cut)),
 wallDirectAtLeast5:c(x=>x.wallDirect>=5),wallDirectAtLeast5Passed:c(x=>x.wallDirect>=5&&x.outcome==='pass')}
console.log(summary)
console.table(rows.filter(x=>x.consumedCutAtWall0&&x.outcome!=='pass').map(x=>({seed:x.seed,out:x.outcome,bagMap:x.bagOnMap,shopMap:x.shopOnMap,bag:x.bagVisited,bagCut:x.bagOfferedCut,shop:x.shopVisited,buy:x.shopCouldBuySkin,missB:x.missedBag,missS:x.missedShop})))
if(outI>0)writeFileSync(process.argv[outI+1],JSON.stringify({summary,rows},null,1)+'\n')
