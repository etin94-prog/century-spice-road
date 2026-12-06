// Node 20+. Local isolated guest tests only. Never sign in to production.
import {createHash} from 'node:crypto'
import {execFileSync,spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {readFileSync as read,writeFileSync as write,mkdirSync,readdirSync,realpathSync,statSync} from 'node:fs'
import {resolve,join,extname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import rows from '../qa/balatro-audit-cases.mjs'
const root=fileURLToPath(new URL('../',import.meta.url)),args=process.argv.slice(2)
const dist=realpathSync(join(root,'dist'))
const fields=['source','steps','expected','actual','evidence']
const states=['미검증','일치','차이','부분 일치','의도된 차이','해당 없음']
const norm=x=>typeof x==='string'?x.trim():''
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const put=(path,x)=>write(path,JSON.stringify(x,null,2)+'\n')
const json=path=>JSON.parse(read(path,'utf8').replace(/^\uFEFF/,''))
function compare(a,b){
 const left=json(a),right=json(b)
 if(!left.build||left.build!==right.build||!norm(left.reference)||left.reference!==right.reference)throw Error('대상 파일 해시와 원작 기준 버전을 맞추세요.')
 if(!norm(left.reviewer)||!norm(right.reviewer)||left.reviewer===right.reviewer)throw Error('서로 다른 검수자 이름이 필요합니다.')
 const maps=[left,right].map(r=>{
  const m=new Map(r.cases.map(x=>[x.id,x]))
  if(m.size!==r.cases.length||rows.some(x=>!m.has(x.id)))throw Error('중복 또는 빠진 기본 ID가 있습니다.')
  return m
 })
 const groups={'한쪽 목록에만 있음':[],'근거 보완':[],'양쪽 미검증':[],'한쪽 미검증':[],'판정 재검토':[],'양쪽 차이 보고':[],'양쪽 일치 보고':[],'예외 검토':[]}
 for(const id of new Set(maps.flatMap(m=>[...m.keys()]))){
  const [x,y]=maps.map(m=>m.get(id)),v=[x,y].filter(Boolean)
  const incomplete=v.some(c=>!states.includes(c.status)||(c.status!=='미검증'&&fields.some(k=>!norm(c[k]))))
  const key=v.length<2?'한쪽 목록에만 있음':incomplete?'근거 보완':v.every(c=>c.status==='미검증')?'양쪽 미검증':
   v.some(c=>c.status==='미검증')?'한쪽 미검증':x.status!==y.status||x.severity!==y.severity?'판정 재검토':
   x.status==='일치'?'양쪽 일치 보고':['차이','부분 일치'].includes(x.status)?'양쪽 차이 보고':'예외 검토'
  groups[key].push(id+' '+v[0].name+' ('+[x,y].map(c=>c?.status??'없음').join(' / ')+')')
 }
 console.log('# 독립 검수 대조\n\n'+left.reviewer+' / '+right.reviewer+' · '+left.reference+' · '+left.build+'\n\n같은 판정도 원본 근거와 수치를 직접 대조하세요. 미검증은 통과에 포함되지 않습니다.')
 for(const [k,list] of Object.entries(groups))console.log('\n## '+k+' ('+list.length+')\n\n'+list.map(x=>'- '+x).join('\n'))
}
async function serve(){
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg'}
 const server=createServer((req,res)=>{
  try{
   const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
   const f=realpathSync(resolve(dist,'.'+(path==='/'?'/index.html':path)))
   if(!f.startsWith(dist+sep)||!mime[extname(f)]||!statSync(f).isFile())throw Error()
   const data=read(f)
   res.writeHead(200,{'Content-Type':mime[extname(f)],'Cache-Control':'no-store'}).end(data)
  }catch{res.writeHead(404).end()}
 })
 server.listen(0,'127.0.0.1');await once(server,'listening')
 return server
}
async function run(){
 if(args[0]==='--compare'&&args.length===3)return compare(args[1],args[2])
 if(args[0]==='--help'){console.log('node tools/balatro-audit.mjs [--engine-only] [--out DIR]\nnode tools/balatro-audit.mjs --compare A.json B.json');return}
 let engineOnly=false,base=join(root,'reports','balatro-audit')
 for(let i=0;i<args.length;i++){
  if(args[i]==='--engine-only')engineOnly=true
  else if(args[i]==='--out'&&args[i+1])base=resolve(args[++i])
  else throw Error('Unknown argument '+args[i])
 }
 const stamp=new Date().toISOString().replace(/[:.]/g,'-'),out=join(base,stamp+'-'+process.pid)
 mkdirSync(out,{recursive:true});console.log(out)
 const hash=createHash('sha256')
 const files=readdirSync(dist).filter(f=>f.startsWith('balatro')||['wallet.js','account-sync.js','index.html'].includes(f)).sort()
 for(const f of files)hash.update(f+'\0').update(createHash('sha256').update(read(join(dist,f))).digest())
 const build=hash.digest('hex')
 let commit='unknown'
 try{commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{}
 const cases=rows.map(r=>({...r,status:'미검증',severity:'',source:'',steps:'',expected:'',actual:'',evidence:'',notes:''}))
 for(const reviewer of ['Codex','Gemini'])put(join(out,reviewer+'.json'),{reviewer,reference:'',build,commit,cases})
 const results=[]
 async function test(name,argv,env={}){
  const log=join(out,name+'.log'),start=Date.now()
  console.log('Running '+name)
  const result=await new Promise(done=>{
   const child=spawn(process.execPath,argv,{cwd:root,windowsHide:true,timeout:420000,env:{...process.env,BALATRO_FILES:'',...env}})
   const chunks=[]
   child.stdout.on('data',d=>chunks.push(d));child.stderr.on('data',d=>chunks.push(d))
   child.on('error',e=>chunks.push(Buffer.from(e.message)))
   child.once('close',(code,signal)=>{write(log,Buffer.concat(chunks));done({code,signal})})
  })
  results.push({name,argv,...result,seconds:Math.round((Date.now()-start)/100)/10})
  console.log(name,result.code===0?'PASS':'FAILED, see '+log)
 }
 await test('rules',['--test',...['balatro','balatro-parity','balatro-progress','balatro-replay'].map(n=>'qa/'+n+'.mjs')])
 await test('campaign',['qa/balatro-run.mjs'])
 if(!engineOnly){
  const server=await serve(),url='http://127.0.0.1:'+server.address().port+'/'
  try{
   for(const suite of ['browser','guided','release']){
    const dir=join(out,suite);mkdirSync(dir)
    await test(suite,['qa/balatro-'+suite+'.cjs',url],{GAME_URL:url,BALATRO_URL:url,BALATRO_SHOTS:dir})
   }
   const portable=join(out,'offline.html')
   await test('build-local',['tools/build-balatro-local.mjs',portable])
   if(results.at(-1).code===0)await test('offline',['qa/balatro-local.cjs',portable])
  }finally{server.close();server.closeAllConnections()}
 }
 const images=readdirSync(out,{recursive:true}).filter(f=>f.endsWith('.png')).sort().map(f=>f.split(sep).join('/'))
 const failed=results.filter(x=>x.code!==0)
 put(join(out,'run.json'),{stamp,commit,build,files,node:process.version,engineOnly,results,images})
 const header=['# 발라트로 검수 자료',stamp,'Git '+commit,'대상 파일 SHA-256 '+build,
 '자동 실행 '+results.length+'묶음 중 실패 '+failed.length+'개. 화면 '+images.length+'장. 원작 대조 '+cases.length+'개는 모두 미검증으로 시작합니다.',
 '자동 성공은 기존 기대값을 만족했다는 뜻입니다. 원작 일치, 음향 청취, 실제 기기 및 운영 계정 동기화는 별도로 확인하세요.',
 engineOnly?'브라우저 검사는 생략했습니다.':'browser와 release 일부 구간은 테스트 기록을 주입합니다. guided는 첫 플레이 경로입니다.',
 '## 실행 결과',results.map(x=>'- '+(x.code===0?'통과':'실패 또는 중단')+' ['+x.name+']('+x.name+'.log) · '+x.seconds+'초').join('\n'),
 '## 수동 검수','[화면 모음](gallery.html) · [Codex](Codex.json) · [Gemini](Gemini.json)\n\n계정 에뮬레이터, 실제 기기, 원작 영상과 음향 대조는 자동 실행 범위 밖입니다.']
 write(join(out,'README.md'),header.join('\n\n')+'\n')
 write(join(out,'gallery.html'),'<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>발라트로 검수 화면</title><style>body{background:#14232b;color:#fff;font:16px system-ui;margin:4vw}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:20px}figure{margin:0;background:#213641;padding:12px}img{width:100%;height:310px;object-fit:contain;background:#101a20}a{color:#ffd280}</style><h1>발라트로 검수 화면</h1><p>이미지를 누르면 원본 크기로 열립니다. 합성한 테스트 상태가 포함됩니다. 원작 대조는 별도로 진행하세요.</p><main>'+images.map(f=>'<figure><a href="'+escape(f)+'"><img loading="lazy" alt="'+escape(f)+'" src="'+escape(f)+'">'+escape(f)+'</a></figure>').join('')+'</main></html>')
 console.log(cases.length+' review cases, '+images.length+' screenshots, '+failed.length+' failed suites')
 if(failed.length)process.exitCode=1
}
run().catch(e=>{console.error(e);process.exitCode=1})
