const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:8287/';
(async()=>{const apple=process.argv.includes('--webkit'),b=await (apple?webkit:chromium).launch(apple?{}:{channel:process.env.QA_CHANNEL||'msedge'});try{
const p=await b.newPage({viewport:process.argv.includes('--portrait')?{width:390,height:844}:{width:740,height:360},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(base+'#second');assert.equal(await p.locator('#second nav a').count(),51);
assert.equal(new Set(await p.locator('#second nav img').evaluateAll(imgs=>imgs.map(el=>el.src))).size,51);
for(let id=1;id<=51;id++){await p.goto(base+'second.html?game='+id);await p.locator('#rules').tap();await p.locator('#help[open] form button').tap();await p.locator('#cardFull').tap();if(id===2){await p.locator('#zoom').tap();const rect=await p.locator('.cell').first().boundingBox();assert(rect.width>=44&&rect.height>=44);await p.locator('#zoom').tap();}
const action=p.locator('#surface button.legal,#moves button').first();await action.tap();
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'overflow '+id);
if(id===1){await p.reload();await p.waitForFunction(()=>document.querySelectorAll('.cell.side0').length===3);}
}
await p.goto(base+'second-piano.html');await p.locator('.keys button').first().tap();assert.equal(await p.locator('.keys button').count(),13);assert.deepEqual(errors,[]);console.log((apple?'WebKit':'Chromium')+' 51 mobile tables, rules, fullscreen, touch, wall resume, piano passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});