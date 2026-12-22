const assert=require('node:assert/strict'),{chromium}=require('playwright'),os=require('os');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
process.env.QA_HTTP_PORT='18679';require('./serve.cjs');
async function main(){
 const b=await chromium.launch({channel:process.env.QA_CHANNEL||undefined});
 const opts={viewport:{width:844,height:390},isMobile:true,hasTouch:true};
 const errors=[];
 const page=async(ctx)=>{
  const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,180))});return p
 };
 try{
 for(const mode of (process.env.FRIEND_TEST||'blackjack,poker,nl,hula,tichu,classic').split(',')){
  const a=await b.newContext(opts),c=await b.newContext(opts);
  let h=await page(a);const f=await page(c);
  await h.goto('http://127.0.0.1:18679/friends.html?emulator&game='+mode);
  await h.click('#create');await h.waitForSelector('#start');const url=h.url();
  await f.goto(url);await h.selectOption('[data-level="2"]','Easy');await h.selectOption('[data-level="3"]','Hard');
  await h.click('#start');
  const ready=p=>p.waitForFunction(()=>window.friendsQA?.state);
  await Promise.all([ready(f),ready(h)]);
  if(mode==='classic')await h.frameLocator('#island').locator('#board svg').waitFor();
  if(mode==='blackjack'){
   await h.click('footer button');await f.waitForFunction(()=>friendsQA.myTurn);
   await h.close();await f.evaluate(()=>friendsQA.run());
   await f.waitForFunction(()=>friendsQA.state.bets.length===0&&friendsQA.tick>4);
   h=await page(a);await h.goto(url);await ready(h);
   assert.equal(await h.evaluate(()=>online.seat),0)
  }
  for(const p of [h,f])await p.evaluate(()=>friendsQA.run());
  try{
   await Promise.all([h,f].map(p=>p.waitForFunction(()=>friendsQA.state.scores,null,{timeout:210000})));
  }catch(e){console.error(await f.evaluate(()=>[friendsQA.tick,friendsQA.state.g.phase,document.body.innerText.slice(0,200)]));throw e}
  const scores=await Promise.all([h,f].map(p=>p.evaluate(()=>friendsQA.state.scores)));
  assert.deepEqual(...scores);console.log(mode,scores[0],await h.evaluate(()=>friendsQA.tick));
  if(mode==='blackjack'){
   await Promise.all([h,f].map(p=>p.click('#again')));
   await h.waitForFunction(()=>friendsQA.state.round===2)
  }
  await a.close();await c.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
main().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})
