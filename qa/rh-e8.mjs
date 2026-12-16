// E8 diagnosis for 로그 화투: how months 1-3 end (ban, forced Go, optional Go, coupon, rent),
// and what an optional Go really earned against stopping at the first chance. QA only.
// node qa/rh-e8.mjs [first=3101] [count=150] [--policies=set/stop,set/sure,set/first,value/stop] [--no-assist] [--json=file]
import fs from 'node:fs'
import {simulate} from './rh-p3.mjs'
import {score,combos} from '../dist/rh-data.mjs'
import {rent,canUseCoupon,goldPreview} from '../dist/rh-game.mjs'
const args=process.argv.slice(2),flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.split('=')[1]
const nums=args.filter(a=>/^\d+$/.test(a)).map(Number),first=nums[0]||3101,count=nums[1]||150
const names=(flag('policies')||'set/stop,set/sure,set/first,value/stop').split(','),assist=!args.includes('--no-assist')
const rows=[]
for(const name of names){
 const [bias,go]=name.split('/')
 for(let seed=first;seed<first+count;seed++){
  const months={}
  let last=null
  const final=r=>{
   const m=months[r.round]
   if(!m||m.report||!r.report)return
   m.report={...r.report};m.go=r.go
   m.banned=combos(r).filter(c=>c.ban&&c.count>=c.need).length
   m.bannedNear=combos(r).filter(c=>c.ban&&c.count>=c.need-1).length
   m.couponLeft=!!r.coupon
  }
  const x=simulate(seed,{bias,go,assist,inspect:r=>{
   last=r
   const m=months[r.round]??={round:r.round,rent:rent(r),firstStop:null,goes:[],bans:r.bans.slice(),banned:0}
   if(r.phase==='decision'){
    const s=score(r),pay=s.total>=rent(r),coupon=!pay&&canUseCoupon(r)
    if(!m.firstStop)m.firstStop={total:s.total,pay,coupon,gold:pay||coupon?goldPreview(r).total:0,hand:r.hand.length}
    m.goes.push({total:s.total,hand:r.hand.length})
   }
   if(r.phase==='report')final(r)
  }})
  final(last)
  const list=Object.values(months).filter(m=>m.report)
  for(const m of list){
   const a=m.report,f=m.firstStop
   m.kind=a.win?'win':a.paid?(a.coupon?'coupon':'paid'):a.nagari?(m.go?(f?.pay?'optionalGoNagari':'forcedGoNagari'):'noSetNagari'):(m.couponLeft?'couponBlocked':'belowRent')
   // Optional Go: rent already covered at the first chance. Its real difference against stopping there.
   if(m.go&&f?.pay)m.optional={stop:f.total,actual:a.nagari?a.total:a.total,diff:a.total-f.total,goldStop:f.gold,goldActual:a.income}
  }
  rows.push({name,seed,win:x.win,round:x.round,cause:x.cause,months:list.map(m=>({round:m.round,rent:m.rent,kind:m.kind,go:m.go||0,first:m.firstStop,optional:m.optional,bans:m.bans,banned:m.banned,bannedNear:m.bannedNear,total:m.report.total,income:m.report.income,forfeited:m.report.forfeited}))})
 }
}
if(flag('json'))fs.writeFileSync(flag('json'),JSON.stringify(rows))
for(const name of names){
 const rs=rows.filter(r=>r.name===name),ends=rs.filter(r=>!r.win).map(r=>r.months.at(-1))
 const tally=a=>{const o={};for(const k of a)o[k]=(o[k]||0)+1;return JSON.stringify(o)}
 const early=ends.filter(m=>m.round<=3)
 console.log(name,'wins',rs.filter(r=>r.win).length,'ends',tally(ends.map(m=>m.kind)))
 console.log(' months 1-3 ends',tally(early.map(m=>m.round+':'+m.kind)),'ban-voided sets',early.reduce((s,m)=>s+m.banned,0),'ban-near',early.reduce((s,m)=>s+m.bannedNear,0))
 const opt=rs.flatMap(r=>r.months.filter(m=>m.optional)),lost=opt.filter(m=>m.kind!=='paid'&&m.kind!=='win')
 console.log(' optional Go months',opt.length,'nagari',lost.length,'points vs stop',opt.reduce((s,m)=>s+m.optional.diff,0),'gold vs stop',opt.reduce((s,m)=>s+m.optional.goldActual-m.optional.goldStop,0),'runs ended by it',lost.length)
 const forced=rs.flatMap(r=>r.months.filter(m=>m.go&&m.first&&!m.first.pay))
 console.log(' forced Go months',forced.length,'nagari',forced.filter(m=>m.kind==='forcedGoNagari').length,'coupon saves',forced.filter(m=>m.first.coupon).length)
}
