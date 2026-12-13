// Use isolated contexts and files only. No account or external gameplay requests.
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../reports/edition-audit'),root=path.resolve(__dirname,'../dist');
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
   await page.goto('http://localhost/'+url,{waitUntil:'domcontentloaded',timeout:25000});
   await page.waitForTimeout(650);
   for(const d of await page.locator('dialog[open]').all()){
     const start=d.locator('button').filter({hasText:'대국 시작'}).first();
     if(await start.isVisible())await start.click();else await d.evaluate(el=>el.close());
   }
   if(key==='salon-santorini')await page.getByText('기본전 · 능력 없이',{exact:true}).first().tap();
   await page.waitForTimeout(340);
   const kit=key==='blackjack'?'ww-22':key==='poker'?'ww-23':key;
   const inspect=()=>page.evaluate(kit=>{
     const targets=[];
     for(const el of document.querySelectorAll('body *')){
       if(!el.offsetWidth||!el.offsetHeight)continue;
       for(const pseudo of [null,'::before']){
         const style=getComputedStyle(el,pseudo);
         const art=style.borderImageSource+' '+style.backgroundImage;
         if(art.includes('editions/'+kit+'.svg')||art.includes('editions/'+kit+'-'))targets.push(el.className);
       }
     }
     return {count:targets.length,sample:targets.slice(0,4),kit:document.documentElement.dataset.kit};
   },kit);
   result.first=await inspect();
   assert.equal(result.first.kit,kit);
   const im=await page.evaluate(async kit=>{
     const img=new Image();img.src='art/editions/'+kit+'.svg';await img.decode();return img.width
   },kit);
   assert(im>0);
   const measures=await page.evaluate(async()=>{
     const material=document.documentElement.dataset.material;
     if(!material)throw Error('no material');
     const a=await cardAudio.render([['brush-'+material,{gain:.58}],['seat-'+material,{delay:.15}]]);
     const peak=samples=>samples.reduce((max,v)=>Math.max(max,Math.abs(v)),0);
     const kinds=cardAudio.log.length;
     window.addEventListener('pointerdown',e=>{
       const pushed=document.querySelector('[data-pushed],.surface-reflection');
       window.observed={tag:e.target.tagName,pressed:!!pushed,animation:!!pushed?.getAnimations({subtree:true}).length};
     },{capture:true});
     return {material,brush:peak(a.slice(0,6000)),impact:peak(a.slice(7200)),kinds};
   });
   Object.assign(result,measures);
   assert(result.brush>.001&&result.impact>.001);
   for(let attempt=0;attempt<5;attempt++){
     for(const selector of boardControls){
       const control=page.locator(selector+':visible:not(:disabled,[aria-disabled=true],.unplayable,[data-why])').first();
       if(!await control.count())continue;
       if(await control.evaluate(el=>!!el.closest('[inert]')))continue;
       try{await control.tap({timeout:1400});result.control=selector;break}catch{}
     }
     if(result.control)break;
     await page.waitForTimeout(440);
   }
   await page.waitForTimeout(460);
   Object.assign(result,await page.evaluate(n=>({...window.observed,
     events:cardAudio.log.slice(n).map(x=>[x.kind,x.played||false]),
     released:!document.querySelector('[data-pushed]'),
     overflow:document.documentElement.scrollWidth-innerWidth
   }),measures.kinds));
   result.after=await inspect();
   assert(result.first.count+result.after.count,'missing component');
   assert(result.control,'no enabled control');
   assert(result.events.some(([k,played])=>k.startsWith('brush-')&&played),'no live brush');
   assert(result.released,'held after tap');
   assert(result.animation,'no press animation');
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
 assert.equal(all.length,142);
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
