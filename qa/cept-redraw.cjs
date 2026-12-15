// A redraw that keeps the tiles whose facts did not change must leave the same board, seats and status line as one
// drawn from nothing. A match is replayed with a person's seat and a computer's, with lands looked at on the way.
const assert=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path'),{chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
(async()=>{
  const rooms=fs.mkdtempSync(path.join(os.tmpdir(),'cept-redraw-')),server=createServer(rooms);
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const books=JSON.parse(fs.readFileSync(path.join(__dirname,'../dist/cept-new-books.json'),'utf8'));
    for(const [edition,stage] of [['ps2',4],['saga',2],['3ds',12]]){
      const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{for(let l=0;l<4;l++)localStorage.setItem('cept-new-clear-'+l,'13');});
      await page.goto('http://127.0.0.1:'+server.address().port+'/cept.html?mode=new&edition='+edition+'&stage='+stage+'&level=1&loan=1&run=aaaa&book='+books.find(b=>b.versions[edition]).id);
      await page.locator('#map .tile').first().waitFor();
      const result=await page.evaluate(async()=>{
        clearTimeout(timer);
        const game=structuredClone(s),plain=node=>{const c=node.cloneNode(true);[c,...c.querySelectorAll("*")].forEach(e=>[...e.attributes].sort((x,y)=>x.name<y.name?-1:1).forEach(x=>{e.removeAttribute(x.name);e.setAttribute(x.name,x.value);}));return c.outerHTML.replace(/ ?hz\d+\b/g,'').replace(/ class=""/g,'');};
        const shown=()=>[...document.querySelectorAll('#map>.tile'),...$('seats').children,...$('center').children].map(plain);
        game.players.forEach(p=>p.ai=true);game.newVoyage.seed=7;
        const out={steps:0,kept:0,tiles:0,different:[]};
        // Only cash changes. The same reachable land must gain then lose its warning.
        const trial=structuredClone(game);
        trial.phase='roll';trial.players[trial.turn].ai=false;
        const reach=NewGuide.reach(trial,C);
        const pick=trial.tiles.findIndex((t,n)=>reach.has(n)&&C.territoryType(t.type));
        if(pick>=0){
          const other=trial.players.findIndex((_,j)=>!C.allied(trial,trial.turn,j));
          const id=C.cards.findIndex(c=>c&&C.combo.key(c)==='fighter');
          Object.assign(trial.tiles[pick],{type:2,owner:other,level:1,unit:{id,hp:C.cards[id].hp}});
          s=trial;
          const fee=C.owedToll(s,s.tiles[pick],s.turn);
          if(fee>0){
            out.warning=[fee,fee-1,fee].map(cash=>{
              s.players[s.turn].cash=cash;render();clearTimeout(timer);
              return !!document.querySelectorAll('#map>.tile')[pick].querySelector('.step-mark.over-budget');
            });
          }
        }
        for(let i=0;i<150&&game.phase!=='over';i++){
          C.play(game,C.ai(game));game.mapEffect=null;game.lastMove=null;
          if(i<15)continue;
          s=structuredClone(game);s.players[0].ai=false;handPanel.open=false;
          inspect=i%3?-1:i*5%s.tiles.length;
          const before=[...document.querySelectorAll('#map>.tile')];
          render();clearTimeout(timer);
          if(s.battle)continue;
          const now=[...document.querySelectorAll('#map>.tile')];
          out.steps++;out.tiles+=now.length;out.kept+=now.filter((node,n)=>node===before[n]).length;
          const kept=shown();
          $('map').replaceChildren();$('seats').replaceChildren();$('center').replaceChildren();
          render();clearTimeout(timer);
          shown().forEach((text,k)=>{if(text!==kept[k])out.different.push([i,k,kept[k],text]);});
          if(i%10===0)await new Promise(requestAnimationFrame);
        }
        // Something else marking a tile is noticed, and what a touch does is as of the latest redraw.
        const tile=document.querySelector('#map>.tile');tile.classList.add('left-behind');render();clearTimeout(timer);
        out.cleaned=!document.querySelector('#map>.left-behind');
        inspect=-1;render();clearTimeout(timer);document.querySelectorAll('#map>.tile')[3].click();clearTimeout(timer);out.inspected=inspect;
        return out;
      });
      assert.deepEqual(result.warning,[false,true,false],edition+' toll warning');
      assert.deepEqual(result.different.slice(0,1),[],edition);
      assert(result.steps>40,edition+' steps '+result.steps);
      assert(result.kept/result.tiles>.5,edition+' kept '+result.kept+'/'+result.tiles);
      assert(result.cleaned,edition+' a mark left on a tile');
      assert.deepEqual(errors,[]);
      console.log(edition,result.steps+' redraws',Math.round(100*result.kept/result.tiles)+'% of tiles kept',result.inspected);
      await page.close();
    }
    console.log('redraws match a board drawn from nothing');
  }finally{await browser.close();server.close();fs.rmSync(rooms,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
