const fs=require('fs'),path=require('path');
const base=path.resolve(__dirname,'../qa-results/studio142');
const out=path.join(base,'atelier-final');
const list=fs.readdirSync(out).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(out,f),'utf8'))).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
const marks={azul:'청화 공방 접시와 유약 타일',lucky:'클로버 주머니와 정원 홈',vegas:'여섯 카지노 야경과 주사위',thanks:'칩과 숫자 카드',schotten:'방패 문장과 경계석',coloretto:'카멜레온과 카드 선반',quarto:'나무 말과 상감 격자',society:'왕관 문장과 입찰 화폐',lama:'라마 카드와 칩',red:'프리즘과 일곱 색 카드',worms:'벌레 타일과 상아색 주사위',thegame:'방향 화살표와 카드 더미',quixo:'나뭇결 큐브와 판 테두리',gobble:'겹말과 받침',inca:'황금 유물과 탐험판',set:'도형 카드와 매트','tidal-garden':'연꽃 장식과 타일 홈','lantern-blocks':'등롱과 붉은 타일판','ceramic-echo':'도기 문장과 청색 격자','coral-terraces':'산호 문장과 청록 타일판','copper-lines':'기관차와 구리 선로','postal-loop':'봉투 문장과 역','glacier-link':'설봉 문장과 빙하 노선','tidal-bridges':'교량 문장과 노선','herb-consortium':'잎사귀 인장과 상품','clockwork-bazaar':'톱니바퀴 인장과 시장','cloud-kitchen':'그릇 문장과 식재료','paper-embassy':'두루마리와 계약 카드','comet-vault':'혜성과 주사위 받침','tea-train':'찻잔과 주사위 받침','wind-pearl':'조개와 주사위 받침','volcano-post':'화산과 주사위 받침','museum-auction':'항아리와 경매 카드','signal-court':'깃발과 제출 카드','monsoon-regatta':'돛단배와 제출 카드'};
let total=0;
const rows=list.map(x=>{
 const f=x.key, id=f.replace(/^salon-/,'');
 const views=['wide','phone','small','return','after',...(x.diceSmall?['diceSmall']:[])];
 const ok=x.full&&x.restored&&x.tapped&&!x.errors.length&&!x.error&&views.every(k=>x[k]?.finish===id&&!x[k].blocked.length&&!x[k].small.length&&x[k].overflow<=1);
 if(ok)total++;else console.log(f,x.wide?.finish,x.error);
 const screens=[['이전 기록','../entry/'+f],['수정 후',f],['첫 조작 후',f+'-play'],['작은 가로',f+'-small'],['세로',f+'-phone']];
 return '<article id="'+f+'"><h2>'+x.name+'</h2><p>'+marks[id]+' · 첫 입력 '+(x.tapped||'확인 필요')+' · <a href="'+f+'.json">'+(ok?'측정 통과':'재확인')+'</a></p><div>'+screens.map(([name,file])=>{
 if(!fs.existsSync(path.join(out,file+'.jpg')))throw Error(file);
 return '<a href="'+file+'.jpg"><img loading="lazy" alt="'+x.name+' '+name+'" src="'+file+'.jpg">'+name+'</a>'
 }).join('')+'</div></article>'
});
if(list.length!==35)throw Error('35 recordings required');
fs.writeFileSync(path.join(out,'compare.html'),`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>인기 보드게임 · 35종 검수</title>
<style>*{box-sizing:border-box}body{margin:4%;background:#101d20;color:#ede7db;font:16px/1.6 system-ui;word-break:keep-all}h1,h2{margin:0;color:#ffdca0}a{color:#a6e4cf;text-underline-offset:4px}article{padding:26px 0;border-top:1px solid #475654}div{display:grid;grid-template-columns:repeat(2,1fr) 1fr 1fr .45fr;gap:12px}img{display:block;width:100%;aspect-ratio:2.15;object-fit:contain;background:#081010;border-radius:6px}div a:last-child img{aspect-ratio:.966}div a{text-align:center;font-size:14px}select{padding:10px;max-width:100%;font:inherit;margin-bottom:18px}@media(max-width:850px){div{grid-template-columns:1fr 1fr}div a:last-child img{max-height:175px}}</style>
<h1>인기 보드게임 35종</h1><p>Edge 터치 에뮬레이션 · 자동 측정 ${total}/35 통과<br>가로 844×390 → 세로 390×844 → 가로 568×320 → 원래 크기 → 전체화면 진입과 복귀 → 첫 입력</p>
<p>화면 안에 중심이 보이는 활성 게임 버튼의 44px 크기와 가림, 문서 너비 초과, 스크립트 오류를 확인했습니다. 첫 입력 이후의 모든 국면과 실기기는 포함하지 않습니다. 이전 기록은 패와 배치가 다를 수 있습니다. 이미지를 누르면 원본이 열립니다.</p>
<select aria-label="게임 선택" onchange="location.hash=this.value"><option value="">게임 선택</option>${list.map(x=>'<option value="'+x.key+'">'+x.name+'</option>').join('')}</select>${rows.join('')}</html>`);
console.log(total,'of',list.length);
