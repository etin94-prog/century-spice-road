// E1-P4g: one tab plays from ante 1 through ante 8 and on into endless mode with animations on.
// After each ante it forces a garbage collection and records heap, DOM nodes, listeners, save size and
// frame gaps. The hand levels are raised so the run survives; this measures the screen, not difficulty.
// node qa/balatro-p4g-soak.cjs http://127.0.0.1:8394/ [last ante=11] [portrait|landscape] [CPU slowdown=4] [--stall]
// --stall explains every pause over 0.4s: how much CPU the game's own thread used during it (a trace), and
// whether blank pages paused too: one at full speed and one with the same CPU slowdown. The slowdown works by
// suspending the page's thread, so pauses that the slowed blank page shares come from the tool or the PC.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),KEY='__balatro-v2:'
const base=process.argv[2]||'http://127.0.0.1:8394/',last=+process.argv[3]||11,wide=process.argv[4]==='landscape',slow=+process.argv[5]||4,stall=process.argv.includes('--stall')
const watch=()=>{window.__stops=[];let t=0;requestAnimationFrame(function f(){const n=performance.now();if(t&&n-t>400)__stops.push([performance.timeOrigin+t,n-t]);t=n;requestAnimationFrame(f)})}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--js-flags=--expose-gc']}),blank=stall&&await chromium.launch({channel:'chrome'}),slowBlank=stall&&await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:wide?{width:844,height:390}:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>errors.push('crash'))
  await p.addInitScript(()=>{
   setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),120)
   window.__gap=[];let t=0;requestAnimationFrame(function f(n){if(t)__gap.push(n-t);t=n;requestAnimationFrame(f)})
   window.__longs=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__longs.push(e.duration))).observe({entryTypes:['longtask']})
  })
  if(stall)await p.addInitScript(watch)
  await p.goto(base+'balatro.html');await p.click('[data-a="setup"]');await p.fill('#seed','SOAK');await p.click('[data-a="new"]');await p.waitForTimeout(1300)
  await p.evaluate(k=>{
   const d=JSON.parse(localStorage.getItem(k)),r=d.data.run
   r.level=r.level.map(()=>1e7);d.data.options.speed=4
   r.j=['joker','blueprint','hack','sock','blue'].map(k=>({t:'joker',k,n:0}))
   localStorage.setItem(k,JSON.stringify(d))
  },KEY)
  await p.reload();await p.click('[data-a="continue"]');await p.waitForTimeout(300)
  const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:slow})
  const rows=[],start=Date.now(),trace=[]
  let control,slowed
  if(stall){
   control=await blank.newPage();await control.addInitScript(watch);await control.goto('data:text/html,<p>blank')
   slowed=await slowBlank.newPage();await slowed.addInitScript(watch);await slowed.goto('data:text/html,<p>blank')
   await (await slowed.context().newCDPSession(slowed)).send('Emulation.setCPUThrottlingRate',{rate:slow})
   cdp.on('Tracing.dataCollected',e=>{for(const x of e.value)if(x.ts)trace.push({name:x.name,ph:x.ph,pid:x.pid,tid:x.tid,ts:x.ts,dur:x.dur||0,tdur:x.tdur||0})})
   await cdp.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{recordMode:'recordContinuously',traceBufferSizeInKb:400000,includedCategories:['toplevel','blink.user_timing','v8','devtools.timeline'],excludedCategories:['*']}})
  }
  const sample=async ante=>{
   await cdp.send('HeapProfiler.collectGarbage');await cdp.send('HeapProfiler.collectGarbage')
   const m=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]))
   const o=await p.evaluate(k=>{const g=window.__gap.splice(0).sort((a,b)=>a-b),l=window.__longs.splice(0);return {save:localStorage.getItem(k).length,p50:g[g.length>>1],p95:g[Math.floor(g.length*.95)],over100:g.filter(x=>x>100).length,frames:g.length,long:Math.max(0,...l),anim:document.getAnimations().length,body:document.querySelectorAll('*').length}},KEY)
   rows.push({ante,sec:(Date.now()-start)/1000|0,heap:m.JSHeapUsedSize/1048576,nodes:m.Nodes,listeners:m.JSEventListeners,...o})
  }
  let seen=1
  while(Date.now()-start<220000){
   const r=await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k)).data.run;return {phase:s.phase,ante:s.ante,blind:s.blind}},KEY)
   if(r.ante>seen){seen=r.ante;await sample(r.ante);if(r.ante>=last)break}
   if(r.phase==='lost'){errors.push('lost at ante '+r.ante);break}
   // Act through the real buttons, inside the page so that the throttled CPU is spent on the game.
   await p.evaluate(phase=>{
    const q=a=>[...document.querySelectorAll('[data-a="'+a+'"]')].find(e=>!e.disabled&&e.offsetParent)
    const hit=a=>{const e=q(a);e?.click();return !!e}
    if(document.querySelector('dialog[open]:not(.reveal-box)'))return hit('close')
    if(phase==='blind')return hit('begin')
    if(phase==='cash')return hit('cash')
    if(phase==='won')return hit('endless')
    if(phase==='pack')return hit('pass')
    if(phase==='shop'){hit('reroll');return hit('next')}
    if(phase==='play'&&!document.querySelector('.playing-hand')){
     for(const e of [...document.querySelectorAll('.playing[data-a^="select "]')].filter(e=>e.getAttribute('aria-pressed')!=='true').slice(0,5-document.querySelectorAll('.playing[aria-pressed=true]').length))document.querySelector('[data-a="'+e.dataset.a+'"]').click()
     hit('play')
    }
   },r.phase)
   await p.waitForTimeout(180)
  }
  if(stall){
   const sync=await p.evaluate(()=>{const m=performance.mark('stall-sync');return performance.timeOrigin+m.startTime}),done=new Promise(ok=>cdp.once('Tracing.tracingComplete',ok))
   const mine=await p.evaluate(()=>__stops),other=await control.evaluate(()=>__stops),held=await slowed.evaluate(()=>__stops)
   await cdp.send('Tracing.end');const lost=(await done).dataLossOccurred
   const mark=trace.find(x=>x.name==='stall-sync');assert(mark,'no sync mark in the trace')
   const thread=trace.filter(x=>x.pid===mark.pid&&x.tid===mark.tid).map(x=>sync+(x.ts-mark.ts)/1000).sort((a,b)=>a-b)
   const main=trace.filter(x=>x.ph==='X'&&x.dur>50000&&x.pid===mark.pid&&x.tid===mark.tid).map(x=>({name:x.name,at:sync+(x.ts-mark.ts)/1000,ms:x.dur/1000,cpu:(x.tdur||0)/1000}))
   const over=(a,b,c,d)=>Math.max(0,Math.min(a+b,c+d)-Math.max(a,c)),real=mine.filter(([t])=>t>start)
   console.log(`0.4초 넘는 멈춤 · 게임 ${real.length}회 · 빈 화면 ${other.length}회 · 똑같이 느리게 한 빈 화면 ${held.length}회(최장 ${Math.max(0,...held.map(x=>x[1])).toFixed(0)}ms) · 작업 기록 ${((thread[0]-start)/1000).toFixed(0)}~${((thread.at(-1)-start)/1000).toFixed(0)}초 ${thread.length}건 · 기록 유실 ${lost}`)
   for(const [t,ms] of real){
    const in_=main.filter(x=>over(t,ms,x.at,x.ms)>50).sort((a,b)=>b.ms-a.ms),top=in_[0]
    console.log(`  ${((t-start)/1000).toFixed(1)}초 · ${ms.toFixed(0)}ms · 게임 최장 작업 ${top?top.ms.toFixed(0)+'ms 중 CPU '+top.cpu.toFixed(0)+'ms ('+[...new Set(in_.slice(0,5).map(x=>x.name))].join('>')+')':'없음'} · 그사이 기록 ${thread.filter(x=>x>t+20&&x<t+ms-20).length}건 · 같은 때 빈 화면 멈춤 ${other.reduce((n,[a,b])=>n+over(t,ms,a,b),0).toFixed(0)}ms`)
   }
   const heavy=main.filter(x=>x.cpu>200).sort((a,b)=>b.cpu-a.cpu)
   console.log('CPU를 200ms 넘게 쓴 게임 작업 '+heavy.length+'건'+heavy.slice(0,5).map(x=>` · ${((x.at-start)/1000).toFixed(1)}초 ${x.name} ${x.cpu.toFixed(0)}ms`).join(''))
  }
  console.log((wide?'가로':'세로')+' · CPU '+slow+'배 느리게 · 단계별(앤티 시작 때)')
  for(const r of rows)console.log(`앤티 ${r.ante} · ${r.sec}초 · 힙 ${r.heap.toFixed(1)}MB · 노드 ${r.nodes} · 화면 요소 ${r.body} · 리스너 ${r.listeners} · 저장 ${(r.save/1024).toFixed(1)}KB · 프레임 중앙 ${r.p50?.toFixed(0)}ms 95% ${r.p95?.toFixed(0)}ms 100ms초과 ${r.over100}/${r.frames} · 최장 작업 ${r.long.toFixed(0)}ms`)
  assert.deepEqual(errors,[]);assert(seen>=last,'stopped at ante '+seen)
  // Leak test: compare the middle of the run with the end, after the image and sound caches have filled.
  const mid=rows.filter(r=>r.ante>=4&&r.ante<=6),end=rows.slice(-3),avg=(a,k)=>a.reduce((n,r)=>n+r[k],0)/a.length
  const grow=k=>avg(end,k)/avg(mid,k)
  console.log('앤티 4~6 대비 마지막 3단계 · 힙 '+grow('heap').toFixed(2)+'배 · 노드 '+grow('nodes').toFixed(2)+'배 · 리스너 '+grow('listeners').toFixed(2)+'배')
  assert(grow('heap')<1.3,'heap keeps growing');assert(grow('nodes')<1.5,'nodes keep growing');assert(grow('listeners')<1.2,'listeners keep growing')
  assert(rows.at(-1).save<200000,'save too large for the server')
  console.log('soak OK')
 }finally{await browser.close();if(stall){await blank.close();await slowBlank.close()}}
})().catch(e=>{console.error(e);process.exitCode=1})
