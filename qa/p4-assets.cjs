// Review the baseline's unassigned group without changing the prior evidence.
const fs=require('fs'),file='qa-results/p4/assets.csv';
const rows=fs.readFileSync(file,'utf8').split(/\r?\n/).slice(1).map(s=>s.split(',')).filter(s=>s[1]==='소속 미확정');
const references={
 brass:'ww-2',onyx:'ww-6 ww-8 ww-10 ww-15',pearl:'ww-6 ww-8 ww-10 ww-15',
 teal:'second-1 second-2',coral:'second-1 second-2',blue:'ww-5 ww-12 ww-47',red:'ww-5 ww-12 ww-47',
 amber:'ww-5 ww-47',white:'ww-5 ww-47',green:'ww-5 ww-47',violet:'ww-5 ww-47',
 pin:'second-19 second-20',cocoa:'second-18',ivory:'second-35 second-45 second-50',hex:'ww-7',clover:'salon-lucky'
};
const other={
 'review-arena':['ww-44','ww-arcade.js'],'review-harbor':['ww-43','ww-arcade.js'],'review-lane':['ww-33','ww-precision.js'],'review-teams':['ww-45','ww-arcade.js'],
 'sport-park':['ww-40','ww-field-sports.js'],'sport-alpine':['ww-31','ww-precision.js'],'sport-orchard':['ww-31','ww-precision.js'],'review-velvet':['ww-3','ww-play-surfaces.css']
};
const result=rows.map(([f,,,hash])=>{
 const name=f.split('/').at(-1).split('.')[0];
 let group='정적 참조 미발견',game='-',src='-';
 if(name in references){game=references[name];src='table-sculpt.css';group='WebGL 미사용 시 대체품'}
 else if(other[name]){[game,src]=other[name];group='경기장 배경'}
 else if(/^ww-2[23](-back)?$/.test(name)||name==='chip-stack'){game='별도 카드게임';src=name==='chip-stack'?'ww-materials.css':'editions.css';group='142종 외부 후보'}
 if(src!=='-'){
  const expression=name.startsWith('sport-')&&src==='ww-precision.js'?name.slice(6):name;
  const line=fs.readFileSync('dist/'+src,'utf8').split('\n').findIndex(l=>l.includes(expression));
  if(line>=0)src+=' '+(line+1);else group='정적 참조 미발견';
 }
 return [f,group,game,src,hash]
});
if(result.length!==30)throw Error('baseline changed');
fs.writeFileSync('qa-results/p4b/shared.csv','\ufeff파일,용도 후보,게임 후보,코드 근거,SHA256\r\n'+result.map(r=>r.join(',')).join('\r\n'));
console.log(result.filter(x=>x[1]==='정적 참조 미발견').map(x=>x[0]));
