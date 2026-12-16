// Start qa/serve.cjs first. Browser timing under CPU throttling is not device power data.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const tables=[
 ['spice','const s=newGame(bots);return ()=>chooseMove(s,"Hell")'],
 ...[2,3,12,13,123].map(mode=>['expedition',`const s=${mode>10?'newMix':'newExpedition'}(${mode},bots,Math.random);
 while(s.departures)apply(s,chooseMove(s,"Hell"));return ()=>chooseMove(s,"Hell")`,mode>10?'combo='+mode:'edition='+mode]),
 ['splendor','const s=newGame(bots);return ()=>chooseMove(s,"Hell")'],
 ['catan','const s=Catan.start("classic",4);return ()=>Catan.ai(s,"Hell")'],
 ['card-table','const s=Poker.start(4);return ()=>Poker.ai(s,"Hell")','game=poker'],
 ['card-table','const s=Hula.start(4);Hula.play(s,{kind:"draw"});return ()=>Hula.ai(s,"Hell")','game=hula'],
 ['tichu','const s=Tichu.start();Tichu.grand(s,false);Tichu.exchange(s,Tichu.giftsFor(s.p[0],"Hell"),"Hell");return ()=>Tichu.ai(s,s.turn,"Hell")'],
 ['gostop','const g=await import("./gostop-engine.mjs?v=p2-ai-1"),s=g.start(99125,3);return ()=>g.ai(s,"Hell")'],
 ['blackjack','return ()=>{const s=Blackjack.table(4);Blackjack.deal(s,64,"Hell");return s.bots[0].hand}']
];
async function run(){
 const browser=await chromium.launch({channel:process.env.QA_CHANNEL||undefined});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
  const session=await p.context().newCDPSession(p);
  for(const [table,setup,q=''] of tables){
   await p.goto('http://127.0.0.1:'+(process.env.QA_HTTP_PORT||8088)+'/'+table+'.html?'+q,{waitUntil:'load'});
   await session.send('Emulation.setCPUThrottlingRate',{rate:4});
   const timings=await p.evaluate(async setup=>{
    const create=Object.getPrototypeOf(async()=>{}).constructor('bots',setup);
    const samples=[];
    for(let k=0;k<12;k++){
     const think=await create(Array(3).fill('Hell'));
     const start=performance.now(),action=think();
     if(action==null)throw Error('No action');
     samples.push(performance.now()-start);
     await new Promise(requestAnimationFrame);
    }
    return samples.sort((a,b)=>a-b);
   },setup);
   console.log(table,q,'median, max ms',timings[6].toFixed(1),timings.at(-1).toFixed(1));
   await session.send('Emulation.setCPUThrottlingRate',{rate:1});
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
