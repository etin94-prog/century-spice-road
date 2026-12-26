// E1-P4g: the tab crashes, or the whole browser is killed, in the middle of scoring, cash-out, a purchase,
// opening a pack and taking from it. The reopened game must be exactly one saved step: never half applied,
// never paid twice. Starts its own Chrome with a throwaway profile and kills only that process.
// node qa/balatro-p4g-crash.cjs http://127.0.0.1:8394/ [tab|browser]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{spawn,spawnSync}=require('node:child_process')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const base=process.argv[2]||'http://127.0.0.1:8394/',only=process.argv[3]
const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',KEY='__balatro-v2:'
const note=process.env.TRACE?(...a)=>console.log(Math.round(performance.now()),...a):()=>{}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function run(kind){
 const dirs=[],procs=[],profile=()=>{dirs.unshift(fs.mkdtempSync(path.join(os.tmpdir(),'balatro-crash-')));return dirs[0]}
 let dir=profile()
 let proc,browser,page,opened
 // Every save the game makes, with its time. Before the first one there is no run.
 const history=[{t:Date.now(),v:'none'}],report=[],raw=x=>x?JSON.stringify(x):'none'
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k))?.data.run,KEY)
 const click=async a=>{await page.locator('[data-a="'+a+'"]:enabled:visible').first().click({timeout:40000})}
 async function open(){
  if(!browser){
   const portFile=path.join(dir,'DevToolsActivePort')
   proc=spawn(exe,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--disable-extensions','--disable-gpu','--window-size=390,844','about:blank'],{stdio:'ignore'});procs.push(proc);note('spawn')
   for(const until=Date.now()+60000;Date.now()<until&&!browser;){
    await wait(200);if(!fs.existsSync(portFile))continue
    browser=await chromium.connectOverCDP('http://127.0.0.1:'+fs.readFileSync(portFile,'utf8').split('\n')[0],{timeout:12000}).catch(()=>null)
   }
   assert(browser,'Chrome did not start');note('connected')
  }
  opened=Date.now();const c=browser.contexts()[0];page=await c.newPage();await page.setViewportSize({width:390,height:844})
  await page.addInitScript(()=>setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),200))
  await page.exposeFunction('__saved',(v,t)=>{history.push({v,t})})
  await page.addInitScript(k=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){set.call(this,key,value);if(key===k){const run=JSON.parse(value).data.run;window.__saved(run?JSON.stringify(run):'none',Date.now())}}},KEY)
  await page.goto(base+'balatro.html');await page.waitForSelector('[data-a="setup"]',{timeout:15000});note('page ready')
 }
 // Windows can take minutes to clear a killed browser and its profile lock, so the next one starts at once on a
 // fresh profile holding exactly the saved files the killed one left on disk.
 const end=p=>{if(process.platform==='win32')spawn('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore'});else p.kill('SIGKILL')}
 const kill=()=>{
  const left=path.join('Default','Local Storage'),from=dir;end(proc);browser=null;dir=profile()
  fs.cpSync(path.join(from,left),path.join(dir,left),{recursive:true,filter:f=>path.basename(f)!=='LOCK'})
 }
 const resume=async()=>{await page.locator('[data-a="continue"]:visible').first().click();await wait(250)}
 async function crash(label,after){
  await wait(after);note('crash',label);const since=opened
  const live=await state()
  await page.evaluate(()=>0);let at=Date.now()
  if(kind==='tab'){
   const cdp=await page.context().newCDPSession(page);cdp.send('Page.crash').catch(()=>{});await wait(250);page.close().catch(()=>{});await open()
  }else{kill();at=Date.now();note('killed');await open()}
  const got=raw(await state()),index=history.findLastIndex(x=>x.v===got)
  assert(index>=0,kind+' '+label+': reopened state is not any saved step')
  const lost=raw(live)!==got,next=history.find((x,i)=>i>index&&x.t>=since)
  if(kind==='tab')assert(!lost,label+': lost the last step')
  // Seconds of play lost = age of the first save since this browser opened that did not survive.
  const gone=lost?(at-next.t)/1000:0;worst=Math.max(worst,gone)
  report.push(label+(lost?' (마지막 '+gone.toFixed(1)+'초 유실)':' (유실 없음)'))
  // Browser kill may drop the last seconds: put the last saved step back so that every moment is exercised.
  if(lost)await page.evaluate(([k,r])=>{const d=JSON.parse(localStorage.getItem(k));d.data.run=r;localStorage.setItem(k,JSON.stringify(d))},[KEY,live])
  if(lost){await page.reload();await page.waitForSelector('[data-a="continue"]')}
  await resume();return {live}
 }
 let worst=0
 const edit=async fn=>{await page.evaluate(([k,f])=>{const d=JSON.parse(localStorage.getItem(k));new Function('s',f)(d.data.run);localStorage.setItem(k,JSON.stringify(d))},[KEY,fn]);await page.reload();await resume()}
 try{
  await open();await click('setup');await page.fill('#seed','P4G');await click('new');await wait(1300);await click('begin');await wait(400)
  await edit("s.hand.slice(0,5).forEach((id,i)=>Object.assign(s.cards.find(c=>c.id===id),{r:10+i,s:1}));s.level=s.level.map(()=>9)")
  // 1. In the middle of the scoring animation.
  for(const id of (await state()).hand.slice(0,5))await click('select '+id)
  const a=await state();await click('play');let r=await crash('점수 계산 중',300)
  assert.equal(r.live.left,a.left-1);assert.equal(r.live.phase,'cash');assert.equal(r.live.score,a.score+r.live.last.total)
  // 2. Right after cash-out.
  const pay=r.live.pay.reduce((n,p)=>n+p[1],0),m=r.live.money
  await click('cash');r=await crash('정산 직후',30);assert.equal(r.live.phase,'shop');assert.equal(r.live.money,m+pay)
  // 3. Buying from the shelf.
  await edit("s.money=60;s.packs.forEach(p=>p.k='buffoon')")
  let s=await state();const shelf=s.goods.length,own=s.j.length+s.items.length
  await click('inspect goods 0');await click('buy');r=await crash('구매 직후',30)
  assert.equal(r.live.goods.length,shelf-1);assert(r.live.money<60)
  assert.equal(r.live.j.length+r.live.items.length,own+1)
  // 4. Opening a pack, in the middle of the opening animation.
  s=await state();await click('inspect packs 0');await click('buy');r=await crash('팩 개봉 중',250)
  assert.equal(r.live.phase,'pack');assert(r.live.money<s.money);assert.equal(r.live.packs.length,s.packs.length-1)
  // 5. Taking a card from it.
  const paid=r.live.money,jokers=r.live.j.length
  await click('inspect choices 0');await click('take');r=await crash('팩에서 고른 직후',60)
  assert.equal(r.live.j.length,jokers+1);assert.equal(r.live.money,paid)
  // 6. Leaving the shop, then a kill after the browser had time to write to disk.
  if(r.live.phase==='pack')await click('pass')
  await click('next');r=await crash('상점 나간 직후',30);assert.equal(r.live.phase,'blind')
  await wait(12000);const quiet=await state()
  if(kind==='browser'){kill();await open();assert.deepEqual(await state(),quiet,'state older than 12 seconds was lost');report.push('12초 뒤 종료 (유실 없음)')}
  console.log(kind,'OK ·',report.join(' · '),'· 최대 유실 '+worst.toFixed(1)+'초')
 }finally{
  procs.forEach(end);await wait(4000)
  for(const d of dirs)try{fs.rmSync(d,{recursive:true,force:true,maxRetries:3,retryDelay:300})}catch{}
 }
}
Promise.all((only?[only]:['tab','browser']).map(k=>run(k))).then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})
