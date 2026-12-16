const os=require('os'),{spawn}=require('node:child_process');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
process.env.QA_HTTP_PORT||='18388';
process.env.GAME_URL='http://127.0.0.1:'+process.env.QA_HTTP_PORT+'/';
require('./serve.cjs');
const jobs=process.argv.length>2?process.argv.slice(2):['rejoin-release','gostop-browser','match-history'];
function next(code){
 if(code!==0||!jobs.length)process.exit(code??1);
 const job=jobs.shift(),env={...process.env};
 if(job==='match-history')delete env.QA_HTTP_PORT;
 spawn(process.execPath,[require.resolve('./'+job+'.cjs')],{stdio:'inherit',env}).once('exit',next)
}
setTimeout(()=>next(0),250)
