const {chromium}=require('playwright'),{targets,open,writeJSON}=require('./relief-lib.cjs');
const dir='qa-results/p4',report=[];
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--renderer-process-limit=1']});
 try{
 for(let i=0;i<5;i++){
   const {ctx,page,log}=await open(browser,targets().find(t=>t.key==='salon-red'),{width:568,height:320});
   try{
    const buttons=page.locator('#actions .choices button.move:enabled');
    await buttons.first().waitFor({state:'visible'});
    const samples=[];
    for(const b of await buttons.all()){
      await b.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
      await page.waitForTimeout(75);
      samples.push(await b.evaluate(e=>{
        const r=e.getBoundingClientRect();
        return {display:getComputedStyle(e.parentElement).display,columns:getComputedStyle(e.parentElement).gridTemplateColumns,game:document.body.dataset.game,class:e.parentElement.className,name:e.innerText,w:Math.round(r.width),h:Math.round(r.height),hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),fit:e.scrollWidth<=e.clientWidth+2}
      }))
    }
    const ok=samples.length&&samples.every(x=>x.w>=44&&x.h>=44&&x.hit&&x.fit)&&!log.pageErrors.length;
    report.push({i,ok,samples,log});console.log(i,samples.length,ok);
    await page.screenshot({path:dir+'/red-'+i+'.png'});
    writeJSON(dir,'red.json',report)
   }finally{await ctx.close()}
 }
 }finally{await browser.close()}
 if(report.some(x=>!x.ok))process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1});
