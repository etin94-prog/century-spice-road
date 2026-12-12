// Exercise the real entry point for every table, including the two relocated cards.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const root=path.resolve(__dirname,'../dist');
const out=path.resolve(process.env.TABLE_REPORT||'../reports/all-tables');
fs.mkdirSync(out,{recursive:true});
async function record(page,key,launch){
  const movie=path.join(out,key+'.mp4');
  const fps=['salon-six','salon-lucky'].includes(key)?24:8, total=fps*8, interval=1000/fps;
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-i','pipe:0','-an','-threads','2','-preset','veryfast','-vcodec','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',movie],{stdio:['pipe','ignore','inherit'],windowsHide:true});
  const done=once(ff,'exit');
  try {
    await launch();
    // Demonstrate once, restore the same position, then repeat the action.
    if(key.startsWith('salon-'))await page.evaluate(()=>{
      setTimeout(()=>{
        const retry=document.querySelector('#lesson[data-preview-result=true] .lesson-next');
        if(!retry)return;
        retry.click();
        const goal=document.querySelector('.play-area [data-goal]');
        goal?.scrollIntoView({block:'center'});
        goal?.classList.add('lesson-goal');
        if(goal){
          const r=goal.getBoundingClientRect(), tip=document.createElement('strong');
          tip.textContent='다시 보기 · '+(goal.getAttribute('aria-label')||goal.textContent.trim()||'강조한 칸 선택').slice(0,24);
          Object.assign(tip.style,{position:'fixed',zIndex:9999,left:'5%',width:'90%',textAlign:'center',top:Math.max(12,Math.min(innerHeight-90,r.top-78))+'px',background:'#fff0bb',color:'#183d35',font:'bold 18px/1.5 system-ui',padding:'12px 5px',borderRadius:'12px',pointerEvents:'none'});
          document.body.append(tip);
          goal.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:1150});
          setTimeout(()=>tip.remove(),1250);
        }
        setTimeout(()=>document.querySelector('#lesson[data-state=ask] .lesson-next')?.click(),1250);
      },3600);
    });
    if(key==='second-40')await page.evaluate(()=>{
      setTimeout(()=>document.querySelectorAll('.film-controls button')[1]?.click(),3400);
      for(let n=0;n<4;n++)setTimeout(()=>document.querySelector('.table-film .cue')?.click(),4200+n*850);
    });
    const start=Date.now();
    let frames=0;
    while(frames<total){
      const image=await page.screenshot({type:'jpeg',quality:94,timeout:6000});
      const n=Math.min(total,Math.floor((Date.now()-start)/interval)+1);
      while(frames<n){if(!ff.stdin.write(image))await once(ff.stdin,'drain');frames++}
      if(frames<total)await page.waitForTimeout(Math.max(5,start+frames*interval-Date.now()));
    }
  } finally {ff.stdin.end()}
  assert.equal((await done)[0],0);
  assert(fs.statSync(movie).size>5000);
  if(!process.env.STAGE_CLIPS)fs.copyFileSync(movie,path.join(root,'art/tutorial-'+key+'.mp4'));
}
async function test(browser,[key,title,url,opener],wide){
  const salon=key.startsWith('salon-');
  const viewport=wide?{width:844,height:390}:{width:390,height:844};
  const p=await browser.newPage({viewport,hasTouch:true,isMobile:true});
  const issues=[];
  const log={key,title,url,wide};
  const label=key+(wide?'-wide':'');
  const shot=async suffix=>p.screenshot({path:path.join(out,label+suffix+'.jpg'),quality:85,timeout:12000});
  p.setDefaultTimeout(14000);
  p.on('pageerror',e=>issues.push(e.message));
  await p.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
    if(u.hostname!=='localhost'||!file.startsWith(root+path.sep))return route.abort();
    return route.fulfill({path:file}).catch(()=>route.abort());
  });
  try{
    await p.goto('http://localhost/'+url,{waitUntil:'domcontentloaded',timeout:18000});
    await p.waitForTimeout(800);
    for(const d of await p.locator('dialog[open]').all()){
      const start=d.locator('button').filter({hasText:'대국 시작'}).first();
      if(await start.isVisible())await start.click();else await d.evaluate(el=>el.close());
    }
    await p.waitForTimeout(220);
    if(key==='salon-santorini')await p.getByText('기본전 · 능력 없이',{exact:true}).first().tap();
    const board=p.locator(salon?'#board':key==='blackjack'||key==='poker'?'.felt':'#surface').first();
    await board.waitFor();
    log.board=await board.evaluate(b=>({width:b.offsetWidth,height:b.offsetHeight,parts:b.childElementCount}));
    assert(log.board.parts>0,'empty board');
    log.overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    await shot('');
    if(process.env.REVIEW && !wide){
      log.camera=await p.locator('html').getAttribute('data-camera');
      log.metrics=await p.evaluate(()=>{
        const controls=[...document.querySelectorAll('#surface button,#board button,#actions button,#controls button,#moves button,footer button')].filter(b=>b.offsetWidth&&b.offsetHeight&&!b.disabled);
        const sizes=controls.map(b=>{const r=b.getBoundingClientRect();return Math.round(Math.min(r.width,r.height))});
        const labels=[...document.querySelectorAll('#status,#prompt,#actions h3,#last,footer p,#moves small,.section-label')].filter(b=>b.offsetWidth&&b.innerText.trim());
        return {small:controls.filter((b,i)=>sizes[i]<44).slice(0,3).map(b=>b.parentElement.className+' > '+b.className),min:sizes.length?Math.min(...sizes):null,under:sizes.filter(n=>n<36).length,count:sizes.length,
          font:labels.length?Math.min(...labels.map(b=>parseFloat(getComputedStyle(b).fontSize))):null,
          level:[...document.querySelectorAll('select')].map(e=>e.innerText).filter(s=>/Easy|쉬움/.test(s)).length,
          label:labels.map(e=>e.innerText).join(' ').slice(0,85)};
      });
      if(process.env.MEASURE_ONLY){
        if(key==='ww-10'){
          await p.locator('#tableAngle').tap();
          await p.getByText('작은 칸 확대 · 선택 후 확정',{exact:true}).tap();
          await p.locator('#finePick [aria-label="다음 선택"]').tap();
          await shot('-precision');
          await p.locator('#finePick button').last().tap();
          await p.locator('#finePick').waitFor({state:'hidden'});
        }
        assert.equal(issues.length,0,issues.join(','));
        log.ok=true;
        return log;
      }
      for(const [name,cls] of [['cardWide','card-landscape'],['cardFull','card-expanded']]){
        const button=p.locator('#'+name);
        await button.tap({timeout:12000});
        await p.waitForFunction(c=>document.documentElement.classList.contains(c),cls,{timeout:10000});
        log[name]=await p.evaluate(()=>({native:!!document.fullscreenElement,overflow:document.documentElement.scrollWidth-innerWidth}));
        if(name==='cardWide')await shot('-rotated');
        await button.tap({timeout:12000});
        await p.waitForFunction(c=>!document.documentElement.classList.contains(c),cls,{timeout:10000});
      }
    }
    await p.locator(opener).tap();
    await p.locator('.film-clip').waitFor();
    if(process.env.REVIEW)log.levels=await p.evaluate(()=>[...document.querySelectorAll('[data-level],select option')].filter(e=>(e.closest('select')||e).offsetWidth).map(e=>e.textContent.trim()).filter(x=>/easy|medium|normal|hard|hell|쉬움|보통|어려움|지옥/i.test(x)));
    if(wide||process.env.PLAYBACK){
      await p.locator('.film-clip').tap();
      await p.waitForFunction(()=>document.querySelector('.clip-player video')?.currentTime>0);
      log.seconds=await p.locator('.clip-player video').evaluate(v=>v.duration);
      assert.equal(log.seconds,8);
      await p.locator('.clip-player button').tap();
    }
    if(salon)await p.locator('#learn').tap();
    const launch=()=>p.locator(salon?'#lesson .lesson-next':'.film-open').tap();
    const recording=!wide&&!process.env.PLAYBACK;
    if(recording)await record(p,key,launch);
    else await launch();
    if(salon){
      await p.locator('#lesson[data-preview-result=true]').waitFor();
      if(key==='salon-six'){
        const rows=await p.locator('#board .row').evaluateAll(nodes=>nodes.slice(0,3).map(row=>
          [...row.querySelectorAll('[data-value]')].map(card=>Number(card.dataset.value))));
        assert.deepEqual(rows,[[12,13],[20,21,22],[45,46,47]]);
        if (!recording) {
          const moving=await p.locator('#board [data-value="13"]').evaluate(card=>
            card.getAnimations().some(a=>a.effect.getKeyframes().some(k=>k.transform?.includes('translate'))));
          assert(moving,'13 should travel from the hand to row one');
        }
      }
      await p.getByText('직접 해보기',{exact:true}).tap();
      const goal=p.locator('.play-area [data-goal]').first();
      await goal.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
      await shot('-guide');
      await goal.tap();
      await p.locator('#lesson[data-state=right]').waitFor();
      await p.getByText('그만하기',{exact:true}).tap();
      await p.locator('#lesson').waitFor({state:'hidden'});
      log.action='시범 → 복원 → 정답 터치 → 종료';
    }else{
      await p.locator('.film-controls button').nth(1).tap();
      for(let i=0;i<7;i++){
        const target=p.locator('.table-film .cue');
        if(!await target.count())break;
        await target.tap();
      }
      await p.waitForFunction(()=>document.querySelector('.table-film output')?.textContent.includes('잘했어요'));
      await p.locator('.film-controls button').last().tap();
      await p.locator('.lesson-card').waitFor();
      await p.locator('[data-lesson-target]').waitFor({state:'attached'});
      await shot('-guide');
      log.action='시범 → 따라 하기 → 실전 안내';
    }
    assert.equal(issues.length,0,issues.join(','));
    log.ok=true;
  }catch(e){
    log.error=e.message.slice(0,420)+' '+issues.join(',');
    await shot('-fail').catch(()=>{});
  }finally{
    fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(log));
    console.log(label,log.ok?'OK':log.error.split('\n')[0]);
    await p.close();
  }
  return log;
}
(async()=>{
 const {games}=await import('../dist/salon-core.mjs');
 const {catalog:ww}=await import('../dist/ww-data.js');
 const {catalog:second}=await import('../dist/second-catalog.js');
 const all=[...[...games,['go','9줄 바둑']].map(([id,name])=>['salon-'+id,name,'salon.html?game='+id,'#help']),
   ...ww.map(([name],i)=>i===21?['blackjack',name,'blackjack.html','#rules']:i===22?['poker',name,'card-table.html?game=poker','#guide']:['ww-'+(i+1),name,'world-table.html?game='+(i+1),'#guide']),
   ...second.map(({id,name})=>['second-'+id,name,'second.html?game='+id,'#rules'])];
 assert.equal(all.length,142);
 fs.writeFileSync(path.join(out,'catalog.json'),JSON.stringify(all));
 const queue=all.filter(([key])=>!process.env.ONLY||new RegExp(process.env.ONLY).test(key));
 const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'msedge'});
 let failed=0;
 try{
   async function worker(){
     while(queue.length){
       const item=queue.shift();
       for(const wide of process.env.WIDE? [true]:process.env.PORTRAIT?[false]:[false,true]){
         if(!(await test(browser,item,wide)).ok)failed++;
       }
     }
   }
   await Promise.all(Array.from({length:Number(process.env.TABLE_WORKERS||3)},worker));
 }finally{await browser.close()}
 console.log('Failures:',failed);
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
