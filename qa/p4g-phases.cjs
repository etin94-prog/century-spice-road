const fs=require('fs');
module.exports=async(page,t,x,wait,out,snapshot,probe,startGame)=>{
 const profile=await page.evaluate(()=>({id:tableRelief.id,form:tableRelief.form,finish:tableRelief.finish}));
 x.profile=profile;
 const fixture=JSON.parse(fs.readFileSync('qa-results/p4g/states/'+t.key+'.json'));
 x.stages=[];
 for(let phase=0;phase<2;phase++){
   if(phase&&fixture.samples.length>1){
     await page.evaluate(()=>window.history.replaceState(null,'',location.pathname+location.search+'#late'));
     await page.reload({waitUntil:'domcontentloaded'});
     await page.waitForFunction(()=>window.tableRelief&&document.documentElement.dataset.sculpt);
     await startGame(page,t);
   }
   if(await page.locator('.tour-close').isVisible())await page.locator('.tour-close').click();
   await page.setViewportSize(phase?{width:844,height:390}:{width:568,height:320});
   await wait(260);
   if(t.key==='ww-34'){
     const shot=page.getByRole('button',{name:'던지기',exact:true});
     if(await shot.isVisible()&&await shot.isEnabled()){await shot.click({timeout:3000});await wait(1350)}
   }
   const state=await page.evaluate(snapshot);
   const layout=await page.evaluate(probe);
   const v={sample:fixture.samples[phase]?.index??null,read:await page.evaluate(()=>!!window.readPhase),mesh:state.drawn,id:state.id,blocked:layout.all.obscured.slice(0,5),overflow:layout.overflow};
   x.stages.push(v);
   if(out.endsWith('p5bparts'))v.detail=await page.evaluate(require('./p5b-material.cjs'));
   if(t.key==='ww-30'){
     v.reach=await page.evaluate(async()=>{
       const strip=document.querySelector('.ring-pen');
       const cards=[...strip.querySelectorAll('button:enabled')];
       const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
       const start=strip.scrollLeft;let hit=0;
       for(const el of cards){
         const r=el.getBoundingClientRect(),box=strip.getBoundingClientRect();
         strip.scrollLeft+=r.left+r.width/2-box.left-box.width/2;
         await frame();
         const b=el.getBoundingClientRect();
         if(el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)))hit++;
       }
       strip.scrollLeft=start;await frame();
       return {hit,total:cards.length};
     });
     if(v.reach.hit!==v.reach.total)x.errors.push('Penalty strip unreachable');
   }
   if(t.key==='ww-3'){
     v.previews=await page.evaluate(()=>{
       const rows=[...document.querySelectorAll('.yacht-sheet .score-cell')];
       const top=rows.slice(0,6).reduce((n,row)=>n+Number(row.querySelector('.me.done')?.textContent||0),0);
       return rows.flatMap((row,i)=>{
         const score=row.querySelector('.me.potential');
         if(!score)return [];
         const detail={},expected=top+(i<6?Number(score.textContent):0);
         row.dispatchEvent(new CustomEvent('table-preview',{detail}));
         return [detail.message?.includes('상단 '+expected+'점')||false]
       })
     });
     if(!v.previews.length||v.previews.includes(false))x.errors.push('Yacht preview total mismatch')
   }
   if(phase||v.blocked.length||['salon-santorini','salon-lucky'].includes(t.key))await page.screenshot({path:out+'/'+t.key+(phase?'':'-small')+'.jpg',quality:69,timeout:12000});
   if(t.key==='ww-21'){
     const legal=page.locator('#surface button:enabled:not([data-why]):not([aria-disabled="true"])').filter({hasText:/받고 넘기기|장 받기|받기/}).first();
     if(await legal.isVisible())await legal.scrollIntoViewIfNeeded({timeout:1800});
   }
   const pos=await page.evaluate(()=>{
     const pick=['.pick-pop button','.keys button[data-note]','#action','#dice .roll-pick','#casinos .casino','#surface canvas.arena','#surface .hand-tile','#board button.garden-bag','#board [data-mine] button.garden-hole','#board [data-mine] button.garden-token','#board button.garden-token','#moves button.move','#actions button.move','#surface button.legal','#surface button.playing','#surface button.piece','#board button.piece','#controls button','#board button','#surface button','main :is(#surface,#table,#board,#actions,#moves,.keys,#controls,#hands,.play-area,#tray) :is(button:enabled,.legal,.movable,canvas,.playing,.hand-card)'];
     window.fx={steps:[],cues:[],actions:[],press:0,back:false,leak:false,notes:0};
     if(!window.keysLogged){
       const start=OscillatorNode.prototype.start;
       OscillatorNode.prototype.start=function(...a){window.fx.notes++;return start.apply(this,a)};
       window.keysLogged=true
     }
     if(typeof cardAudio!=='undefined'&&!window.audioLogged){
       const prev=cardAudio.cue;
       cardAudio.cue=function(k,...a){fx.cues.push(k);return prev.call(this,k,...a)};
       window.audioLogged=true
     }
     if(!window.motionLogged){
       const animate=Element.prototype.animate;
       Element.prototype.animate=function(...args){fx.actions.push(this.className);return animate.apply(this,args)};
       window.addEventListener('table-path-step',e=>fx.steps.push(e.detail.index));
       window.motionLogged=true
     }
     for(const s of pick)for(const el of document.querySelectorAll(s)){
       if(!el.matches('button,[role=button],.hand-card,.playing,.legal,.movable,canvas')||el.matches(':disabled')||el.closest('dialog,[hidden],.ai-tray,[inert],[data-why],.disabled,.groupTab,.koma-lang,:disabled,[aria-disabled=true],.opt-key,.studio-key'))continue;
       const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
       if(b.width<2||b.height<2||!el.contains(document.elementFromPoint(x,y)))continue;
       el.addEventListener('pointerdown',()=>fx.press++,{once:true});
       return {x,y,kind:el.className,canvas:el.matches('canvas')}
     }
   });
   v.pos=pos;
   if(!pos){
     v.available=await page.evaluate(()=>[...document.querySelectorAll('main button:enabled')].filter(el=>el.offsetWidth&&!el.closest('dialog')).slice(-10).map(el=>[el.className,el.textContent.slice(0,23)]));
     await page.screenshot({path:out+'/'+t.key+'-missing-'+phase+'.jpg',quality:80});
   }
   if(pos){
     const {x:a,y:b}=pos;
     if(out.endsWith('p5bparts'))await page.evaluate(()=>{traceMix.frames=[];traceMix.on=true});
     await page.mouse.move(a,b);await page.mouse.down();await wait(60);
     if(t.key==='piano'){
       const key=await page.evaluate(({a,b})=>[...document.querySelectorAll('.keys button[data-note]')].map(e=>e.getBoundingClientRect()).map(r=>({x:r.x+r.width/2,y:r.top+r.height*.78})).find(r=>Math.abs(r.x-a)>36&&document.elementFromPoint(r.x,r.y)?.matches('[data-note]')),{a,b});
       if(key)await page.mouse.move(key.x,key.y,{steps:6});
     }else await page.mouse.move(a+(a>400?-22:22),b-5,{steps:3});
     await page.evaluate(()=>{
       const back=document.querySelector('.deck-lift');
       if(back){fx.back=true;fx.leak=!!(back.textContent||back.children.length||back.hasAttribute('aria-label'))}
     });
     if(!pos.canvas){
       const destination=await page.evaluate(()=>{
         const index=fx.steps.at(-1);
         if(index==null)return null;
         const cell=document.querySelector('#surface')?.children[index];
         if(!cell?.matches('.cell'))return null;
         const r=cell.getBoundingClientRect();
         return {x:r.x+r.width/2,y:r.y+r.height/2}
       });
       if(destination)await page.mouse.move(destination.x,destination.y);
       else await page.mouse.move(a,b,{steps:2});
       v.release=await page.evaluate(()=>fx.steps);
     }
     await page.mouse.up();await wait(550);
   }
   if(out.endsWith('p5bparts')){
     const {pcm,...meter}=await page.evaluate(()=>traceEnd());
     v.mix=meter;
     if(pcm)fs.writeFileSync(out+'/'+t.key+'-'+phase+'.pcm',Buffer.from(pcm,'base64'));
   }
   v.input=await page.evaluate(()=>({...fx,clean:!document.querySelector('.deck-lift,.sculpt-trace,.contact-point,[data-grip],.piece-contact')}));
   if(/p5b?parts$/.test(out)){
     v.after=(await page.evaluate(snapshot)).drawn;
     if(out.includes('p5c'))v.paint=await page.evaluate(()=>[...paintLog]);
     v.changed=JSON.stringify(v.after)!==JSON.stringify(v.mesh);
     if(out.endsWith('p5bparts')&&t.key.startsWith('salon-')){
       const target=page.locator('#board .salon-deck, #board [data-part=card-back], #board [data-part=well], #board .boardgroup:last-child .piece:last-child').last();
       if(await target.count()){
         await target.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center',inline:'center'}));
         await wait(180);v.scroll=await page.evaluate(require('./p5b-material.cjs'));
       }
     }
     continue;
   }
   const contact=v.input.cues.find(k=>String(k).startsWith('contact-'));
   const layer=v.input.cues.find(k=>String(k).startsWith('seat-'));
   if(contact&&(!x.sample||layer&&!x.sample.layer)&&t.key!=='piano'){
     const sound=await page.evaluate(async({contact,layer})=>{
       const list=[[contact,{gain:.44,rate:1,pitch:0}]];
       if(layer)list.push([layer,{gain:.21,rate:1,pitch:0,delay:.024}]);
       const wave=await cardAudio.render(list);
       let peak=0,sum=0;
       for(const v of wave){peak=Math.max(peak,Math.abs(v));sum+=v*v}
       const data=new Int16Array(wave.length);
       for(let k=0;k<data.length;k++)data[k]=Math.round(wave[k]*32767);
       const buf=new Uint8Array(data.buffer);let s='';
       for(let i=0;i<buf.length;i+=4096)s+=String.fromCharCode(...buf.subarray(i,i+4096));
       return {peak,rms:Math.sqrt(sum/wave.length),data:btoa(s)}
     },{contact,layer});
     fs.writeFileSync(out+'/'+t.key+'.pcm',Buffer.from(sound.data,'base64'));
     x.sample={contact,layer,peak:sound.peak,rms:sound.rms}
   }
 }
}
