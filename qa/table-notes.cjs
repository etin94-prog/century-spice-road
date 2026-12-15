'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const endings={
 spice:'g.over=true;render()',
 expedition:'g.over=true;render()',
 splendor:'g.over=true;render()',
 catan:"state.phase='over';state.winner=0;render()",
 blackjack:"g.round++;g.phase='result';g.net=20;draw()",
 'card-table':"game.phase='result';game.winners=[0];game.report=[{id:0,n:200}];render()",
 tichu:"g.phase='result';g.delta=[100,0];render()",
 gostop:"g.phase='end';g.winner=0;show()"
};
const pages=[
 ['spice','#new'],...['edition=2','edition=3','combo=12','combo=13','combo=123'].map(q=>['expedition','#new','#guide',q]),
 ['splendor','#new'],['catan','#config button.primary','details:has(#variant) > summary'],
 ['card-table','[data-act=start]','#guide','game=hula'],['tichu','[data-a=start]'],
 ['card-table','[data-act=start]','#guide','game=poker'],['blackjack',null,'#rules'],['gostop','button:has-text("AI 대전 시작")','#help']
];
async function run(){
 const browser=await chromium.launch({channel:process.env.QA_CHANNEL||undefined});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.stack.slice(0,300)));
  await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
  // Exercise each actual result renderer up to the call that stores its outcome.
  await page.route(/\/(?:view|splendor-view|expedition-view|blackjack-view|catan-view|tichu-view|card-table-view|gostop)\.m?js\?/,async route=>{
   const response=await route.fetch(),file=new URL(page.url()).pathname.slice(1,-5);
   await route.fulfill({response,body:await response.text()+'\n;window.finishFixture=()=>{'+endings[file]+'};'});
  });
  for(const [file,start,guide='#guide',query=''] of pages){
   if(process.env.ONLY&&!process.env.ONLY.includes(file))continue;
   try{
    await page.goto('http://127.0.0.1:'+(process.env.QA_HTTP_PORT||8088)+'/'+file+'.html?'+query,{waitUntil:'domcontentloaded'});
    if(start)await page.locator(start).first().tap();
    if(file==='blackjack'&&await page.locator('#setup[open]').count())await page.locator('#setupForm button:not(#setupCancel)').first().tap();
    await page.locator(guide).first().tap();
    await page.locator('.tableNotes summary').tap();
    const panel=page.locator('.tableNotes[open]');
    const msg=await panel.innerText();
    assert.match(msg,/이 기기 기록/);
    assert.doesNotMatch(msg,/NaN|undefined/);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await page.evaluate(async id=>{
     const original=TableNotes.update,stop=Error('fixture end');
     TableNotes.update=(...args)=>{original(...args);throw stop;};
     try{
      for(let i=0;i<2;i++)try{window.finishFixture();}catch(e){if(e!==stop)throw e;}
     }finally{TableNotes.update=original;}
     const s=await MatchHistory.sync(id),last=s.last[0];
     if(!last||!Number.isFinite(last.points)||last.result!=='win'&&id!=='century'&&id!=='splendor')throw Error(id+' result '+JSON.stringify(last));
     if(s.last.length!==Object.keys(s.groups).filter(k=>k.startsWith('mode/')).length)throw Error('duplicate or missing results');
    },file==='card-table'?query.split('=')[1]:['spice','expedition'].includes(file)?'century':file);
    console.log(file,query,'ok');
   }catch(err){console.log(file,err.message.slice(0,350));errors.push(file+' '+query+' '+err.message.slice(0,170));}
  }
  await page.evaluate(()=>{
    for(const outcome of [null,'win','win',null,'loss','loss'])TableNotes.update('qa',2,'test','tip',outcome,'Hell');
    const result=JSON.parse(localStorage.getItem('table-notes.v1.qa.2'));
    if(result.win!==1||result.loss!==1||result.record!==1||result.today!==2)throw Error('duplicate results');
  });
  console.log(errors);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});