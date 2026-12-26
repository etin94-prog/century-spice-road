// Lists visible controls under 44px and clipped text in the nine fixed scenes.
// NODE_PATH must include Playwright; CHROME_BIN may point at Chrome.
// node qa/touch-audit.cjs [game ...] [--size=390x844] [--shots=dir] [--max=n]   --max fails when a game has more small controls.
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path')
const {games}=require('./scene-games.cjs')
const args=process.argv.slice(2),opt=k=>args.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]
const ids=args.filter(a=>!a.startsWith('--')),[width,height]=(opt('size')||'390x844').split('x').map(Number)
const port=Number(process.env.SCENE_PORT||18943),base='http://127.0.0.1:'+port
const measure=()=>{
 const shown=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&r.height&&s.visibility!=='hidden'&&r.bottom>0&&r.top<innerHeight?r:null}
 const small=[],clipped=[]
 for(const e of document.querySelectorAll('button,a[href],select,input,[role=button]')){
  const r=shown(e);if(!r)continue
  // An ::after hit area counts when it reaches past the control.
  const a=getComputedStyle(e,'::after'),grow=a.content!=='none'&&a.position==='absolute'?k=>Math.max(0,-parseFloat(a[k])||0):()=>0
  const w=Math.round(r.width+grow('left')+grow('right')),h=Math.round(r.height+grow('top')+grow('bottom'))
  if(w<44||h<44)small.push((e.innerText||e.ariaLabel||e.title||e.tagName).trim().replace(/\s+/g,' ').slice(0,14)+' '+w+'×'+h+' ['+(e.dataset.a||e.dataset.act||e.className||e.id)+']')
 }
 for(const e of document.querySelectorAll('small,span,b,p,button'))if(shown(e)&&getComputedStyle(e).textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)clipped.push(e.innerText.trim().slice(0,30))
 return {small,clipped,scroll:[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]}
}
;(async()=>{
 const server=spawn(process.execPath,[path.join(__dirname,'scene-serve.cjs'),String(port)],{env:{...process.env,SCENE_NO_OBSERVE:'1'},stdio:'ignore',windowsHide:true})
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
 let failed=0
 try{
  for(let n=0;n<80;n++){try{if((await fetch(base+'/__scenes')).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
  for(const id of ids.length?ids:Object.keys(games)){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true});p.setDefaultTimeout(30000)
   try{
    await p.goto(base+'/__scene/'+id,{waitUntil:'domcontentloaded'});await p.waitForURL('**/'+games[id].page+'*',{waitUntil:'domcontentloaded'});await games[id].resume(p,games[id]);await p.waitForTimeout(900)
    const r=await p.evaluate(measure)
    console.log(id,width+'x'+height,'small',r.small.length,'| overflow',r.scroll.join(','),'| clipped',r.clipped.join(' / ')||'-');for(const s of r.small)console.log('  ',s)
    if(opt('max')!=null&&r.small.length>+opt('max'))failed++
    if(opt('shots')){fs.mkdirSync(opt('shots'),{recursive:true});await p.screenshot({path:path.join(opt('shots'),id+'-'+width+'x'+height+'.png')})}
   }catch(e){failed++;console.log('FAIL',id,String(e.message).split('\n')[0])}
   await p.close()
  }
 }finally{await browser.close();server.kill()}
 process.exitCode=failed?1:0
})()
