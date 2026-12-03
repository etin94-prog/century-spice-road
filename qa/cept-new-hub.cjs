// NEW 컬드셉트 원정 허브(항해도) 터치·레이아웃 검사.
// 실행: NODE_PATH=… CHROME_BIN=… node qa/cept-new-hub.cjs  (HUB_SHOTS=<폴더>를 주면 화면을 저장한다)
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
const books=require('../dist/cept-new-books.json');
const shots=process.env.HUB_SHOTS;
const viewports=[[390,844],[844,390],[320,568],[740,360]];

// 페이지 안에서 실행되는 측정 함수들.
const measure=()=>{
  const seen=node=>{
    if(!node.getClientRects().length)return false;
    const style=getComputedStyle(node);
    return style.visibility!=='hidden'&&style.display!=='none'&&!node.closest('[inert]');
  };
  const top=document.querySelector('dialog[open]:last-of-type')||[...document.querySelectorAll('dialog[open]')].pop()||document.body;
  const controls=[...top.querySelectorAll('a[href],button,input,summary,[role="button"]')].filter(seen).map(node=>{
    const box=node.getBoundingClientRect(),style=getComputedStyle(node);
    return {name:(node.id?'#'+node.id:node.className||node.tagName)+' '+(node.getAttribute('aria-label')||node.textContent).trim().slice(0,18),w:box.width,h:box.height,touch:style.touchAction};
  });
  const small=[];
  for(const node of top.querySelectorAll('*')){
    if(!seen(node)||![...node.childNodes].some(child=>child.nodeType===3&&child.textContent.trim()))continue;
    const size=parseFloat(getComputedStyle(node).fontSize);
    if(size<12)small.push((node.id||node.className||node.tagName)+' '+size);
  }
  const numbers=['#progress','.isle-num','.isle-stars','#terrain','#stats','#record','.contract-reward','#stamps','#fieldStats','.deck-why','#finderStatus']
    .flatMap(selector=>[...top.querySelectorAll(selector)].filter(seen).map(node=>[selector,parseFloat(getComputedStyle(node).fontSize)])).filter(([,size])=>size<13);
  return {controls,small,numbers,selects:document.querySelectorAll('select').length,
    pageWide:document.documentElement.scrollWidth,pageTall:document.documentElement.scrollHeight,bodyTall:document.body.scrollHeight,width:innerWidth,height:innerHeight,scrollY};
};
const islands=()=>{
  const map=document.getElementById('voyageMap'),area=map.getBoundingClientRect();
  const boxes=[...document.querySelectorAll('.isle')].map(node=>{const b=node.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom};});
  const overlaps=[];
  boxes.forEach((a,i)=>boxes.forEach((b,j)=>{if(j>i&&a.l<b.r-.5&&b.l<a.r-.5&&a.t<b.b-.5&&b.t<a.b-.5)overlaps.push((i+1)+'×'+(j+1));}));
  const flag=document.querySelector('.is-next .isle-flag')?.getBoundingClientRect();
  return {count:boxes.length,overlaps,area:{l:area.left,t:area.top,r:area.right,b:area.bottom},
    outside:boxes.flatMap((b,i)=>b.l<area.left-.5||b.t<area.top-.5||b.r>area.right+.5||b.b>area.bottom+.5||b.b>innerHeight+.5||b.r>innerWidth+.5?[i+1]:[]),
    flagInside:!flag||(flag.top>=area.top-.5&&flag.left>=area.left-.5&&flag.right<=area.right+.5),
    mapScrolls:map.scrollHeight>map.clientHeight+1||map.scrollWidth>map.clientWidth+1};
};
function checkSurface(label,m){
  assert.equal(m.selects,0,label+': native <select> 없음');
  assert(m.pageWide<=m.width+1,label+': 가로 넘침 '+m.pageWide+'>'+m.width);
  assert(m.pageTall<=m.height+1&&m.bodyTall<=m.height+1&&m.scrollY===0,label+': 페이지 세로 스크롤 '+m.pageTall+'/'+m.bodyTall+'>'+m.height);
  const tiny=m.controls.filter(c=>c.w<43.5||c.h<43.5);
  assert.deepEqual(tiny,[],label+': 44px 미만 조작 요소');
  assert.deepEqual(m.controls.filter(c=>c.touch!=='manipulation'),[],label+': touch-action');
  assert.deepEqual(m.small,[],label+': 12px 미만 글자');
  assert.deepEqual(m.numbers,[],label+': 13px 미만 숫자');
}
const ready=page=>page.waitForFunction(()=>window.NewHub?.state.ready);
// 시트가 올라오는 애니메이션이 끝난 뒤에 위치를 잰다.
const settle=page=>page.evaluate(()=>Promise.all([...document.querySelectorAll('dialog[open]')].flatMap(dialog=>dialog.getAnimations()).map(animation=>animation.finished)).then(()=>null));
const launched=url=>{
  const u=new URL(url);
  assert.equal(u.pathname,'/cept.html');assert.equal(u.searchParams.get('mode'),'new');
  for(const key of ['edition','stage','level','book','run'])assert(u.searchParams.get(key),'출전 주소에 '+key);
  assert.match(u.searchParams.get('run'),/^[0-9a-f]{32}$/);
  return u.searchParams;
};

(async()=>{
  const server=createServer(process.env.TEMP||process.env.TMPDIR||'/tmp');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const root='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const shoot=(page,name)=>shots?page.screenshot({path:path.join(shots,name+'.png')}):null;
  try{
    for(const [width,height] of viewports){
      const tag=width+'x'+height,pass=text=>console.log('PASS',tag,text);
      const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
      const page=await context.newPage();
      const errors=[];page.on('pageerror',error=>{if(page.url().includes('cept-new.html'))errors.push(error.message);});
      // 어려움 난이도에 3장까지 진행한 기록을 심어 둔다.
      await page.goto(root+'/cept-new.html');
      await page.evaluate(()=>{localStorage.clear();localStorage.setItem('cept-new-clear-2','3');localStorage.setItem('cept-new-stamps-2-1',JSON.stringify(['개척','항해']));localStorage.setItem('cept-new-stamps-2-0','{broken');localStorage.setItem('cept-new-seals-2-0','[oops');});
      await page.reload();await ready(page);

      // 1. 한 화면 지도
      let m=await page.evaluate(measure),map=await page.evaluate(islands);
      checkSurface('지도',m);
      assert.equal(map.count,14);assert.deepEqual(map.outside,[],'스크롤 없이 닿는 섬');assert.deepEqual(map.overlaps,[],'섬끼리 겹침');
      assert(!map.mapScrolls,'지도 영역도 스크롤 없이 맞음');assert(map.flagInside,'다음 항로 표시가 지도 안');
      assert.equal(await page.locator('#levels button').count(),4);
      assert.match(await page.locator('#progress').textContent(),/^중간 · 0 \/ 14장 완료$/);
      assert.equal(await page.locator('#resume').isVisible(),false);
      pass('지도 한 화면 · 섬 14개 · select 0개 · 44px · 12px · 가로 넘침 없음');
      if(shots&&(width===390||width===844))await shoot(page,'map-'+tag+'-fresh');

      // 2. 잠긴 섬은 이유를 말한다
      await page.locator('.isle[data-stage="5"]').tap();
      assert.match(await page.locator('#status').innerText(),/^6장은 잠겨 있습니다 · 중간 1장 「꺼진 등대」부터 차례로 승리하세요$/);
      assert.equal(await page.locator('#sheet').evaluate(d=>d.open),false);
      assert.match(await page.locator('.isle[data-stage="5"]').getAttribute('aria-label'),/^6장 잿빛 관문 · 잠김 · 전술 인장 0\/3$/);
      await page.locator('.isle[data-stage="1"]').tap();
      assert.match(await page.locator('#status').innerText(),/^2장은 잠겨 있습니다 · 중간 1장 「꺼진 등대」에서 승리하면 열립니다$/);
      map=await page.evaluate(islands);assert.deepEqual(map.outside,[],'안내가 떠도 섬이 밀려나지 않음');assert.deepEqual(map.overlaps,[]);assert(!map.mapScrolls);
      pass('잠긴 섬 안내');

      // 3. 난이도 버튼이 진행도와 잠금을 바꾼다
      assert.equal(await page.locator('.isle.is-locked').count(),13);
      await page.getByRole('button',{name:'어려움',exact:true}).tap();
      assert.match(await page.locator('#progress').textContent(),/^어려움 · 3 \/ 14장 완료$/);
      assert.equal(await page.locator('.isle.is-locked').count(),10);assert.equal(await page.locator('.isle.is-cleared').count(),3);
      assert.equal(await page.locator('.isle.is-next').getAttribute('data-stage'),'3');
      assert.equal(await page.locator('.isle[data-stage="1"] .star.on').count(),2);
      assert.match(await page.locator('.isle[data-stage="1"]').getAttribute('aria-label'),/^2장 밀물의 봉인 · 완료 · 전술 인장 2\/3$/);
      assert.equal(await page.locator('.isle[data-stage="0"] .star.on').count(),0,'깨진 저장값은 0으로');
      map=await page.evaluate(islands);assert.deepEqual(map.outside,[]);assert(map.flagInside);
      if(shots&&(width===390||width===844))await shoot(page,'map-'+tag);
      await page.locator('.isle[data-stage="0"]').tap();
      assert.match(await page.locator('#record').innerText(),/^승리 덱 0종/,'깨진 인장 저장값에도 열림');
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cept-new-hub')).level),2);
      await page.getByRole('button',{name:'중간',exact:true}).tap();
      assert.match(await page.locator('#progress').textContent(),/^중간 · 0 \/ 14장 완료$/);
      assert.equal(await page.locator('.isle.is-locked').count(),13);
      pass('난이도 전환 · 진행도 · 잠금 · 별');

      // 4. 섬 → 출전 카드
      const first=page.locator('.isle[data-stage="0"]');
      await first.tap();await settle(page);
      assert(await page.locator('#sheet').evaluate(d=>d.open&&d.matches(':modal')));
      await page.waitForFunction(()=>document.getElementById('sheet').contains(document.activeElement)); // 초점이 시트 안으로
      assert.equal(await page.locator('#picks .deck[data-kind="rec"]').count(),3);
      assert.equal(await page.locator('#picks .deck[aria-pressed="true"]').count(),1);
      assert.equal(await page.locator('#picks .deck').first().getAttribute('aria-pressed'),'true','첫 추천이 미리 선택됨');
      const button=await page.locator('#launch').boundingBox();
      assert(await page.locator('#launch').isEnabled());
      assert(button.height>=48&&button.y>=0&&button.y+button.height<=height+.5&&button.x>=0&&button.x+button.width<=width+.5,'출전 버튼이 화면 안: '+JSON.stringify(button));
      assert.equal(await page.locator('#launch').evaluate(node=>{const b=node.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return hit===node;}),true,'출전 버튼이 가려지지 않음');
      m=await page.evaluate(measure);checkSurface('출전 카드',m);
      assert.match(await page.locator('#sheetKicker').innerText(),/^출전 카드 · 1장 · 중간$/);
      assert.match(await page.locator('#terrain').innerText(),/^지도 · .+ · 목표 3000G 달성 후 .+ · 불 \d+ \/ 물 \d+ \/ 땅 \d+ \/ 바람 \d+$/);
      assert.match(await page.locator('#contract').innerText(),/이번 의뢰 · 첫 거점[\s\S]*영지 2곳 점유[\s\S]*달성 시 \+120G/);
      assert.match(await page.locator('#enemy').innerText(),/^상대 전략 · .+ · 출전 지원금 (내 덱 \+\d+G|상대당 \+\d+G|없음)$/);
      assert.match(await page.locator('#stats').innerText(),/ 규칙 · 크리처 \d+ \/ 장비 \d+ \/ 주문 \d+ · /);
      assert.match(await page.locator('#picks .deck').first().innerText(),/초반 선점[\s\S]*저비용 즉시 소환 \d+장( · 선점 \d+\/\d+경기)?/);
      for(const id of ['sheetBody','finderBody'])assert.equal(await page.locator('#'+id).evaluate(node=>getComputedStyle(node).overscrollBehaviorY),'contain');
      assert(await page.locator('#chart').evaluate(canvas=>{const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;for(let i=3;i<data.length;i+=4)if(data[i])return true;return false;}),'항로도가 그려짐');
      const study=page.getByText('모의전에서 관찰된 운용',{exact:true});
      await study.tap();assert.match(await page.locator('#fieldStats').innerText(),/8장 동자금 1대1 \d+회 중 \d+승 · 선점 \d+회/);
      const cards=page.getByText('덱 카드 구성 보기',{exact:true});
      await cards.tap();assert(await page.locator('#handbook li').count()>5);
      m=await page.evaluate(measure);checkSurface('출전 카드(펼침)',m);
      const still=await page.locator('#launch').boundingBox();assert(still.y+still.height<=height+.5,'내용을 펼쳐도 출전 버튼 고정');
      if(shots&&(width===390||width===844))await shoot(page,'sheet-'+tag+'-open-details');
      await cards.tap();await study.tap();
      await page.locator('#sheetBody').evaluate(node=>{node.scrollTop=0;});await page.locator('#sheetDecks').evaluate(node=>{node.scrollTop=0;});
      if(shots&&(width===390||width===844))await shoot(page,'sheet-'+tag);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#sheet').evaluate(d=>d.open),false);
      await page.waitForFunction(()=>document.activeElement?.dataset.stage==='0'&&!history.state?.sheet); // 닫으면 초점이 섬으로 (close 이벤트 뒤)
      await first.tap();await settle(page);
      const sheetTop=(await page.locator('#sheet').boundingBox()).y;
      if(sheetTop>30){await page.touchscreen.tap(width/2,Math.min(12,sheetTop/2));assert.equal(await page.locator('#sheet').evaluate(d=>d.open),false,'배경을 누르면 닫힘');await page.waitForFunction(()=>!history.state?.sheet);await first.tap();}
      await page.locator('#sheetClose').tap();assert.equal(await page.locator('#sheet').evaluate(d=>d.open),false);await page.waitForFunction(()=>!history.state?.sheet);
      pass('출전 카드 · 출전 버튼 화면 안 · 초점 이동/복귀 · Esc/배경/닫기');

      // 5. 다른 덱 찾기
      await first.tap();
      const defaultBook=await page.evaluate(()=>NewHub.state.book);
      await page.locator('#findDeck').tap();
      await settle(page);
      assert(await page.locator('#finder').evaluate(d=>d.open&&d.matches(':modal')));
      assert.equal(await page.locator('#finderChips .edition-chip').count(),9);
      assert.equal(await page.locator('#results .deck').count(),40);
      assert.match(await page.locator('#finderStatus').innerText(),new RegExp('^덱 '+books.length+'개 중 40개 표시 · 보유 덱 \\d+ / '+books.length+' · 열쇠 0개$'));
      m=await page.evaluate(measure);checkSurface('덱 찾기',m);
      if(shots&&(width===390||width===844))await shoot(page,'finder-'+tag);
      await page.locator('#more').tap();assert.equal(await page.locator('#results .deck').count(),80);
      await page.locator('#search').fill('없는덱_0123');
      assert.equal(await page.locator('#results .deck').count(),0);
      assert.match(await page.locator('#finderStatus').innerText(),/조건에 맞는 덱이 없습니다/);
      assert(await page.locator('#launch').isDisabled(),'없는 검색어는 출전을 막음');
      assert.match(await page.locator('#stats').evaluate(node=>node.textContent),/조건에 맞는 덱이 없습니다/);
      await page.locator('#search').fill('');
      assert(await page.locator('#launch').evaluate(node=>!node.disabled));assert.equal(await page.evaluate(()=>NewHub.state.book),defaultBook);
      // 수집: 아직 얻지 못한 덱은 잠겨 있다. 열쇠가 없으면 얻는 길을 알려 주고, 열쇠가 있으면 그 자리에서 연다.
      const lockedId=await page.evaluate(ids=>ids.find(id=>!NewHub.selectable(id)),books.filter(book=>book.id!==defaultBook&&Object.keys(book.versions)[0]==='dc').map(book=>book.id));
      const target=books.find(book=>book.id===lockedId),wanted=target.versions.dc.name;
      await page.locator('#search').fill(wanted.toUpperCase());
      const found=page.locator('#results .deck[data-book="'+target.id+'"]');
      await found.waitFor();assert((await found.innerText()).includes(wanted));
      assert(await found.evaluate(node=>node.classList.contains('is-locked')&&/잠김/.test(node.getAttribute('aria-label'))),'얻지 못한 덱은 잠김');
      await found.tap();
      assert.match(await page.locator('#keyOffer').innerText(),/잠긴 덱입니다.*열쇠가 없습니다/s);
      assert.equal(await page.locator('#keyOffer button').count(),0);
      assert(await page.locator('#finder').evaluate(d=>d.open),'잠긴 덱은 골라지지 않음');assert.equal(await page.evaluate(()=>NewHub.state.book),defaultBook);
      await page.evaluate(()=>NewVault.addKeys(1));
      await found.tap();
      const open=page.locator('#keyOffer .key-open');await open.waitFor();
      const openBox=await open.boundingBox();assert(openBox.width>=44&&openBox.height>=44);
      await open.tap();
      assert.deepEqual(await page.evaluate(id=>[NewVault.hasDeck(id),NewVault.keys()],target.id),[true,0],'열쇠 한 개로 덱이 열림');
      assert.equal(await page.locator('#finder').evaluate(d=>d.open),false);
      assert.equal(await page.evaluate(()=>NewHub.state.book),target.id);
      assert.equal(await page.locator('#chosenLine').innerText(),'드림캐스트 · '+wanted);
      assert.equal(await page.locator('#picks .deck[data-kind="own"][aria-pressed="true"]').count(),1);
      await page.waitForFunction(()=>document.activeElement?.dataset.kind==='own'); // 고른 덱으로 초점 (close 이벤트 뒤)
      // 판본 칩: 드림캐스트 규칙만
      await page.locator('#editionChips .edition-chip[data-edition="saturn"]').tap();
      assert.equal(await page.locator('#editionChips .edition-chip[aria-pressed="true"]').getAttribute('data-edition'),'saturn');
      assert.equal(await page.evaluate(()=>NewHub.state.edition),'saturn');
      assert.deepEqual(await page.locator('#picks .deck').evaluateAll(nodes=>[...new Set(nodes.map(node=>node.dataset.edition))]),['saturn']);
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cept-new-hub')).origin),'saturn');
      await page.locator('#editionChips .edition-chip[data-edition=""]').tap();
      m=await page.evaluate(measure);checkSurface('출전 카드(덱 선택 뒤)',m);
      pass('덱 검색 · 더 보기 · 없는 검색어 잠금 · 판본 칩');

      // 6. 출전
      await page.locator('#picks .deck[data-kind="rec"]').nth(1).tap();
      const second=await page.evaluate(()=>NewHub.state);
      await Promise.all([page.waitForURL(/cept\.html\?mode=new/),page.locator('#launch').tap()]);
      const sent=launched(page.url());
      assert.equal(sent.get('stage'),'0');assert.equal(sent.get('level'),'1');assert.equal(sent.get('book'),second.book);assert.equal(sent.get('edition'),second.edition);
      pass('출전 주소 '+page.url().replace(root,''));

      // 7. 돌아온 플레이어: 섬 → 출전, 두 번의 터치
      await page.goto(root+'/cept-new.html');await ready(page);
      assert.match(await page.locator('#progress').textContent(),/^중간 · /,'지난 난이도 기억');
      await page.locator('.isle.is-next').tap();
      assert.match(await page.locator('#picks .deck[aria-pressed="true"]').innerText(),/지난번 덱/);
      await Promise.all([page.waitForURL(/cept\.html\?mode=new/),page.locator('#launch').tap()]);
      const again=launched(page.url());
      assert.equal(again.get('book'),second.book);assert.equal(again.get('edition'),second.edition);assert.notEqual(again.get('run'),sent.get('run'));
      pass('두 번의 터치로 재출전');

      // 8. 대국에서 돌아오는 주소
      await page.goto(root+'/cept-new.html?level=2&stage=2&origin=dc&alternatives='+second.book);await ready(page);
      await page.locator('#picks .deck').first().waitFor();
      assert(await page.locator('#sheet').evaluate(d=>d.open));
      assert.match(await page.locator('#sheetKicker').innerText(),/^출전 카드 · 3장 · 어려움$/);
      const recs=await page.locator('#picks .deck').evaluateAll(nodes=>nodes.map(node=>({...node.dataset,pressed:node.getAttribute('aria-pressed')})));
      assert.equal(recs.length,3);assert(recs.every(rec=>rec.kind==='rec'&&rec.edition==='dc'));
      assert.equal(await page.locator('#editionChips .edition-chip[aria-pressed="true"]').getAttribute('data-edition'),'dc');
      await page.waitForFunction(()=>document.activeElement===document.querySelector('#picks .deck')); // 첫 추천에 초점
      assert.equal(recs[0].pressed,'true');
      await page.goto(root+'/cept-new.html?level=1&stage=0&origin='+second.edition+'&alternatives='+second.book);await ready(page);
      await page.locator('#picks .deck').first().waitFor();
      const others=await page.locator('#picks .deck').evaluateAll(nodes=>nodes.map(node=>node.dataset.book));
      assert.equal(others.length,3);assert(!others.includes(second.book),'재도전 추천에서 직전 덱 제외');
      assert(await page.locator('#launch').isEnabled());
      await page.goto(root+'/cept-new.html?level=1&stage=9');await ready(page);
      assert.equal(await page.locator('#sheet').evaluate(d=>d.open),false);assert.match(await page.locator('#status').innerText(),/^10장은 잠겨 있습니다 · 중간 /);
      pass('?stage · ?alternatives · ?origin · ?level');

      // 9. 이어하기 링크
      await page.evaluate(()=>{localStorage.setItem('cept-new-last','ps2');localStorage.setItem('cept-new-match-ps2',JSON.stringify({newVoyage:{stage:0,level:1},mapId:'new-1',phase:'roll'}));});
      await page.goto(root+'/cept-new.html');await ready(page);
      assert(await page.locator('#resume').isVisible());assert.match(await page.locator('#resume').getAttribute('href'),/^cept\.html\?mode=new&edition=ps2&resume=1$/);
      await page.locator('.isle.is-next').tap();await settle(page);
      const again2=await page.locator('#launch').boundingBox();assert(again2.y+again2.height<=height+.5);
      await page.keyboard.press('Escape');
      const link=await page.locator('#resume').boundingBox();assert(link.y+link.height<=height&&link.x+link.width<=width+.5&&link.height>=44);
      m=await page.evaluate(measure);checkSurface('이어하기가 있는 지도',m);
      map=await page.evaluate(islands);assert.deepEqual(map.outside,[]);assert.deepEqual(map.overlaps,[]);assert(!map.mapScrolls);
      await page.evaluate(()=>{for(const name of Object.keys(localStorage))if(name.startsWith('cept-new-match-'))localStorage.removeItem(name);localStorage.setItem('cept-new-match-ps2','{not json');});
      const reopened=await context.newPage();
      reopened.on('pageerror',error=>errors.push(error.message));
      await reopened.goto(root+'/cept-new.html');await ready(reopened);
      assert.equal(await reopened.locator('#resume').isVisible(),false,'깨진 저장값은 무시');
      pass('대국 이어하기');
      assert.deepEqual(errors,[]);
      await context.close();

      // 10. 모션 줄이기
      const calm=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const quiet=await calm.newPage();
      await quiet.goto(root+'/cept-new.html');await ready(quiet);
      await quiet.locator('.isle[data-stage="3"]').tap();
      await quiet.locator('.isle[data-stage="0"]').tap();
      assert.equal(await quiet.evaluate(()=>document.getAnimations().length),0);
      assert.equal(await quiet.evaluate(()=>[...document.querySelectorAll('*')].filter(node=>getComputedStyle(node).animationName!=='none'||getComputedStyle(node,'::after').animationName!=='none').length),0);
      await calm.close();
      const lively=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true});
      const moving=await lively.newPage();
      await moving.goto(root+'/cept-new.html');await ready(moving);
      assert(await moving.evaluate(()=>document.getAnimations().length)>0,'기본 설정에서는 다음 항로 표시가 움직임');
      await lively.close();
      pass('prefers-reduced-motion');
    }
    console.log('PASS cept-new-hub · '+viewports.length+'개 화면');
  }finally{await browser.close();server.closeAllConnections?.();server.close();}
})().catch(error=>{console.error('FAIL',error);process.exitCode=1});
