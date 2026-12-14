// Local server for human test sessions. It serves dist/ unchanged and adds, only in its own responses:
//   /__scenes            list of the fixed scenes with the task to read to the tester
//   /__scene/<game>      loads qa/scenes/<game>.json into localStorage and opens the game at that exact state
//   /__observe.js        click recorder appended to game pages served by this server (dist files are not edited)
//   POST /__log          appends the recorded clicks to qa/scene-logs/<session>.jsonl
// node qa/scene-serve.cjs [port=18940]     Open http://127.0.0.1:18940/__scenes
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {games}=require('./scene-games.cjs')
const root=path.join(__dirname,'../dist'),scenes=path.join(__dirname,'scenes'),logs=path.join(__dirname,'scene-logs')
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
// The recorder keeps the control a tester pressed and when, never typed text.
const observe=`(()=>{const t0=performance.now(),session=sessionStorage.__scene||'free',game=location.pathname.split('/').pop()
const send=e=>navigator.sendBeacon('/__log',JSON.stringify({session,game,ms:Math.round(performance.now()-t0),...e}))
send({type:'open',w:innerWidth,h:innerHeight})
addEventListener('click',e=>{const el=e.target.closest('[data-a],[data-act],[data-pick],[data-board],button,a,.tile,.card');if(!el)return
send({type:'click',a:el.dataset.a||el.dataset.act||(el.dataset.pick!=null?'pick:'+el.dataset.pick:'')||el.className||el.tagName,text:(el.innerText||'').trim().slice(0,24)})},true)
addEventListener('visibilitychange',()=>send({type:document.hidden?'hide':'show'}))})()`
const index=()=>'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>시험 장면</title><style>body{font:16px/1.6 system-ui;max-width:720px;margin:24px auto;padding:0 16px}li{margin:14px 0}a{font-weight:600}small{color:#666}</style><h1>시험 장면 9종</h1><p>도움말을 열기 전에 아래 과제를 그대로 읽어 주고, 선택과 이유를 받아 적습니다. 누른 버튼과 시각은 <code>qa/scene-logs/</code>에 남습니다.</p><ol>'+
 Object.entries(games).map(([id,g])=>'<li><a href="/__scene/'+id+'">'+esc(g.name)+'</a>'+(fs.existsSync(path.join(scenes,id+'.json'))?'':' <small>(장면 파일 없음 · node qa/scene-capture.cjs '+id+')</small>')+'<br>'+esc(g.task)+'</li>').join('')+'</ol>'
const loader=(id,scene)=>'<!doctype html><meta charset="utf-8"><title>장면 준비</title><script>const s='+JSON.stringify(scene.storage).replace(/</g,'\\u003c')+';for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.__scene='+JSON.stringify(id)+'+"-"+new Date().toISOString().replace(/[:.]/g,"-");location.replace("/'+scene.page+'")</script>'
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://x'),send=(code,type,body)=>{res.writeHead(code,{'content-type':type,'cache-control':'no-store'});res.end(body)}
 if(req.method==='POST'&&url.pathname==='/__log'){
  let body='';req.on('data',c=>{if(body.length<4096)body+=c});req.on('end',()=>{
   try{const e=JSON.parse(body),name=String(e.session||'free').replace(/[^\w-]/g,'').slice(0,60)||'free'
    fs.mkdirSync(logs,{recursive:true});fs.appendFileSync(path.join(logs,name+'.jsonl'),JSON.stringify({at:new Date().toISOString(),...e})+'\n')}catch{}
   send(204,'text/plain','')})
  return
 }
 if(url.pathname==='/__scenes')return send(200,types['.html'],index())
 if(url.pathname==='/__observe.js')return send(200,types['.js'],observe)
 if(url.pathname.startsWith('/__scene/')){
  const id=url.pathname.slice(9),file=path.join(scenes,id+'.json')
  if(!games[id]||!fs.existsSync(file))return send(404,'text/plain','no scene')
  return send(200,types['.html'],loader(id,JSON.parse(fs.readFileSync(file,'utf8'))))
 }
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname))
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return send(404,'text/plain','not found')
 const type=types[path.extname(file)]||'application/octet-stream'
 if(type===types['.html']&&!process.env.SCENE_NO_OBSERVE)return send(200,type,fs.readFileSync(file,'utf8').replace(/<\/body>|$/,m=>'<script src="/__observe.js"></script>'+m))
 send(200,type,fs.readFileSync(file))
}).listen(Number(process.argv[2]||process.env.SCENE_PORT||18940),'127.0.0.1',function(){console.log('scenes http://127.0.0.1:'+this.address().port+'/__scenes')})
