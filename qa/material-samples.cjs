// Reference mix of the same voices used at the tables, at unity master gain.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../reports/touch-audit');
const root=path.resolve(__dirname,'../dist');
const examples=[
 ['salon-lost','stock','slide','land',.14],['salon-quarto','wood','slide','knock',.14],
 ['salon-azul','ceramic','slide','stone',.12],['salon-go','slate','stone'],
 ['salon-stop','die','roll','clack',.24],['blackjack','brass','chip','coins',.18]
];
(async()=>{
 const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'msedge'});
 const rate=44100,pcm=Buffer.alloc(rate*2*examples.length);
 try{
  for(const [i,[key,material,first,last,delay]] of examples.entries()){
   const {url}=JSON.parse(fs.readFileSync(path.join(dir,key+'.json')));
   const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
   await page.route('**/*',route=>{
     const u=new URL(route.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname));
     if(u.hostname!=='localhost'||!f.startsWith(root+path.sep))return route.abort();
     return route.fulfill({path:f}).catch(()=>route.abort());
   });
   await page.goto('http://localhost/'+url,{waitUntil:'domcontentloaded'});
   const data=await page.evaluate(async({material,first,last,delay})=>{
     const mix=[['brush-'+material,{gain:.58}],[first,{delay:.14,gain:last?.78:1}]];
     if(last)mix.push([last,{delay:.14+delay}]);
     return Array.from(await cardAudio.render(mix));
   },{material,first,last,delay});
   assert(data.some(v=>Math.abs(v)>.01)&&data.every(v=>Number.isFinite(v)&&Math.abs(v)<.9));
   data.slice(0,rate).forEach((v,k)=>pcm.writeInt16LE(Math.round(v*32767),2*(i*rate+k)));
   if(key==='salon-azul'){
     await page.locator('#help').tap();
     await page.locator('#learn').tap();
     await page.locator('#lesson .lesson-next').tap();
     await page.locator('#lesson[data-preview-result=true]').waitFor();
     await page.getByText('직접 해보기',{exact:true}).tap();
     const tile=page.locator('.play-area [data-goal]').first();
     await tile.evaluate(el=>el.scrollIntoView({block:'center'}));
     const box=await tile.boundingBox();
     const cdp=await page.context().newCDPSession(page);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
     await page.waitForTimeout(145);
     assert(await page.locator('[data-pushed]').count());
     await page.screenshot({path:path.join(dir,'azul-held.jpg')});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
     assert.equal(await page.locator('[data-pushed]').count(),0);
     await tile.tap();
     await page.locator('#lesson[data-state=right]').waitFor();
   }
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>{
     const s=document.querySelector('input[name=effects]'); s.value='0';s.dispatchEvent(new Event('input',{bubbles:true}));
     if(cardAudio.cue('brush-wood')||cardAudio.buzz('commit'))throw Error('mute or reduced-motion failure');
   });
   await page.close();
  }
 }finally{await browser.close()}
 const header=Buffer.alloc(44);
 header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8);
 header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);
 header.writeUInt32LE(rate,24);header.writeUInt32LE(2*rate,28);header.writeUInt16LE(2,32);
 header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
 fs.writeFileSync(path.join(dir,'material-demo.wav'),Buffer.concat([header,pcm]));
})().catch(e=>{console.error(e);process.exitCode=1});
