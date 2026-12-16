// NODE_PATH must include Playwright. Run from the repository root.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:process.env.CLOVER_BROWSER||'chrome'})
  try{
    for(const [width,height] of [[1366,768],[390,844],[320,640],[844,390]]){
      const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
      const errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      p.setDefaultTimeout(45000)
      const url=process.env.GAME_URL||pathToFileURL(path.resolve('dist/cloverpit.html')).href
      await p.goto(url)
      const click=(a,k,scope='')=>p.locator(scope+' button:visible[data-a="'+a+'"]'+(k===undefined?'':'[data-k="'+k+'"]')).first().click()
      const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('board.cloverpit.v1')))
      assert.equal(await p.locator('.tile').count(),15)
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      if(process.env.CLOVER_SHOTS)await p.screenshot({path:path.join(process.env.CLOVER_SHOTS,'pit-'+width+'.png'),fullPage:true})
      await click('open','atm')
      await click('firstAid',undefined,'dialog')
      assert.equal((await state()).firstAid,true)
      await click('secondAid',undefined,'dialog')
      assert.equal((await state()).secondAid,true)
      await click('firstAid',undefined,'dialog')
      await click('close',undefined,'dialog')
      await click('start',1);await click('spin')
      await p.waitForSelector('.reels:not(.rolling)')
      await p.reload();assert.equal((await state()).spins,6)
      for(let i=0;i<6;i++){await click('spin');await p.waitForSelector('.reels:not(.rolling)')}
      assert.equal((await state()).left,2)
      for(const k of ['guide','shop','drawer','door','journal','bag','phone','menu']){
        await click('open',k);await p.waitForSelector('dialog[open]')
        assert(await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth),k)
        await click('close',undefined,'dialog')
      }
      await click('open','atm')
      if((await state()).cash!=='0n'){
        await p.fill('#amount','1')
        assert.match(await p.locator('#depositPlan').innerText(),/입금 후 지갑/)
        for(const bad of ['0','9999999999999999999']){
          await p.fill('#amount',bad)
          assert.match(await p.locator('#depositPlan').innerText(),/잔액 안/)
        }
      }
      assert.match(await p.locator('dialog[open]').innerText(),/전액 입금 후 부족액|부족분 입금 후 지갑/)
      assert(await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth),'ATM width')
      if((await state()).cash!=='0n')await click('deposit',(await state()).cash.slice(0,-1),'dialog')
      assert.equal((await state()).cash,'0n')
      await click('close',undefined,'dialog')
      await click('open','menu');await click('open','restart','dialog');await click('new','plain','dialog')
      assert.equal((await state()).cash,'13n')
      assert.deepEqual(errors,[])
      console.log(width,height,'OK');await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
