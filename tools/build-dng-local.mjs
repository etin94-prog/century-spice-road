import inlineStage from './inline-stage.cjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url))
const uri=(type,data)=>'data:'+type+';base64,'+Buffer.from(data).toString('base64')
const inline=s=>s.replace(/dng-[a-z]+\.webp/g,f=>uri('image/webp',read(f)))
const source=f=>String(read(f)).replaceAll("from './dng-","from 'dng-")
const imports=Object.fromEntries(['cards','battle','arcade','late','world'].map(k=>{
 const name='dng-'+k+'.mjs'
 return [name,uri('text/javascript',source(name))]
}))
const ui=source('gamblers.mjs')
 .replace('href="index.html#roguelike"','href="dist/index.html#roguelike"')
 .replace('테이블 계정으로 로그인하면 공용 동기화를 사용합니다.','단일 파일 실행본은 이 브라우저에만 저장합니다.')
const html=String(read('gamblers.html')).replace('<script defer src="spire/desk.js"></script>','')
 .replace('<script defer data-stage="gamblers" src="rogue-stage.js"></script>',()=>'<script data-stage="gamblers">'+inlineStage('gamblers')+'</script>')
 .replace('<script defer src="rogue-lesson.js"></script>',()=>'<script>'+read('rogue-lesson.js')+'</script>')
 .replace(/<script data-local>.*?<\/script>/,'')
 .replace('<link rel="stylesheet" href="gamblers.css">',()=>'<style>'+read('gamblers.css')+'</style>')
 .replace(/<script src="(?:wallet|account-sync|game-speed|account-panel)\.js[^"]*"><\/script>/g,'')
 .replace('<script type="module" src="gamblers.mjs"></script>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+ui+'</script>')
writeFileSync(resolve(process.argv[2]||'gamblers-local.html'),inline(html))
