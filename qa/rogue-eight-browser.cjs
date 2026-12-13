// Run the eight in-scope browser suites against a private loopback server.
// Set NODE_PATH for Playwright and CHROME_BIN for a nonstandard Chrome install.
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const cwd=path.join(__dirname,'..')
const port=Number(process.env.QA_HTTP_PORT||18934)
const base='http://127.0.0.1:'+port
const names=['dng','rh','ins','passant','landlord','cloverpit','gambonanza','guseulbi']
const requested=process.argv.slice(2)
if(requested.some(n=>!names.includes(n)))throw Error('Unknown suite')
const env={...process.env,QA_HTTP_PORT:String(port),QA_HTTP_HOST:'127.0.0.1',BOARD_PREVIEW_KEY:''}
const start=(args,config)=>spawn(process.execPath,args,{cwd,env:config,stdio:'inherit',windowsHide:true})
const server=start(['qa/serve.cjs'],env)
process.on('exit',()=>server.kill())
async function main(){
 let ready=false
 for(let attempt=0;attempt<120;attempt++){
  await new Promise(done=>setTimeout(done,250))
  if(server.exitCode!==null)throw Error('Local server failed to start')
  try{const res=await fetch(base+'/index.html');await res.text();if(res.ok){ready=true;break}}catch{}
 }
 if(!ready)throw Error('Server timeout')
 for(const name of requested.length?requested:names){
  console.log('START',name)
  const url=['landlord','dng'].includes(name)?[base+'/']:[]
  const child=start(['qa/'+name+'-browser.cjs',...url],{...env,INS_URL:base+'/',GAME_URL:name==='cloverpit'?base+'/cloverpit.html':base})
  const [code]=await once(child,'exit')
  console.log(code===0?'PASS':'FAIL',name)
  if(code!==0)process.exitCode=1
 }
}
main().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.kill())
