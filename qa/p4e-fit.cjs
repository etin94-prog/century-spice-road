module.exports=async(page,t,x,wait,tag)=>{
 x.fit=[];
 for(const [w,h] of [[390,844],[568,320],[844,390]]){
  await page.setViewportSize({width:w,height:h});await wait(t.key==='ww-30'?1450:360);
  const info=await page.evaluate(()=>{
   const rect=e=>e.getBoundingClientRect(),min=e=>Math.min(rect(e).width,rect(e).height);
   const hits=[...document.querySelectorAll('main :is(#surface,#board,#moves,#actions,#controls) button:enabled')].filter(e=>{
    const b=rect(e);return min(e)>0&&min(e)<43.9&&e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))&&!e.closest('[hidden],dialog,[inert],.opt-key,[aria-disabled=true]')
   }).sort((a,b)=>min(a)-min(b));
   const e=hits[0];if(!e)return;
   window.testTarget=e;
   let chain=[];for(let v=e;v&&v!==document.body;v=v.parentElement){
    chain.push([v.id||v.className,Math.round(rect(v).width),Math.round(rect(v).height),getComputedStyle(v).overflow])
   }
   return {n:hits.length,chain,x:rect(e).x+rect(e).width/2,y:rect(e).y+rect(e).height/2}
  });
  if(!info)continue;
  const a={w,...info};x.fit.push(a);
  if(tag==='p4d-fit')continue;
  await page.evaluate(()=>{
    const on=document.getElementById('confirmSmall');
    if(on.getAttribute('aria-pressed')!=='true'){document.getElementById('tableAngle').click();on.click()}
    document.querySelector('#finePick .fine-actions button:nth-child(3)').click();
    window.clicked=0;
    window.clickProbe?.abort();
    window.clickProbe=new AbortController();
    testTarget.addEventListener('click',()=>window.clicked++,{signal:window.clickProbe.signal});
  });
  await page.touchscreen.tap(info.x,info.y);await wait(100);
  const center=page.locator('#finePick .fine-neighbors button[aria-pressed=true]');
  if(!await center.isVisible()){a.fail='no panel';continue}
  await center.tap({timeout:2000});await wait(100);
  Object.assign(a,await page.evaluate(()=>{
    const b=testTarget.getBoundingClientRect(),panel=document.querySelector('#finePick').getBoundingClientRect();
    const cx=b.x+b.width/2,cy=b.y+b.height/2;
    return {size:Math.min(b.width,b.height),cx,cy,shown:cy>=0&&cy<panel.top&&document.elementsFromPoint(cx,cy).some(e=>testTarget.contains(e)),guard:document.elementFromPoint(cx,cy)?.className}
  }));
  a.viewport=await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,document.querySelector('#finePick').getBoundingClientRect().top]);
  if(w===568||w===390)await page.screenshot({path:'qa-results/studio142/'+tag+'/'+t.key+'.jpg',quality:82});
  if(a.guard==='fine-shield')await page.touchscreen.tap(a.cx,a.cy);
  await wait(80);
  if(!await center.isVisible()){a.fail='lost';continue}
  await page.locator('#finePick .fine-actions button').nth(2).tap({timeout:1800});
  a.clean=await page.evaluate(()=>!window.clicked&&!document.querySelector('.fine-plane,.fine-shield')&&document.querySelector('#finePick').hidden);
  if(a.clean&&w===844){
    await page.touchscreen.tap(info.x,info.y);await wait(90);
    if(!await center.isVisible()){a.confirm=false;a.reason='not visible';continue}
    a.before=await page.evaluate(()=>[testTarget.className,document.querySelector('.fine-target')===testTarget,document.elementFromPoint(testTarget.getBoundingClientRect().left+4,testTarget.getBoundingClientRect().top+4)?.className]);
    await page.evaluate(()=>{window.log=[];document.addEventListener('click',e=>window.log.push([e.target.className,e.target.tagName,testTarget.className,e.target===testTarget]),true)});
    await center.tap({timeout:1800});await wait(80);
    await page.locator('#finePick .fine-actions button').nth(3).tap({timeout:1800});
    await wait(100);a.log=await page.evaluate(()=>[window.log,window.clicked,document.querySelector('#finePick').hidden]);a.confirm=await page.evaluate(()=>window.clicked===1&&!document.querySelector('.fine-plane,.fine-shield'));
  }
 }
}
