// Launch a local server and capture finished tables. Use IDs to rerun a subset.
const phase=process.env.ART_RUN || 'complete';
const order=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:142},(_,i)=>i+1);
process.env.QA_HTTP_PORT ||= '8204';
const fs=require('fs'),{chromium}=require("playwright"),path=require('path');
require('./serve.cjs');
const root=path.join(require('os').tmpdir(),'table-review-p1-'+phase);fs.mkdirSync(root,{recursive:true});
const ids=fs.readFileSync('dist/table-relief.js','utf8').match(/const salon='([^']+)'/)[1].split(' ');
const seq=Array.from({length:51},(_,i)=>i+1);
const routes=[...seq.filter(n=>n!==22&&n!==23).map(n=>'world-table.html?game='+n),'salon.html?game=go&from=worldwide','second-piano.html',...seq.map(n=>'second.html?game='+n),...ids.map(id=>id==='vegas'?'vegas.html':'salon.html?game='+id)];
(async()=>{
const b=await chromium.launch({channel:process.env.QA_CHANNEL||'msedge',args:['--disable-gpu']});
const data=[];
const ctx=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
await ctx.addInitScript(()=>{let s=83932;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)});
let count=0;
async function worker(){
const p=await ctx.newPage();let errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()===404)errors.push(r.url())});
while(count<order.length){
const id=order[count++],url=routes[id-1];errors=[];
try{
await p.goto('http://127.0.0.1:'+process.env.QA_HTTP_PORT+'/'+url,{waitUntil:'load',timeout:80000});
if(id===110)await p.evaluate(()=>{document.querySelector('#start')?.click();document.querySelector('#action')?.click()});
await p.waitForFunction(()=>document.documentElement.dataset.stock,null,{timeout:10000}).catch(()=>{});
await p.evaluate(()=>document.fonts.ready);
if(id===110)await p.waitForSelector('#dice .cast-cube',{timeout:8000});
if([103,106,107,109].includes(id))await p.waitForSelector('[data-cast-face]',{timeout:8000});
await p.waitForTimeout(220);
const state=await p.evaluate(()=>{
const root=document.documentElement,cls={};
for(const el of document.querySelectorAll('main *')){
if(el.getBoundingClientRect().width<5)continue;
for(const c of el.classList)cls[c]=(cls[c]||0)+1;}
const bad=[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.offsetWidth).length;
return {stock:root.dataset.stock,model:root.dataset.sculpt,faces:document.querySelectorAll('[data-cast-face],.cast-cube').length,title:document.title,profile:root.dataset.profile,wide:root.scrollWidth-innerWidth,bad,cls}
});
await p.screenshot({path:path.join(root,id+'.jpg'),type:'jpeg',quality:85,timeout:18000});
data.push({id,url,...state,errors});
if(!state.stock||+state.profile!==id||errors.length||state.bad)console.log(id,state.profile,errors.slice(0,2),state.bad);
}catch(e){console.log('FAIL',id,e.message.slice(0,120));data.push({id,errors:[e.message]})}
if(count%25===0)console.log('progress',count);
}}
await Promise.all(Array.from({length:1},worker));
fs.writeFileSync(path.join(root,'report.json'),JSON.stringify(data.sort((a,b)=>a.id-b.id)));
console.log(root,data.length,'errors',data.filter(d=>d.errors.length||d.bad||!d.stock).length,'wide',data.filter(d=>d.wide>1).map(d=>d.id));
return data.every(d=>d.stock&&+d.profile===d.id&&!d.errors.length&&!d.bad&&d.wide<=1);
})().then(ok=>process.exit(ok?0:1),e=>{console.error(e);process.exit(1)})