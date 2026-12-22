const {chromium}=require('playwright'),{targets,startGame,writeJSON,DIST,ROOT}=require('./relief-lib.cjs');
const fs=require('fs'),http=require('http'),os=require('os'),path=require('path');
const tag='entry',out=ROOT+'/qa-results/studio142/'+tag;
fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{
 hits.push(req.url);const f=path.resolve(DIST,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!f.startsWith(DIST+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 const type={'.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4','.json':'application/json','.woff2':'font/woff2'}[path.extname(f)];
 res.setHeader('Content-Type',type||'application/octet-stream');
 res.setHeader('Cache-Control','public,max-age=600');
 if(f.endsWith('.html')||f.endsWith('table-assets.json')){
   const html=f.endsWith('.html')?fs.readFileSync(f,'utf8'):null;
   const map=JSON.parse(fs.readFileSync(path.join(DIST,'table-assets.json')));
   if(changed)map['salon-atelier.css']=require('crypto').createHash('sha256').update(fs.readFileSync(path.join(DIST,'salon-atelier.css'))+'\nhtml{--delta:yes}').digest('hex');
   res.setHeader('Cache-Control','no-cache');
   res.end(html?require('./table-assets.cjs').stamp(html,map):JSON.stringify(map));return
 }
 if(changed&&f.endsWith('salon-atelier.css')){res.end(fs.readFileSync(f)+'\nhtml{--delta:yes}');return}
 if(/board-104\.webp/.test(f))setTimeout(()=>fs.createReadStream(f).pipe(res),520);
 else fs.createReadStream(f).pipe(res)
});
const hits=[];let changed=false;
const ticks=()=>os.cpus().reduce(([a,b],{times:t})=>[a+t.idle,b+Object.values(t).reduce((n,j)=>n+j,0)],[0,0]);
async function main(){
 const b=await chromium.launch({channel:'msedge',args:['--renderer-process-limit=1','--disable-background-networking']});
 try{
 const ctx=await b.newContext({isMobile:true,hasTouch:true,viewport:{width:844,height:390},serviceWorkers:'allow'});
 const p=await ctx.newPage();
 const url='http://127.0.0.1:'+server.address().port+'/';
 const wait=ms=>p.waitForTimeout(ms);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(20000);
 await p.addInitScript(()=>{
   window.earlyPaint=false;
   requestAnimationFrame(function inspect(){
     const root=document.documentElement;
     if(!root.dataset.entry){
       if(document.body&&getComputedStyle(document.body).opacity!=='0')window.earlyPaint=true;
       requestAnimationFrame(inspect)
     }else window.readyMS=Math.round(performance.now());
   })
 });
 const results=[];
 const games=targets();
 const catalogue=process.env.SHELF?[...games.slice(-40).map(t=>t.key),'ww-35','second-1','piano','salon-go','salon-lost']:null;
 for(const key of catalogue||(process.env.GAMES||'salon-lost salon-six salon-stop salon-santorini salon-sale salon-azul ww-35 second-1 piano vegas salon-lost').split(' ')){
  const t=games.find(t=>t.key===key);
  for(;;){
   const [i,n]=ticks();await wait(420);const [j,m]=ticks();
   if(os.freemem()>830*1048576&&(j-i)/Math.max(1,m-n)>.2)break;
   await wait(4000);
  }
  hits.length=errors.length=0;
  await p.goto(url+t.url,{waitUntil:'load',timeout:50000});
  await p.waitForFunction(()=>document.documentElement.dataset.entry);
  await wait(220);
  const log=await p.evaluate(async()=>({early:window.earlyPaint,entry:document.documentElement.dataset.entry,ms:window.readyMS,
    control:!!navigator.serviceWorker.controller,sw:(await caches.keys()).length,served:performance.getEntriesByType('resource').filter(e=>e.workerStart>0).length}));
  await startGame(p,t);await wait(390);
  const layout=async()=>p.evaluate(()=>({parts:document.querySelectorAll('[data-atelier]').length,lanes:document.querySelectorAll('.ridge-lane').length,
    overflow:document.documentElement.scrollWidth-innerWidth,
    tiny:[...document.querySelectorAll('main button[data-atelier]:enabled')].filter(n=>{const a=n.getBoundingClientRect();return a.width>0&&Math.min(a.width,a.height)<43.9}).length}));
  log.key=key;log.wide=await layout();log.requests=hits.length;log.errors=[...errors];
  await p.screenshot({path:out+'/'+key+'.jpg'});
  if(key==='salon-stop'){
    await p.getByRole('button',{name:/주사위 굴리기/}).first().click();await wait(420);
    await p.screenshot({path:out+'/roll.jpg'})
  }
  if(/^salon-(lost|stop|santorini|sale|six)$/.test(key)){
   for(const [width,height] of [[390,844],[568,320],[844,390]]){
    await p.setViewportSize({width,height});await wait(280);
    if(width!==844){log[width]=await layout();
      if(key==='salon-santorini')log[width].box=await p.evaluate(()=>['#board','.grid','.grid>.piece:last-child'].map(sel=>{let b=document.querySelector(sel)?.getBoundingClientRect();return [b?.top,b?.bottom]}));
      await p.screenshot({path:out+'/'+key+width+'.jpg'})}
   }
  }
  if(['salon-lost','salon-sale','salon-six','salon-santorini'].includes(key)){
    const btn=p.locator('main #actions button[data-atelier],main #board button[data-atelier="limestone"]').first();
    if(await btn.count()){await btn.click({timeout:3500});await wait(580);await p.screenshot({path:out+'/'+key+'-play.jpg'})}
  }
  log.errors=[...errors];results.push(log);writeJSON(out,'results.json',results);
  console.log(key,log.entry,log.early,log.ms,log.requests,log.served,log.wide,errors.slice(0,2));
 }
 if(process.env.DELTA){
   changed=true;hits.length=0;
   await p.goto(url+'salon.html?game=lost',{waitUntil:'load'});
   await p.waitForFunction(()=>document.documentElement.dataset.entry);
   console.log('delta requests',hits.slice(0,15));
   const applied=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--delta'));
   console.log('delta applied',applied);writeJSON(out,'delta.json',{hits,applied});if(applied!=='yes')throw Error('Stale CSS on revisit');
 }
 const failed=results.filter(x=>x.errors.length||x.early||x.entry!=='ready'||[x.wide,x[390],x[568]].some(b=>b&&(b.overflow>1||b.tiny)));
 if(failed.length){console.log('failures',failed.map(x=>x.key));process.exitCode=1}
 console.log('cache entries',await p.evaluate(async()=>Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).length))));
  }finally{await Promise.all(b.contexts().map(c=>c.close()));await b.close()}
}
server.listen(0,'127.0.0.1',()=>main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();server.closeAllConnections()}));
