// E5-P3a/P3b · Passant at difficulty 2. QA only. node qa/passant-e5.mjs [first=9101] [count=30] [--policies=a,b] [--json=path]
// Policies: mate, score, badges (qa/passant-p3.mjs) and `naive:<base>`, which plays <base> but
// judges black's replies as if every special piece moved like an ordinary chess piece: it does not
// see threats from special moves. That stands in for a player without the move preview.
// Each lost run is split by its cause on the final board: king taken, army gone, no legal move
// (mated or stuck), time limit, and whether the capturing piece was a special piece.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as C from '../dist/passant-chess.mjs'
import {play,policies} from './passant-p3.mjs'
const args=process.argv.slice(2),nums=args.filter(a=>/^\d+$/.test(a)).map(Number)
const first=nums[0]||9101,count=nums[1]||30
const names=(args.find(a=>a.startsWith('--policies='))?.slice(11)||'mate,score,badges').split(',')
const jsonOut=args.find(a=>a.startsWith('--json='))?.slice(7)
const ordinary=new Set(['P','N','B','R','Q','K'])
function cause(g){
 const b=g.b
 if(g.result==='시간 초과')return 'time'
 if(b.fallen===1){
  // Which piece stood on the square of the fallen king.
  const by=b.a[b.last?.at(-1)]
  return by&&!ordinary.has(by.t)?'kingBySpecial':'king'
 }
 if(!b.a.some(p=>p?.s===1&&C.normal(p)&&!C.royal?.(p)))return 'army'
 return C.check(b,1)?'mated':'stuck'
}
const rows=[]
for(const name of names){
 const naive=/^naive(\+hint)?:/.test(name),base=naive?name.split(':')[1]:name
 assert(policies[base],'unknown policy '+base)
 for(let seed=first;seed<first+count;seed++){
  const t=process.cpuUsage()
  let r
  if(naive){
   // Replace black's reply list with ordinary-move replies only while white chooses.
   policies[base].naive=true;policies[base].hint=name.startsWith('naive+hint:')
   try{r=play(seed,base,[],15,2)}finally{delete policies[base].naive;delete policies[base].hint}
  }else r=play(seed,base,[],15,2)
  const cpu=process.cpuUsage(t)
  rows.push({seed,name,wins:r.wins,won:r.phase==='win',result:r.result||null,cause:r.phase==='lost'?cause(r.g):null,
   finishes:r.finishes,draws:r.m.draws,undos:r.m.undos,cpu:+((cpu.user+cpu.system)/1e6).toFixed(1)})
  console.log(JSON.stringify(rows.at(-1)))
 }
}
if(jsonOut)fs.writeFileSync(jsonOut,JSON.stringify(rows))
