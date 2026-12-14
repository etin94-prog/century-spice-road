'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.GAME_URL || 'http://127.0.0.1:8088/';
async function run(){
 const browser=await chromium.launch({channel:process.env.QA_CHANNEL||undefined});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(30000);
  const open=async (file,start='#new')=>{
   await page.goto(base+file+'.html',{waitUntil:'domcontentloaded'});
   await page.locator(start).tap();
   assert.equal(await page.locator('html').getAttribute('data-board-theme'),'original');
  };
  const bg=sel=>page.locator(sel).first().evaluate(el=>getComputedStyle(el).backgroundImage);
  await open('spice');
  const count=await page.evaluate(()=>{
   const box=document.createElement('div');
   document.body.append(box);
   const prints=new Set();
   const cards=[...MERCHANTS,...g.players[0].hand,...POINTS];
   for(const c of cards){
    const copy=JSON.parse(JSON.stringify(c));
    box.innerHTML=c.vp?card('order',c,1)+face(copy,''):
      card('buy',{...c,pile:zeros()},4)+card('play',c,0)+card('collection',c,2)+face(copy,'')+smallPrint(c,'restFront');
    const urls=[...box.querySelectorAll('.illustration,.restFront')].map(el=>getComputedStyle(el).backgroundImage);
    if(urls.length!==(c.vp?2:5)||new Set(urls).size!==1||urls.includes('none'))throw Error(JSON.stringify({c,urls}));
    prints.add(urls[0]);
   }
   box.remove();
   return [cards.length,prints.size];
  });
  console.log('Century prints',count);
  const before=await bg('#hand .illustration');
  assert.notEqual(before,'none');
  await page.locator('#hand [data-kind=play]').first().tap();
  assert.equal(await bg('#playedCard[open] .illustration'),before);
  console.log('Century play',before);
  await open('splendor');
  const market=await page.locator('#market .card').first().evaluate(e=>e.style.getPropertyValue('--art'));
  assert.match(market,/guild\//);
  await page.locator('#market .card').first().tap();
  assert.equal(await page.locator('#stage .card').first().evaluate(e=>e.style.getPropertyValue('--art')),market);
  console.log('Splendor market and zoom',market);
  await open('catan','#config .primary');
  await page.evaluate(()=>{
   for(let i=0;i<5;i++){
    const src=n=>n.querySelector('img.ccPic').src;
    const a=src(CatanCards.resource(i,'',3)), b=src(CatanCards.resource(i,'',null,'button'));
    if(!a||a!==b)throw Error('resource '+i);
   }
   for(const name of CatanCards.devKinds){
    const src=n=>CatanCards.emblemCard(name,'',n,{fresh:n}).querySelector('img.ccPic').src;
    if(src(1)!==src(2))throw Error(name);
   }
  });
  console.log('Catan counts and trade choices');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
