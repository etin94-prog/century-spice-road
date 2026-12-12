// Use isolated contexts and files only. No account or external gameplay requests.
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../reports/angles'),root=path.resolve(__dirname,'../dist');
fs.mkdirSync(dir,{recursive:true});
const boardControls=[
  '#board button[data-pick]', '#board button.piece', '#actions button.move',
  '#surface .movable','#surface .legal','#surface button.piece','#surface button.cell',
  '#surface canvas.arena','#moves button','#surface button','#surface canvas',
  '#controls button','.felt button','#wager button','#actions button'
];
async function test(browser,[key,title,url]){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const result={key,title,url},errors=[];
 page.setDefaultTimeout(6500);
 await page.route('**/*',route=>{
   const u=new URL(route.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.hostname!=='localhost'||!f.startsWith(root+path.sep))return route.abort();
   return route.fulfill({path:f}).catch(()=>route.abort());
 });
 page.on('pageerror',e=>errors.push(e.message));
 try{
   await page.goto('http://localhost/'+url,{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForTimeout(650);
   if(key==="vegas") await page.locator("#start").click();
   for(const d of await page.locator('dialog[open]').all()){
     const start=d.locator('button').filter({hasText:'대국 시작'}).first();
     if(await start.isVisible())await start.click();else await d.evaluate(el=>el.close());
   }
   if(key==='salon-santorini')await page.getByText('기본전 · 능력 없이',{exact:true}).first().tap();
   await page.waitForTimeout(340);

   if(key==='vegas'){await page.locator('#action').tap();await page.waitForTimeout(550)}
   const root=page.locator('html');
   assert.equal(await root.getAttribute('data-camera'),'75');
   for(const degree of ['75','55','90']){
     if(degree!=='75'){
       await page.locator('#tableAngle').tap({timeout:6500});
       await page.locator('[data-angle="'+degree+'"]').tap();
     }
     const data=await page.evaluate(()=>{
       const seen=[...document.querySelectorAll('#surface,#surface>*,#board .grid,#board .row,#board .lineMap,#actions .choices,.felt,#casinos')].filter(e=>e.offsetWidth&&e.offsetHeight&&(getComputedStyle(e).rotate!=='none'||e.matches('#surface.board,#surface .board-grid,#casinos,#board .grid')));
       return {width:document.documentElement.scrollWidth-innerWidth,seen:seen.map(e=>e.className+' '+getComputedStyle(e).rotate+' '+getComputedStyle(e).transform)};
     });
     result[degree]=data;
     assert.equal(await root.getAttribute('data-camera'),degree);
     assert(data.seen.length,'no game plane');assert.equal(data.width,0,'overflow');await page.screenshot({path:path.join(dir,key+degree+'.jpg'),quality:86});
   }
   await page.locator('#tableAngle').tap();
   await page.locator('[data-angle="75"]').tap();
   assert.equal(await page.evaluate(()=>localStorage.getItem('table-camera-v1')),'75');
   if(!['vegas','salon-lucky'].includes(key)){
     for(const selector of boardControls){
       const candidate=page.locator(selector+':visible:not(:disabled,[aria-disabled=true],.unplayable,[data-why])').first();
       if(!await candidate.count())continue;
       try{await candidate.tap({timeout:2000});result.control=selector;break}catch{}
     }
     assert(result.control,'missing touch');
   }
   if(key==='vegas'){await page.locator('.roll-pick').first().tap();await page.locator('.vegas-held').first().waitFor();await page.screenshot({path:path.join(dir,'placed.jpg')})}
   if(key==='salon-lucky'){
     await page.locator('button.garden-bag').tap();
     await page.locator('.in-hand').waitFor();
     await page.waitForTimeout(500);await page.screenshot({path:path.join(dir,'draw.jpg')});
   }
   assert(!errors.length,errors.join(','));
   result.ok=true;
 }catch(e){result.error=e.message.slice(0,210)+' '+errors.join(';')}
 finally{
   await page.screenshot({path:path.join(dir,key+'.jpg'),quality:85,timeout:6000}).catch(()=>{});
   fs.writeFileSync(path.join(dir,key+'.json'),JSON.stringify(result));
   console.log(key,result.ok?'ok':result.error.split('\n')[0]);await page.close();
 }
 return result;
}
(async()=>{
 const {games}=await import('../dist/salon-core.mjs');
 const {catalog:ww}=await import('../dist/ww-data.js');
 const {catalog:second}=await import('../dist/second-catalog.js');
 const all=[...[...games,['go','9줄 바둑']].map(([id,name])=>['salon-'+id,name,'salon.html?game='+id]),
   ...ww.map(([name],i)=>i===21?['blackjack',name,'blackjack.html']:i===22?['poker',name,'card-table.html?game=poker']:['ww-'+(i+1),name,'world-table.html?game='+(i+1)]),
   ...second.map(({id,name})=>['second-'+id,name,'second.html?game='+id])];
 assert.equal(all.length,142);all.unshift(['vegas','라스베가스','vegas.html']);
 const queue=all.filter(([key])=>!process.env.ONLY||new RegExp(process.env.ONLY).test(key));
 fs.writeFileSync(path.join(dir,'catalog.json'),JSON.stringify(all));
 const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'msedge'});
 let failed=0;
 try{
   async function worker(){while(queue.length)if(!(await test(browser,queue.shift())).ok)failed++}
   await Promise.all(Array.from({length:4},worker));
 }finally{await browser.close()}
 if(failed)throw Error(failed+' failed');
})().catch(e=>{console.error(e);process.exitCode=1});
