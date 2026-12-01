// The style sheets' :has questions are answered by classes (cept-has.js) so a phone does not re-ask them on every
// change. Every :has rule is rewritten, every class says what :has would, and the table looks the same with and
// without the rewrite, in both orientations, from the setup screen through a battle.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
// The sheets must come from a web address (a file page keeps its sheets closed to scripts), so the game is served
// here unless an address is given.
const serve=()=>new Promise(ok=>{const root=path.resolve(__dirname,'../dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
  const server=http.createServer((q,r)=>{const file=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!file.startsWith(root)){r.writeHead(403);r.end();return;}
    fs.readFile(file,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});r.end(d);});});
  server.listen(0,'127.0.0.1',()=>ok(server));});
let url=process.env.CEPT_URL;
const props=['display','visibility','opacity','width','height','top','left','transform','font-size','grid-template-columns','flex-direction','max-height','padding-top','z-index','pointer-events'];

(async()=>{
  const server=url?null:await serve();if(server)url='http://127.0.0.1:'+server.address().port+'/cept.html';
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [width,height] of [[390,844],[844,390]]){
      const label=width+'x'+height,looks={};
      for(const rewrite of [true,false]){
        const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
        const errors=[];page.on('pageerror',e=>errors.push(e.message));
        if(!rewrite)await page.route('**/cept-has.js',r=>r.fulfill({body:'',contentType:'text/javascript'}));
        await page.addInitScript(()=>{let seed=7;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);});
        await page.goto(url);
        const seen=looks[rewrite]={};
        const take=async state=>{
          await page.waitForTimeout(400);
          if(rewrite){
            const flags=await page.evaluate(()=>{syncHasFlags();let left=0;
              for(const sheet of document.styleSheets){let rules;try{rules=sheet.cssRules;}catch{continue;}const walk=l=>{for(const r of l){if(r.cssRules&&!r.selectorText)walk(r.cssRules);else if(r.selectorText?.includes(':has('))left++;}};walk(rules);}
              const wrong=[];for(const c of hasFlags.conditions)for(const el of document.querySelectorAll(c.cand))if(!!el.querySelector(c.query)!==el.classList.contains(c.cls))wrong.push(c.cand+' '+c.query);
              return {conditions:hasFlags.conditions.length,left,wrong:[...new Set(wrong)]};});
            assert.ok(flags.conditions>=40,label+' the :has questions were found ('+flags.conditions+')');
            assert.equal(flags.left,0,label+' '+state+': no :has rule is left in the sheets');
            assert.deepEqual(flags.wrong,[],label+' '+state+': each class says what :has would');
          }
          seen[state]=await page.evaluate(props=>{const r={};let i=0;
            for(const el of document.querySelectorAll('body *')){if(el.closest('script,svg,.story-bark,.turn-cue,.match-intro,.chain-info,.map-fx-badge,.lap-bonus,.draw-show'))continue;i++;const cs=getComputedStyle(el);
              r[i+':'+el.tagName+(el.id?'#'+el.id:'')+'.'+[...el.classList].filter(c=>!/^hz\d/.test(c)).join('.')]=props.map(p=>cs.getPropertyValue(p)).join('|');}
            return r;},props);
        };
        await take('setup');
        await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(900);
        await page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;document.querySelectorAll('.match-intro,.turn-cue,.draw-show,.story-bark').forEach(n=>n.remove());render();clearTimeout(timer);});
        await take('turn');
        await page.evaluate(()=>{handPanel.open=true;render();clearTimeout(timer);});
        await take('hand list');
        await page.evaluate(()=>{handPanel.open=false;const find=pred=>C.cards.findIndex(c=>c&&!c.unlisted&&pred(c));
          const unit=find(c=>c.kind==='creature'&&c.cost<=60),def=find(c=>c.kind==='creature'&&c.hp>=40),items=C.cards.map((c,i)=>c&&!c.unlisted&&c.kind==='item'?i:-1).filter(i=>i>=0);
          const at=s.tiles.findIndex((t,i)=>i>2&&typeof t.type==='number'&&!t.unit);Object.assign(s.tiles[at],{owner:1,level:1,unit:{id:def,hp:C.cards[def].hp}});
          const p=s.players[0];p.pos=at;p.hand=[unit,items[0],items[3]];p.cash=900;s.turn=0;s.phase='land';s.die=2;render();clearTimeout(timer);});
        await take('land menu');
        await page.evaluate(()=>act(['invade',0]));
        for(let i=0;i<40&&!await page.evaluate(()=>s.phase==='attack'&&!!document.querySelector('#buttons [data-action=bare]'));i++)await page.waitForTimeout(150);
        await page.waitForTimeout(800);
        await take('battle');
        assert.deepEqual(errors,[],label+' no page errors');
        await page.close();
      }
      for(const state of Object.keys(looks[false])){
        const a=looks[true][state],b=looks[false][state],diffs=Object.keys(b).filter(k=>a[k]!==b[k]);
        const only=(x,y)=>Object.keys(x).filter(k=>!(k in y)).map(k=>k.replace(/^\d+:/,''));
        assert.deepEqual(diffs.slice(0,5).map(k=>k+' '+b[k]+' → '+a[k]),[],label+' '+state+': the table looks the same with the classes; only without: '+only(b,a).slice(0,8).join(' ')+'; only with: '+only(a,b).slice(0,8).join(' '));
      }
      console.log(label+': every :has rule answered by a class, and the table looks the same in 5 states');
    }
  }finally{await browser.close();server?.close();}
  console.log(':has classes OK');
})().catch(e=>{console.error(e);process.exit(1);});
