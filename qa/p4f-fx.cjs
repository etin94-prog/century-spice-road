module.exports=async(page,t,x,wait,out)=>{
 await page.setViewportSize({width:844,height:390});await wait(360);
 await page.evaluate(()=>{
   window.cues=[];const original=cardAudio.cue;
   cardAudio.cue=function(k,o){cues.push([k,o?.delay,o?.rate]);return original.apply(this,arguments)};
   window.animations=[];const animate=Element.prototype.animate;
   Element.prototype.animate=function(frames,opts){
     if(this.matches('.vegas-flight,.garden-token,.sculpt-trace'))animations.push([this.className,frames.length,opts?.duration]);
     return animate.apply(this,arguments)
   };
 });
 if(t.key==='vegas'){
   await page.locator('#action').tap({timeout:2800});await wait(670);
   const dice=page.locator('#dice .roll-pick');
   x.dice=await dice.count();
   await dice.first().tap({timeout:2200});await wait(95);
   x.flight=await page.evaluate(()=>[...document.querySelectorAll('.vegas-flight')].map(e=>[e.dataset.cube,e.getBoundingClientRect().width,getComputedStyle(e).backgroundImage.length]));
   x.arrived=await page.locator('.casino .vegas-held').count();
   await page.screenshot({path:out+'/flight.jpg'});await wait(900);
 }else if(t.key==='salon-lucky'){
   await page.locator('button.garden-bag').tap({timeout:2600});await wait(350);
   x.hand=await page.locator('.garden-token.in-hand').count();
   const can=page.locator('#board [data-mine] .grid button:enabled:not([data-why])');
   x.legal=await can.count();if(x.legal)await can.first().tap({timeout:2000});
   await wait(120);
   if(await page.locator('#finePick').isVisible()){x.zoom=true;await page.locator('#finePick .fine-actions button').last().tap()}
   await wait(530);
   x.after=await page.locator('.garden-token.in-hand').count();
   await page.screenshot({path:out+'/lucky.jpg'});
 }else{
   const piece=page.locator(t.key==='ww-20'?'.mah-tile.hand-tile:enabled':t.key==='second-35'?'#surface button:enabled:visible':'main :is(#surface,#board,#actions,#moves,#controls,#hands) button:enabled:not([data-why]):not(.opt-key):visible').first();
   x.controls=await page.evaluate(()=>[...document.querySelectorAll('main button:enabled')].filter(e=>e.getBoundingClientRect().width).slice(0,5).map(e=>[e.className,e.parentElement.className,e.parentElement.id]));
   if(await piece.isVisible()){
     x.touched=await piece.evaluate(el=>[el.className,el.parentElement.className]);
     const b=await piece.boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height/2;
     await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+27,cy,{steps:6});
     await page.mouse.move(cx,cy,{steps:4});await page.mouse.up();await wait(460);
   }
 }
 x.feedback=await page.evaluate(()=>({cues:cues.filter(a=>/^(seat-|contact-|pickup-|travel-|skid-)/.test(a[0])),animations,clean:!document.querySelector('.vegas-flight,.sculpt-trace,[data-grip],.vegas-held[style*="visibility: hidden"]')}));
 if(out.endsWith('calm'))return;
 if(t.key==='vegas'){
   const samples=await page.evaluate(async()=>{
     const kinds=['paper','felt','wood','stone','ceramic','metal','dice','glass'];
     const list=kinds.map((kind,i)=>{
       window.tableArrival(kind,200,0);
       return ['seat-'+kind+'-'+window.tableRelief.id,{gain:.75,rate:1,pitch:0,delay:i*.55}]
     });
     return Array.from(await cardAudio.render(list))
   });
   const wav=Buffer.alloc(44+2*samples.length);
   wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
   wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
   wav.writeUInt32LE(44100,24);wav.writeUInt32LE(88200,28);
   wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40);
   let peak=0;
   for(const s of samples)peak=Math.max(peak,Math.abs(s));
   if(!peak||!Number.isFinite(peak))throw Error('empty sample');
   samples.forEach((s,i)=>wav.writeInt16LE(Math.round(21000*s/peak),44+i*2));
   require('node:fs').writeFileSync(out+'/materials.wav',wav)
 }
 if(t.key==='vegas'||t.key==='salon-lucky')x.waves=await page.evaluate(async()=>{
   const a=[];
   for(const kind of ['paper','felt','wood','stone','ceramic','metal','dice','glass']){
     window.tableArrival(kind,200,0);
     const wave=await cardAudio.render('seat-'+kind+'-'+window.tableRelief.id,{gain:.35,rate:1,pitch:0});
     let sum=0,peak=0;for(const v of wave){peak=Math.max(peak,Math.abs(v));sum+=v*v}
     a.push([kind,peak,Math.sqrt(sum/wave.length)])
   }
   return a
 });
}