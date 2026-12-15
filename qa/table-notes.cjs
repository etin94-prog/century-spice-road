'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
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