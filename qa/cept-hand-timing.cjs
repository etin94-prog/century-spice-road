const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'chrome'});try{
for(const ed of ['revolt','saga','begins','ps2']){
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(120000);await page.route('https://**',r=>r.abort());
 await page.goto((process.env.CEPT_BASE||'http://127.0.0.1:8099/').replace(/\/?$/,'/')+'cept.html?edition='+ed+'&preload=0',{waitUntil:'domcontentloaded'});
 if(ed==='revolt'){
   for(const map of ['revolt-33','revolt-34']){
     await page.selectOption('#mapChoice',map);
     assert.match(await page.locator('.pace-hint').first().innerText(),/속성별 7칸 · 전송진 2곳/);
   }
   await page.selectOption('#mapChoice','revolt-1');
   assert(await page.locator('.pace-hint').first().isHidden());
 }
 if(ed==='saga'){await page.selectOption('#roundLimit','40');assert.match(await page.locator('.pace-hint').first().innerText(),/60라운드/);await page.selectOption('#roundLimit','60');}
 await page.locator('#config .match-start .primary').click();await page.locator('#map .tile').first().waitFor({state:'attached'});
 await page.evaluate(()=>{clearTimeout(timer);pending=false;const owner=s.players[0];
 owner.hand=['creature','item'].map(kind=>C.cards.findIndex(c=>c&&!c.unlisted&&!c.catalogOnly&&c.kind===kind));s.phase='spell';render();handPanel.open=true;return owner.hand});
 for(const [n,pattern] of [[0,/이동한 뒤/],[1,/전투에서 장비/]]){
 const card=page.locator('#hand .card').nth(n);await card.tap();
 const hint=page.locator('#detail .hand-timing');await hint.waitFor({timeout:15000});assert.match(await hint.innerText(),pattern);
 const close=page.locator('#detail .card-popup-close');const b=await close.boundingBox();assert.ok(b.width>=44&&b.height>=44);await close.tap();
 }
 await page.evaluate(()=>{
   const p=s.players[0];s.phase='land';p.cash=0;
   p.pos=s.tiles.findIndex(t=>C.territoryType(t.type)&&t.owner<0);
   const tile=s.tiles[p.pos];
   const id=C.cards.findIndex((c,i)=>c&&c.kind==='creature'&&!c.unlisted&&!c.catalogOnly&&C.creatureProblem(s,0,i,tile,'summon').includes('부족'));
   if(id<0)throw Error('No eligible creature');
   p.hand=[id];render();handPanel.open=true;
 });
 await page.locator('#hand .card').first().tap();
 assert.match(await page.locator('#detail .hand-timing').innerText(),/G 부족/);
 await page.locator('#detail .card-popup-close').tap();
 console.log(ed,'timing / tap / close OK');await page.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
