// P32 screen check for a four-seat local match on phone portrait, phone landscape and laptop sizes:
// every seat shows its rank and total magic, a hand of 5 to 7 cards stays tappable, no two controls overlap,
// nothing visible is covered, and the same holds after the phone is turned. Screenshots go to the given folder.
// node qa/cept-p32-screens.cjs [shots-folder]
const assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const shots=process.argv[2];
if(shots)fs.mkdirSync(shots,{recursive:true});

async function layout(page){
  return page.evaluate(()=>{
    const vis=n=>{const r=n.getBoundingClientRect(),st=getComputedStyle(n);return r.width>0&&r.height>0&&st.visibility!=='hidden'&&st.display!=='none'&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth;};
    const box=n=>{const r=n.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};};
    const seats=[...document.querySelectorAll('#seats > *')].filter(vis).map(n=>({rank:n.querySelector('.seat-rank')?.textContent||'',text:n.textContent.replace(/\s+/g,' ').trim(),box:box(n)}));
    const controls=[...document.querySelectorAll('#buttons button')].filter(vis).map(n=>({name:n.dataset.action||n.textContent.trim(),box:box(n),
      hit:(()=>{const r=n.getBoundingClientRect(),x=r.left+r.width/2,y=Math.min(r.top+r.height/2,innerHeight-2),top=document.elementFromPoint(x,y);return !!top&&(n.contains(top)||top===n);})()}));
    const cards=[...document.querySelectorAll('#handPeek .peek-card')].filter(vis).map((n,i)=>{const r=n.getBoundingClientRect();
      // A fanned card is reachable when some point of it, not covered by the next card, is on top.
      let reachable=false;for(const fx of [.15,.3,.5,.7,.85])for(const fy of [.2,.5,.8]){const x=r.left+r.width*fx,y=Math.min(r.top+r.height*fy,innerHeight-2),top=document.elementFromPoint(x,y);if(top&&(n.contains(top)||top===n))reachable=true;}
      return {i,box:box(n),reachable};});
    const out=[...document.querySelectorAll('#buttons button,#seats > *,#handPeek .peek-card')].filter(vis).map(n=>{const r=n.getBoundingClientRect();return r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1?(n.dataset.action||n.className):null}).filter(Boolean);
    return {w:innerWidth,h:innerHeight,seats,controls,cards,out,scroll:document.documentElement.scrollWidth>innerWidth+1};
  });
}
const overlap=(a,b)=>Math.min(a.r,b.r)-Math.max(a.l,b.l)>2&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>2;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  const report=[];
  try{
    for(const [width,height,turn] of [[320,568,[568,320]],[844,390,[390,844]],[1280,800,null]]){
      for(const size of [5,7]){
        const label=width+'x'+height+' hand '+size;
        const page=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:true,reducedMotion:'reduce'});
        const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
        await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
        await page.selectOption('#count','4');
        await page.selectOption('#humans','1').catch(()=>{});
        await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(700);
        const setHand=n=>page.evaluate(n=>{
          cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;clearReading();
          document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark').forEach(x=>x.remove());
          const pick=k=>C.cards.flatMap((c,i)=>c&&!c.unlisted&&!c.catalogOnly&&c.kind===k?[i]:[]);
          const pool=[...pick('creature').slice(0,3),...pick('item').slice(0,2),...pick('spell').slice(0,2)];
          const p=s.players[0];p.hand=pool.slice(0,n);p.cash=900;s.turn=0;s.phase='roll';handPanel.open=false;focusCard=-1;turnSeen={game:s,key:s.round+':0'};render();clearTimeout(timer);
          return s.players.map(q=>C.total(s,s.players.indexOf(q)));
        },n);
        const totals=await setHand(size);await page.waitForTimeout(300);
        const check=async tag=>{
          const L=await layout(page),problems=[];
          if(L.seats.length!==4)problems.push('seats '+L.seats.length);
          L.seats.forEach((st,i)=>{if(!/\d+G/.test(st.text))problems.push('seat '+i+' no total');if(!st.rank)problems.push('seat '+i+' no rank');});
          if(L.cards.length!==size)problems.push('cards shown '+L.cards.length);
          L.cards.filter(c=>!c.reachable).forEach(c=>problems.push('card '+c.i+' unreachable'));
          L.controls.filter(c=>!c.hit).forEach(c=>problems.push('covered '+c.name));
          L.controls.filter(c=>Math.min(c.box.w,c.box.h)<32).forEach(c=>problems.push('small '+c.name+' '+Math.round(c.box.w)+'x'+Math.round(c.box.h)));
          for(let i=0;i<L.controls.length;i++)for(let j=i+1;j<L.controls.length;j++)if(overlap(L.controls[i].box,L.controls[j].box))problems.push('overlap '+L.controls[i].name+'/'+L.controls[j].name);
          L.out.forEach(n=>problems.push('off screen '+n));
          if(L.scroll)problems.push('horizontal scroll');
          if(shots)await page.screenshot({path:path.join(shots,(label+' '+tag).replace(/\W+/g,'-')+'.png')});
          report.push({label,tag,size:[L.w,L.h],seats:L.seats.map(s=>s.text.slice(0,40)),controls:L.controls.map(c=>c.name),cards:L.cards.length,problems});
          console.log(label,tag,problems.length?'PROBLEMS '+problems.join('; '):'ok','· seats '+L.seats.length+' · controls '+L.controls.map(c=>c.name).join(','));
          return problems;
        };
        const issues=[...await check('roll')];
        // The land phase shows the end-turn control in #buttons: it must be there, tappable and clear of the rest.
        await page.evaluate(()=>{const p=s.players[0];s.turn=0;s.phase='land';s.die=3;p.pos=s.tiles.findIndex(t=>t.type==='성');handPanel.open=false;render();clearTimeout(timer);});
        await page.waitForTimeout(300);
        const land=await check('land');
        if(!(await layout(page)).controls.length)land.push('no controls in the land phase');
        issues.push(...land);
        await setHand(size);await page.waitForTimeout(200);
        // Open the hand: the detail of the first card shows up and its actions are on top.
        await page.locator('#handPeek .peek-card').first().tap({force:true}).catch(()=>{});await page.waitForTimeout(300);
        const detail=await page.evaluate(()=>{const b=[...document.querySelectorAll('#detail .hand-actions button')].map(n=>{const r=n.getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,Math.min(r.top+r.height/2,innerHeight-2));return {t:n.textContent,hit:!!top&&(n.contains(top)||top===n),on:r.top>=0&&r.bottom<=innerHeight+1};});return {name:document.querySelector('#detail strong')?.textContent,b};});
        if(!detail.name)issues.push('card detail did not open');
        detail.b.filter(b=>!b.hit||!b.on).forEach(b=>issues.push('detail action hidden '+b.t));
        if(shots)await page.screenshot({path:path.join(shots,(label+' detail').replace(/\W+/g,'-')+'.png')});
        if(turn){
          await page.setViewportSize({width:turn[0],height:turn[1]});await page.waitForTimeout(500);
          await setHand(size);await page.waitForTimeout(300);
          issues.push(...(await check('turned '+turn.join('x'))).map(p=>'turned: '+p));
        }
        if(errors.length)issues.push('page errors '+errors.join(' | '));
        report.push({label,detail,totals,issues});
        if(issues.length){console.log(label,'ISSUES',issues.join('; '));process.exitCode=1;}
        await page.close();
      }
    }
  }finally{await browser.close();}
  if(shots)fs.writeFileSync(path.join(shots,'report.json'),JSON.stringify(report,null,1));
  console.log(process.exitCode?'Screens: problems found':'Screens OK');
})().catch(e=>{console.error(e);process.exit(1);});
