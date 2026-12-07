// 로그 화투 휴대폰 가로 배치와 전체 화면 버튼.
//   node qa/rh-landscape.cjs          (RH_SHOTS=<폴더> 로 화면 저장)
// 가로: 먹은 패는 오른쪽 세로 칸, 손패·바닥패가 화면 안에 다 들어오고 충분히 크다, 저장 표시가 손패를 가리지 않는다.
// 세로: 머리줄이 넘치지 않는다. 전체 화면 버튼은 실제 클릭으로 들어가고 나온다.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'../dist'),out=process.env.RH_SHOTS
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [width,height,minHand] of [[844,390,88],[932,430,96],[667,375,80],[740,320,66],[390,844,0],[360,740,0]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true})
  const page=await context.newPage()
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>{
   const u=new URL(route.request().url()),f=path.resolve(root,'.'+u.pathname)
   return u.origin==='http://table.test'&&f.startsWith(root+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f,...(f.endsWith('.mjs')?{contentType:'text/javascript'}:{})}):route.abort()
  })
  const click=a=>page.locator('[data-a="'+a+'"]:visible').first().click()
  await page.goto('http://table.test/roguehanafuda.html')
  await page.waitForSelector('.hero')
  const lobbyStart=await page.locator('[data-a=setup]').boundingBox()
  assert(lobbyStart&&lobbyStart.y+lobbyStart.height<=height,`${width}x${height}: 첫 화면 '새 계약 시작'이 화면 아래로 밀림`)
  if(out)await page.screenshot({path:path.join(out,`lobby-${width}x${height}.png`)})
  await click('setup');await click('start');await click('close')
  await page.waitForSelector('.hand .tile');await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth))
  const m=await page.evaluate(()=>{
   const box=s=>[...document.querySelectorAll(s)].map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>({x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom}))
   return {hand:box('.hand .tile'),field:box('.field .pile .tile'),cap:box('.captures')[0],fieldBox:box('.field')[0],save:box('#save-status')[0],bar:box('header.bar')[0],
    full:box('[data-a=full]')[0],sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,barOverflow:document.querySelector('header.bar').scrollWidth-document.querySelector('header.bar').clientWidth}
  })
  const tag=`${width}x${height}`
  assert(m.sw<=width&&m.sh<=height+1,`${tag}: 화면이 넘침 ${m.sw}x${m.sh}`)
  assert(m.barOverflow<=1,`${tag}: 머리줄 넘침 ${m.barOverflow}px`)
  assert(m.full&&m.full.r<=width,`${tag}: 전체 화면 버튼이 안 보임`)
  for(const t of m.hand)assert(t.y>=0&&t.b<=height+.5&&t.x>=0&&t.r<=width,`${tag}: 손패가 화면 밖 ${JSON.stringify(t)}`)
  if(width>height){
   const h=Math.min(...m.hand.map(t=>t.h))
   assert(h>=minHand,`${tag}: 손패 높이 ${h.toFixed(0)}px (기대 ${minHand} 이상)`)
   assert(m.cap.x>=m.fieldBox.r-1&&m.cap.h>m.cap.w,`${tag}: 먹은 패가 오른쪽 세로 칸이 아님`)
   if(m.save)for(const t of m.hand)assert(m.save.x>=t.r||m.save.b<=t.y,`${tag}: 저장 표시가 손패를 가림`)
   console.log(`${tag}: 손패 ${m.hand[0].w.toFixed(0)}x${h.toFixed(0)} · 바닥패 ${m.field[0].w.toFixed(0)}x${m.field[0].h.toFixed(0)}`)
  }else console.log(`${tag}: 세로 머리줄 정상, 손패 ${m.hand[0].w.toFixed(0)}x${m.hand[0].h.toFixed(0)}`)
  if(out)await page.screenshot({path:path.join(out,`board-${tag}.png`)})
  // 한 수 두기: 짝이 있는 패를 낸다.
  await page.locator('.hand .tile.match').first().click()
  await page.waitForFunction(()=>document.querySelectorAll('.hand .tile').length===7)
  // 전체 화면 들어가기·나오기 (실제 클릭)
  await click('full');await page.waitForFunction(()=>!!document.fullscreenElement)
  await page.waitForFunction(()=>document.querySelector('[data-a=full]').getAttribute('aria-pressed')==='true')
  await click('full');await page.waitForFunction(()=>!document.fullscreenElement)
  assert.deepEqual(errors,[],tag+': 페이지 오류')
  await context.close()
 }
 // 설정: 가로 고정 토글이 저장된다.
 const page=await browser.newPage({viewport:{width:844,height:390}})
 await page.route('**/*',route=>{const u=new URL(route.request().url()),f=path.resolve(root,'.'+u.pathname);return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f,...(f.endsWith('.mjs')?{contentType:'text/javascript'}:{})}):route.abort()})
 await page.goto('http://table.test/roguehanafuda.html');await page.waitForSelector('.hero')
 await page.locator('[data-a=settings]:visible').click()
 assert.match(await page.locator('[data-a=landscape]').textContent(),/켜짐/)
 await page.locator('[data-a=landscape]').click()
 assert.match(await page.locator('[data-a=landscape]').textContent(),/꺼짐/)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('__roguehanafuda-v2:')).data.landscape),false)
 console.log('가로 고정 설정 저장 확인')
 console.log('rh-landscape: 통과')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
