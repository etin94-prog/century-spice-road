const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8287/';
(async()=>{
 const b=await (process.argv.includes('--webkit')?webkit.launch():chromium.launch({channel:'msedge'}));
 try{
 const p=await b.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const open=async id=>{await p.goto(base+'second.html?game='+id);await p.locator('#surface > *').first().waitFor();};
 const saved=id=>p.evaluate(id=>JSON.parse(localStorage.getItem('second-table-v1-'+id)).state,id);
 for(const id of [15,16,17]){
  // Nim and misère Nim take from the touched stone to the end of the heap; Wythoff keeps its both-heaps pile.
  await open(id);if(id===17)await p.locator('#surface button').last().tap();else await p.locator('.heap-choice').last().locator('.heap-token').nth(5).tap();
  const fits=await p.locator('#surface button, #moves button').evaluateAll(els=>els.every(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;}));
  assert(fits,'heap controls below fold '+id);
  if(id===17)await p.getByRole('button',{name:'+',exact:true}).tap();
  await p.getByRole('button',{name:'2개 가져가기'}).tap();
  assert.deepEqual((await saved(id)).heaps,id===17?[5,8]:[3,5,5]);
 }
 await open(30);await p.getByRole('button',{name:'A 꼭짓점'}).tap();await p.getByRole('button',{name:'B 꼭짓점'}).tap();assert.equal((await saved(30)).owners[0],0);
 await p.evaluate(()=>localStorage.removeItem('second-table-v1-30'));await open(30);
 await p.locator('.hit-line').first().tap();assert.equal((await saved(30)).owners[0],0);
 await open(29);await p.evaluate(async()=>{const {newGame}=await import('./second-engine.js');const s=newGame(29);for(const i of [7,11,13,17])s.b[i]='S';localStorage.setItem('second-table-v1-29',JSON.stringify({state:s}));});await p.reload();
 await p.locator('#surface .cell').nth(12).tap();await p.getByRole('button',{name:'O',exact:true}).tap();
 assert.equal(await p.locator('.sos-lines line').count(),2);assert.deepEqual((await saved(29)).score,[2,0]);
 for(const id of [1,2]){
  await open(id);
  await p.evaluate(async id=>{const {newGame,computer,legal,move}=await import('./second-engine.js');const s=newGame(id);for(let i=0;!s.end&&i<150;i++){move(s,computer(s,legal(s)));}if(!s.end)throw Error('no wall finish');localStorage.setItem('second-table-v1-'+id,JSON.stringify({state:s}));},id);
  await p.reload();await p.locator('.recent-wall').waitFor();const s=await saved(id);
  for(const seat of [0,1])assert.equal(await p.locator('.territory-'+seat).count(),s.score[seat]);
 }
 for(const id of [7,10]){
  await p.goto(base+'world-table.html?game='+id);
  const cell=p.locator('#surface .board-grid button.legal').first();await cell.waitFor();
  const box=await cell.boundingBox(),touch={pointerType:'touch',pointerId:25,isPrimary:true,clientX:box.x+box.width/2,clientY:box.y+box.height/2};
  await cell.dispatchEvent('pointerdown',touch);assert.equal(await p.locator('.finger-grid i').count(),9);
  await cell.dispatchEvent('pointercancel',touch);assert.equal(await p.locator('.finger-preview').count(),0);
  const next=p.locator('#surface .board-grid button.legal').nth(1),dest=await next.boundingBox();
  const shifted={...touch,clientX:dest.x+dest.width/2,clientY:dest.y+dest.height/2};
  const expected=await next.getAttribute('aria-label');
  await cell.dispatchEvent('pointerdown',touch);await cell.dispatchEvent('pointermove',shifted);await cell.dispatchEvent('pointerup',shifted);
  assert.equal(await p.locator('.board-grid .aim').getAttribute('aria-label'),expected);
  await p.locator('.board-grid .aim').tap();assert((await p.locator('.board-grid .occupied').count())>0);
 }
 assert.deepEqual(errors,[]);console.log('Small-screen heap selector, Sim input, two SOS lines, wall territory and aim preview passed.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});