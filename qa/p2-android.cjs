// Read-only sampling while playing on one connected Android phone.
// node qa/p2-android.cjs [minutes] (use wireless ADB for discharge tests).
'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
const sdk=process.env.ANDROID_HOME||process.env.ANDROID_SDK_ROOT||
  path.join(process.env.LOCALAPPDATA||'', 'Android','Sdk');
const local=path.join(sdk,'platform-tools',process.platform==='win32'?'adb.exe':'adb');
const args=process.env.ANDROID_SERIAL?['-s',process.env.ANDROID_SERIAL]:[];
const adb=(...argv)=>execFileSync(fs.existsSync(local)?local:'adb',args.concat(argv),{encoding:'utf8',timeout:15000});
const minutes=Number(process.argv[2]||15);
if(!Number.isInteger(minutes)||minutes<1||minutes>120)throw Error('Expected 1 to 120 minutes');
function sample(){
 const raw=adb('shell','dumpsys','battery');
 const num=key=>{
   const found=raw.match(new RegExp('^\\s*'+key+':\\s*(-?\\d+)','im'));
   return found?Number(found[1]):null;
 };
 const temperature=num('temperature'),level=num('level'),scale=num('scale');
 if(temperature==null||temperature<=0||level==null||!scale)throw Error('Battery telemetry unavailable');
 const powered=/powered:\s*true/i.test(raw);
 return {time:new Date().toISOString(),batteryC:temperature/10,percent:level/scale*100,powered};
}
async function run(){
 if(adb('get-state').trim()!=='device')throw Error('Android device unavailable');
 const rows=[];
 for(let i=0;i<=minutes;i++){
   if(i)await new Promise(resolve=>setTimeout(resolve,60000));
   const row=sample();rows.push(row);console.log(JSON.stringify(row));
 }
 const start=rows[0],end=rows.at(-1);
 console.log(JSON.stringify({minutes,peakBatteryC:Math.max(...rows.map(r=>r.batteryC)),
  batteryChangeC:+(end.batteryC-start.batteryC).toFixed(1),
  dischargePoints:rows.some(r=>r.powered)?null:start.percent-end.percent}));
}
run().catch(error=>{console.error(error.message);process.exitCode=1});
