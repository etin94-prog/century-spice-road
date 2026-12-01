(()=>{
 const ui=id=>document.getElementById(id),W=NewWorld;
 const names={ps2:'PS2',dc:'드림캐스트',saturn:'새턴',ps1:'PS1',saga:'사가', '3ds':'3DS',revolt:'리볼트',begins:'비긴즈'};
 const elements=['불','물','땅','바람'],colors=['#ea805e','#68bce9','#a0ce83','#ddbf74'];
 let books=[],pool=[],chosen,edition,study={};
 const navigation=new URLSearchParams(location.search);
 function saved(key){try{return localStorage.getItem(key)}catch{return null}}
 function count(){return Math.min(14,Math.max(0,Number(saved('cept-new-clear-'+ui('level').selectedIndex))||0))}
 function chapter(){const n=count();ui('chapter').replaceChildren(...W.titles.map((t,i)=>{const o=new Option((i+1)+'장 · '+t+(i>n?' · 잠김':''),i);o.disabled=i>n;return o;}));ui('chapter').value=Math.min(13,n);ui('progress').textContent=W.difficulties[ui('level').selectedIndex]+' · '+n+' / 14장 완료';}
 function chart(map){
   const ctx=ui('chart').getContext('2d');ctx.clearRect(0,0,340,190);
   const scale=Math.min(295/map.cols,165/map.rows),points=map.position.map(([r,c])=>[170+(c-(map.cols+1)/2)*scale,95+(r-(map.rows+1)/2)*scale]);
   ctx.strokeStyle='#718790';ctx.lineWidth=2;
   map.links.forEach((links,i)=>links.filter(j=>j>i).forEach(j=>{ctx.beginPath();ctx.moveTo(...points[i]);ctx.lineTo(...points[j]);ctx.stroke();}));
   points.forEach(([x,y],i)=>{ctx.fillStyle=colors[map.types[i]]||'#f9eee2';ctx.fillRect(x-5,y-5,10,10);if(!i){ctx.strokeStyle='#ffcf77';ctx.strokeRect(x-8,y-8,16,16);}});
 }
 function show(){
   const i=+ui('chapter').value,level=ui('level').selectedIndex;
   chosen=books.find(b=>b.id===ui('book').value);
   edition=ui('origin').value||Object.keys(chosen?.versions||{ps2:1})[0];
   const map=W.board(i,edition);chart(map);
   ui('terrain').textContent='목표 '+map.storyGoal+'G 달성 후 '+(edition==='revolt'?'게이트 통과':'성으로 귀환')+' · '+elements.map((e,k)=>e+' '+map.types.filter(t=>t===k).length).join(' / ');
   const best=Number(saved('cept-new-best-'+level+'-'+i));
   ui('record').textContent=best?'최단 승리 기록 · '+best+'라운드':'';
   const stamps=JSON.parse(saved('cept-new-stamps-'+level+'-'+i)||'[]');ui('stamps').textContent='전술 인장 '+stamps.length+'/3 · '+(stamps.join(' · ')||'미획득');
   ui('handbook').replaceChildren();ui('recommend').disabled=!ui('book').options.length;
   const contract=W.contracts[i];
   ui('story').textContent=W.stories[i]+' 이번 의뢰 · '+contract[1]+' 달성 시 +'+W.reward(i)+'G';
   const medals=JSON.parse(saved('cept-new-seals-'+level+'-'+i)||'{}');
   const wins=Object.keys(medals).length;
   ui('record').textContent+=(best?' · ':'')+'승리 덱 '+wins+'종 · 의뢰 승리 '+Object.values(medals).filter(Boolean).length+'종'+(wins>=3?' · 삼색 항해장 획득': ' · 서로 다른 덱 3종 승리 시 삼색 항해장');
   ui('picks').replaceChildren();ui('launch').disabled=!chosen;
   ui('fieldStats').textContent='';
   if(!chosen){ui('stats').textContent='조건에 맞는 덱이 없습니다.';ui('enemy').textContent='';return;}
   const b=chosen.versions[edition];ui('handbook').replaceChildren(...b.handbook.map(name=>{const li=document.createElement('li');li.textContent=name;return li;}));
   ui('stats').textContent=names[edition]+' 규칙 · 크리처 '+b.counts[0]+' / 장비 '+b.counts[1]+' / 주문 '+b.counts[2]+' · '+b.style;
   const run=study[chosen.id];
   if(run){
     const active=W.strategies.map((label,j)=>label+' '+run.all[j]+'회 (승리 중 '+run.won[j]+'회)');
     ui('fieldStats').textContent=names[run.edition]+' 규칙 · 8장 동자금 1대1 '+run.games+'회 중 '+run.wins+'승 · '+active.join(' / ');
   }
   pool=books.filter(x=>x.versions[edition]||x.compatible?.[edition]).map(x=>({id:x.id,...(x.versions[edition]||x.compatible[edition])}));
   const rivals=W.rivals(pool,chosen,map,i,level,1+Number(i>=4)+Number(i>=9));
   const [own,ai]=W.reserves(level,i);ui('enemy').textContent='상대 전략 · '+rivals.map(r=>W.intent(r)+' ('+r.style+')').join(' / ')+' · 출전 지원금 '+(own?'내 덱 +'+own:'상대당 +'+ai)+'G'+(level===1&&i===9?' · 내 첫 3주회에 각 110G 지원':level===3&&i===2?' · 상대 첫 2주회에 각 100G 지원':'')+(level===1&&(i===9||i===10)?' · 첫 100G 이상 통행료에 최대 '+(i===9?250:125)+'G 환급':'')+(level===0?' · 가능하면 시작 손패에 저비용 크리처 확보 · 빈 영지 선점 두 번까지 각 120G 지원':'');
 }
 function filter(){
   const origin=ui('origin').value,q=ui('search').value.trim().toLowerCase(),prior=ui('book').value;
   const options=books.flatMap(b=>{const e=origin||Object.keys(b.versions)[0],v=b.versions[e];if(!v||!Object.values(origin?{e:v}:b.versions).some(x=>(x.name+' '+x.style).toLowerCase().includes(q)))return [];return [new Option(v.name+' · '+v.style,b.id)];});
   ui('book').replaceChildren(...options);if(options.some(o=>o.value===prior))ui('book').value=prior;show();
 }
 const last=saved('cept-new-last');if(last){try{const state=JSON.parse(saved('cept-new-match-'+last));if(state?.newVoyage&&state.phase!=='over'){ui('resume').href='cept.html?mode=new&edition='+encodeURIComponent(last)+'&resume=1';ui('resume').hidden=false;}}catch{}}
 ui('origin').add(new Option('전체 판본',''));Object.entries(names).forEach(([k,v])=>ui('origin').add(new Option(v,k)));
 ui('level').onchange=()=>{chapter();show()};ui('chapter').onchange=show;ui('origin').onchange=filter;ui('search').oninput=filter;ui('book').onchange=show;
 ui('recommend').onclick=()=>{
   const map=W.board(+ui('chapter').value,edition),allowed=new Set(Array.from(ui('book').options,o=>o.value));
   const candidates=books.filter(b=>allowed.has(b.id)&&b.id!==navigation.get('alternatives')).map(b=>{const sourceEdition=ui('origin').value||Object.keys(b.versions)[0];return {id:b.id,sourceEdition,...b.versions[sourceEdition]};});
   ui('picks').replaceChildren(...W.recommend(candidates,map,study,edition).map(({book,name,reason})=>{
      const sample=study[book.id],axis=[0,1,4][W.approaches.indexOf(name)];
      const evidence=sample?.edition===book.sourceEdition?' · '+W.strategies[axis]+' '+sample.all[axis]+'/'+sample.games+'경기':'';
      const button=document.createElement('button');button.type='button';button.textContent=name+' · '+names[book.sourceEdition]+' · '+book.name+' ('+reason+')'+evidence;
      button.onclick=()=>{ui('book').value=book.id;show();ui('book').focus();};return button;
   }));
 };
 ui('voyage').onsubmit=e=>{e.preventDefault();if(!chosen)return;const query=new URLSearchParams({mode:'new',edition,stage:ui('chapter').value,level:ui('level').selectedIndex,book:chosen.id,run:W.runId()});location.assign('cept.html?'+query);};
 const requestedLevel=new URLSearchParams(location.search).get('level');if(/^[0-3]$/.test(requestedLevel))ui('level').selectedIndex=Number(requestedLevel);
 const measurements=fetch('cept-new-field-study.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
 chapter();Promise.all([fetch('cept-new-books.json').then(r=>{if(!r.ok)throw Error();return r.json()}),measurements]).then(([data,measured])=>{books=data;study=measured;
   if(navigation.has('stage')){const i=Number(navigation.get('stage'));if(Number.isInteger(i)&&i>=0&&i<=Math.min(13,count()))ui('chapter').value=i;}
   if(names[navigation.get('origin')])ui('origin').value=navigation.get('origin');
   filter();if(navigation.has('alternatives')){ui('recommend').click();ui('picks').querySelector('button')?.focus();}
   ui('status').textContent=books.length+'개 고유 덱';}).catch(()=>ui('status').textContent='덱을 불러오지 못했습니다. 페이지를 새로고침하세요.');
})();