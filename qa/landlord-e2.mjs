// E2 diagnosis for 집주인이 너무해: rents 6-12, the need per spin against the real net income,
// why a rent was missed, and what a removal was worth. QA only.
// node qa/landlord-e2.mjs [first=3101] [count=80] [--policies=growth,immediate,consume] [--json=file] [--fork]
import fs from 'node:fs'
import {play} from './landlord-p3.mjs'
import {due,turns,spin,removable,remove,swap} from '../dist/landlord-run.mjs'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||3101,count=nums[1]||80
const names=(flag('policies')||'growth,immediate,consume').split(','),fork=args.includes('--fork')
const clone=g=>JSON.parse(JSON.stringify(g))
// Observed contribution per symbol id: what the symbol itself paid, per spin it was on the board.
export function tracker(){
 const seen={},last={turn:-1}
 return {seen,step(g){
  const f=g.film;if(!f||f.turn===last.turn)return;last.turn=f.turn
  for(const x of f.paid){const id=f.ids?.[x.i]??null;const key=id??(x.k+'@'+x.i);(seen[key]??={k:x.k,n:0,pay:0}).n++;seen[key].pay+=x.pay}
 }}
}
const rows=[],removals=[]
for(const name of names)for(let seed=first;seed<first+count;seed++){
 // name 'growth:seen' prunes by the contribution the bag view shows (paid per spin on the board, 2+ spins seen).
 const [draft,how]=name.split(':')
 const periods=[];let cur=null,cashAt=0
 const ids={},trk=tracker()
 const pruneBy=how==='seen'?(g,s)=>{const x=trk.seen[s.id];return x&&x.n>=2?x.pay/x.n:null}:undefined
 const r=play(1,seed,{draft,pruneBy,inspect:g=>{
  // film.paid has board positions; keep the symbol ids of the last board so contributions follow symbols.
  if(g.film&&g.film.turn!==trk.lastTurn){g.film.ids=g.board.map(c=>c?.id??null);trk.lastTurn=g.film.turn}
  trk.step(g)
  if(g.phase==='spin'&&(!cur||cur.n!==g.paid+1)){cur={n:g.paid+1,due:due(g),turns:turns(g.paid+1),startCash:g.cash,income:0,spins:0,bag:g.bag.length,tokens:g.remove};periods.push(cur);cashAt=g.cash}
  if(cur&&g.phase!=='spin'&&g.phase!=='rent'&&cur.spins===0&&false)void 0
 },onRemove:fork?(g,s)=>{
  // Paired fork: the same state with and without this removal, five spins each.
  const a=clone(g),b=clone(g),stat=trk.seen[s.id]
  remove(a,s.id)
  const run=x=>{const c=x.cash;let n=0;for(let i=0;i<5&&x.phase==='spin';i++){spin(x);n++;while(x.phase==='swap')swap(x)}return {gain:x.cash-c,n}}
  const ra=run(a),rb=run(b)
  removals.push({draft:name,seed,k:s.k,paid:g.paid,seen:stat?stat.n:0,avg:stat&&stat.n?stat.pay/stat.n:null,withRemoval:ra.gain,without:rb.gain})
 }:undefined})
 // Fill income per period from the rent records (cash at rent minus cash after the previous payment).
 for(const [i,p] of periods.entries()){const rec=r.rent.find(x=>x.n===p.n);p.endCash=rec?rec.cash:r.g.cash;p.income=p.endCash-p.startCash;p.needPerSpin=(p.due-p.startCash)/p.turns;p.gotPerSpin=p.income/p.turns}
 const last=periods.at(-1),fail=!r.won&&last
 let kind=null
 if(fail){
  const low=r.g.bag.filter(s=>removable({...r.g,phase:'spin',remove:99},s)).length
  kind=last.endCash>=.8*last.due?'spins':(r.g.remove<1&&r.g.bag.length>=20?'bloat':'combo')
 }
 rows.push({draft:name,seed,won:r.won,paid:r.paid,kind,periods:periods.map(p=>({n:p.n,due:p.due,turns:p.turns,startCash:p.startCash,endCash:p.endCash,need:+p.needPerSpin.toFixed(1),got:+p.gotPerSpin.toFixed(1),bag:p.bag,tokens:p.tokens})),bag:r.g.bag.length,tokensLeft:r.g.remove,removed:r.stats.removed})
}
if(flag('json'))fs.writeFileSync(flag('json'),JSON.stringify({rows,removals}))
const avg=a=>a.length?+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(1):'-'
for(const draft of names){
 const rs=rows.filter(r=>r.draft===draft),fails=rs.filter(r=>!r.won)
 const kinds={};for(const r of fails.filter(r=>r.paid>=5))kinds[r.kind]=(kinds[r.kind]||0)+1
 console.log(draft,'wins',rs.filter(r=>r.won).length,'rents',rs.reduce((s,r)=>s+r.paid,0),'fail at rent 6..12',[6,7,8,9,10,11,12].map(n=>fails.filter(r=>r.paid===n-1).length).join(' '),'causes after 5 paid',JSON.stringify(kinds))
 for(const n of [6,7,8,9]){const ps=rs.flatMap(r=>r.periods.filter(p=>p.n===n));const ok=ps.filter(p=>p.endCash>=p.due),bad=ps.filter(p=>p.endCash<p.due)
  console.log('  rent',n,'due',ps[0]?.due,'turns',ps[0]?.turns,'paid',ok.length,'need/spin',avg(bad.map(p=>p.need)),'got/spin',avg(bad.map(p=>p.got)),'(payers',avg(ok.map(p=>p.got))+')','bag',avg(bad.map(p=>p.bag)),'tokens',avg(bad.map(p=>p.tokens)))}
 if(fork){const rm=removals.filter(x=>x.draft===draft);console.log('  removals',rm.length,'5-spin gain with/without',avg(rm.map(x=>x.withRemoval)),avg(rm.map(x=>x.without)),'removed symbols seen avg pay',avg(rm.filter(x=>x.avg!=null).map(x=>x.avg)),'never seen',rm.filter(x=>x.avg==null).length)}
}
