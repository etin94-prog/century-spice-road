const assert=require('node:assert/strict');
module.exports=async(page,x,wait)=>{
 await page.setViewportSize({width:568,height:320});await wait(420);
 const notes=[0,4,7,12,7,4,0],play=async(i)=>{
   const key=page.locator('[data-note="'+i+'"]'),box=await key.boundingBox();
   await page.touchscreen.tap(box.x+box.width/2,box.y+box.height-14);
 };
 await page.locator('#demoNotes').tap();
 await wait(700);assert.equal(await page.locator('.score-note.now').count(),1);
 await page.locator('#phrase').tap();
 for(const [i,n] of notes.entries()){
    assert.equal(await page.locator('.score-note.now').evaluate(e=>[...e.parentNode.children].indexOf(e)),i);
    await play(n);await wait(570);
 }
 x.guided=await page.locator('#timing').textContent();assert.match(x.guided,/완주/);
 await page.locator('#recallPhrase').tap();await play(7);
 x.hidden=await page.locator('.phrase-staff').isHidden()&&!(await page.locator('[data-guide]').count());
 assert(x.hidden);
 for(const n of notes){await play(n);await wait(190)}
 x.solo=await page.locator('#timing').textContent();assert.match(x.solo,/혼자 완주/);
 await page.evaluate(()=>{traceMix.frames=[];traceMix.limit=360;traceMix.on=true});
 for(let i=0;i<20;i++){await play(notes[i%7]);await wait(125)}
 await wait(350);
 x.mix=await page.evaluate(()=>{const {pcm,...rest}=traceEnd();return rest});
 assert(x.mix.peak>0&&x.mix.clips===0);
 assert.equal(await page.locator('.keys .on').count(),0);
}
