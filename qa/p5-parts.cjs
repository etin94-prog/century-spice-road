const fs=require('node:fs'),read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const dir='qa-results/studio142/p4d-p5parts/',games=read('qa-results/p4/inventory.json').rows;
const report=[],issues=[],totals={games:0,events:0,seen:0,changed:0,matched:0};
const special=read('qa-results/studio142/p4d-p5special/ww-8.json');
for(const {id,name,key,parts} of games){
 const file=dir+key+'.json';if(!fs.existsSync(file))continue;
 const {stages=[],errors,error}=read(file);
 if(error||errors.length||stages.length!==2||stages.some(s=>!s.input?.press||!s.input.clean||!Object.keys(s.mesh).length||s.input.leak))issues.push([key,error||errors[0]||'input/model']);
 totals.games++;
 const keys=[];
 for(const v of stages){
  totals.events+=+(v.input?.press>0);
  totals.seen+=+!!Object.keys(v.mesh).length;
  totals.changed+=+!!v.changed;
  keys.push(...Object.keys(v.mesh),...Object.keys(v.after||{}))
 }
 const forms=new Set(keys.map(k=>k.startsWith('canvas ')?k.slice(7):k.split(' ')[0].split('/')[1]).filter(Boolean));
 if(key==='ww-8'&&!special.error&&special.events.filter(x=>x.actual?.includes('pieces/crown')).length===2)forms.add('crown');
 for(const {kind,form,label} of parts){
  const exact=forms.has(kind)||forms.has(form);
  const variant=key==='ww-1'&&forms.has('seed')&&keys.some(k=>k.endsWith('i.'+kind));
  if(exact||variant)totals.matched++;
  report.push([id,name,label,kind,exact?'동일 모델명 관측':variant?'씨앗 색상 확인':'개별 연결 추가 대조',[...forms].join(' '),file]);
 }
}
console.log(totals,issues);
if(process.argv.includes('--publish')){
 if(totals.games!==142||report.length!==459)throw Error('incomplete');
 fs.writeFileSync('QA-142-P5-PARTS-KO.csv','\ufeff'+[['번호','게임','구성품','모델','진행 화면 근거','관측 모델','자료'],...report].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'));
 fs.writeFileSync('qa-results/p5/parts.json',JSON.stringify({totals,issues,report}))
}