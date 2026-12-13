// Convert per-table observations into a readable audit without publishing user data.
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../../reports/touch-audit');
const read=k=>JSON.parse(fs.readFileSync(path.join(dir,k+'.json')));
const rows=read('catalog').map(([key])=>read(key));
const names={wood:'목재',ceramic:'도자기',glass:'유리',brass:'금속',stock:'카드지',die:'주사위',slate:'바둑돌',pencil:'필기',turf:'잔디',felt:'펠트',lane:'볼링 레인',cork:'코르크',rubber:'고무',ice:'빙판',leather:'가죽',water:'물'};
const group=i=>i<40?'인기 보드게임 40':i<91?'51 Worldwide':'Second 51';
const sounds=r=>(r.events||[]).filter(([,ok])=>ok).map(([k])=>k).join(' → ');
const passed=rows.filter(x=>x.ok).length;
console.log('Passed',passed,'/',rows.length,'Issues',rows.filter(x=>!x.ok).map(x=>x.key));
const lines=['# 142개 게임의 조작음과 부품 반응','',
  '모바일 Edge 모의 터치 390×844. '+passed+'개 통과. 첫 조작에서 마찰음 재생 요청이 오디오 엔진에 전달되어 재생 처리가 됐는지, 애니메이션이 시작됐는지, 손을 뗐을 때 눌림이 해제됐는지 확인했다. 재질별 접촉음과 착지음을 별도로 렌더링해 파형이 비어 있는지도 검사했다.',
  '',
  '기본 재질은 종목에 따라 정해지며 실제 주사위·칩·패를 만지면 해당 재질이 우선한다. 마찰음은 brush로 시작한다. 첫 탭이 선택·조준이면 아직 결과음이 없을 수 있다. 자동 응수 소리가 기록에 이어질 수도 있다.',
  '',
  '화면은 첫 조작 직후의 캡처다. 캔버스 게임에서는 손을 댄 곳의 반사광을, 다른 게임에서는 부품의 들림을 확인한다. 전 구간 플레이와 실기기의 음질·진동 평가는 별도다.',''];
for(const [i,r] of rows.entries()){
  if([0,40,91].includes(i))lines.push('','## '+group(i),'','| 게임 | 기본 재질 | 실제 재생 처리된 효과음 | 반응 |','|---|---|---|---|');
  lines.push('| '+r.title+' | '+names[r.material]+' | '+sounds(r)+' | '+(r.ok?(r.tag==='CANVAS'?'터치 반사광':'부품 들림'):'확인 필요')+' |');
}
fs.writeFileSync(path.join(__dirname,'../TABLE-TOUCH-KO.md'),lines.join('\n')+'\n');
const cards=rows.map((r,i)=>`<article data-group="${group(i)}" data-title="${r.title} ${names[r.material]}"><small>${group(i)} · ${names[r.material]}</small><h2>${r.title}</h2><a href="${r.key}.jpg"><img loading="lazy" src="${r.key}.jpg" alt="${r.title} 첫 조작 직후"></a><p>${r.ok?'✓ '+(r.tag==='CANVAS'?'터치 반사광':'부품 들림')+' · 눌림 해제':'재검사 필요'}</p><code>${sounds(r)}</code></article>`).join('');
fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>142종 부품 · 조작음</title>
<style>body{background:#0e2522;color:#fff1d7;margin:20px auto;padding:0 16px;max-width:1200px;font:16px/1.52 system-ui}h1{font-size:clamp(22px,4vw,34px)}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:14px}article,header{background:#1b3833;border:1px solid #47685c;border-radius:16px;padding:15px}small,code{color:#eed3a1}code{overflow-wrap:anywhere}img{width:100%;border-radius:10px}input,select{font:inherit;color:#08271f;background:#fbefd5;padding:10px 6px;border-radius:10px;max-width:46%;box-sizing:border-box}h2,p{margin:6px 0}audio{width:min(100%,490px)}nav{position:sticky;top:0;background:#0e2522fa;padding:12px 0}</style>
<h1>게임 부품과 조작음 · ${passed} / 142</h1>
<header><b>재질별 효과음 샘플</b><p>카드지 → 목재 → 도자기 → 바둑돌 → 주사위 → 칩</p><audio src="material-demo.wav" controls></audio>
<p>실제 게임의 합성음을 조합한 6초 비교 샘플입니다. 각 화면은 모바일 모의 환경에서 첫 조작 직후 캡처했습니다. 아래 영문은 재생된 효과음 이름입니다. 결과음은 실제 수를 확정할 때 나오므로 첫 탭에서는 마찰음만 들릴 수도 있습니다.</p></header>
<nav><select><option value="">전체 모음</option><option>인기 보드게임 40</option><option>51 Worldwide</option><option>Second 51</option></select> <input placeholder="종목 또는 재질 검색" type="search"></nav>
<main>${cards}</main><script>function filter(){const g=document.querySelector('select').value,s=document.querySelector('input').value.trim();for(const el of document.querySelectorAll('article'))el.hidden=!!((g&&el.dataset.group!==g)||!el.dataset.title.includes(s))}document.querySelector('select').onchange=filter;document.querySelector('input').oninput=filter;</script></html>`);
if(rows.length!==142||passed!==142)process.exitCode=1;
