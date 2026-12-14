const {chromium}=require('playwright'),{targets,startGame,writeJSON,DIST,ROOT}=require('./relief-lib.cjs');
const fs=require('fs'),http=require('http'),os=require('os'),path=require('path');
const tag=process.argv[2]||'base',out=ROOT+'/qa-results/studio142/'+tag;
fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 const f=path.resolve(DIST,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!f.startsWith(DIST+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 const type={'.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4','.json':'application/json','.woff2':'font/woff2'}[path.extname(f)];
 res.setHeader('Content-Type',type||'application/octet-stream');
 res.setHeader('Cache-Control','public,max-age=600');
 const stream=fs.createReadStream(f);res.on('close',()=>stream.destroy());stream.on('error',()=>res.end()).pipe(res)
});
const wait=n=>new Promise(r=>setTimeout(r,n));
function snapshot(){
 const candidates=[...document.querySelectorAll('main :is(.piece,.cell,.playing,.hand-card,.move,.heap-choice,.vegas-held,.night-emblem,.casino,.animal-tile,.keys button,.sim-vertex,.arena,.glass-hit,.sculpt,.model,.pawnModel,.garden-token,.garden-bag,.boat-art,.rider,.bulb,.vegas-bill,.cut-gem,.die,.domino,.heap-token,.component-wall)')];
 const seen={},board=document.querySelector('main #surface,main #board,main #table,main .keys');
 let decorated=0,assets=0;
 for(const e of candidates){
   const b=e.getBoundingClientRect();if(!b.width||!b.height||e.closest('[hidden],dialog'))continue;
   const k=e.localName+'.'+[...e.classList].slice(0,3).join('.');
   const bg=getComputedStyle(e).backgroundImage;
   if(!seen[k])seen[k]=[0,bg.slice(0,36),Math.round(b.width),Math.round(b.height)];
   seen[k][0]++;
   if(getComputedStyle(e).getPropertyValue('--studio-surface').trim()||e.dataset.crafted)decorated++;
   if(bg.includes('url('))assets++;
 }
 return {id:window.tableRelief?.id,seen,decorated,assets,bed:board&&(/table-mill\/board-|blob:/.test(getComputedStyle(board).backgroundImage)),canvas:!!document.querySelector('canvas.arena'),mark:document.documentElement.dataset.studio}
}
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const b=await chromium.launch({channel:'msedge',timeout:90000,args:['--renderer-process-limit=1','--disable-background-networking']});
 try{
 const ctx=await b.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'});
 await ctx.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
 let n=0;
 for(const t of targets()){
   const file=t.key+'.json';if(!process.env.ONLY&&fs.existsSync(out+'/'+file))continue;
   const free=os.freemem()/1048576;
   if(free<700)await wait(5000);
   const page=await ctx.newPage(),x={key:t.key,errors:[],free:Math.round(free)};
   page.setDefaultTimeout(8500);
   page.on('pageerror',e=>x.errors.push(e.message.slice(0,135)));
   try{
     await page.addInitScript(()=>{try{localStorage.clear();sessionStorage.clear()}catch{}});
     await page.goto(url+t.url,{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(()=>window.tableRelief&&document.documentElement.dataset.sculpt);
     await startGame(page,t);
     if(await page.locator('.tour-close').isVisible())await page.locator('.tour-close').click();
     x.phone=await page.evaluate(probe);
     for(const [width,height,k] of [[568,320,'small'],[844,390,'wide']]){
       await page.setViewportSize({width,height});await wait(240);x[k]=await page.evaluate(probe);if(tag==='debug'||x[k].all.blocked){console.log(x[k].all.obscured);await page.screenshot({path:out+'/'+t.key+'-'+k+'.png'})}
     }
     if(t.key==='ww-30')await wait(1950);
     x.live=await page.evaluate(snapshot);
     x.details=await page.evaluate(()=>({
       header:[...document.querySelectorAll('main header button')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.id),
       controls:[...document.querySelectorAll('main button:enabled')].filter(el=>{const b=el.getBoundingClientRect();return b.width&&b.height&&Math.min(b.width,b.height)<43.9&&!el.closest('[hidden],dialog')}).slice(0,4).map(el=>el.className),
       ring:[...document.querySelectorAll('.ring-cards>.card-back')].filter(el=>{const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}).length
     }));
     if(tag!=='base'||[1,16,50,66,106,107,110].includes(x.live.id))await page.screenshot({path:out+'/'+t.key+'.jpg',quality:76,timeout:16000});
     if(tag!=='base'){
const full=page.locator('#cardFull');
 if(await full.isVisible()){
   try{
   await full.press('Enter',{timeout:20000});await page.waitForFunction(()=>document.fullscreenElement||document.querySelector('.card-expanded'),null,{timeout:6000}).catch(()=>{});await page.waitForTimeout(480);
   x.full=await page.evaluate(()=>!!document.fullscreenElement||document.documentElement.classList.contains('card-expanded')||document.body.classList.contains('card-expanded'));
   await page.setViewportSize({width:390,height:844});await page.waitForTimeout(320);
   await full.press('Enter',{timeout:20000});await page.waitForFunction(()=>!document.fullscreenElement&&!document.querySelector('.card-expanded'),null,{timeout:6000}).catch(()=>{});await page.waitForTimeout(520);
   x.restored=await page.evaluate(()=>!document.fullscreenElement&&!document.querySelector('.card-expanded'));
   }catch(e){x.fullError=e.message.slice(0,120)}
   await page.setViewportSize({width:844,height:390});await page.waitForTimeout(450)
 }
 x.wave=await page.evaluate(async()=>{
   if(typeof cardAudio==='undefined'||!cardAudio.voices['contact-'+window.tableRelief?.id]||!window.tableRelief)return null;
   const wave=await cardAudio.render('contact-'+tableRelief.id,{dry:true});
   return {peak:wave.reduce((a,b)=>Math.max(a,Math.abs(b)),0),samples:wave.length}
 });
 if(t.key==='ww-47'||t.key==='ww-33'){
   // Start a fresh round after checking rotation so that a timed auto-drop cannot replace a held control.
   await page.reload({waitUntil:'load',timeout:90000});
   await page.waitForTimeout(360);
 }
 if(t.key==='second-5')await page.waitForTimeout(4300);

       try{x.training=await practice(page,t)}catch(err){x.studyError=err.message.slice(0,170)}
       await exercise(page,x,t,wait);
       if(t.key.startsWith('salon-')||['vegas','piano'].includes(t.key)){
         try{
           await page.reload({waitUntil:'domcontentloaded',timeout:45000});await startGame(page,t);
           x.review=await repeatSession(page,t)
         }catch(err){x.reviewError=err.message.slice(0,170)}
       }
     }
   }catch(e){x.error=e.message.slice(0,200)}
   finally{await page.close()}
   writeJSON(out,file,x);n++;
   if(n%10===0||x.error||x.errors.length)console.log(n,t.key,x.free,x.error||x.errors);
   await wait(free<1500?450:100)
 }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());


function probe(){
const visible=e=>{let b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'};
let all=[...document.querySelectorAll('main button:enabled,main select,main a[href],main [role="button"]')].filter(e=>visible(e)&&!e.closest('dialog,[hidden]'));
function stats(nodes){
 const obscured=[];let seen=0,blocked=0,small=0,tiny=0,compact=0;
 for(let el of nodes){
 const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 if(x<0||x>=innerWidth||y<0||y>=innerHeight)continue;
 seen++;
 if(!el.contains(document.elementFromPoint(x,y))){blocked++;obscured.push([el.className,x,y,document.elementFromPoint(x,y)?.className])}
 if(Math.min(b.width,b.height)<43.9)small++;
 if(Math.min(b.width,b.height)<23.9)tiny++;
 if(parseFloat(getComputedStyle(el).fontSize)<12&&/[가-힣]/.test(el.innerText))compact++;
 }
 return {obscured,seen,blocked,small,tiny,compact}
}
const controls=all.filter(e=>e.closest('header,.dock,footer,.controls,.meta,#moves,.studio-key'));
const board=all.filter(e=>!controls.includes(e));
return {all:stats(all),controls:stats(controls),board:stats(board),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),scroll:document.documentElement.scrollHeight-innerHeight,angle:document.documentElement.dataset.camera};
}

async function exercise(page,x,t,wait){
  x.angles=await page.evaluate(async()=>{
    const set=[];
    for(const val of ['55','90','75']){
      document.getElementById('tableAngle').click();
      document.querySelector('#cameraMenu [data-angle="'+val+'"]').click();
      await new Promise(r=>setTimeout(r,100));set.push(document.documentElement.dataset.camera)
    }
    return set
  });
  await wait(220);
  x.entry=await page.evaluate(()=>{
    const selectors='main :is(#surface,#table,#board,#actions,#moves,.keys,#controls,#hands,.play-area,#tray) :is(button:enabled,.legal,.movable,canvas,.playing,.hand-card),#action:enabled';
    const pool=[...document.querySelectorAll(selectors)].filter(e=>!e.closest('[hidden],dialog,[aria-disabled=true],:disabled,[data-why],.disabled,.opt-key,.studio-key,.groupTab,.koma-lang'));
    const hits=[];
    for(const el of pool){
      const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      if(!r.width||!r.height||x<0||y<0||x>=innerWidth||y>=innerHeight||!el.contains(document.elementFromPoint(x,y)))continue;
      hits.push({x,y,tag:el.className,rank:+el.matches('button.legal,.movable,.piece,.cell,.heap-choice,.arena,.playing,[data-note],#action')})
    }
    window.studioAudit={contact:0,lift:0,travel:0,notes:0,animations:0};
    if(typeof cardAudio!=='undefined'){
      const original=cardAudio.cue;
      cardAudio.cue=function(k,...args){
        const p=String(k).split('-')[0],field=({pickup:'lift',contact:'contact',travel:'travel',skid:'travel'})[p];
        if(field)studioAudit[field]++;
        return original.call(this,k,...args)
      }
    }
    const start=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(...args){studioAudit.notes++;return start.apply(this,args)};
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(...args){if(this.matches('.piece-contact,.sculpt-trace,.studio-flight'))studioAudit.animations++;return animate.apply(this,args)};
    return hits.sort((a,b)=>b.rank-a.rank)[0]
  });
  if(x.entry){
    const {x:px,y:py}=x.entry;
    await page.mouse.move(px,py);await page.mouse.down();await wait(130);
    x.grip=await page.evaluate(()=>!!document.querySelector('[data-grip]'));
    if(x.grip&&!String(x.entry.tag).includes('arena')){
       await page.mouse.move(px+(px>820?-16:16),py,{steps:2});await wait(70);
       x.trace=await page.evaluate(()=>!!document.querySelector('.sculpt-trace'))
    }
    await page.mouse.move(px+2,py+1,{steps:2});await page.mouse.up();
    await wait(510)
  }
  x.feedback=await page.evaluate(()=>({...studioAudit,clean:!document.querySelector('.piece-contact,[data-grip],.sculpt-trace'),studio:window.studioSession?.snapshot?.()}))
}
async function practice(page,t){
 return page.evaluate(async key=>{
   const panel=document.querySelector('#cameraMenu'),input=panel?.querySelector('.studio-practice select');
   if(!input||!window.studioSession)return {pressure:false};
   const values=[];
   for(const v of ['soft','heavy','normal']){
     input.value=v;input.dispatchEvent(new Event('change'));values.push(document.documentElement.dataset.pressure)
   }
   const pressure=values.join()==='soft,heavy,normal';
   if(!window.tableScenes?.[key]||!window.lessonTexts?.[key]||!window.showTableScene)return {pressure};
   window.showTableScene(key,()=>{});
   const film=document.querySelector('.table-film');
   try{
     const button=s=>film.querySelector(s),keys=Array.from(film.querySelectorAll('.film-board button'));
     const slow=[...film.querySelectorAll('button')].find(el=>el.textContent==='천천히 보기');
     slow.click();const pace=slow.getAttribute('aria-pressed')==='true';
     slow.click();button('.film-quiz').click();
     const blind=!button('.cue'),steps=window.tableScenes[key].steps;
     keys.find((el,i)=>!el.disabled&&i!==steps[0].tap)?.click();
     const guided=!!button('.cue')&&!button('.studio-revisit').hidden;
     button('.studio-revisit').click();
     const retry=!button('.cue')&&window.studioSession.snapshot().revisit===0;
     button('.film-quiz').click();
     for(const step of steps){
       if(step.result)await new Promise(r=>setTimeout(r,1060));
       else keys[step.tap].click()
     }
     const record=window.studioSession.snapshot();
     return {pressure,pace,blind,guided,retry,finished:record.solo>0&&record.revisit===-1}
   }finally{film.close()}
 },t.key)
}
async function repeatSession(page,t){
 const tap=s=>page.locator(s).first().tap({timeout:9000});
 if(t.key==='piano'){
   for(const b of ['#phrase','#recallPhrase']){
     await tap(b);
     for(const k of [0,4,7,12,7,4,0])await tap('.keys button[data-note="'+k+'"]')
   }
 }else if(t.key==='vegas'){
   await tap('#guide');await tap('#vegasDemo');await tap('#demoRoll [aria-label="3 눈"]');
   await tap('.tie-quiz button:last-of-type');
 }else if(t.key.startsWith('salon-')){
   await tap('#help');await tap('#learn');
   await page.getByText('어디인가요?',{exact:true}).tap();await tap('.lesson-goal');
   await page.getByText('혼자 복습',{exact:true}).tap();
   if(!await page.locator('[data-goal]').count()){
     const tabs=page.locator('#actions button.groupTab');
     for(let i=0;i<await tabs.count();i++){await tabs.nth(i).tap();if(await page.locator('[data-goal]').count())break}
   }
   await tap('[data-goal]')
 }else return false;
 return page.evaluate(()=>window.studioSession.snapshot().solo>0)
}
