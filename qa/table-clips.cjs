// Record only local game pixels. Rebuild sample clips with Playwright and ffmpeg.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const path=require('node:path');
const root=path.resolve(__dirname,'../dist');
(async()=>{
  const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'msedge'});
  try {
    for(const [file,id,help,slug] of [['world-table',15,'guide','ww-15'],['second',29,'rules','second-29'],['salon','azul','help','salon-azul']]){
      const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await p.route('**/*',route=>{
        const u=new URL(route.request().url()), f=path.resolve(root,'.'+u.pathname);
        if(u.hostname!=='localhost'||!f.startsWith(root+path.sep))return route.abort();
        return route.fulfill({path:f}).catch(()=>route.abort());
      });
      await p.goto('http://localhost/'+file+'.html?game='+id,{waitUntil:'domcontentloaded'});
      await p.locator('#'+help).click();
      const salon=file==='salon';
      if(salon)await p.locator('#learn').click();
      await p.waitForTimeout(500);
      const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','12','-i','pipe:0','-an','-vcodec','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',path.join(root,'art/tutorial-'+slug+'.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true});
      const done=once(ff,'exit');
      let cursor=0;
      await p.locator(salon?'#lesson .lesson-next':'.film-open').click();
      const start=Date.now();
      while(cursor<96){
        const elapsed=Date.now()-start;
        if(elapsed>4900 && !(await p.locator('body[data-recorded]').count())){
          await p.evaluate(()=>document.body.dataset.recorded='');
          if(salon)await p.getByText('직접 해보기',{exact:true}).click();
          else await p.locator('.film-controls button').last().click();
        }
        const frame=await p.screenshot();
        const upto=Math.min(96,1+Math.floor((Date.now()-start)*12/1000));
        while(cursor<upto){
          if(!ff.stdin.write(frame))await once(ff.stdin,'drain');
          cursor++;
        }
        await p.waitForTimeout(20);
      }
      ff.stdin.end();
      if((await done)[0]!==0)throw Error(slug);
      await p.close();
      console.log(slug);
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
