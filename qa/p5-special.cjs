const assert=require('node:assert/strict');
exports.fixture=()=>{
 const samples=[[17,10],[35,28,12]].map(([from,...victims])=>{
  const b=Array(64).fill(0);b[from]=1;b[62]=1;b[7]=-1;
  for(const i of victims)b[i]=-1;
  return {value:{v:1,t:Date.now(),level:'easy',state:{b,quiet:0,chain:null}}};
 });
 return {store:'ww-save-v1:8',samples}
};
exports.run=async(page,x,wait,out,startGame,t)=>{
 x.events=[];
 for(const late of [false,true]){
   if(late){
    await page.evaluate(()=>window.history.replaceState(null,'','#late'));
    await page.reload();await startGame(page,t);
    if(await page.locator('.tour-close').isVisible())await page.locator('.tour-close').click();
   }
   await wait(350);
   const cells=page.locator('#surface .cell');
   assert.equal(await cells.count(),64);
   const route=late?[35,21,3]:[17,3];
   for(const i of route){
     const cell=cells.nth(i);
     x.events.push([i,await cell.getAttribute('class')]);
     await cell.click({timeout:2500});await wait(280);
   }
   await wait(530);
   const marks=await cells.evaluateAll(a=>a.map(n=>n.className));
   const links=await page.evaluate(require('./p4-links.cjs'));
   const king=Object.keys(links).filter(k=>k.includes('cell.dark'));
   x.events.push({marks:marks[3],king,links:king.map(k=>links[k])});
   await page.screenshot({path:out+'/crown-'+Number(late)+'.jpg'});
   const actual=await cells.nth(3).evaluate(el=>[null,'::before','::after'].map(p=>getComputedStyle(el,p).backgroundImage).flatMap(bg=>[...bg.matchAll(/url\("([^"]+)"\)/g)].map(m=>window.meshImages.get(m[1]))));
   x.events.push({actual});assert(actual.some(k=>k?.endsWith("/crown")));
   assert.match(marks[3],/black-king/);
   for(const i of late?[28,12]:[10])assert.doesNotMatch(marks[i],/white-stone/);
   assert(await cells.nth(3).evaluate(el=>!!window.tableLiftMesh?.(el,8)));
 }
};