const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const E=require('../dist/cloverpit-engine')
;(async()=>{
  const browser=await chromium.launch({channel:process.env.CLOVER_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    const p=await browser.newPage({viewport:{width:390,height:844}})
    p.setDefaultTimeout(45000)
    const lobby=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href
    const errors=[]
    p.on('pageerror',e=>{if(p.url().includes('cloverpit.html'))errors.push(e.message)})
    await p.goto(lobby+'#roguelike')
    await p.locator('a[href="cloverpit.html"]').click()
    await p.waitForSelector('.reels')
    const click=async(a,k)=>p.locator('button:visible[data-a="'+a+'"]'+(k?'[data-k="'+k+'"]':'')).first().click()
    const load=async s=>{
      await p.evaluate(v=>localStorage.setItem('board.cloverpit.v1',v),E.encode(s))
      await p.reload()
    }
    const state=async()=>E.decode(await p.evaluate(()=>localStorage.getItem('board.cloverpit.v1')))
    let s=E.start();s.day=5;s.bank=E.debt(s)
    await load(s);await click('open','atm');await click('pay');await p.getByRole('button',{name:'작은 열쇠 받기'}).click();await click('drawer')
    assert.equal((await state()).meta.drawers,1)
    for(const white of [false,true]){
      s=E.start();s.day=9;s.keyDay=8;s.white=white;s.parts=4;s.skull=true;s.meta.drawers=4
      await load(s);await click('open','drawer');await click('key');await click('open','door')
      await p.waitForFunction(()=>document.querySelector('dialog img')?.naturalWidth>0)
      await click('exit');assert.equal((await state()).end,white?'dawn':'loop')
      await click('bridge')
      await p.waitForSelector('.cell3d canvas')
      if(white){
        if(process.env.CLOVER_SHOTS)await p.screenshot({path:path.join(process.env.CLOVER_SHOTS,'pit-bridge.png')})
        await p.keyboard.down('KeyW')
        await p.waitForSelector('.interact:enabled',{timeout:30000})
        await p.keyboard.up('KeyW');await p.keyboard.press('KeyE')
      }else await p.click('[data-room=lift]')
      await p.waitForSelector('.liftButton')
      await click('scene');await p.reload();await p.waitForSelector('.sequence.last')
      if(white){await p.waitForSelector('.credits');assert.equal((await state()).meta.wall,1)}
    }
    s=E.start();s.left=0;s.expires=Date.now()-1
    await load(s);await p.waitForSelector('.ending.fall')
    await click('close');await p.locator('a[href="index.html#roguelike"]').click()
    assert(await p.locator('#roguelike').isVisible())
    assert.deepEqual(errors,[])
    console.log('Lobby, payment, drawer, both doors, expired save and return passed')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
