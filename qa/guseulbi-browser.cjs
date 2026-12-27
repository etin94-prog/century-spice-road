// 구슬비 공방 브라우저 검사: 실제 화면에서 장치를 고르고, 놓고, 떨어뜨리며 한 판을 끝까지 둔다.
//   node qa/serve.cjs 를 띄운 뒤  GAME_URL=http://127.0.0.1:8088 node qa/guseulbi-browser.cjs [캡처 폴더]
// Playwright와 Chrome이 필요하다(CHROME_BIN으로 경로 지정).
const assert=require('node:assert/strict'),path=require('node:path')
const {chromium}=require('playwright')
const base=process.env.GAME_URL||'http://127.0.0.1:8088',shots=process.argv[2]

async function session(browser,viewport,name,full){
 const page=await browser.newPage({viewport,hasTouch:viewport.width<900})
 if(name==='phone')await page.addInitScript(()=>{
  Element.prototype.requestFullscreen=()=>{window.fullscreenRequested=true;return Promise.reject(new Error('unsupported'))}
 })
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())})
 page.on('response',r=>{if(r.status()>=400&&(/guseulbi/.test(r.url())||/guseulbi/.test(page.url())))errors.push(r.status()+' '+r.url())})
 const shot=async tag=>{if(shots)await page.screenshot({path:path.join(shots,name+'-'+tag+'.png')})}
 await page.goto(base+'/index.html#roguelike')
 await page.click('a[href="guseulbi.html"]')
 await page.waitForSelector('.title h1')
 if(name==='phone'){
  assert.equal(await page.locator('html').getAttribute('data-layout'),'landscape')
  const start=await page.locator('[data-act="new"]').boundingBox()
  assert(start.x>=0&&start.x+start.width<=viewport.width&&start.y+start.height<=viewport.height,'회전한 첫 화면에서 시작 버튼이 접힘')
 }
 await shot('title')
 await page.click('[data-board="glass"]')
 await page.click('[data-act="new"]')
 if(name==='phone'){
  await page.waitForFunction(()=>window.fullscreenRequested)
  assert.equal(await page.evaluate(()=>document.fullscreenElement),null)
 }
 await page.waitForSelector('dialog[open]')
 await shot('help')
 await page.click('dialog [data-act="close"]')
 const state=()=>page.evaluate(()=>{const g=window.guseulbi;return{phase:g.run.phase,stage:g.run.stage,drop:g.run.drop,total:g.run.total,sim:!!g.sim,grid:Object.keys(g.run.grid).map(Number),board:g.run.board}})
 const tap=async(x,y)=>{
  // 장치를 고르면 판이 잠깐 줄었다 돌아온다. 그 연출이 끝난 자리에서 위치를 잰다.
  await page.waitForFunction(()=>document.querySelector('canvas').getAnimations().every(a=>a.playState!=='running'))
  const box=await page.locator('canvas').boundingBox()
  const rotated=await page.evaluate(()=>document.documentElement.dataset.layout==='landscape'&&matchMedia('(orientation: portrait)').matches)
  const left=box.x+(rotated?1-y/560:x/360)*box.width
  const top=box.y+(rotated?x/360:y/560)*box.height
  if(viewport.width<900)await page.touchscreen.tap(left,top)
  else await page.mouse.click(left,top)
 }
 const slots=await page.evaluate(async()=>{const G=await import('./guseulbi-engine.mjs');return G.layout('glass').slots.map(s=>({i:s.i,x:s.x,y:s.y}))})
 const seed=await page.evaluate(()=>window.guseulbi.run.seed)
 let drops=0,captured={}
 for(let guard=0;guard<400;guard++){
  const s=await state()
  if(s.phase==='over'||s.phase==='won')break
  if(s.phase==='draft'){
   if(!captured.draft){
    captured.draft=1
    if(name==='phone'){
     const skip=await page.locator('[data-act="skip"]').boundingBox()
     const side=await page.locator('.side').boundingBox()
     assert(skip.x>=side.x-1&&skip.x+skip.width<=side.x+side.width+1,'회전 화면에서 건너뛰기 버튼이 가려짐')
     assert(await page.locator('#panel .card').evaluateAll(cards=>cards.every(card=>{
      const box=card.getBoundingClientRect(),text=card.querySelector('p').getBoundingClientRect()
      return text.left>=box.left-1&&text.right<=box.right+1&&text.top>=box.top-1&&text.bottom<=box.bottom+1
     })),'회전 화면의 카드 설명이 카드 밖으로 나감')
    }
    await shot('draft')
   }
   await page.click('[data-pick="0"]')
  }
  else if(s.phase==='bank'){if(!captured.bank){captured.bank=1;await shot('bank')}await page.click('[data-act="bank"]')}
  else if(s.phase==='condition'||s.phase==='relic'){if(!captured[s.phase]){captured[s.phase]=1;await shot(s.phase)}await page.click('[data-pick="0"]')}
  else if(s.phase==='place'){
   const free=slots.filter(o=>!s.grid.includes(o.i)).sort((a,b)=>Math.abs(a.x-180)+Math.abs(a.y-240)-Math.abs(b.x-180)-Math.abs(b.y-240))[0]
   if(!captured.place){captured.place=1;await shot('place')}
   await tap((free||slots[0]).x,(free||slots[0]).y)
   if(viewport.width<900){
    assert.equal((await state()).phase,'place','터치 첫 입력에서 배치가 확정됨')
    await page.click('[data-act="confirmPlace"]')
   }else if(!free)await tap(slots[0].x,slots[0].y)
   assert.notEqual((await state()).phase,'place','칸을 눌러도 장치가 놓이지 않음')
  }else if(s.phase==='aim'&&!s.sim){
   const aim=await page.evaluate(()=>window.guseulbi.ui.aim)
   await tap(25,72)
   assert.equal(await page.evaluate(()=>window.guseulbi.ui.aim),aim,'장날에서 조준 위치가 바뀜')
   assert.equal(await page.locator('[data-act="left"]').count(),0)
   if(drops===2)await shot('aim')
   await page.click('[data-act="drop"]')
   drops++
   if(drops===3||drops===9){await page.waitForTimeout(900);await shot('drop'+drops)}
   if(!full||drops>3)await page.evaluate(()=>document.querySelector('[data-act="finish"]')?.click())
   await page.waitForFunction(()=>!window.guseulbi.sim,null,{timeout:60000})
   if(!full&&drops>=6)break
  }
 }
 const end=await state()
 await shot('end')
 if(full){
  assert(['over','won'].includes(end.phase),'판이 끝나지 않음')
  await page.waitForSelector('[data-act="again"]')
 }
 // 장치 살펴보기, 메뉴, 도감.
 if(!full){
  const first=slots.find(o=>end.grid.includes(o.i))
  if(end.phase==='draft'||end.phase==='aim'){
   await tap(first.x,first.y)
   await page.waitForSelector('dialog[open] [data-act="move"]')
   assert.match(await page.locator('dialog [data-links]').innerText(),/인접 연계/)
   await shot('inspect')
   await page.click('dialog [data-act="close"]')
  }
  await page.click('[data-act="menu"]');await page.waitForSelector('dialog[open] .ledger');await shot('menu')
  await page.click('dialog [data-act="codex"]');await page.waitForSelector('.codex');await shot('codex')
  await page.click('dialog [data-act="close"]')
  // 새로 열어도 판이 이어진다.
  await page.reload()
  if(['over','won'].includes(end.phase))assert.equal(await page.locator('[data-act="resume"]').count(),0,'끝난 판을 이어 할 수 있음')
  else{
   await page.click('[data-act="resume"]')
   const again=await state()
   assert.equal(again.total,end.total,'이어 하기의 수익이 다름')
   assert.equal(again.stage,end.stage)
  }
 }
 assert.deepEqual(errors,[],'콘솔 오류')
 console.log(name,'· 씨앗',seed,'·',drops+'번 낙하 ·',end.stage+'번째 장날 ·',end.total+'냥 ·',end.phase)
 await page.close()
}

async function practice(browser){
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto(base+'/guseulbi.html')
 assert.match(await page.locator('[data-board="canal"]').innerText(),/입문 추천/)
 await page.click('[data-board="canal"]')
 await page.click('[data-act="practice"]')
 const box=await page.locator('canvas').boundingBox()
 assert(box.height>275,'가로 화면의 못 판이 너무 작음')
 assert(box.width>775,'가로 화면에서 못 판이 충분히 넓어지지 않음')
 assert(box.y+box.height<=390,'가로 화면의 못 판이 잘림')
 await page.click('[data-act="catalog"]')
 await page.click('[data-lab="twin"]')
 await page.click('[data-lab="candle"]')
 await page.keyboard.press('ArrowDown')
 await page.keyboard.press('ArrowRight')
 await page.keyboard.press('Enter')
 await page.click('[data-act="right"]')
 await page.click('[data-act="drop"]')
 await page.click('[data-act="pause"]')
 const elapsed=await page.evaluate(()=>window.guseulbi.sim.t)
 await page.waitForTimeout(100)
 assert.equal(await page.evaluate(()=>window.guseulbi.sim.t),elapsed)
 await page.click('[data-act="finish"]')
 assert.equal(await page.evaluate(()=>window.guseulbi.run.last.balls),2)
 const receipt=page.locator('.receipt').filter({hasText:'직전 낙하'})
 await receipt.locator('summary').click()
 assert(await receipt.locator('.ledger li').count()>0)
 const devices=page.locator('.receipt').filter({hasText:'현재 장치별 누적 수익'})
 await devices.locator('summary').click()
 const placed=await page.evaluate(()=>Object.values(window.guseulbi.run.grid).filter(cell=>cell.hits!=null).length)
 assert(placed>0)
 assert.equal(await devices.locator('.ledger li').count(),placed)
 await page.click('[data-act="menu"]')
 await page.click('[data-act="journal"]')
 assert.equal(await page.locator('dialog .ledger li').count(),1)
 if(shots)await page.screenshot({path:path.join(shots,'landscape-journal.png')})
 await page.click('dialog [data-act="close"]')
 if(shots)await page.screenshot({path:path.join(shots,'landscape-practice.png')})
 assert.equal(await page.evaluate(()=>window.guseulbi.store.run),null)
 await page.click('[data-act="share"]')
 const link=await page.locator('#shareUrl').inputValue()
 await page.goto(link)
 await page.waitForFunction(()=>window.guseulbi?.run?.total===0)
 const shared=await page.evaluate(()=>{
  const {run,store,ui}=window.guseulbi
  return {board:run.board,mode:run.mode,total:run.total,relics:run.relics,cell:Object.values(run.grid)[0]?.id,aim:ui.aim,saved:store.run}
 })
 assert.deepEqual(shared,{board:'canal',mode:'practice',total:0,relics:['twin'],cell:'candle',aim:186,saved:null})
 assert.deepEqual(errors,[])
 await page.close()
 console.log('landscape · 연습판, 부적, 키보드 배치, 일시 정지, 장부, 배치 링크 통과')
}

async function market(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 await page.goto(base+'/guseulbi.html')
 await page.click('[data-act="display"]')
 await page.click('[data-act="portrait"]')
 await page.click('[data-act="fullscreen"]')
 await page.click('dialog [data-act="close"]')
 assert.equal(await page.locator('html').getAttribute('data-layout'),'portrait')
 await page.selectOption('#level','support')
 await page.reload()
 assert.equal(await page.locator('#level').inputValue(),'support')
 await page.selectOption('#level','calm')
 await page.selectOption('#starter','gear')
 await page.click('[data-act="new"]')
 await page.click('dialog [data-act="close"]')
 const stats=await page.evaluate(()=>{
  const {run,store}=window.guseulbi
  return [run.difficulty,run.springs,Object.values(run.grid)[0].id,run.offer.includes('gear'),store.opt.fullscreen]
 })
 assert.deepEqual(stats,['calm',2,'gear',true,false])
 await page.reload()
 assert.equal(await page.locator('#level').inputValue(),'calm')
 assert.equal(await page.locator('#starter').inputValue(),'gear')
 // 목표를 단 한 번의 낙하에서 달성할 수 있는 저장판을 준비한다.
 await page.evaluate(()=>{
  const {run}=window.guseulbi.store
  run.earned=27;run.phase='aim';run.offer=[]
  localStorage.setItem('guseulbi-v1',JSON.stringify(window.guseulbi.store))
 })
 await page.reload()
 await page.click('[data-act="resume"]')
 for(let i=0;i<2;i++){
  await page.click('[data-act="drop"]')
  await page.click('[data-act="finish"]')
  await page.waitForSelector('[data-act="bank"]')
  const expected=await page.evaluate(()=>{const r=window.guseulbi.run;return r.springs+' → '+(r.springs+6-r.drop)+'개'})
  assert((await page.locator('[data-bank-plan]').textContent()).includes(expected))
  if(i===0){
   if(shots)await page.screenshot({path:path.join(shots,'phone-cashout.png')})
   await page.click('[data-act="extend"]')
   await page.click('[data-act="skip"]')
  }
 }
 await page.click('[data-act="bank"]')
 await page.waitForSelector('[data-pick="0"]')
 assert.equal(await page.evaluate(()=>window.guseulbi.run.last.spare),4)
 assert.equal(await page.evaluate(()=>window.guseulbi.run.phase),'relic')
 await page.close()
 console.log('market · 난이도 저장, 추가 낙하, 장날 정산 통과')
}

;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--autoplay-policy=no-user-gesture-required']})
 try{
  await session(browser,{width:390,height:844},'phone',false)
  await session(browser,{width:1280,height:800},'wide',true)
  await practice(browser)
  await market(browser)
 }finally{await Promise.race([browser.close(),new Promise(done=>setTimeout(done,3000))])}
 console.log('통과');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)})
