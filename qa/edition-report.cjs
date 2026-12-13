const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../reports/edition-audit');
const catalog=require(path.join(dir,'catalog.json'));
const base=path.resolve(__dirname,'../dist');
const css=fs.readFileSync(path.join(base,'editions.css'),'utf8');
const resources=[...new Set([...css.matchAll(/url\(art\/editions\/([^)]*)\)/g)].map(m=>m[1]))];
for(const asset of resources)assert(fs.statSync(path.join(base,'art/editions',asset)).size>0,asset);
const headings=['인기 보드게임 40','51 Worldwide Games','Second Worldwide Games'];
const sports=['골프공 딤플','당구공 반사광','볼링공과 핀','다트 보드의 황동 고정점','캐롬 알의 이중 홈','테니스공의 솔기','축구공 광택','컬링 스톤 측면','복서 피규어의 반사광','야구공 광택','퍽 동심원','차량 줄무늬','송어 비늘','차량 도색','팀별 차량 도색','과녁 금속 테두리'];
const rows=[];
const previous={'salon-azul':'도자기 타일 5종','salon-go':'흑돌·백돌','ww-4':'체리·꿀색 원반','ww-10':'흑돌·백돌','ww-15':'흑백 원반'};
const types={
 'salon-quarto':'네 속성을 조합한 말','salon-quixo':'나무 큐브','salon-lucky':'숫자판',
 'ww-1':'보석','ww-5':'색 구슬','ww-6':'원형 말','ww-7':'육각 말','ww-8':'체커 말',
 'ww-12':'유리 구슬','ww-17':'쐐기형 말','ww-18':'쐐기형 말','ww-47':'퍼즐 구슬',
 'second-18':'초콜릿','second-30':'꼭짓점 핀','second-36':'원반','second-38':'계량 물통',
 'second-39':'나룻배','second-44':'색 전구','second-47':'추'
};
let doc=`# 142개 게임의 구성품 변경 내역

기존 삽화의 숫자와 의미를 보존하고, 각 게임에서 쓰는 부품에 맞춰 SVG 표면과 별도 도안을 연결했다. 전용 파일 ${resources.length}개는 세 컬렉션의 공용 배포 폴더에 있다. 같은 경기의 비공개 패에는 같은 뒷면을 쓴다.

- **표면**은 기존 그림 위에 입힌 금속 테두리, 문양, 유광 또는 판의 마감이다. 원래 기물의 형태는 유지된다.
- **추가 도안**은 카드 뒷면, 말, 보석, 타일, 핀, 노선 등의 개별 이미지다. 특정 수를 둔 뒤에만 표시되는 도안도 포함한다. 도안이 여러 개면 대표 파일 하나를 연결했다. ‘기존’ 표시는 앞 단계에서 제작한 WebP 부품을 이번 판에서도 사용한 경우다.
- **경기 기물**은 캔버스의 실제 렌더링에 추가한 부분이다. 조작 좌표와 충돌 범위는 종전과 같다.

모바일 Edge 390×844에서 게임마다 기본 SVG 디코딩과 화면 요소의 스타일 연결을 검사했다. 첫 터치의 효과음과 애니메이션, 손을 뗀 뒤의 상태를 확인했다. 표의 수치는 첫 조작 전과 후의 스타일 적용 건수다. 화면 밖 부품과 가상 요소도 포함한다. 숫자가 모든 추가 도안의 실사용이나 실기기 품질을 보증하지는 않는다.

`;
assert.equal(catalog.length,142);
for(const [index,[key,title]] of catalog.entries()){
 const r=require(path.join(dir,key+'.json'));
 assert(r.ok&&r.animation&&r.released&&r.first.count+r.after.count>0,key);
 const kit=r.first.kit;
 const group=index<40?0:index<91?1:2;
 if([0,40,91].includes(index))doc+='\n## '+headings[group]+'\n\n|종목|표면|추가 도안 또는 경기 기물|첫 조작 전 → 후|\n|---|---|---|---|\n';
 const more=resources.filter(x=>x.startsWith(kit+'-'));
 const art=more.filter(x=>x!==kit+'-back.svg');
 const file=art[0]||'';
 const part=types[kit]||(/-foot\.svg/.test(file)?'받침':/-edge\.svg/.test(file)?'패 측면':/-holder/.test(file)?'재료 받침':/-rail-/.test(file)?'노선':/-glaze-/.test(file)?'유약 타일':/-die-|-ivory-\d/.test(file)?'주사위':/-heap-/.test(file)?'보석':/-cut-/.test(file)?'퍼즐 보석':/-ivory-piece/.test(file)?'퍼즐 타일':'부품');
 const label=[more.length>art.length?'패 뒷면':'',art.length?part+' '+art.length+'종':'',group===1?sports[index-70]:'',previous[kit]?'기존 '+previous[kit]:''].filter(Boolean).join(' · ')||'표면 마감';
 const link=(file,name)=>'['+name+'](dist/art/editions/'+file+')';
 doc+='|'+title+'|'+link(kit+'.svg',kit)+'|'+(more.length?link(more[0],label):label)+'|'+r.first.count+' → '+r.after.count+'|\n';
 const before=fs.existsSync(path.join(dir,'../touch-audit',key+'.jpg'));
 rows.push(`<article><h2>${title}</h2><small>${headings[group]} · ${label}</small><a href="${key}.jpg"><img loading="lazy" src="${key}.jpg" alt="${title}" width="390" height="844"></a>${before?'<details><summary>이전 화면 보기</summary><img loading="lazy" src="../touch-audit/'+key+'.jpg" alt="이전 화면" width="390" height="844"></details>':''}</article>`);
}
fs.writeFileSync(path.resolve(__dirname,'../TABLE-EDITIONS-KO.md'),doc);
fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="ko"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>142개 게임 구성품</title>
<style>body{background:#10221f;color:#ffe8bc;font:16px system-ui;margin:24px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px}article{padding:14px;background:#19342e;border-radius:14px}h2{font-size:18px;margin:4px 0}img{width:100%;height:auto;margin-top:12px}input{font:inherit;padding:12px;max-width:80vw}small{color:#c0d8d1}</style><h1>게임 구성품 142</h1><p>모바일 첫 터치 후 화면입니다. 사진을 누르면 원본을 엽니다.</p><input type=search placeholder="게임명 또는 컬렉션 검색" aria-label="게임 검색"><main>${rows.join('')}</main>
<script>document.querySelector('input').oninput=e=>document.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()))</script></html>`);
console.log(rows.length,resources.length);
