// E1-P4g: one tab plays from ante 1 through ante 8 and on into endless mode with animations on.
// After each ante it forces a garbage collection and records heap, DOM nodes, listeners, save size and
// frame gaps. The hand levels are raised so the run survives; this measures the screen, not difficulty.
// node qa/balatro-p4g-soak.cjs http://127.0.0.1:8394/ [last ante=11] [portrait|landscape] [CPU slowdown=4]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),KEY='__balatro-v2:'
const base=process.argv[2]||'http://127.0.0.1:8394/',last=+process.argv[3]||11,wide=process.argv[4]==='landscape',slow=+process.argv[5]||4
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--js-flags=--expose-gc']})
 try{
  const p=await browser.newPage({viewport:wide?{width:844,height:390}:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>errors.push('crash'))
  await p.addInitScript(()=>{
   setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),120)
   window.__gap=[];let t=0;requestAnimationFrame(function f(n){if(t)__gap.push(n-t);t=n;requestAnimationFrame(f)})
   window.__longs=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__longs.push(e.duration))).observe({entryTypes:['longtask']})
  })
  await p.goto(base+'balatro.html');await p.click('[data-a="setup"]');await p.fill('#seed','SOAK');await p.click('[data-a="new"]');await p.waitForTimeout(1300)
  await p.evaluate(k=>{
   const d=JSON.parse(localStorage.getItem(k)),r=d.data.run
   r.level=r.level.map(()=>1e7);d.data.options.speed=4
   r.j=['joker','blueprint','hack','sock','blue'].map(k=>({t:'joker',k,n:0}))
   localStorage.setItem(k,JSON.stringify(d))
  },KEY)
  await p.reload();await p.click('[data-a="continue"]');await p.waitForTimeout(300)
  const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:slow})
  const rows=[],start=Date.now()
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
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
