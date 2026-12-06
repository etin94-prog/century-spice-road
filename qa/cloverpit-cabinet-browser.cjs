// Serve over loopback so WebGL can use the same-origin image textures.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const server=require('node:http').createServer((req,res)=>{
 const file=path.basename(req.url)
 if(!/^cloverpit[\w.-]*$/.test(file)){res.writeHead(404);return res.end()}
 res.end(fs.readFileSync(path.join(__dirname,'../dist',file)))
})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:'+server.address().port+'/cloverpit.html')
  const shot=async file=>{if(process.env.CLOVER_SHOTS)await p.screenshot({path:path.join(process.env.CLOVER_SHOTS,file+'.png')})}
  await p.click('[data-a=room]');await p.waitForSelector('.interact:enabled')
  await p.waitForTimeout(500);await shot('cell-http')
  await p.click('[data-room=toilet]');await p.click('[data-a=toilet][data-k=small]')
  assert(await p.evaluate(()=>Pit.P.open(Pit.decode(localStorage.getItem('board.cloverpit.v1')),'small')))
  await p.keyboard.press('Escape')
  await p.click('[data-a=start][data-k="1"]');await p.click('.handle')
  await p.waitForSelector('.reels:not(.rolling)');await shot('cabinet-http')
  await p.reload();assert.equal(await p.locator('.handle').count(),1)
  assert.deepEqual(errors,[])
  console.log('HTTP room, toilet unlock, lever animation and reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
