const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../reports/angles');
const rows=require(path.join(dir,'catalog.json'));
assert.equal(rows.length,143);
const angles=['75','55','90'];
const items=rows.map(([key,title])=>{
 const data=require(path.join(dir,key+'.json'));
 assert(data.ok,key+' '+data.error);
 for(const a of angles){
   assert(data[a].seen.length && !data[a].width,key+' '+a);
   assert(fs.statSync(path.join(dir,key+a+'.jpg')).size>5000,key);
 }
 assert(data.control||['vegas','salon-lucky'].includes(key),key);
 return '<section><h2>'+title+'</h2><div>'+angles.map(a=>'<a href="'+key+a+'.jpg">'+a+'°<img loading="lazy" width="390" height="844" src="'+key+a+'.jpg" alt="'+title+' '+a+'도"></a>').join('')+'</div></section>';
});
fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="ko"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>게임판 시점 비교</title>
<style>body{background:#112622;color:#fff7df;font:16px system-ui;max-width:1100px;margin:auto;padding:16px}section{border-top:1px solid #6a876b;margin:24px 0}div{display:flex;gap:1%}a{width:32%;color:#ffdc86;text-align:center}img{display:block;width:100%;height:auto;border-radius:10px;margin-top:10px}input{font:inherit;max-width:80vw;padding:10px;border-radius:8px}</style>
<h1>게임판 시점 비교</h1><p>모바일 Edge 390 × 844에서 촬영한 화면입니다. 왼쪽부터 기본 시점, 쿼터뷰, 정면뷰입니다. 사진을 누르면 크게 볼 수 있습니다.</p>
<input type=search placeholder="게임 이름 검색" aria-label="게임 이름 검색">${items.join('')}
<script>document.querySelector('input').oninput=e=>document.querySelectorAll('section').forEach(s=>s.hidden=!s.querySelector('h2').textContent.includes(e.target.value.trim()))</script></html>`);
console.log(rows.length+' games / '+items.length*3+' views');
