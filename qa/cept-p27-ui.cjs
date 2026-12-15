const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../dist/cept.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(6500);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
 for(const ed of ['saga','revolt','begins']){
  await page.goto(url+'?edition='+ed+'&preload=0');
  const box=page.locator('.'+ed+'-combo-archive');
  await box.evaluate(el=>{el.parentElement.open=true;el.open=true});
  await box.locator('option').first().waitFor({state:'attached'});
  const bad=await box.evaluate(el=>{
   const picker=el.querySelector('select'),bad=[];
   for(const [i,recipe] of C.battleCombos.entries()){
    picker.value=String(i);picker.onchange();
    const btn=el.querySelector('button'),deck=C.practiceBook(i);
    if(!deck||!C.validBook(deck)||btn.disabled||!el.querySelector('p').textContent.includes('대전 가능')){bad.push(i);continue}
    btn.click();
    if($('bookChoice').value!=='combo-'+i||JSON.stringify(practiceBooks[i].deck)!==JSON.stringify(deck))bad.push(i);
   }
   return bad;
  });
  assert.deepEqual(bad,[],ed+' practice links');
  console.log(ed,await box.locator('option').count(),'links');
 }
 await page.locator('#config .match-start .primary').tap();
 await page.locator('#map .tile').first().waitFor({state:'attached'});
 await page.evaluate(()=>{
  clearTimeout(timer);pending=false;
  const id=k=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===k);
  const p=s.players[0];s.turn=0;p.hand=[id('werewolf'),id('fighter')];p.cash=500;
  p.pos=s.tiles.findIndex(t=>typeof t.type==='number');s.phase='land';
  if(!C.play(s,['summon',0]))throw Error('setup');
  render();
 });
 const back=page.getByRole('button',{name:'추가 비용 취소'}).first();
 if(!await back.isVisible())console.log(await page.evaluate(()=>[s.phase,C.choices(s),$('controls')?.innerText,document.querySelector('[data-action=sacrificeCancel]')?.outerHTML]));
 await back.tap();
 await page.waitForFunction(()=>s.phase==='land');
 assert.deepEqual(await page.evaluate(()=>[s.players[0].cash,s.players[0].hand.length]),[500,2]);
 assert.deepEqual(errors,[]);console.log('Mobile cancel OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
