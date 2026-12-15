// One row per unresolved P5B item. Only viewport samples count as visible.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const items=read('qa-results/p5b/parts.json').results.filter(a=>!['동일 이름 렌더','조건 설정 장면'].includes(a[4])).sort((a,b)=>Number(b[4]==='관측 안 됨')-Number(a[4]==='관측 안 됨')||a[0]-b[0]);
const games=read('qa-results/p4/inventory.json').rows;
assert.equal(items.length,257);
assert.equal(items.filter(a=>a[4]==='관측 안 됨').length,69);
const signatures={
 5:{pit:'peg.cover'},6:{peg:'pit .*cell.empty'},7:{rail:'rail .*board-grid.hex'},9:{peg:'pit .*cell'},
 11:{back:'domino-back',tray:'domino-rack'},12:{pit:'pit .*cell.empty'},17:{tray:'tray .*komadai'},
 19:{deck:'hana-stock.has-stock'},20:{bar:'mj-sticks',wall:'mj-wall','ivory~5':'aka-|red-five'},
 22:{stack:'pres-group'},24:{deck:'speed-pile'},27:{deck:'deck-pile'},35:{soldier:'player'},37:{glove:'glove'},
 38:{soldier:'batter-bat'},44:{disc:'tg-penalty'},45:{tray:'sixball-next'},
 47:{'ivory~4':'blossom-tile'},48:{deck:'sol-stock|deck-pile'},
 26:{back:'card-back|card.back|deck-pile'},50:{tray:'stone-cup'},51:{panel:'score-note'},54:{back:'playing.back'},55:{court:'reverse-face'},
 56:{card:'playing(?!.*back).*component-frame',back:'playing.*back'},
 60:{bid:'hand-card.*bid|bid.*hand-card'},57:{card:'metal-',panel:'math-key|op-key'},59:{deck:'reserve-pack'},63:{deck:'reserve-pack'},
 66:{pit:'heap-choice'},78:{square:'spent-board'},80:{rail:'sos-rail'},81:{rail:'cord-glint|cord-shadow'},
 82:{flag:'goal-top|goal-bottom'},84:{panel:'visited-stud'},87:{ring:'ring.r[1-6]'},88:{pit:'frog-well'},
 89:{glass:'water-rim'},95:{light:'bulb',keycap:'lamp.lamp'},96:{ivory:'tile-ivory-clue',panel:'tile-ivory\\.'},
 97:{bar:'panel clue'},99:{panel:'tile-ivory-clue'},101:{bar:'cage-border',panel:'tile-ivory\\.'},102:{square:'math-key'},
 103:{rail:'tray lineSlots',glaze:'tactile-tile-'},106:{back:'bag-lid|clover-back'},
 107:{deck:'penalty-pack',back:'card-back.*penalty-pack'},112:{back:'schotten-back'},
 115:{paper:'scandal|gossip|faux-pas',banknote:'money-face'},116:{black:'black-counter|chip-black',white:'white-counter|chip-white',court:'face-llama'},
 117:{paper:'rule-stack',deck:'discard-count'},118:{bone:'tile-worms-',back:'turned-worm|tile-back'},119:{card:'card-face'},
 136:{pit:'prints/comet '},138:{pit:'prints/pearl '},139:{pit:'prints/volcano '},
 129:{station:'prints/stamp |pieces/stamp '},130:{station:'prints/peak |pieces/peak '},131:{station:'prints/bridge |pieces/bridge ',coin:'pieces/coin rail-fare'},
 123:{deck:'pattern-pack'},124:{tray:'pieces/tray row'},128:{coin:'pieces/coin |rail-fare'},
};
for(const [a,b] of [[18,17],[49,48],[67,66],[68,66],[100,96]])signatures[a]=signatures[b];
signatures[49]={...signatures[48],back:'sol-stock|card-back'};
for(let i=56;i<=59;i++)(signatures[i]??={}).chip='bank-pile';
for(const i of [125,126,127,132,133,134,135])signatures[i]=signatures[124];
for(const i of [140,141,142])signatures[i]={bid:'bid-card-face'};
const root='qa-results/studio142/',dest='qa-results/p5c/',results=[],errors=new Set(),absent=new Set();
const cache=new Map();
function records(id){
 if(cache.has(id))return cache.get(id);
 const {key}=games[id-1],out=[];
 for(const tag of ['p4d-p5c-p5bparts','p4d-p5cseek','p4d-p5c']){
  const file=root+tag+'/'+key+'.json';
  if(!fs.existsSync(file)){if(!tag.endsWith('seek'))absent.add(file);continue}
  const x=read(file);
  if(x.error||x.errors?.length){errors.add(file);continue}
  const add=(items,phase,mode)=>{for(const signal of items||[])out.push({signal,phase,file,mode:x.injected?'조건부':mode})};
  for(const [i,v] of (x.stages||[]).entries()){
   add(v.detail,'장면'+i,'화면');add(v.scroll,'스크롤'+i,'화면');add(v.paint,'그리기'+i,'판면');
   add(Object.keys(v.after||{}),'입력 후'+i,'배치')
  }
  add(x.paint,'경기 동작','판면');
  for(const v of x.views||[])add(v.detail,v.selector,'화면');
  for(const k of ['live','after'])add(Object.keys(x[k]?.drawn||{}),k,'배치')
 }
 cache.set(id,out);return out
}
for(const [id,name,label,kind,prior,,,,sig] of items){
 const test=new RegExp(signatures[id]?.[kind]||sig,'i');
 const hits=records(id).filter(z=>z.mode==='판면'?z.signal.split(' ')[0]===kind:test.test(z.signal));
 const rendered=z=>/^(pieces|prints|canvas)\//.test(z.signal);
 const hit=hits.find(z=>z.mode==='화면'&&rendered(z))||hits.find(z=>z.mode==='판면')||hits.find(z=>z.mode==='조건부'&&rendered(z))||hits.find(z=>z.mode==='화면')||hits[0];
 const grade=!hit?'미관측':hit.mode==='판면'?'캔버스 실행':hit.mode==='배치'?'배치 단서':hit.mode==='조건부'?'조건부 장면':!rendered(hit)?'표시 요소':hit.signal.startsWith('prints/')?'인쇄면 후보':'모델 후보';
 results.push([id,name,label,kind,prior,grade,hit?.signal||'',hit?.phase||'',hit?.file||'',test.source]);
}
function count(list){const t={};for(const x of list)t[x[5]]=(t[x[5]]||0)+1;return t}
const stats={all:count(results),first:count(results.slice(0,69)),missing:absent.size,errors:[...errors]};
console.log(stats);
console.log(results.filter(x=>['미관측','표시 요소','배치 단서'].includes(x[5])).map(x=>x[0]+x[2]+x[5][0]).join(' '));
if(process.argv.includes('--publish')){
 assert.equal(absent.size,0);assert.equal(errors.size,0);
 fs.writeFileSync(dest+'parts.json',JSON.stringify({stats,results},null,1));
 const header=['번호','게임','항목','목록 형식','P5B','P5C','렌더 신호','장면','근거','검색식'];
 fs.writeFileSync('QA-142-P5C-PARTS-KO.csv','\ufeff'+[header,...results].map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'));
}
