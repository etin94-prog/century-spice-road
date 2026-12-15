exports.fixture=async()=>{
 const {state}=await import('../dist/salon-core.mjs');
 const {go}=await import('../dist/salon-go.mjs');
 const s=state('go',2);
 go(s);s.board[0]=s.board[1]=1;s.board[80]=2;s.review={dead:[0,1],accepted:false};
 return s
};
exports.test=async(page,x,wait)=>{
 await page.setViewportSize({width:844,height:390});await wait(500);
 const status=()=>page.evaluate(()=>Array.from(document.querySelectorAll('#board .grid .piece:is(.t3,.t4)')).map(el=>({
   value:el.dataset.value,pressed:el.getAttribute('aria-pressed'),
   color:el.className,model:getComputedStyle(el,'::after').backgroundImage.includes('data:image/png'),
   marked:getComputedStyle(el,'::before').backgroundImage.includes('linear-gradient')
 })));
 x.before=await status();
 await page.screenshot({path:'qa-results/studio142/p4c-go/review.jpg',quality:82});
 await page.locator('#board .grid button[aria-pressed=true]').first().click({timeout:2000});
 await wait(680);x.after=await status()
};
