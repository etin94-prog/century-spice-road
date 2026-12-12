// Keep screenshots local. Generate an offline, searchable index next to the captures.
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.env.TABLE_REPORT||'../reports/all-tables');
const read=file=>JSON.parse(fs.readFileSync(path.join(dir,file+'.json')));
const catalog=read('catalog');
const rows=catalog.map(([key,name,url],i)=>{
 const group=i<40?'인기 보드게임 40':i<91?'51 Worldwide':'Second 51';
 const number=i<40?i+1:i<91?i-39:i-90;
 const portrait=read(key),wide=read(key+'-wide');
 const ok=portrait.ok&&wide.ok&&wide.seconds===8;
 const image=suffix=>key+suffix+'.jpg';
 const source=path.relative(dir,path.resolve(__dirname,'../dist/art/tutorial-'+key+'.mp4')).replaceAll('\\','/');
 return {key,group,number,name,ok,source,action:portrait.action,portrait:image(''),wide:image('-wide'),guide:image('-guide'),url};
});
const count=rows.filter(x=>x.ok).length;
console.log(count,'/',rows.length,rows.filter(x=>!x.ok).map(x=>x.key));
const html=`<!doctype html><html lang="ko"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>142개 테이블 · 모바일 검수</title>
<style>
*{box-sizing:border-box}body{background:#102722;color:#fbf4dd;font:16px/1.55 system-ui;margin:0 auto;padding:20px;max-width:1350px}
header{position:sticky;top:0;background:#102722f5;padding:10px 0;z-index:2}h1{margin:0;font-size:clamp(19px,4vw,32px)}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:18px}
article{border:1px solid #43786a;border-radius:18px;padding:14px;background:#173832}h2{margin:4px 0 10px;font-size:20px}
small{color:#f5d38d}a{color:#99edcd}button,input,select{font:inherit;min-height:44px;border-radius:9px;padding:6px 10px;border:1px solid #5f796c}
input,select{max-width:47%;background:#fff9e8;color:#13352b}button{background:#f4d293;color:#201c11;cursor:pointer}
img{width:100%;display:block;border-radius:8px}section{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}
dialog{background:#0c211e;color:white;border:1px solid #daa;margin:auto;max-width:94vw;border-radius:14px}video{max-width:100%;max-height:75dvh;display:block}
dialog::backdrop{background:#000a}p{margin:8px 0}nav{display:flex;justify-content:space-between;align-items:center}
</style>
<h1>모바일 플레이 화면 · ${count} / 142</h1>
<p>왼쪽은 첫 화면, 오른쪽은 따라 하기 후의 안내 화면입니다. 아래에는 가로 화면을 담았습니다. 사진을 누르면 원본을 볼 수 있습니다.</p>
<p>Edge 모바일 모의 환경에서 390×844와 844×390으로 확인했습니다. 영상은 첫 동작을 소개합니다. 전체 게임의 승패와 기기별 성능은 검사 범위에서 제외했습니다.</p>
<header><select><option value="">전체 모음</option><option>인기 보드게임 40</option><option>51 Worldwide</option><option>Second 51</option></select> <input type="search" placeholder="게임 이름 검색"> <b></b></header>
<main></main><dialog><video controls playsinline></video><button>닫기</button></dialog>
<script>
const rows=${JSON.stringify(rows)},q=s=>document.querySelector(s);
const thumb=(file,alt)=>'<a href="'+file+'"><img loading="lazy" alt="'+alt+'" src="'+file+'"></a>';
function render(){
 const list=rows.filter(x=>(!q('select').value||q('select').value===x.group)&&x.name.includes(q('input').value.trim()));
 q('b').textContent=list.length+'개';
 q('main').innerHTML=list.map(x=>'<article><small>'+x.group+' · '+x.number+' / '+(x.ok?'검사 통과':'확인 필요')+'</small><h2>'+x.name+'</h2><section>'+thumb(x.portrait,'첫 화면')+thumb(x.guide,'안내 화면')+'</section>'+thumb(x.wide,'가로 화면')+'<p>'+x.action+'</p><nav><button data-src="'+x.source+'">▶ 영상 보기</button><a href="https://etin94-prog.github.io/century-spice-road/'+x.url+'">운영 게임 열기 ↗</a></nav></article>').join('');
}
q('main').onclick=e=>{if(e.target.dataset.src){q('video').src=e.target.dataset.src;q('dialog').showModal();q('video').play()}};
q('dialog button').onclick=()=>q('dialog').close();q('dialog').onclose=()=>q('video').pause();
q('input').oninput=q('select').onchange=render;render();
</script></html>`;
fs.writeFileSync(path.join(dir,'index.html'),html);
async function writeChecklist(){
  global.window={};
  require('../dist/lesson-texts.js');
  const {lessons}=await import('../dist/salon-lesson.mjs');
  const lines=['# 게임별 첫 수와 모바일 검수 결과','',
    '세로 390×844와 가로 844×390에서 나온 결과다. 영상은 게임마다 8초이며 재생 여부는 가로 화면에서 검사했다.',
    '인기 보드게임은 연습판에서 첫 수를 실행하고, 두 Worldwide는 축소판의 따라 하기 완료와 실제 게임 안내 진입을 확인했다.',''];
  for(const x of rows){
    if(x.number===1)lines.push('## '+x.group,'','| 번호 | 게임 | 첫 연습 | 두 화면 및 재생 |','|---|---|---|---|');
    const action=x.key.startsWith('salon-')?lessons[x.key.slice(6)][0].say:window.lessonTexts[x.key][1];
    lines.push('| '+x.number+' | ['+x.name+'](dist/art/tutorial-'+x.key+'.mp4) | '+action.replaceAll('|','／')+' | '+(x.ok?'통과':'재검사')+' |');
    if(x.number===(x.group.startsWith('인기')?40:51))lines.push('');
  }
  fs.writeFileSync(path.join(__dirname,'../TABLE-142-KO.md'),lines.join('\n'));
}
writeChecklist().catch(error=>{console.error(error);process.exitCode=1});
