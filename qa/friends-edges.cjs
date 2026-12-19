// Friend-room edge cases on the demo-century emulator. Two real browser contexts.
// firebase emulators:exec --only auth,database --project demo-century "node qa/friends-edges.cjs"
//  1. Two tabs of one account press different buttons on the same turn: one record wins, all tabs agree.
//  2. The host leaves mid-hand: the friend's tab substitutes after 8 s, the host returns to seat 0.
//  3. The friend returns right at the 8 s substitute boundary.
//  4. Reloading after the last move keeps the result and adds no second match record.
//  5. A rematch past the record threshold moves everyone to a new room with the same seats and levels.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),os=require('os');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
process.env.QA_HTTP_PORT=process.env.QA_HTTP_PORT||'18681';require('./serve.cjs');
const base='http://127.0.0.1:'+process.env.QA_HTTP_PORT+'/friends.html?emulator&moveAt=1';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const b=await chromium.launch({channel:process.env.QA_CHANNEL||undefined});
 const opts={viewport:{width:844,height:390},isMobile:true,hasTouch:true},errors=[];
 const page=async ctx=>{
  const p=await ctx.newPage();
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error'&&!/permission_denied|PERMISSION_DENIED/i.test(m.text()))console.error(m.text().slice(0,180))});
  return p
 };
 const ready=p=>p.waitForFunction(()=>window.friendsQA?.state);
 const view=p=>p.evaluate(()=>({tick:friendsQA.tick,steps:friendsQA.state.steps,round:friendsQA.state.round,scores:friendsQA.state.scores||null,seat:online.seat}));
 const same=async pages=>{
  await pages[0].waitForFunction(async()=>true);
  for(let k=0;k<100;k++){
   const v=await Promise.all(pages.map(view));
   if(v.every(x=>x.tick===v[0].tick&&x.steps===v[0].steps))return v;
   await wait(150)
  }
  throw Error('tabs disagree '+JSON.stringify(await Promise.all(pages.map(view))))
 };
 try{
  const a=await b.newContext(opts),c=await b.newContext(opts);
  let h=await page(a);const f=await page(c);
  await h.goto(base+'&game=poker');await h.selectOption('#count','3');
  await h.click('#create');await h.waitForSelector('#start');const url=h.url();
  await f.goto(url);await h.waitForFunction(()=>/2 \/ 3/.test(document.body.innerText));
  await h.selectOption('[data-level="2"]','Hard');await h.click('#start');
  await Promise.all([ready(h),ready(f)]);
  const f2=await page(c);await f2.goto(url);await ready(f2);
  assert.equal(await f2.evaluate(()=>online.seat),1,'second tab shares the seat');

  // 1. Different inputs from two tabs of seat 1 on the same turn.
  await h.evaluate(()=>friendsQA.run());
  await f.waitForFunction(()=>friendsQA.myTurn,null,{timeout:30000});
  await f2.waitForFunction(()=>friendsQA.myTurn);
  const before=await view(f);
  await Promise.all([f.evaluate(()=>friendsQA.play('fold')),f2.evaluate(()=>friendsQA.play(Poker.actions(friendsQA.state.g)[0]))]);
  await f.waitForFunction(t=>friendsQA.tick>t,before.tick);
  const v1=await same([h,f,f2]);
  console.log('two tabs, one record',before.tick,'->',v1[0].tick);
  await f2.close();

  // 2. Host leaves while the hand runs. The friend substitutes after 8 s.
  await h.close();
  const gone=await view(f);await f.evaluate(()=>friendsQA.run());
  await f.waitForFunction(t=>friendsQA.tick>t+3,gone.tick,{timeout:30000});
  h=await page(a);await h.goto(url);await ready(h);
  assert.equal(await h.evaluate(()=>online.seat),0,'host keeps seat 0');
  await same([h,f]);console.log('host return ok at tick',(await view(h)).tick);

  // 3. Friend leaves and returns at the substitute boundary.
  await f.close();await wait(8050);
  const f3=await page(c);await f3.goto(url);await ready(f3);
  await h.evaluate(()=>friendsQA.run());await f3.evaluate(()=>friendsQA.run());
  await Promise.all([h,f3].map(p=>p.waitForFunction(()=>friendsQA.state.scores,null,{timeout:180000})));
  const done=await same([h,f3]);
  assert.deepEqual(done[0].scores,done[1].scores);console.log('boundary rejoin ok',done[0].scores);

  // 4. Reload after the last move. One match record per room and round.
  const records=p=>p.evaluate(()=>{
   const ids=new Set();
   for(const k of Object.keys(localStorage)){
    if(/^__matches\.v1\..*\.poker\.pending\./.test(k))ids.add(k.split('.pending.')[1]);
    else if(/^__matches\.v1\.[^.]*\.poker$/.test(k))(JSON.parse(localStorage.getItem(k)).seen||[]).forEach(x=>ids.add(x));
   }
   return ids.size});
  const kept=await records(f3);
  await f3.reload();await ready(f3);
  await f3.waitForFunction(()=>friendsQA.state.scores);
  assert.deepEqual((await view(f3)).scores,done[0].scores);
  assert.equal(await records(f3),kept,'no duplicate record after reload');
  console.log('reload after last move ok, pending records',kept);

  // 5. Past the threshold the rematch opens a new room with the same seats.
  const old=new URL(url).searchParams.get('table');
  for(let k=0;;k++){
   assert(k<200,'result buttons');
   const t=(await view(h)).tick;
   if(t%3===0&&await h.locator('#again:not([disabled])').count())break;
   if(t%3===1&&await f3.locator('#again:not([disabled])').count())await f3.click('#again');
   await wait(150)
  }
  await h.click('#again');
  await Promise.all([h,f3].map(p=>p.waitForFunction(t=>new URL(location.href).searchParams.get('table')!==t&&window.friendsQA?.state,old,{timeout:60000})));
  const moved=await Promise.all([h,f3].map(p=>p.evaluate(()=>({room:new URL(location.href).searchParams.get('table'),seat:online.seat,round:friendsQA.state.round,steps:friendsQA.state.steps}))));
  assert.equal(moved[0].room,moved[1].room);assert.notEqual(moved[0].room,old);
  assert.deepEqual(moved.map(x=>x.seat),[0,1]);assert.deepEqual(moved.map(x=>x.round),[2,2]);
  assert.equal(await h.evaluate(()=>document.body.innerText.includes('Hard')),true,'AI level carried');
  console.log('room move ok',old.slice(0,10),'->',moved[0].room.slice(0,10));
  await a.close();await c.close();
  assert.deepEqual(errors,[])
 }finally{await b.close()}
}
main().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})
