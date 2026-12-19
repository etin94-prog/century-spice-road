const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cool=require('./muse-cept-capacity.cjs');
const file=process.argv[2],duration=Number(process.argv[3]||3600)*1000;
assert(file&&duration>=30000);
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[],log=[],samples=[];
  p.on('pageerror',e=>errors.push(e.message));await p.route('https://**',r=>r.abort());
  await p.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
  await p.selectOption('#count','4');await p.selectOption('#humans','4');
  await p.locator('#config .match-start .primary').tap();
  await p.locator('#map .tile').first().waitFor({state:'attached'});
  const cdp=await p.context().newCDPSession(p);
  const diagnose=process.argv.includes('--diagnose');
  const start=Date.now();
  let next=0,turns=0,games=0;
  do{
   cool();
   const ms=Date.now()-start;
   const stats=await p.evaluate(async()=>{
    clearTimeout(timer);pending=false;stopWalk();cancelMapEffect();
    if(s.phase==='over')s=C.start(4,4,0,'ps2-1',undefined,undefined,1,'duel',20);
    const a=C.ai(s);
    const t0=performance.now();
    if(!C.play(s,a))throw Error('illegal '+s.phase+' '+a);
    const over=s.phase==='over';
    save();render();clearTimeout(timer);
    const restored=JSON.parse(localStorage.getItem(storage));
    if(restored.turn!==s.turn||restored.phase!==s.phase||restored.round!==s.round)throw Error('storage mismatch');
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return {time:performance.now()-t0,round:s.round,phase:s.phase,over};
   });
   turns++;games+=Number(stats.over);samples.push({ms,...stats});
   if(ms>=next||ms>=duration||diagnose&&turns%50===0){
    await cdp.send('HeapProfiler.collectGarbage');
    const heap=await cdp.send('Runtime.getHeapUsage'),dom=await cdp.send('Memory.getDOMCounters');
    const row={sec:Math.round(ms/1000),turns,games,heapMB:+(heap.usedSize/1048576).toFixed(1),...dom};
    if(diagnose){
     row.live=await p.evaluate(()=>document.querySelectorAll('*').length);
     const nodes=await cdp.send('DOM.getDetachedDomNodes');
     const counts={};
     for(const {treeNode:n} of nodes.detachedNodes){
      const k=n.nodeName+' '+(n.attributes||[]).join(' ').slice(0,40);
      counts[k]=(counts[k]||0)+1;
     }
     console.log(Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5));
    }
    log.push(row);console.log(JSON.stringify(row));next=ms+300000;
    fs.writeFileSync(file,JSON.stringify({log,samples,errors}));
    assert.deepEqual(errors,[]);
   }
   if(ms>=duration)break;
   await p.waitForTimeout(diagnose?120:5500);
  }while(true);
  assert.ok(log.at(-1).sec>=Math.floor(duration/1000));
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
