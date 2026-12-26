// E1-P4f: the discard reminder. It shows for a weak hand in antes 1-2 before the first win, goes away for a
// strong hand, a used-up discard count, ante 3 or a player who has won, and never moves the action buttons
// off the screen. The loss screen of an early run puts unused discards first.
// node qa/balatro-p4f-browser.cjs http://127.0.0.1:8394/ [folder for screenshots] [only this width]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),KEY='__balatro-v2:'
const base=process.argv[2]||'http://127.0.0.1:8394/',shots=process.argv[3],only=process.argv[4]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const [w,h] of [[320,640],[390,844],[844,390]].filter(x=>!only||x[0]===+only)){
  const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[]
  p.setDefaultTimeout(40000);p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),150))
  const click=a=>p.locator('[data-a="'+a+'"]:enabled:visible').first().click()
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).data.run,KEY),tip=()=>p.locator('.discardtip').count()
  const edit=async fn=>{await p.evaluate(([k,f])=>{const d=JSON.parse(localStorage.getItem(k));new Function('s','d',f)(d.data.run,d.data);localStorage.setItem(k,JSON.stringify(d))},[KEY,fn]);await p.reload();await click('continue');await p.waitForSelector('.hand .playing')}
  await p.goto(base+'balatro.html');await click('setup');await p.fill('#seed','P4FUI');await click('new');await p.waitForTimeout(1300);await click('begin');await p.waitForSelector('.hand .playing')
  const cards=list=>"s.hand.forEach((id,i)=>Object.assign(s.cards.find(c=>c.id===id),{r:["+list+"][i],s:i%4}));"
  const weak=cards('2,4,6,8,10,12,13,2')
  await edit(weak)
  assert.equal(await tip(),1,w+': weak hand shows the reminder');assert.match(await p.locator('.discardtip').innerText(),/원 페어[\s\S]*버리기 \d회/)
  const box=async()=>p.evaluate(()=>{const b=[...document.querySelectorAll('.actions [data-a="play"],.actions [data-a="discard"]')].map(e=>e.getBoundingClientRect()),t=document.querySelector('.discardtip')?.getBoundingClientRect(),c=document.querySelector('.hand').getBoundingClientRect();return {bottom:Math.max(...b.map(r=>r.bottom)),wide:document.documentElement.scrollWidth-innerWidth,scroll:document.documentElement.scrollHeight-innerHeight,over:t?t.bottom-c.top:0,left:t?t.left:0,right:t?innerWidth-t.right:0}})
  const on=await box()
  if(shots)await p.screenshot({path:shots+'/tip-'+w+'.png'})
  await edit('d.stats.wins=1');assert.equal(await tip(),0,w+': gone after a win');const off=await box();await edit('d.stats.wins=0')
  console.log(w+'x'+h,'버튼 아래끝',off.bottom.toFixed(0),'→',on.bottom.toFixed(0),'세로 스크롤',off.scroll,'→',on.scroll)
  assert(on.wide<=0&&on.left>=0&&on.right>=0,w+': reminder too wide');assert(on.over<=1,w+': reminder covers the cards by '+on.over)
  assert(on.scroll<=Math.max(0,off.scroll),w+': reminder adds scrolling');assert(on.bottom<=Math.max(h,off.bottom)+1,w+': buttons pushed off the screen')
  // Discarding keeps the count current.
  const n=(await state()).dis;for(const id of (await state()).hand.slice(0,3))await click('select '+id);await click('discard');await p.waitForTimeout(700)
  assert.equal((await state()).dis,n-1)
  await edit(cards('5,5,5,9,9,2,3,4'));assert.equal(await tip(),0,w+': full house needs no reminder')
  await edit(weak+'s.dis=0');assert.equal(await tip(),0,w+': no discards left')
  await edit(weak+'s.dis=3;s.ante=3');assert.equal(await tip(),0,w+': ante 3')
  // Lose on purpose in ante 1 with discards left.
  await edit(weak+'s.ante=1;s.dis=3;s.left=1;s.score=0;s.level=s.level.map(()=>1)')
  await click('select '+(await state()).hand[0]);await click('play');await p.waitForSelector('.losswhy')
  assert.match(await p.locator('.losswhy li').first().innerText(),/버리기를 3번 남긴/)
  if(shots)await p.locator('.losswhy').screenshot({path:shots+'/loss-'+w+'.png'})
  assert.deepEqual(errors,[]);await c.close()
 }console.log('balatro P4f reminder OK')}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
