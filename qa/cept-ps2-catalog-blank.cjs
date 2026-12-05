// PS2 book editor as in the original catalog: with a story collection, a card not yet won is a blank
// numbered slot ("???"), cannot be searched by name, opened or put in a book; owned cards show normally
// and offer no more copies than owned. node qa/serve.cjs & node qa/cept-ps2-catalog-blank.cjs
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8088/';

(async()=>{
  const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'chromium',executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(new URL('cept.html',base).href);
    await page.waitForFunction(()=>typeof ps2Profile==='object'&&ps2Profile?.starterSaved&&typeof filterBook==='function',null,{timeout:20000});
    const result=await page.evaluate(()=>{
      const key=c=>C.combo.key(c),dragon=C.cards.findIndex(c=>!c.unlisted&&key(c)==='dragon');
      // Make sure Dragon is not owned and one starter card is owned once.
      const ownedKey=Object.keys(ps2Profile.cards).find(k=>ps2Profile.cards[k]===1)||Object.keys(ps2Profile.cards)[0];
      delete ps2Profile.cards.dragon;ps2Profile.extra=(ps2Profile.extra||[]).filter(k=>k!=='dragon');
      const owned=C.cards.findIndex(c=>!c.unlisted&&key(c)===ownedKey);
      const rowsText=()=>[...document.querySelectorAll('#bookRows .catalog-entry')].map(r=>r.textContent);
      $('cardScope').value='original';$('cardKind').value='';$('cardSearch').value='';
      const pageOf=id=>{const listed=C.cards.map((c,i)=>i).filter(i=>!C.cards[i].unlisted&&C.cards[i].catalog);return Math.floor(listed.indexOf(id)/24);};
      filterBook(pageOf(dragon));
      const locked=[...document.querySelectorAll('#bookRows .catalog-locked')];
      const dragonRow=locked.find(r=>r.textContent.includes('No. '+C.cards[dragon].catalog.number+' · 미획득'));
      const out={
        lockedCount:locked.length,
        dragonBlank:!!dragonRow&&!dragonRow.textContent.includes(C.cards[dragon].name)&&dragonRow.textContent.includes('???'),
        dragonSelect:!!dragonRow?.querySelector('select'),
        dragonButton:!!dragonRow?.querySelector('button'),
        results:$('cardResults').textContent,
      };
      // Searching by the name of a card not won finds nothing.
      $('cardSearch').value=C.cards[dragon].name.toLowerCase();filterBook();
      out.searchHidden=!document.querySelector('#bookRows .catalog-locked')&&![...document.querySelectorAll('#bookRows .catalog-name')].some(n=>n.textContent===C.cards[dragon].name);
      // An owned card shows its name and offers at most as many copies as owned.
      $('cardSearch').value=C.cards[owned].name.toLowerCase();filterBook();
      const row=[...document.querySelectorAll('#bookRows .catalog-entry:not(.catalog-locked)')].find(r=>r.textContent.includes(C.cards[owned].name));
      out.ownedShown=!!row;
      out.ownedOptions=row?[...row.querySelector('select').options].filter(o=>!o.disabled).map(o=>+o.value):[];
      out.ownedCount=ps2Profile.cards[ownedKey]+(ps2Profile.extra?.includes(ownedKey)?1:0);
      out.copyLimit=C.copyLimit(C.cards[owned]);
      $('cardSearch').value='';filterBook();
      return out;
    });
    assert.ok(result.lockedCount>0,'blank slots are listed');
    assert.ok(result.dragonBlank,'an unwon card shows its number and ??? instead of its name');
    assert.equal(result.dragonSelect,false,'an unwon card cannot be put in a book');
    assert.equal(result.dragonButton,false,'an unwon card cannot be opened');
    assert.match(result.results,/도감 \d+\/\d+종 공개/);
    assert.ok(result.searchHidden,'an unwon card is not found by its name');
    assert.ok(result.ownedShown,'an owned card is shown');
    assert.equal(Math.max(...result.ownedOptions),Math.min(result.ownedCount,result.copyLimit),'copies offered up to the owned count');
    assert.deepEqual(errors,[]);
    console.log('PS2 catalog: unwon cards are blank numbered slots, owned cards capped at owned copies ('+result.results+')');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
