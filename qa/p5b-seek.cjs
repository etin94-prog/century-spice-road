const fs=require('node:fs');
exports.fixture=key=>{
 const data=JSON.parse(fs.readFileSync('qa-results/p4g/states/'+key+'.json'));
 const sample=data.samples.at(-1),v=sample.value;
 if(v.id==='santorini')v.board[3]=4;
 if(v.id==='thanks'){v.chips[0]-=5;v.pot+=5}
 if(['museum-auction','signal-court','monsoon-regatta'].includes(v.id))v.bids[1]=2;
 return {...data,samples:[sample]}
};
exports.run=async(page,x,wait)=>{
 await page.setViewportSize({width:844,height:390});await wait(400);
 x.injected=['salon-santorini','salon-thanks','salon-museum-auction','salon-signal-court','salon-monsoon-regatta'].includes(x.key);
 x.read=await page.evaluate(()=>!!window.readPhase);
 x.views=[];
 const inspect=require('./p5b-material.cjs');
 for(const selector of ['#board [data-object=chips]','#board .towerModel[data-stage="4"]','#board .salon-deck','#board [data-part=card-back]','#board [data-part=well]','#board .salon-accessory','#board .boardgroup:last-child .piece:last-child']){
   const target=page.locator(selector).first();
   if(!await target.count())continue;
   await target.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center',inline:'center'}));
   await wait(160);
   x.views.push({selector,detail:await page.evaluate(inspect)});
 }
 x.views.push({selector:'board',detail:await page.evaluate(inspect)});
}