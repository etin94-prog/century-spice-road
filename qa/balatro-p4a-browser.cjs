// E1-P4a in the browser (offline bundle): a joker drag survives a screen turn, a reload in the middle of
// scoring counts the hand once, a double tap on buy pays once, and the ante-8 cash-out and endless button
// pay and advance once even when tapped twice.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve(__dirname,'../balatro-local.html')).href,KEY='bt-balatro-1-run'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [w,h] of [[390,844],[844,390]]){
  const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true})
  await p.addInitScript(()=>setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),200))
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000)
  const click=a=>p.locator('[data-a="'+a+'"]:enabled').first().click({timeout:5000})
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)
  const edit=fn=>p.evaluate(([k,f])=>{const s=JSON.parse(localStorage.getItem(k));new Function('s',f)(s);localStorage.setItem(k,JSON.stringify(s))},[KEY,fn])
  const resume=async()=>{await p.reload();await click('setup');await click('resume')}
  await p.goto(url);await click('options');await click('opt quiet');await click('close')
  await click('setup');await p.fill('#seed','P4A'+w);await click('new');await click('begin')
  // 0. E1-P3b review: Odd Todd left of Blueprint gives nothing to copy; the help names the first split step.
  await edit("s.j=[{k:'odd',n:0,t:'joker'},{k:'blueprint',n:0,t:'joker'}];s.hand.slice(0,5).forEach((id,i)=>Object.assign(s.cards.find(c=>c.id===id),{r:[14,9,7,5,3][i],s:i%4}))")
  await resume()
  for(const id of (await state()).hand.slice(0,5))await click('select '+id)
  await click('scorehelp')
  const note=await p.locator('.splitnote').first().innerText()
  assert.match(note,/처음 갈린 지점 · \d+번째 단계/,w+': split note');assert.match(note,/지금:[\s\S]*추천:/)
  await click('applyorder');assert.deepEqual((await state()).j.map(x=>x.k),['blueprint','odd'],w+': recommended order applied')
  await p.keyboard.press('Escape').catch(()=>{});await p.locator('[data-a="close"]:visible').first().click({timeout:2000}).catch(()=>{})
  console.log(w,'split note:',note.replace(/\s+/g,' '))
  for(const id of (await state()).hand.slice(0,5))await click('select '+id)
  // 1. Long-press drag of joker 1, the screen turns, the finger moves onto joker 3 and lifts.
  await edit("s.j=[{k:'joker',n:0,t:'joker'},{k:'blue',n:0,t:'joker'},{k:'square',n:0,t:'joker'}]")
  await resume()
  const cdp=await p.context().newCDPSession(p)
  const at=async sel=>{const b=await p.locator(sel).first().boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}}
  const touch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y}]:[]})
  const a=await at('[data-a="inspect j 0"]');await touch('touchStart',a);await p.waitForTimeout(400)
  assert.equal(await p.locator('.drag-card').count(),1,w+': lifted')
  await p.setViewportSize({width:h,height:w});await p.waitForTimeout(400)
  const c=await at('[data-a="inspect j 2"]')
  for(let k=1;k<=6;k++){await touch('touchMove',{x:a.x+(c.x-a.x)*k/6,y:a.y+(c.y-a.y)*k/6});await p.waitForTimeout(30)}
  await touch('touchEnd');await p.waitForTimeout(300)
  assert.equal(await p.locator('.drag-card').count(),0,w+': ghost left after the turn')
  assert.equal(await p.locator('.lifted,.pressing').count(),0,w+': joker stuck lifted')
  const order=(await state()).j.map(x=>x.k)
  assert.deepEqual([...order].sort(),['blue','joker','square'],w+': jokers lost or doubled')
  assert.notDeepEqual(order,['joker','blue','square'],w+': drop after the turn ignored')
  await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300)
  // 2. Reload while the hand is being scored: the hand counts once.
  await edit("s.hand.slice(0,5).forEach((id,i)=>Object.assign(s.cards.find(c=>c.id===id),{r:10+i,s:1}))")
  await resume();const before=await state()
  for(const id of before.hand.slice(0,5))await click('select '+id)
  await click('play');await p.waitForTimeout(250);await resume()
  const mid=await state()
  assert.equal(mid.score,before.score+mid.last.total,w+': score counted '+mid.score)
  assert.equal(mid.left,before.left-1,w+': hand used twice')
  assert.equal(mid.phase,'cash',w+': phase '+mid.phase)
  // 3. Cash out with a double tap, then buy with a double tap.
  if(mid.phase==='cash'){const m=mid.money;await p.locator('[data-a="cash"]:enabled').first().dblclick();await p.waitForTimeout(500);const s1=await state();assert.equal(s1.phase,'shop');assert.equal(s1.ante,1);assert.equal(s1.blind,1,w+': cash-out advanced twice');assert(s1.money>m)}
  await edit("s.money=40")
  await resume()
  await click('inspect goods 0');const shelf=(await state()).goods.length
  await p.locator('[data-a="buy"]:enabled').first().dblclick();await p.waitForTimeout(500)
  const bought=await state()
  assert.equal(40-bought.money<=12,true,w+': paid '+(40-bought.money))
  assert.equal(bought.j.length+bought.items.length-3,1,w+': got '+(bought.j.length+bought.items.length-3)+' items')
  // 4. Ante-8 boss cash-out and the endless button, both double tapped.
  await edit("Object.assign(s,{phase:'cash',ante:8,blind:2,pay:[['테스트',5]],won:false})")
  await resume();const m8=(await state()).money
  await p.locator('[data-a="cash"]:enabled').first().dblclick();await p.waitForTimeout(600)
  const won=await state();assert.equal(won.phase,'won',w+': not won');assert(won.money-m8<=5+25,w+': ante-8 paid twice')
  await p.locator('[data-a="endless"]:enabled').first().dblclick();await p.waitForTimeout(600)
  const end=await state();assert.equal(end.ante,9,w+': endless ante '+end.ante);assert.equal(end.phase,'shop');assert.equal(end.money,won.money,w+': endless paid')
  await resume();assert.equal((await state()).ante,9)
  assert.deepEqual(errors,[],w+': '+errors.join(' / '));console.log(w,'drag turn, mid-score reload, double cash/buy, ante-8 and endless passed');await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
