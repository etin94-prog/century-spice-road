// Drive the shipped offline UI. Only the seed is fixed. No save or game state is injected.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const G=await import('../dist/rh-game.mjs'),D=await import('../dist/rh-data.mjs')
 const b=await chromium.launch({channel:'chrome'})
 try{
 const seed=Number(process.argv[2]||70),width=Number(process.argv[3]||1366)
 const page=await b.newPage({viewport:{width,height:width<600?844:768},hasTouch:width<600,offline:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))})
 page.setDefaultTimeout(30000)
 const button=a=>page.locator('[data-a="'+a+'"]:visible').first()
 const click=async a=>{
  try{if(width<600)await button(a).tap();else await button(a).click()}
  catch(e){
   await shot('blocked')
   const detail=await page.evaluate(()=>[document.querySelector('dialog[open]')?.innerText,document.querySelector('.shade')?.innerText,document.querySelector('.status')?.innerText].join(' ').slice(0,240))
   throw Error(a+' '+detail+' '+String(e).slice(-390))
  }
 }
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('roguehanafuda-v1')).run)
 const shot=async name=>{if(process.env.RH_SHOTS)await page.screenshot({path:path.join(process.env.RH_SHOTS,name+'.png')})}
 const best=(a,f)=>[...a].sort((x,y)=>f(y)-f(x))[0]
 const val=c=>c.n===32?13:[10,5,4,1][D.kind(c)]
 await page.goto(pathToFileURL(path.resolve(__dirname,'../roguehanafuda-local.html')).href)
 await click('setup');await page.locator('#guide').uncheck()
 await page.evaluate(n=>{const now=Date.now;Date.now=()=>{Date.now=now;return n}},seed)
 await click('start');assert.equal((await state()).initial,seed)
 await shot('notice');await click('close')
 let restored=false,steps=0
 while(++steps<500){
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('roguehanafuda-v1')).run.phase!=='resolve')
  const r=await state()
  assert.deepEqual(errors,[])
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  switch(r.phase){
   case 'hand':{
    if(G.canShake(r)){await click('shake');await click('arm:'+G.shakeMonths(r)[0])}
    const c=best(r.hand,c=>{const t=G.targets(r,c);return t.length?val(c)+Math.max(...t.map(val))+t.length:val(c)*.01})
    await click('play:'+c.id);break
   }
   case 'choose':{
    if(!restored){await page.reload();assert.deepEqual(await state(),r);restored=true}
    await click('pick:'+best(G.choices(r,r.pending.c),val).id);break
   }
   case 'cup':await click('cup:no');break
   case 'decision':{
    if(r.round===1)await shot('go')
    const short=D.score(r).total<G.rent(r)
    await click(short&&r.hand.length?'go':'stop')
    if(short&&!r.hand.length)await click('confirmStop')
    break
   }
   case 'report':{
    console.log(seed,r.round,r.report.total,G.rent(r),r.report.income,r.report.win?'WIN':'')
    assert.equal(r.history.length,r.round)
    if(r.end){
     await shot(r.report.win?'complete':'eviction')
     await click('home');await click('resume');await page.locator('.receipt').waitFor()
     assert.equal((await state()).report.win,seed===70)
     assert.deepEqual(errors,[])
     console.log('Finished',steps,'steps. Reload during selection',restored);return
    }
    await click('reward');break
   }
   case 'reward':await click('reward:'+(r.extraReward?'bonus':best(r.options,n=>val({n}))));break
   case 'boss':await click('reward:'+(['early','extra','earlyAnimal','earlyRibbon','wind','bolt','king'].find(x=>r.prizes.includes(x))||r.prizes[0]));break
   case 'shop':{
    if(r.round===1)await shot('market')
    const purchase=async pred=>{
     const s=await state(),i=s.offers.findIndex(pred)
     if(i>=0&&!s.offers[i].sold&&s.gold>=s.offers[i].price)await click('buy:'+i)
    }
    for(const id of ['extra','early','plain','beast','band','cup','light','safe','set','birds','grass','trio'])await purchase(o=>o.id===id)
    for(const [i,o] of r.offers.entries()){
     const s=await state()
     if(s.gold<o.price)continue
     if(['levelPack','openPack'].includes(o.type)){
      await click('buy:'+i);await click('selectPack:'+i+':'+(['plain','animal','ribbon','bright','birds','grass'].find(id=>o.ids.includes(id))||o.ids[0]))
     }
     if(o.type==='pack'){await click('buy:'+i);await click('purchase:'+i+':'+best(o.cards,n=>val({n})))}
     if(o.type==='fortune'&&o.actions.includes('copy')){
      const a=s.deck.filter(c=>o.ids.includes(c.id)),src=best(a,val),dst=best(a,c=>-val(c))
      if(src.id===dst.id)continue
      await click('buy:'+i);await click('fortunePick:'+i+':copy');await click('fortuneTarget:'+i+':copy:'+src.id)
      await click('preview:'+i+':'+src.id+':'+dst.id);await click('applyCopy:'+i+':'+src.id+':'+dst.id)
     }
    }
    await purchase(o=>o.type==='relic'&&!o.sold)
    await click('next');await click('close');break
   }
   default:throw Error(r.phase)
  }
 }
 throw Error('Run did not terminate')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,700));process.exitCode=1})
