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
 if(tag==='p4d-p5cseek'&&/ww-(riichi|arcade)\.js$/.test(f)){
   // Render-only fixtures, isolated from unmodified gameplay runs.
   const source=fs.readFileSync(f,'utf8');
   res.end(source.replace("const stage = () => Math.min(2, Math.floor(n/7));","const stage = () => 2;")
    .replace("m.shan?.baopai || []","['m0','z1']").replace("if (m.lizhibang) plaque.append","if (true) plaque.append").replace("'리치봉 ' + m.lizhibang","'리치봉 ' + 1"));
   return
 }
 if(tag.includes('p5c')&&/ww-(arcade|precision|field-sports)\.js$/.test(f)){
   res.end(require('./p5c-paint.cjs')(path.basename(f),fs.readFileSync(f,'utf8')));return
 }
 const stream=fs.createReadStream(f);res.on('close',()=>stream.destroy());stream.on('error',()=>res.end()).pipe(res)
});
function testLens(){
 const opener=document.getElementById('tableAngle'),mode=document.getElementById('confirmSmall');
 if(!opener||!mode)return {error:'no menu'};
 const panel=document.getElementById('finePick');
 opener.click();mode.click();
 const target=document.querySelector('.fine-target');
 const keys=[...panel.querySelectorAll('button:enabled')],boxes=keys.map(el=>el.getBoundingClientRect());
 const sizes=boxes.map(b=>Math.min(b.width,b.height));
 const reachable=keys.every((el,i)=>{const b=boxes[i];return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))});
 const result={open:!!target&&!panel.hidden,keys:keys.length,min:Math.min(...sizes),reachable,
  nearby:panel.querySelectorAll('.fine-neighbors button').length};
 if(target){
   const first=target;
   panel.querySelector('.fine-actions button:nth-child(2)').click();
   result.step=!!document.querySelector('.fine-target');
   panel.querySelector('.fine-actions button:nth-child(3)').click();
   result.clear=panel.hidden&&!document.querySelector('.fine-target')
 }
 opener.click();mode.click();
 opener.click();document.querySelector('#cameraMenu .direct-touch').click();
 return result
}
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
 const drawn={};
 if(window.meshImages){
   for(const e of document.querySelectorAll('main :is(#surface,#table,#board,.keys,#dice,#actions,#moves) *')){
     const b=e.getBoundingClientRect();
     if(!b.width||!b.height||b.bottom<=0||b.top>=innerHeight||b.right<=0||b.left>=innerWidth||e.closest('[hidden],dialog'))continue;
     if(e.dataset.playMesh)drawn['canvas '+e.dataset.playMesh]=1;
     for(const pseudo of [null,'::before','::after']){
       const css=getComputedStyle(e,pseudo);
       if(css.visibility==='hidden'||css.opacity==='0'||pseudo&&css.content==='none')continue;
       for(const m of (css.backgroundImage+' '+css.content+' '+css.borderImageSource).matchAll(/url\("([^"]+)"\)/g)){
         const type=window.meshImages.get(m[1]);if(!type)continue;
         const key=type+' '+e.localName+'.'+[...e.classList].slice(0,2).join('.');
         drawn[key]=(drawn[key]||0)+1
       }
     }
   }
 }
 return {drawn,mesh:window.tableMesh?.stats(),meshBoard:document.documentElement.dataset.meshBoard,id:window.tableRelief?.id,seen,decorated,assets,bed:board&&(/table-mill\/board-|blob:/.test(getComputedStyle(board).backgroundImage)),canvas:!!document.querySelector('canvas.arena'),mark:document.documentElement.dataset.studio}
}
async function checkTouch(page,x,t){
 const sizes=[[568,320,'small'],[390,844,'phone'],[844,390,'wide']];
 if(t.key==='ww-20'){
   sizes.unshift([390,844,'opening']);
   sizes.push([320,568,'compact'],[360,740,'phone2'],[640,360,'landscape2'])
 }
 for(const [width,height,k] of sizes){
   if(k!=='opening'){await page.setViewportSize({width,height});await wait(t.key==='ww-30'?1600:400)}
   const spot=await page.evaluate(()=>{
     const all=[...document.querySelectorAll('main :is(#surface,#board,#moves,#actions,#controls) button:enabled')];
     const hits=all.filter(e=>!e.closest('[hidden],dialog,[inert],.opt-key,[aria-disabled=true]')).map(el=>{
       const b=el.getBoundingClientRect();
       return {el,x:b.left+b.width/2,y:b.top+b.height/2,min:Math.min(b.width,b.height)}
     }).filter(o=>o.min>0&&o.min<43.9&&o.el.contains(document.elementFromPoint(o.x,o.y)));
     const best=hits.sort((a,b)=>a.min-b.min)[0];
     if(!best)return null;
     const {el,x,y,min}=best;
     window.testTarget=el;window.clickTally=0;
     el.addEventListener('click',()=>window.clickTally++,true);
     return {x,y,min,name:el.className}
   });
   if(!spot){
     if(t.key==='ww-20')x[k]=await page.evaluate(()=>[...document.querySelectorAll('main button:enabled,main select,main a[href],main [role="button"]')].filter(e=>{
       const b=e.getBoundingClientRect();return b.width&&b.height&&Math.min(b.width,b.height)<43.9&&b.y+b.height/2<innerHeight&&b.x+b.width/2<innerWidth&&!e.closest('dialog,[hidden]')
     }).map(e=>[e.id,e.className,e.parentElement.className,e.getBoundingClientRect().width]));
     continue
   }
   if(t.key==='ww-47'){
     await page.evaluate(()=>{document.getElementById('tableAngle').click();document.getElementById('confirmSmall').click();document.querySelector('#finePick .fine-actions button:nth-child(3)').click()});
     x.optIn=true
   }
   x.where=k;x.spot=spot;
   const tap=()=>page.touchscreen.tap(spot.x,spot.y);
   await tap();await wait(170);
   x.open=await page.locator('#finePick').isVisible();
   if(!x.open)return;
   x.panel=await page.evaluate(()=>{
     const panel=document.querySelector('#finePick'),rect=panel.getBoundingClientRect();
     const keys=[...panel.querySelectorAll('button')].map(k=>k.getBoundingClientRect());
     return {inside:keys.every(b=>b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&b.left>=rect.left&&b.right<=rect.right&&b.top>=rect.top&&b.bottom<=rect.bottom),min:Math.min(...keys.map(b=>Math.min(b.width,b.height))),gap:keys.every((a,i)=>keys.slice(i+1).every(b=>a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top))}
   });
   await page.screenshot({path:out+'/'+t.key+'.jpg',quality:82});
   const keys=page.locator('#finePick .fine-actions button');
   await keys.nth(2).tap({timeout:2200});await wait(70);
   x.cancel=await page.evaluate(()=>document.querySelector('#finePick').hidden&&testTarget.isConnected&&clickTally===0);
   if(!x.cancel)return;
   await tap();await wait(125);
   if(!await page.locator('#finePick').isVisible())return;
   await keys.nth(3).tap({timeout:2200});await wait(80);
   x.confirm=await page.evaluate(()=>document.querySelector('#finePick').hidden&&clickTally===1);
   return
 }
}
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const b=await chromium.launch({channel:'msedge',timeout:90000,args:['--renderer-process-limit=1','--disable-background-networking']});
 try{
 const ctx=await b.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'});
 await ctx.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
 let n=0,shared;
 const p6=tag==='p4d-p6';
 const order=targets();
 if(p6)order.sort((a,b)=>Number(/^(ww-35|salon-stop|second-29|ww-17|vegas|piano|salon-azul)$/.test(b.key))-Number(/^(ww-35|salon-stop|second-29|ww-17|vegas|piano|salon-azul)$/.test(a.key)));
 for(const t of order){
   const file=t.key+'.json';if(!process.env.ONLY&&fs.existsSync(out+'/'+file))continue;
   if(tag.startsWith('p4d')){
     const total=()=>os.cpus().reduce(([i,a],{times})=>[i+times.idle,a+Object.values(times).reduce((s,v)=>s+v,0)],[0,0]);
     for(;;){
       const [i,a]=total();await wait(800);const [j,z]=total();
       const load=Math.round(100*(1-(j-i)/Math.max(1,z-a)));
       if(load<(tag==='p4d-p6'?78:86)&&os.freemem()>(tag==='p4d-p6'?825:1500)*1048576)break;
       console.log('pause',t.key,load,Math.round(os.freemem()/1048576));await wait(6500)
     }
   }
   if(tag.startsWith('p4c')){
     const ticks=()=>os.cpus().reduce(([idle,total],{times})=>[idle+times.idle,total+Object.values(times).reduce((a,b)=>a+b,0)],[0,0]);
     const [a,b]=ticks();await wait(480);
     const [c,d]=ticks(),busy=1-(c-a)/Math.max(1,d-b);
     if(busy>.9)await wait(3300);
     else if(busy>.75)await wait(1200);
     while(os.freemem()<900*1048576)await wait(10000)
   }
   const free=os.freemem()/1048576;
   if(free<(tag==='p4d-p6'?920:1450))await wait(8000);
   const page=shared||await ctx.newPage(),x={key:t.key,errors:[],free:Math.round(free)};
   page.setDefaultTimeout(8500);
   page.on('pageerror',e=>x.errors.push(e.message.slice(0,135)));
   try{
     if(tag.endsWith('p5bparts')||tag==='p4d-p5cpiano')await page.addInitScript(require('./p5b-mix.cjs'));
     if(!shared)await page.addInitScript(fixture=>{
       try{
         if(fixture==='replay'&&sessionStorage.p4d)return;
       localStorage.clear();sessionStorage.clear();
       if(fixture==='replay'){sessionStorage.p4d='1';return}
         if(fixture?.stage){
         const {store,samples}=fixture.stage;
         const sample=samples[location.hash==='#late'?1:0];
         if(sample&&store){
           if(store.startsWith('ww-save-v1:'))localStorage.setItem(store.replace('save','level'),JSON.stringify(sample.value.level));
           const original=Storage.prototype.getItem,serialized=JSON.stringify(sample.value);
           localStorage.setItem(store,serialized);
           Storage.prototype.getItem=function(k){
             const v=original.call(this,k);
             if(k===store&&v===serialized)window.readPhase=true;
             return v
           }
         }
         return
       }
       if(Array.isArray(fixture))localStorage.setItem(fixture[0],JSON.stringify(fixture[1]));
       else if(fixture)localStorage.setItem('salon-v1-go',JSON.stringify(fixture))
       }catch{}
     },tag==='p4d-p5cseek'?{stage:require('./p5c-seek.cjs').fixture(t.key)}:tag==='p4d-p5bseek'?{stage:require('./p5b-seek.cjs').fixture(t.key)}:tag==='p4d-p5special'?{stage:require('./p5-special.cjs').fixture()}:['p4d-phases','p4d-p5sound','p4d-p5parts','p4d-p5bparts','p4d-repeat-p5bparts','p4d-p5c-p5bparts'].includes(tag)?{stage:JSON.parse(fs.readFileSync(ROOT+'/qa-results/p4g/states/'+t.key+'.json','utf8'))}:tag==='p4c-go'?await require('./p4-go.cjs').fixture():['p4d-browser','p4d-library'].includes(tag)?'replay':tag==='p4d-special'?await require('./p4d-special.cjs').fixture(t.key):null);
     if(tag==='flat-preview')await page.addInitScript(()=>{
       const original=HTMLCanvasElement.prototype.getContext;
       HTMLCanvasElement.prototype.getContext=function(type,...args){
         return type==='webgl2'?null:original.call(this,type,...args)
       }
     });
     if(!shared&&/^p[234]/.test(tag))await page.addInitScript(()=>{
       const save=HTMLCanvasElement.prototype.toDataURL;
       window.meshImages=new Map();
       // The last sprite is not a complete inventory of a frame.
       const draw=CanvasRenderingContext2D.prototype.drawImage;
       window.paintLog=new Set();window.boardSprites=new Set();
       CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
         const result=draw.call(this,source,...args);
         if(this.canvas.matches('main canvas.arena')&&source.dataset?.meshKind){
           window.boardSprites.add(source.dataset.meshKind+'/'+(source.dataset.partForm||this.canvas.dataset.playMesh));
         }
         return result
       };
       HTMLCanvasElement.prototype.toDataURL=function(...args){
         const value=save.apply(this,args);
         if(this.dataset.meshKind||this.dataset.partForm)window.meshImages.set(value,(this.dataset.meshKind||'cpu')+(this.dataset.partForm?"/"+this.dataset.partForm:""));
         return value
       }
     });
     await page.goto(url+t.url,{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(()=>window.tableRelief&&document.documentElement.dataset.sculpt);
     await startGame(page,t);
     if(await page.locator('.tour-close').isVisible())await page.locator('.tour-close').click();
     if(tag==='p4d-p5cpiano')await require('./p5c-piano.cjs')(page,x,wait);
     else if(tag==='p4d-p5cseek')await require('./p5c-seek.cjs').run(page,x,wait);
     else if(tag==='p4d-p5bseek')await require('./p5b-seek.cjs').run(page,x,wait);
     else if(tag==='p4d-reach'){await require('./p5-reach.cjs')(page,t,x,wait,out)}
     else if(tag==='p4d-p5mix'){
       await require('./p4f-fx.cjs')(page,t,x,wait,out);
       x.mix=await page.evaluate(async()=>{
         const list=['paper','felt','wood','stone','ceramic','metal','dice','glass'];
         await new Promise(r=>setTimeout(r,500));
         for(const kind of list)window.tableArrival(kind,180,.4,.01);
         return cardAudio.log.slice(-8).map(a=>[a.kind,a.gain,a.mixGain,a.played])
       })
     }else if(tag==='p4d-p5special')await require('./p5-special.cjs').run(page,x,wait,out,startGame,t);
     else if(['p4d-phases','p4d-p5sound','p4d-p5parts','p4d-p5bparts','p4d-repeat-p5bparts','p4d-p5c-p5bparts'].includes(tag)){await require('./p4g-phases.cjs')(page,t,x,wait,out,snapshot,probe,startGame)}
     else if(tag==='p4d-fx'||tag==='p4d-calm'){
       if(tag==='p4d-calm')await page.emulateMedia({reducedMotion:'reduce'});
       await require('./p4f-fx.cjs')(page,t,x,wait,out)
     }
     else if(tag==='p4d-lanes'){await require('./p4e-lanes.cjs')(page,t,x,wait,out)}
     else if(tag==='p4d-library'||tag==='p4d-lesson'){await require('./p4e-extra.cjs')(page,t,x,wait,tag)}
     else if(tag==='p4d-p5fit'){await require('./p5-fit.cjs')(page,t,x,wait,tag)}
     else if(tag==='p4d-fit'||tag==='p4d-zoom'){await require('./p4e-fit.cjs')(page,t,x,wait,tag)}
     else if(tag==='p4d-hana'){await require('./p4d-hana.cjs')(page,t,x,wait)}
     else if(tag==='p4d-feedback'){await require('./p4d-feedback.cjs')(page,t,x,wait)}
     else if(tag==='p4d-special'){await require('./p4d-special.cjs').test(page,t,x,wait)}
     else if(tag==='p4d-browser'){await require('./p4d-browser.cjs')(page,t,x,wait)}
     else if(tag==='p4d-turns'||tag==='p4d-detail'){await require('./p4-turns.cjs')(page,t,x,wait)}
     else if(tag==='p4c-go'){await require('./p4-go.cjs').test(page,x,wait)}
     else if(tag==='p4c-map'){await require('./p4-map.cjs')(page,t,x,wait)}
     else if(tag==='p4c-turns'||tag==='p4c-confirm'){await require('./p4-turns.cjs')(page,t,x,wait)}
     else if(tag==='p4b-drag'){await require('./p4-drag.cjs')(page,t,x,wait)}
     else if(tag==='p4b-extra'){await require('./p4-more.cjs')(page,t,x,wait)}
     else if(tag==='p4-links'){
       await page.setViewportSize({width:844,height:390});await wait(420);
       x.links=await page.evaluate(require('./p4-links.cjs'))
     }else if(tag==='touch3'||tag==='touch4'||tag==='touch4b'||tag==='p4d-touch'){
       await checkTouch(page,x,t)
     }else{
     x.phone=await page.evaluate(probe);
     if(/^p[34]/.test(tag)&&x.phone.all.small)x.phone.lens=await page.evaluate(testLens);
     for(const [width,height,k] of [[568,320,'small'],[844,390,'wide']]){
       await page.setViewportSize({width,height});await wait(240);x[k]=await page.evaluate(probe);if(tag==='p4d-p5c'&&k==='small'&&['ww-20','ww-49','piano','second-8'].includes(t.key))await page.screenshot({path:out+'/'+t.key+'-compact.jpg',quality:85});if(/^p[34]/.test(tag)&&x[k].all.small)x[k].lens=await page.evaluate(testLens);if(tag==='debug'||x[k].all.blocked||tag==='p4'&&k==='small'&&['salon-red','second-1','second-2','second-29'].includes(t.key)){console.log(x[k].all.obscured);await page.screenshot({path:out+'/'+t.key+'-'+k+'.png'})}
     }
     if(t.key==='ww-30')await wait(1950);
     x.live=await page.evaluate(snapshot);
     if(p6)x.currentSprites=await page.evaluate(()=>[...window.boardSprites]);
     if(tag==='p4d-p6'){
       x.material=await page.evaluate(require('./p5b-material.cjs'));
       x.stock=await page.evaluate(()=>{window.frameProbe=[];let last;
         requestAnimationFrame(function frame(t){
           if(last&&!document.hidden)window.frameProbe.push(t-last);
           last=t;if(window.frameProbe.length<240)requestAnimationFrame(frame)
         });return window.tableRelief?.stock});
     }
     if(tag.startsWith('p4'))x.links=await page.evaluate(require('./p4-links.cjs'));
     if(tag.startsWith('p4'))x.models=await page.evaluate(()=>{
       const d=document.querySelector('.model-case'),c=d.querySelector('canvas'),s=d.querySelector('select'),results=[];
       d.showModal();
       try{
         for(const o of [...s.options].slice(1)){
           s.value=o.value;s.onchange();
           const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
           let visible=0;for(let i=3;i<bytes.length;i+=64)if(bytes[i]>64)visible++;
           results.push({kind:o.value,engine:c.dataset.engine,vertices:+c.dataset.geometry,visible,ok:c.dataset.model===o.value&&+c.dataset.geometry>0&&visible>8&&c.dataset.engine==='pieces'})
         }
       }finally{s.value='';s.onchange();d.close()}
       return results
     });
     x.details=await page.evaluate(()=>({
       header:[...document.querySelectorAll('main header button')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.id),
       controls:[...document.querySelectorAll('main button:enabled')].filter(el=>{const b=el.getBoundingClientRect();return b.width&&b.height&&Math.min(b.width,b.height)<43.9&&!el.closest('[hidden],dialog')}).slice(0,4).map(el=>el.className),
       ring:[...document.querySelectorAll('.ring-cards>.card-back')].filter(el=>{const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}).length
     }));
     if(tag!=='base'||[1,16,50,66,106,107,110].includes(x.live.id))await page.screenshot({path:out+'/'+t.key+'.jpg',quality:76,timeout:16000});
     if(tag!=='base'&&tag!=='model-preview'&&tag!=='p2-preview'&&tag!=='flat-preview'){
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
 if(['p4d-p5c','p4d-p6'].includes(tag))x.chain=await page.evaluate(async()=>{
   const id=window.tableRelief?.id,voices=typeof cardAudio==='undefined'?null:cardAudio.voices;
   if(!id||!voices)return null;
   const seat=Object.keys(voices).find(k=>k.startsWith('seat-')&&k.endsWith('-'+id));
   const parts=[['pickup-'+id,.32,0],['travel-'+id,.26,.042],['contact-'+id,.44,.115],[seat,.21,.139]].filter(([k])=>voices[k]);
   const events=[];
   for(let i=0;i<20;i++)for(const [key,gain,d] of parts)events.push([key,{gain,delay:i*.185+d,pitch:0,rate:1}]);
   if(!events.length)return null;
   const pcm=await cardAudio.render(events);
   let peak=0,clips=0,power=0;
   for(const v of pcm){peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>=1)clips++;power+=v*v}
   return {parts:parts.map(p=>p[0]),count:events.length,peak,clips,rms:Math.sqrt(power/pcm.length)}
 });
 x.wave=await page.evaluate(async()=>{
   if(typeof cardAudio==='undefined'||!cardAudio.voices['contact-'+window.tableRelief?.id]||!window.tableRelief)return null;
   const wave=await cardAudio.render('contact-'+tableRelief.id,{dry:true});
   const rms=Math.sqrt(wave.reduce((a,b)=>a+b*b,0)/wave.length);
   const model=window.tableResonance?.synth(window.tableRelief,44100,0);
   return {peak:wave.reduce((a,b)=>Math.max(a,Math.abs(b)),0),samples:wave.length,rms,
     model:model?.reduce((a,b)=>(Math.imul(a,31)+Math.round(b*32767))|0,7)}
 });
 if(t.key==='ww-47'||t.key==='ww-33'||t.key==='ww-26'){
   if(p6)x.frameTimes=await page.evaluate(()=>window.frameProbe);
   // Start a fresh round after checking rotation so that a timed auto-drop cannot replace a held control.
   await page.reload({waitUntil:'load',timeout:90000});
   await page.waitForTimeout(360);
 }
 if(t.key==='second-5')await page.waitForTimeout(4300);

       try{x.training=await practice(page,t)}catch(err){x.studyError=err.message.slice(0,170)}
       await exercise(page,x,t,wait);
       if(p6){
         x.frameTimes??=await page.evaluate(()=>window.frameProbe);
         if(t.key==='salon-stop'){
           const roll=page.getByRole('button',{name:/주사위 굴리기/}).first();
           if(await roll.isVisible()){await roll.click();await wait(550)}
           x.rolled=await page.evaluate(require('./p5b-material.cjs'));
           await page.screenshot({path:out+'/stop-rolled.jpg'})
         }
       }
       if(/^p[234]/.test(tag)&&!Object.keys(x.live.drawn||{}).length){
         const continuation={'ww-34':'button','second-21':'#surface .cell.legal','second-22':'#surface .cell.legal','second-26':'.pick-pop button','second-29':'.pick-pop button'}[t.key];
         if(continuation){
           const step=t.key==='ww-34'?page.getByRole('button',{name:'던지기',exact:true}):page.locator(continuation);
           if(await step.first().isVisible()){await step.first().click({timeout:3000});x.followup=continuation}
         }
         await wait(t.key==='ww-34'?1350:630);
         x.after=await page.evaluate(snapshot);
         if(tag.startsWith('p4'))x.postLinks=await page.evaluate(require('./p4-links.cjs'));
         await page.screenshot({path:out+'/'+t.key+'-post.jpg',quality:82});
         if(!Object.keys(x.after.drawn).length){
           x.renderProbe=await page.evaluate(()=>[...document.querySelectorAll('main :is(#surface,#board,#actions,#moves) :is(.card-back,.playing,.cell,.piece,.model,.sculpt,.move,.movegroup button)')].filter(e=>e.getBoundingClientRect().width).filter((e,i,a)=>a.findIndex(k=>k.className===e.className)===i).slice(0,15).map(e=>[e.className,...[null,'::before'].map(p=>getComputedStyle(e,p).backgroundImage.slice(0,95))]));

         }
       }
       if(t.key.startsWith('salon-')||['vegas','piano'].includes(t.key)){
         try{
           await page.reload({waitUntil:'domcontentloaded',timeout:45000});await startGame(page,t);
           x.review=await repeatSession(page,t)
         }catch(err){x.reviewError=err.message.slice(0,170)}
       }
     }
     }
   }catch(e){x.error=e.message.slice(0,200)}
   finally{
     if(p6&&!x.error&&n%12!==11&&!page.isClosed()){
       page.removeAllListeners('pageerror');
       await page.goto('about:blank');await page.setViewportSize({width:390,height:844});shared=page;
     }else{shared=null;await page.close()}
   }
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
 const short=[],obscured=[];let clipped=0,seen=0,blocked=0,small=0,tiny=0,compact=0;
 for(let el of nodes){
 const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 if(x<0||x>=innerWidth||y<0||y>=innerHeight)continue;
 const pane=el.closest('[data-scroll-board]')||el.closest('[data-reach-row]');
 if(pane){
   const p=pane.getBoundingClientRect();
   const left=p.left+pane.clientLeft,top=p.top+pane.clientTop;
   if(x<left||x>=left+pane.clientWidth||y<top||y>=top+pane.clientHeight){clipped++;continue}
 }
 seen++;
 if(!el.contains(document.elementFromPoint(x,y))){blocked++;obscured.push([el.className,x,y,document.elementFromPoint(x,y)?.className])}
 if(Math.min(b.width,b.height)<43.9){small++;if(short.length<5)short.push([el.className,b.width,b.height])}
 if(Math.min(b.width,b.height)<23.9)tiny++;
 if(parseFloat(getComputedStyle(el).fontSize)<12&&/[가-힣]/.test(el.innerText))compact++;
 }
 return {short,obscured,clipped,seen,blocked,small,tiny,compact}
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
     const one=[...film.querySelectorAll('button')].find(el=>el.textContent==='이 수 연습');
     one?.click();const rehearsal=!!one?.hidden&&!!button('.cue');
     slow.click();const pace=slow.getAttribute('aria-pressed')==='true';
     slow.click();button('.film-quiz').click();
     const blind=!button('.cue'),steps=window.tableScenes[key].steps;
     const hint=button('.film-hint');
     const offered=!!hint&&!hint.hidden;
     if(offered)hint.click();
     const helped=offered&&!!button('.cue');
     button('.film-quiz').click();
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
     return {pressure,rehearsal,pace,blind,helped,guided,retry,finished:record.solo>0&&record.revisit===-1}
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
   if(['p4d-p5final','p4d-p5b','p4d-p5c','p4d-p6'].includes(tag)){
     await page.getByText('▶ 시범',{exact:true}).tap({timeout:3500});
     await page.getByText('잠깐 멈추기',{exact:true}).tap({timeout:3000});
     await page.getByText('결과 보기',{exact:true}).tap({timeout:3000});
     await page.getByText('직접 해보기',{exact:true}).tap({timeout:3000});
   }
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
