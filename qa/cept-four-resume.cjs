// Opt-in: use only new QA rooms created by this run, in isolated browser profiles.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),os=require('node:os');
const publicSite=process.argv.includes('--public');
const mode=process.argv.includes('--teams')?'teams':'duel';
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const sample=()=>os.cpus().reduce(([idle,total],cpu)=>[idle+cpu.times.idle,total+Object.values(cpu.times).reduce((a,b)=>a+b,0)],[0,0]);
let last=sample();
async function cool(){
 for(let i=0;i<90;i++){
  const now=sample(),free=os.freemem()/2**30,idle=(now[0]-last[0])/Math.max(1,now[1]-last[1]);last=now;
  if(idle>.22&&free>1.1)return;
  if(i%6===0)console.log('rest',Math.round(100-idle*100),free.toFixed(1));
  await new Promise(resolve=>setTimeout(resolve,5000));
 }
 throw Error('PC capacity low, closing QA contexts');
}
async function main(){
 const base=publicSite?'https://etin94-prog.github.io/century-spice-road/cept.html?ceptQA=1&preload=0':process.env.CEPT_BASE;
 assert(base,'Supply CEPT_BASE or explicitly choose --public');
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN, args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const pages=[],errors=[],seats=[],start=Date.now(),lag=[];
  for(const [width,height] of [[390,844],[844,390],[320,568],[740,360]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    // Keep the live engine, network and UI; avoid decoding high-resolution media for the sync test.
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setBlockedURLs',{urls:['*.webp*','*.mp3*','*.ogg*','*.wav*','*.png*','*.jpg*']});
    await page.addInitScript(()=>{document.documentElement?.classList.add('cept-lite')});
    page.on('pageerror',e=>errors.push(e.message));pages.push(page);
  }
  const host=pages[0];
  await host.goto(base);
  await host.selectOption('#count','4');
  await host.selectOption('#humans','4');
  await host.selectOption('#alliance',mode);
  await host.selectOption('#roundLimit','20');
  await host.tap('#hostRoom');
  try{await host.locator('#roomWait input').waitFor({timeout:35000})}
  catch(e){throw Error('room creation '+await host.locator('#roomHelp').innerText())}
  const invite=await host.inputValue('#roomWait input');
  assert.equal(new URL(invite).origin,new URL(base).origin);
  for(const p of pages.slice(1)){
   await p.goto(invite);
   await p.getByRole('button',{name:'이 북으로 참가'}).tap();
  }
  const build=await host.evaluate(()=>document.querySelector('script[src*="cept-engine.js"]').src);
  for(const p of pages){
   await p.waitForFunction(()=>room?.started);
   assert.equal(await p.evaluate(()=>document.querySelector('script[src*="cept-engine.js"]').src),build);
   seats[await p.evaluate(()=>room.seat)]=p;
  }
  assert.equal(seats.filter(Boolean).length,4);
  assert.deepEqual(await host.evaluate(()=>s.teams),mode==='teams'?[0,1,0,1]:null);
  console.log(mode,build,'4 connected');
  let recovered=false,steps=0,lastRound=0;
  while(steps++<1800){
   if(steps%8===0)await cool();
   const [phase,actor,revision,round]=await host.evaluate(()=>[s.phase,C.actor(s),room.revision,s.round]);
   if(round!==lastRound){console.log(mode,round,steps,Math.round(os.freemem()/2**20)+'MB');lastRound=round}
   if(phase==='over')break;
   const p=seats[actor];
   await p.waitForFunction(n=>room.revision===n&&!room.busy,revision,{polling:45});
   if(!recovered&&phase==='defend'){
    const snapshot=()=>p.evaluate(()=>[room.seat,room.revision,s.phase,s.turn,s.players[room.seat].cash,s.players[room.seat].hand,s.battle.at]);
    const original=await snapshot();
    await p.context().setOffline(true);await p.waitForTimeout(1600);await p.context().setOffline(false);
    await p.reload();await p.waitForFunction(n=>room?.started&&room.revision===n,revision);
    assert.deepEqual(await snapshot(),original);
    recovered=true;console.log('defender resumed',actor);
   }
   const then=Date.now();
   await p.evaluate(async()=>{
    const legal=room.choices;
    const proposed=s.phase==='fortune'?legal[0]:C.ai(s);
    const move=legal.find(a=>a[0]==='invade')||legal.find(a=>JSON.stringify(a)===JSON.stringify(proposed))||legal[0];
    await roomAction(move);
   });
   await host.waitForFunction(n=>room.revision>n,revision,{polling:45});
   lag.push(Date.now()-then);
  }
  assert(steps<1800);
  const snapshots=[];
  for(const p of pages){
   await p.waitForFunction(()=>s.phase==='over');
   snapshots.push(await p.evaluate(()=>[room.revision,s.turn,s.winner,C.outcome(s).winners,s.players.map((_,i)=>C.total(s,i)),s.tiles.map(t=>[t.owner,t.level]),s.reward||null]));
  }
  for(const x of snapshots)assert.deepEqual(x,snapshots[0]);
  assert.deepEqual(errors,[]);
  lag.sort((a,b)=>a-b);
  console.log(JSON.stringify({mode,steps,recovered,elapsed:Date.now()-start,standings:snapshots[0].slice(0,5),p50:lag[Math.floor(lag.length*.5)],p95:lag[Math.floor(lag.length*.95)]}));
  assert(recovered,'no defense occurred');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(String(e).replace(/ceptRoom=[^&\s]+/g,'ceptRoom=redacted'));process.exitCode=1});
