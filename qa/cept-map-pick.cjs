// Land commands and spell targets are chosen on the map: what can be picked is marked there, a tap shows what
// will happen, and one more confirms it.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const [width,height] of [[390,844],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.clock.install();
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();
      await page.clock.fastForward(3000);
      // The cepter stands on the castle, from where every land of its own can be commanded.
      const setup=await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);document.querySelectorAll('.match-intro,.turn-cue,.draw-show').forEach(n=>n.remove());
        const p=s.players[0],lands=s.tiles.flatMap((t,i)=>typeof t.type==='number'?[i]:[]);
        const beasts=C.cards.flatMap((c,i)=>c&&!c.unlisted&&!c.catalogOnly&&c.kind==='creature'&&!c.stationary&&!c.ban?.length?[i]:[]);
        lands.slice(0,6).forEach((n,k)=>Object.assign(s.tiles[n],{owner:k<4?0:1,level:1,unit:{id:beasts[k],hp:C.cards[beasts[k]].hp}}));
        p.pos=s.tiles.findIndex(t=>t.type==='성');p.cash=5000;
        // A creature in hand, so the land can also be exchanged; a random opening hand may have none.
        p.hand=[beasts[6],...p.hand.filter(id=>C.cards[id].kind!=='creature')].slice(0,6);s.turn=0;s.phase='land';s.die=3;pending=false;inspect=-1;render();setActionMenu(false);
        const root=document.getElementById('map'),marked=[...root.children].flatMap((n,i)=>n.classList.contains('commandable')?[i]:[]);
        const moving=C.choices(s).filter(a=>a[0]==='transfer');
        return {mine:lands.slice(0,4),marked,plates:root.querySelectorAll('.command-mark').length,from:moving[0]?.[1],to:moving[0]?.[2],picking:root.classList.contains('picking')};
      });
      // Every land that can take a command is marked, and no other.
      assert.deepEqual(setup.marked,setup.mine);assert.equal(setup.plates,4);assert.equal(setup.picking,false);
      // A tap on one lists its own commands with what they cost.
      const land=setup.mine.find(n=>n!==setup.from)??setup.mine[0];
      await page.evaluate(n=>document.getElementById('map').children[n].click(),land);
      const commands=await page.evaluate(()=>[...document.querySelectorAll('#center .land-commands button')].map(b=>[b.dataset.command,b.querySelector('small')?.textContent||'']));
      assert.deepEqual(commands.map(c=>c[0]).filter(k=>k!=='transfer'),['level','element','exchange']);
      assert.match(commands[0][1],/^Lv\.2 · \d+G부터$/);assert.match(commands.find(c=>c[0]==='element')[1],/^\d+G$/);
      // Level up opens the choices for that land alone, and choosing one raises it.
      await page.locator('#center .land-commands [data-command=level]').tap();
      const picker=await page.evaluate(n=>({open:document.querySelector('#turnPicker')?.open??!!document.querySelector('.turn-picker'),
        labels:[...document.querySelectorAll('.turn-picker-action,.turn-picker-card')].map(b=>b.textContent)}),land);
      assert.ok(picker.labels.length>=1&&picker.labels.every(text=>text.includes((land+1)+'번 → Lv.')),JSON.stringify(picker));
      await page.evaluate(n=>{document.querySelector('dialog[open]')?.close();act(C.choices(s).find(a=>a[0]==='level'&&a[1]===n&&a[2]===2));},land);
      await page.clock.fastForward(3000);
      assert.equal(await page.evaluate(n=>s.tiles[n].level,land),2);
      // A creature's move is aimed on the map: its land is the source, and where it can go is marked.
      if(setup.from!=null){
        await page.evaluate(()=>{cancelMapEffect();clearTimeout(timer);s.turn=0;s.phase='land';pending=false;inspect=-1;render();setActionMenu(false);});
        await page.evaluate(n=>document.getElementById('map').children[n].click(),setup.from);
        const aim=await page.evaluate(()=>{const root=document.getElementById('map');return {source:moveSource,picking:root.classList.contains('picking'),
          marked:[...root.children].flatMap((n,i)=>n.classList.contains('move-target')?[i]:[]),banner:document.querySelector('.pick-banner').textContent,hidden:document.querySelector('.pick-banner').hidden};});
        assert.equal(aim.source,setup.from);assert.ok(aim.picking);assert.ok(aim.marked.includes(setup.to));assert.equal(aim.hidden,false);
        assert.match(aim.banner,new RegExp('^'+(setup.from+1)+'번 크리처 · 빛나는 칸 '+aim.marked.length+'곳 중 옮길 곳을 누르세요'));
        await page.evaluate(n=>document.getElementById('map').children[n].click(),setup.to);
        const confirm=page.locator('#center button.primary');
        assert.match(await confirm.innerText(),new RegExp('^'+(setup.from+1)+'번 → '+(setup.to+1)+'번 이동( 침략)? 확정$'));
        const moved=await page.evaluate(n=>s.tiles[n].unit.id,setup.from);
        await confirm.tap();await page.clock.fastForward(4000);
        const after=await page.evaluate(([from,to])=>({left:!s.tiles[from].unit,arrived:s.tiles[to].unit?.id,battle:!!s.battle,source:moveSource}),[setup.from,setup.to]);
        assert.ok(after.left||after.battle,JSON.stringify(after));if(!after.battle)assert.equal(after.arrived,moved);
      }
      // A spell that needs a land: the list stays folded, a line says what to do, and the lands are marked on a dimmed board.
      const cast=await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);delete s.battle;
        const p=s.players[0],id=C.cards.findIndex(c=>c&&!c.unlisted&&C.combo.key(c)==='magicbolt');
        s.turn=0;s.phase='spell';p.hand=[id];p.cash=5000;pending=false;inspect=-1;render();
        act(C.choices(s).find(a=>a[0]==='cast'));
        return C.cards[id].name;
      });
      await page.clock.fastForward(4000);
      const target=await page.evaluate(()=>{
        const root=document.getElementById('map'),banner=document.querySelector('.pick-banner');
        return {phase:s.phase,menu:actionToggle.getAttribute('aria-expanded'),banner:banner.hidden?null:banner.querySelector('span').textContent,picking:root.classList.contains('picking'),
          lands:C.choices(s).filter(a=>a[0]==='targetLand').map(a=>a[1]),marked:[...root.children].flatMap((n,i)=>n.classList.contains('targetable')&&n.querySelector('.pick-mark')?[i]:[]),
          plates:root.querySelectorAll('.tile.commandable').length,tray:handPanel.open};
      });
      assert.equal(target.phase,'spellTarget');assert.equal(target.menu,'false');assert.equal(target.tray,false);assert.ok(target.picking);
      assert.ok(target.lands.length>0);assert.deepEqual(target.marked,target.lands.slice().sort((a,b)=>a-b));assert.equal(target.plates,0);
      assert.equal(target.banner,cast+' · 빛나는 칸 '+target.lands.length+'곳 중 대상을 누르세요');
      // The marker stays inside the view's reach: it is a small arrow above the tile, not a plate over the board.
      const markSize=await page.evaluate(()=>{const b=document.querySelector('#map .pick-mark').getBoundingClientRect();return [b.width,b.height];});
      assert.ok(markSize[0]>6&&markSize[0]<60&&markSize[1]>4&&markSize[1]<60,String(markSize));
      // The list is one tap away, and a tap on a marked land shows the result before it is confirmed.
      await page.locator('.pick-banner [data-pick=list]').tap();
      assert.equal(await page.evaluate(()=>actionToggle.getAttribute('aria-expanded')),'true');
      await page.evaluate(()=>setActionMenu(false));
      const aimed=target.lands[0],before=await page.evaluate(n=>s.tiles[n].unit.hp,aimed);
      await page.evaluate(n=>document.getElementById('map').children[n].click(),aimed);
      assert.match(await page.locator('#center button.primary').innerText(),new RegExp('^'+(aimed+1)+'번 · .+ 확정$'));
      await page.locator('#center button.primary').tap();await page.clock.fastForward(4000);
      const struck=await page.evaluate(n=>({hp:s.tiles[n].unit?.hp??0,phase:s.phase,picking:document.getElementById('map').classList.contains('picking'),banner:document.querySelector('.pick-banner').hidden}),aimed);
      assert.ok(struck.hp<before);assert.notEqual(struck.phase,'spellTarget');assert.equal(struck.picking,false);assert.equal(struck.banner,true);
      assert.deepEqual(errors,[]);
      console.log(width+'x'+height+': lands that take a command are marked and list their commands; a move and a spell are aimed on the map and confirmed');
      await page.close();
    }
    console.log('Map picking OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
