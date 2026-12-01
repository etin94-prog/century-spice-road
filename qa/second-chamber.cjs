const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await (process.argv.includes('--webkit')?webkit.launch():chromium.launch({channel:'msedge'}));
 try{
  const p=await b.newPage(),classic=process.argv.includes('--classic'),base=process.env.GAME_URL||'http://127.0.0.1:8287/';
  await p.goto(base+(classic?'world-table.html':'second.html')+'?game=1');
  const results=await p.evaluate(async classic=>{
   const source=await(await fetch(classic?'ww-music.js':'second-music.js')).text(),result=[];
   for(let id=1;id<=(classic?60:51);id++){
    const extras=['card-table.html?game=hula','tichu.html','spice.html','splendor.html','expedition.html?edition=2','expedition.html?edition=3','expedition.html?combo=12','expedition.html?combo=13','expedition.html?combo=123'];
    const route=id>51?extras[id-52]:id===22?'blackjack.html':id===23?'card-table.html?game=poker':'world-table.html?game='+id;
    const theme=Function('location',source+';return '+(classic?'worldwideMusic':'secondMusic'))(new URL(classic?route:'second.html?game='+id,location.href));
    if(theme.id!==id)throw Error('Route mismatch '+id);
    const ctx=new OfflineAudioContext(2,24000*3,24000),player=await theme.prepare(ctx,ctx.destination),notes=[];
    for(let i=0;i<128;i++)theme.render(i,.01+i*theme.interval,(...args)=>{
     notes.push(args.join(':'));if(args[2]<2)player(...args);
    });
    const buffer=await ctx.startRendering();let peak=0,energy=0;
    for(const v of buffer.getChannelData(0)){peak=Math.max(peak,Math.abs(v));energy+=v*v;}
    result.push({id,peak,rms:Math.sqrt(energy/buffer.length),score:notes.join('|')});
   }
   return result;
  },classic);
  if(classic){
   const routes=[['blackjack.html',22],['card-table.html',23],['card-table.html?game=hula',52],['tichu.html',53],
    ['spice.html',54],['splendor.html?mode=orient',55],['expedition.html?edition=2',56],['expedition.html?edition=3',57],
    ...['12','13','123'].map((combo,i)=>['expedition.html?combo='+combo,58+i])];
   for(const [route,id] of routes){
    await p.goto(base+route,{waitUntil:'domcontentloaded'});
    assert.equal(await p.evaluate(()=>worldwideMusic.id),id);
    await p.mouse.click(4,4);
    await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/audio/second-')&&r.responseEnd>0));
   }
  }
  assert.equal(new Set(results.map(r=>r.score)).size,classic?60:51);
  for(const r of results){assert(r.rms>.003&&r.peak<1,'level '+r.id+' rms '+r.rms+' peak '+r.peak);}
  console.log(results.length,'distinct rendered chamber scores; peak',Math.max(...results.map(r=>r.peak)).toFixed(3),'min RMS',Math.min(...results.map(r=>r.rms)).toFixed(4));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});