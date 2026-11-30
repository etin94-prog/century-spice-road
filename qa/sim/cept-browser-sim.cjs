// Browser simulation: watch computer cepters play a match at the normal pace and record what a player would see:
// page errors, overlays that overlap one another, panels that leave the screen, stalls and long frames.
// usage: node qa/sim/cept-browser-sim.cjs <WxH> <map> <minutes> <outdir> [edition] [url]
// Serve the build first (for example HOST=127.0.0.1 PORT=8099 node cept-server.cjs) and pass its cept.html url.
// The screenshots it keeps (overlap-N, stall-N) show the first moments each finding was seen.
const {chromium}=require('playwright');
const [size='390x844',map='ps2-1',minutes='4',out='sim',edition='ps2',url='http://127.0.0.1:8099/cept.html']=process.argv.slice(2).filter(a=>!a.startsWith('--'));
require('node:fs').mkdirSync(out,{recursive:true});
const [width,height]=size.split('x').map(Number);
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const missing=new Set();page.on('response',r=>{if(r.status()>=400)missing.add(r.status()+' '+r.url().replace(/^https?:\/\/[^/]+/,''));});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text().slice(0,160));});
  await page.goto(url+(edition==='ps2'?'':'?edition='+edition));
  await page.evaluate(([map])=>{const set=(id,v)=>{const f=document.getElementById(id);if(!f)return;f.value=v;f.dispatchEvent(new Event('change',{bubbles:true}));};
    set('mapChoice',map);set('count','4');set('humans','1');},[map]);
  await page.locator('#config .match-start .primary').tap();
  await page.waitForTimeout(1500);
  // Long frames are counted in the page.
  await page.evaluate(()=>{window.simFrames={long:0,worst:0,n:0};let last=performance.now();const tick=t=>{const d=t-last;last=t;simFrames.n++;if(d>50)simFrames.long++;if(d>simFrames.worst)simFrames.worst=d;requestAnimationFrame(tick);};requestAnimationFrame(tick);});
  const OVERLAYS=['.draw-show','.chain-info','.lap-bonus','.goal-reached','.price-notice','.story-bark','.turn-cue','.map-fx-badge','.discard-bar','.pick-banner','.step-counter','#center:not(.turn-status)','.action-menu #buttons','.match-intro','.land-peek'];
  const findings=new Map(),note=(k,v)=>{if(!findings.has(k))findings.set(k,{count:0,example:v});findings.get(k).count++;};
  let lastKey='',stillSince=Date.now(),shots=0;const end=Date.now()+(+minutes)*60000;
  while(Date.now()<end){
    // The single human seat plays what the computer would, through the same actions, so the match runs on.
    const state=await page.evaluate(([OVERLAYS])=>{
      if(typeof s!=='object'||!s)return null;
      const human=!s.players[C.actor(s)]?.ai&&!pending&&!mapPlayback&&!activeWalk&&s.phase!=='over';
      if(pending){const b=document.querySelector('#buttons .primary');b?.click();}
      else if(human&&!document.querySelector('.draw-show:not(.leaving)')){try{act(C.ai(s));}catch(e){return {error:'act '+e.message};}}
      else if(document.querySelector('.draw-show:not(.leaving)')&&!s.players[s.turn].ai)document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
      const vis=el=>{const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>2&&r.height>2&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05?r:null;};
      const boxes=[];for(const q of OVERLAYS)for(const el of document.querySelectorAll(q)){const r=vis(el);if(r)boxes.push([q,r]);}
      const overlaps=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const [a,ra]=boxes[i],[b,rb]=boxes[j];
        const w=Math.min(ra.right,rb.right)-Math.max(ra.left,rb.left),h=Math.min(ra.bottom,rb.bottom)-Math.max(ra.top,rb.top);
        if(w>8&&h>8&&w*h>0.15*Math.min(ra.width*ra.height,rb.width*rb.height))overlaps.push(a+' × '+b);}
      const off=boxes.filter(([q,r])=>r.left<-2||r.right>innerWidth+2||r.top<-2||r.bottom>innerHeight+2).map(([q])=>q);
      return {key:[s.round,s.turn,s.phase,s.log.length].join('/'),round:s.round,phase:s.phase,over:s.phase==='over',overlaps,off,frames:window.simFrames};
    },[OVERLAYS]);
    if(!state){await page.waitForTimeout(400);continue;}
    if(state.error)note('error',state.error);
    for(const o of state.overlaps)note('overlap '+o,'round '+state.round+' '+state.phase);
    for(const o of state.off)note('offscreen '+o,'round '+state.round+' '+state.phase);
    if(state.key!==lastKey){lastKey=state.key;stillSince=Date.now();}
    else if(Date.now()-stillSince>15000){note('stall','round '+state.round+' phase '+state.phase);stillSince=Date.now();
      if(shots<6)await page.screenshot({path:out+'/stall-'+(shots++)+'.png'});}
    if(state.overlaps.length&&shots<6)await page.screenshot({path:out+'/overlap-'+(shots++)+'.png'});
    if(state.over)break;
    await page.waitForTimeout(350);
  }
  const final=await page.evaluate(()=>({round:s.round,phase:s.phase,end:s.endReason||(s.phase==='over'?'goal':''),frames:window.simFrames}));
  console.log(JSON.stringify({size,map,edition,...final,errors:errors.filter(e=>!/Failed to load resource/.test(e)).slice(0,5),missing:[...missing]}));
  for(const [k,v] of findings)console.log('FINDING',k,'x'+v.count,v.example);
  await browser.close();
  // With --check the run gates a release: page errors, missing files, stalls, and the chain Info or a draw window
  // leaving the screen fail it. Overlaps are reported for reading, since some are transitions by design.
  if(process.argv.includes('--check')){
    const pageErrors=errors.filter(e=>!/Failed to load resource/.test(e));
    const offscreen=[...findings].filter(([k,v])=>/^offscreen (\.chain-info|\.draw-show)/.test(k)&&v.count>3).map(([k,v])=>k+' x'+v.count);
    const stalls=findings.get('stall')?.count||0;
    const failures=[...pageErrors.map(e=>'page error: '+e),...[...missing].filter(m=>!m.includes(' /api/')).map(m=>'missing: '+m),...(stalls?['stalls: '+stalls]:[]),...offscreen];
    if(failures.length){console.error(['SIMULATION CHECK FAILED',...failures].join('\n'));process.exit(1);}
    console.log('Simulation check OK');
  }
})();
