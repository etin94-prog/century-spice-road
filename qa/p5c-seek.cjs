const fs=require('node:fs');
const injected=new Set(['ww-20','ww-27','ww-29','ww-46','second-29','salon-society']);
exports.fixture=key=>{
 const data=JSON.parse(fs.readFileSync('qa-results/p4g/states/'+key+'.json'));
 if(/^second-(3|4|6|7|8|9|10|11|12|13|14)$/.test(key)||['ww-49','ww-20','ww-46'].includes(key))return {...data,samples:[]};
 const sample=key==='salon-society'?data.samples[0]:data.samples.at(-1);
 if(!sample)return data;
 const v=sample.value,s=v.state;
 if(key==='ww-27')Object.assign(s,{size:30,cards:Array.from({length:15},(_,i)=>[i,i+13]).flat().reverse(),open:[],picks:[4],memory:[],points:[0,0],flips:1});
 if(key==='ww-29'){
   if(s.current!==null)s.bag.push(s.current);
   const list=[s.bag,s.discard].find(a=>a.some(c=>c%13>=10));
   if(list)s.current=list.splice(list.findIndex(c=>c%13>=10),1)[0];
   else s.current=s.bag.pop();
 }
 if(key==='second-29'){
   s.b[0]='S';s.b[s.n+1]='O';s.b[s.n*2+2]='S';s.scoringLines=[[0,s.n+1,s.n*2+2]];s.scoringSeat=0;
 }
 if(v.id==='society')v.lot=13;
 return {...data,samples:[sample]}
};
exports.run=async(page,x,wait)=>{
 x.injected=injected.has(x.key);x.read=await page.evaluate(()=>!!window.readPhase);x.views=[];
 const inspect=require('./p5b-material.cjs');
 await page.setViewportSize({width:844,height:390});await wait(480);
 async function take(selector){
   x.views.push({selector,detail:await page.evaluate(inspect)});
 }
 await take('시작');
 if(x.key==='second-51'||x.key==='second-6'){
   const lane=page.locator('button[data-token="high"]').first();
   if(await lane.isVisible()){await lane.click({timeout:2400});await wait(300)}
   const tile=page.locator('#surface button.playing.legal').first();
   if(await tile.count()){await tile.click({timeout:2500});await wait(240);await take('수 선택')}
   const b=page.locator('#surface button.cell.legal').first();
   if(await b.count()){await b.click({timeout:2500});await wait(280);await take('첫 숫자 선택')}
 }
 const controls={'ww-38':['던지기','스위핑'],'ww-39':['펀치'],'ww-40':['스윙']};
 for(const name of controls[x.key]||[]){
   const b=page.getByRole('button',{name,exact:true}).first();
   if(await b.isVisible()&&await b.isEnabled()){await b.click({timeout:2500});await wait(260)}
 }
 if(controls[x.key]){await wait(450);await take('경기 동작');x.paint=await page.evaluate(()=>[...paintLog])}
 if(x.key==='ww-46'){
   for(let i=0;i<6;i++){
     const b=page.locator('main canvas.arena').first();
     if(await b.count())await b.tap({timeout:2000});
     await wait(370);
   }
   await take('진행');
 }
 await page.setViewportSize({width:390,height:844});await wait(360);await take('세로');
 const targets=['.row.salon-painted','.stock-deck','.mj-sticks','.red-five','.deck-pile','.tk-current','.memory-grid .card','.mah-tile.blossom-tile',
 '.mah-tile.engraved-tile','.domino-rack.mine','.komadai.mine','.hana-pocket','.bank-pile','.reserve-pack','.sos-lines','.water-rim',
 '.stone-cup','.lineSlots','.bag-lid','.penalty-pack','.salon-deck','.black-counter','.white-counter','.rule-stack','.turned-worm',
 '[data-key="공용 재료"]','.boardgroup[data-label="점수"] h3','.boardgroup[data-key="supply"]','.boardgroup[data-key="offers"]',
 '#board .boardgroup:last-child .piece:last-child','#actions button.salon-painted','#actions .choices button'];
 for(const selector of targets){
   const item=page.locator(selector).first();
   if(!await item.count())continue;
   await item.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center',inline:'center'}));await wait(150);
   await take(selector)
 }
};
