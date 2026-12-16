const {chromium}=require('playwright'),{targets,startGame,writeJSON,DIST,ROOT}=require('./relief-lib.cjs');
const fs=require('fs'),http=require('http'),os=require('os'),path=require('path');
const tag=process.argv.includes('--before')?'atelier-before':'atelier-final',out=ROOT+'/qa-results/studio142/'+tag;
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
const before=process.argv.includes('--before');
const focus=/^salon-(lost|stop|six|santorini|sale)$/;
const games=targets().filter(t=>/^(salon-|vegas)/.test(t.key)&&!focus.test(t.key)&&t.key!=='salon-go');
async function main(){
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function rest(min){
  for(;;){
   const [i,n]=ticks();await sleep(650);const [j,m]=ticks();
   if(os.freemem()>min*1048576&&(j-i)/Math.max(1,m-n)>.18)break;
   await sleep(5200)
  }
 }
 await rest(1160);
 const b=await chromium.launch({channel:'msedge',args:['--renderer-process-limit=1','--disable-background-networking']});
 try{
 const ctx=await b.newContext({isMobile:true,hasTouch:true,viewport:{width:844,height:390},serviceWorkers:'block',reducedMotion:'no-preference'});
 const p=await ctx.newPage(),wait=ms=>p.waitForTimeout(ms);
 const url='http://127.0.0.1:'+server.address().port+'/';
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
 await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 await p.addInitScript(()=>{localStorage.clear();sessionStorage.clear()});
 for(const t of games){
   const key=t.key;
   if(!process.env.RETEST&&!process.env.ONLY&&fs.existsSync(out+'/'+key+'.json'))continue;
   await rest(800);
   errors.length=0;const log={key,name:t.name,errors};
   try{
    await p.setViewportSize({width:844,height:390});
    await p.goto(url+t.url,{waitUntil:'load',timeout:55000});
    await p.waitForFunction(()=>document.documentElement.dataset.entry,null,{timeout:18000});
    await startGame(p,t);await wait(280);
    const read=async()=>p.evaluate(()=>{
      const selector='#board button,#actions button,#casinos button,#action,#dice button';
      let small=[],blocked=[],seen=0;
      for(const e of document.querySelectorAll(selector)){
       if(e.disabled||!e.offsetWidth)continue;
       const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
       if(x<0||x>=innerWidth||y<0||y>=innerHeight)continue;
       let clipped=false;
       for(let a=e.parentElement;a;a=a.parentElement){
        let d=a.getBoundingClientRect(),style=getComputedStyle(a);
        if((style.overflowY!=='visible'&&(y<d.top||y>=d.bottom))||(style.overflowX!=='visible'&&(x<d.left||x>=d.right)))clipped=true
       }
       if(clipped)continue;
       seen++;const label=e.getAttribute('aria-label')||e.textContent.trim().slice(0,30);
       if(Math.min(r.width,r.height)<43.9)small.push([label,Math.round(r.width),Math.round(r.height)]);
       if(!e.contains(document.elementFromPoint(x,y)))blocked.push(label)
      }
      return {entry:document.documentElement.dataset.entry,finish:document.body.dataset.workshop,overflow:document.documentElement.scrollWidth-innerWidth,seen,small,blocked,mesh:window.tableMesh?.stats,art:document.querySelectorAll('[data-inlay]').length}
    });
    log.wide=await read();
    log.nodes=await p.evaluate(()=>Array.from(document.querySelectorAll('#board .piece,#actions button,#casinos>*:first-child,#action,#seats>*:first-child')).map(e=>[e.className,e.dataset.object||e.dataset.part||'',e.dataset.value||e.getAttribute('aria-label')||e.textContent,e.closest('[data-key]')?.dataset.key,e.querySelector('.model')?.className]));
    await p.screenshot({path:out+'/'+key+'.jpg',quality:88});
    if(!before){
     for(const [width,height,view] of [[390,844,'phone'],[568,320,'small'],[844,390,'return']]){
      await p.setViewportSize({width,height});await wait(410);log[view]=await read();
      if(view==='small')log.bounds=await p.evaluate(()=>Array.from(document.querySelectorAll('#board .lineMap,#board .grid')).slice(0,2).map(e=>{
       const box=document.querySelector('#board').getBoundingClientRect(),r=e.getBoundingClientRect();return [e.closest('[data-key]')?.dataset.key,Math.round(r.top-box.top),Math.round(box.bottom-r.bottom)]
      }));
      if(view!=='return')await p.screenshot({path:out+'/'+key+'-'+view+'.jpg',quality:86})
     }
     const full=p.locator('#cardFull');
     if(await full.isVisible()){await full.tap();await wait(350);log.full=await p.evaluate(()=>!!document.fullscreenElement||document.querySelector('#cardFull').getAttribute('aria-pressed')==='true');if(log.full){await full.tap();await wait(300);log.restored=await p.evaluate(()=>!document.fullscreenElement&&document.querySelector('#cardFull').getAttribute('aria-pressed')!=='true')}}
    }
    const sel='#board button:enabled,#actions button:enabled,#action:enabled,#dice button:enabled,#casinos button:enabled';
    const first=p.locator(sel).filter({visible:true}).first();
    if(await first.count()){
      log.tapped=(await first.getAttribute('aria-label'))||await first.textContent();
      await first.tap({timeout:4000});await wait(680);
      log.after=await read();
      if(key==='salon-comet-vault'||key==='salon-tea-train'||key==='salon-wind-pearl'||key==='salon-volcano-post'){
        await p.setViewportSize({width:568,height:320});await wait(420);log.diceSmall=await read();
        await p.setViewportSize({width:844,height:390});await wait(350)
      }await p.screenshot({path:out+'/'+key+'-play.jpg',quality:83})
    }
   }catch(e){log.error=e.message.slice(0,220)}
   writeJSON(out,key+'.json',log);
   console.log(key,log.error||errors[0]||'ok',log.full);
   await p.goto('about:blank')
 }
 }finally{await b.close()}
}
server.listen(0,'127.0.0.1',()=>main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();server.closeAllConnections()}));
