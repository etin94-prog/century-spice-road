// Correlate catalogue rows with faces used by the table, excluding the preview.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const rows=read('qa-results/p5/parts.json').report.filter(a=>a[4].startsWith('개별'));
const games=read('qa-results/p4/inventory.json').rows;
assert.equal(rows.length,349);
const byID={
 2:{square:'piece.ink|piece.box|seal'},3:{tray:'die-empty',paper:'score-cell'},
 5:{lens:'peg|answer',pit:'slot|answer'},6:{peg:'mill-point|point|cell.legal|cell.white-stone|cell.black-stone'},7:{rail:'hex-edge|goal-edge|board-grid.hex'},
 9:{peg:'piece.cell'},11:{bone:'domino-end|domino.face|ivory',back:'domino.back|domino-back',tray:'domino-hand|domino-rack'},
 12:{pit:'piece.cell.empty'},13:{star:'safe|star'},14:{black:'dark-chip',white:'light-chip',rail:'bar-slot'},
 17:{promoted:'promoted',tray:'komadai|koma-hand'},19:{back:'hana-back',deck:'hana-pocket|hana-deck'},
 20:{bar:'riichi-stick',wall:'wall|mj-back'},21:{'season~0':'last-face.*number','season~1':'last-face.*action'},
 22:{stack:'pres-group|pile-top'},24:{deck:'pile|speed-base'},26:{deck:'trophy|prize|deck'},27:{deck:'stock|deck|pile'},
 28:{back:'ring-draw|card-back'},29:{golf:'golf-ball',flag:'flag',pit:'hole',bar:'club'},
 30:{bar:'cue-stick',pit:'pocket'},31:{pit:'gutter'},32:{bull:'bullseye'},
 33:{pit:'pocket'},34:{soldier:'player|athlete',rail:'net',racket:'court-racket'},
 35:{soldier:'player|footballer',rail:'rail|rod',goal:'goal'},36:{bull:'house',bar:'brush'},
 37:{worker:'boxer',rail:'rope'},38:{bat:'batter-bat',soldier:'batter|fielder',square:'base-pad'},
 39:{goal:'goal'},40:{racer:'red-car|blue-car',rail:'track',flag:'finish'},41:{fish:'trout',bar:'rod'},
 42:{vehicle:'-tank',block:'rocks|tire',flag:'flag'},44:{bull:'tg-gold',disc:'tg-penalty|tg-black|tg-bad',glass:'balloon'},
 45:{tray:'next-ball|waiting'},46:{gem:'path-jewel',turtle:'path-turtle'},
 48:{deck:'sol-stock'},50:{tray:'captured|prisoner'},51:{sharp:'button.black',panel:'score|music|sheet'},
 52:{hrail:'component-wall.bottom',vrail:'component-wall.right'},
 55:{court:'playing.legal|double-face'},57:{panel:'operator|metal-black'},60:{black:'black-bid|black-tile',white:'white-bid|white-tile',bid:'playing.*-tile'},
 61:{paper:'playing|reward'},62:{marker:'claim-|marker.side[01]',pit:'bingo-slot|marker.side-1'},63:{deck:'carry|stack'},64:{pit:'rock-stand|pedestal'},
 66:{pit:'heap-choice'},69:{block:'poison|piece-mark'},72:{hrail:'join-right|join-left|domino-half-.*-[lr]',vrail:'join-up|join-down|domino-half-.*-[bt]'},
 77:{teal:'pieces/ring'},78:{square:'spent-board'},80:{rail:'sos-line|complete-line'},81:{peg:'sim-vertex',rail:'sim-edge|sim-line'},
 82:{flag:'side[01].sculpt-cell'},83:{block:'barricade'},84:{panel:'visited|visited-cell'},
 86:{panel:'ivory-piece',pit:'empty-slot|tile-slot'},87:{bar:'spindle'},88:{pit:'empty-slot|cell.legal'},
 89:{jug:'glass.short',talljug:'glass.tall',glass:'water|liquid|level'},92:{gem:'cut-gem'},
 94:{card:'cell.set',ring:'circle|round',diamond:'diamond',square:'square'},
 95:{light:'bulb|lamp-',keycap:'sequence-key|lamp-socket'},
 96:{ivory:'cell.fixed',panel:'cell.box|tile-ivory'},97:{cross:'crossed|excluded',bar:'clue|hint-row'},
 98:{bar:'scale-beam|beam',bowl:'scale-pan|pan-coins',weight:'coin-relief'},99:{panel:'cell.fixed|tile-ivory-clue'},
 100:{panel:'ivory-piece',ivory:'cell.fixed'},101:{panel:'ivory-piece',bar:'cage|group-line'},102:{panel:'ivory-piece',square:'operation|operator'},
 103:{glaze:'ceramic|tile-',first:'first-player|first-tile|first-token|tile-first',disc:'factory|plate',rail:'pattern|line-slot',square:'wall-print|wall-cell'},
 104:{card:'expedition|card-rack|salon-linen|card-linen',bid:'invest|wager'},105:{climber:'runner-white',flag:'summit-flag'},
 106:{pouch:'garden-bag',back:'clover-back|tile-back'},107:{card:'cattle|face-bulls|six-|bull|penalty-seal|printed-card',deck:'penalty-pile|penalty-stack'},
 109:{house:'pieces/card|house|property',banknote:'cheque|check-|banknote',coin:'token-stack'},110:{tray:'night-mat|casino-mat'},
 111:{chip:'token-stack|thanks-chip',card:'card-face|number-card|printed-card|number-'},
 112:{card:'card-rack|clan-|troop'},113:{card:'chameleon|colour-|color-|printed-card',court:'joker|bonus|wild',paper:'row-card|row-start'},
 114:{column:'bore-column',block:'bore-block',bore:'bore-'},
 115:{card:'luxury',court:'prestige',paper:'disgrace|scandal|penalty',banknote:'money|banknote|cash-'},
 116:{card:'face-[0-9]|number-|printed-card',court:'lama-|llama',white:'chip-white',black:'chip-black'},
 117:{paper:'command',deck:'discard|rule-deck'},118:{bone:'worm|domino|tile-'},119:{'deck~1':'ascending|up-pile|pile-up','deck~2':'descending|down-pile|pile-down'},
 120:{block:'cube-blank|cube-empty',cross:'cube-x|cube-cross',ring:'cube-o|cube-ring|cube-circle'},
 122:{card:'hazard|danger',court:'relic',camp:'camp|tent'},123:{card:'card-face|attribute|set-card|printed-card'},
 124:{panel:'slot-well|goal|target-slot'},125:{glaze:'tile-|lantern'},126:{glaze:'tile-|pottery'},127:{glaze:'tile-|coral'},
 128:{rail:'rail|lineSlot',coin:'fare|coin'},129:{rail:'rail|lineSlot',station:'station'},130:{rail:'rail|lineSlot',station:'station'},
 131:{station:'station|junction',coin:'fare|coin'},137:{pit:'carriage'}
};
for(const [v,source] of [[18,17],[43,42],[49,48],[53,52],[65,61],[67,66],[68,66],[73,72]])byID[v]=byID[source];
const common={card:'order-face|card.tt-tilt.*pip|playing-card|printed-card|playing[. ]|playing$|contract|order-card',court:'card.tt-tilt.*court|court-card',deck:'salon-deck|pack[0-9]|card-stock|draw-pile|stock-pile|draw-deck|deck-back',back:'bid-card-back|card-back|playing.back|face-down|salon-back|card.back|hidden-face|deck-back',chip:'bet-chip|chip-call|chip-raise',bid:'bid-card-face|hand-card|bid-card|bid-face|offer-card|bid-|paddle',tray:'supply|market|tile-tray|rack-slot',pit:'well|bank-slot|bankSlot|vault-slot'};
const results=[],totals={},missing=new Set(),bad=new Set();
for(const [id,name,label,kind,,,legacy] of rows){
 const {key}=games[id-1];const root='qa-results/studio142/',f=root+'p4d-p5b/'+key+'.json',g=root+'p4d-p5bparts/'+key+'.json';
 const all=[];
 const extra=root+'p4d-p5bseek/'+key+'.json';
 if(fs.existsSync(extra)){
   const y=read(extra);
   if(y.error||y.errors.length)bad.add(key);
   if(y.read)for(const scene of y.views)add(extra,(y.injected?'조건 설정 ':'스크롤 ')+scene.selector,scene.detail);
 }
 if(id===97&&kind==='cross'){
   const tap=root+'p4d-reach/second-46.json',x=read(tap);
   if(x.marked?.[0]&&x.cleared)add(tap,'표시 및 해제',[x.marked[1]]);
 }
 function add(file,phase,keys){for(const v of keys||[])all.push({file,phase,v})}
 for(const file of [g,f,legacy]){
   if(!fs.existsSync(file)){missing.add(key);continue}
   const x=read(file);
   if(x.error||x.errors.length||file===g&&x.stages?.length!==2)bad.add(key);
   if(file===f){
    for(const k of ['live','after'])add(file,k,Object.keys(x[k]?.drawn||{}));
   }else for(const [i,t] of x.stages.entries()){
    add(file,'장면'+i,t.detail);add(file,'스크롤'+i,t.scroll);
    for(const k of ['mesh','after'])add(file,i+'-'+k,Object.keys(t[k]||{}))
   }
 }
 if(fs.existsSync(f))for(const [k,items] of Object.entries(read(f).links||{})){
   for(const item of items)for(const face of item.self)add(f,'배치 DOM',[face+' '+k]);
 }
 const variant=kind.startsWith('flower~')?'kind'+'LARC'[kind.at(-1)]:kind.startsWith('ivory~')?
 (id===47?['man','sou','pinzu','honor','flower']:['man','pinzu','sou','honor','dora-tile','aka-'])[kind.at(-1)]:'';
 const sig=variant||byID[id]?.[kind]||common[kind]||kind;
 const actual=id===94&&kind==='diamond'?'triangle':kind;
 const exact=new RegExp('^(pieces/|canvas[ /]|prints/)'+actual+'(?: |$)','i');
 const detail=new RegExp(sig,'i');
 // Prefer a normal game over a constructed scene when both support the same identification.
 all.sort((a,b)=>Number(a.phase.startsWith('조건 설정'))-Number(b.phase.startsWith('조건 설정')));
 const match=all.find(o=>exact.test(o.v)&&!o.phase.startsWith('조건 설정'))||all.find(o=>exact.test(o.v));
 const linked=all.find(o=>!o.v.startsWith('dom ')&&detail.test(o.v));
 const element=all.find(o=>detail.test(o.v));
 const found=match||linked||element;
 const verdict=found?.phase==='배치 DOM'?'렌더 연결·가시성 미확인':found?.phase.startsWith('조건 설정')?'조건 설정 장면':match?'동일 이름 렌더':linked?'공용·변형 후보':element?'DOM 단서':'관측 안 됨';
 totals[verdict]=(totals[verdict]||0)+1;
 results.push([id,name,actual===kind?label:'삼각 (기존 마름모 오류)',actual,verdict,found?.v||'',found?.phase||'',found?.file||g,sig,match?'소재·가림 육안 확인':linked?'공용 모델 또는 인쇄면의 개별 상태 확인':element?'게임판의 실제 렌더러와 연결 확인':'해당 상황 재현 후 표시 여부 및 대체 모델 확인'])
}
console.log(totals,'incomplete',missing.size,'errors',bad.size,[...bad].slice(0,12));
if(process.argv.includes('--publish')){
 assert.equal(missing.size,0);
 fs.writeFileSync('qa-results/p5b/parts.json',JSON.stringify({totals,results,bad:[...bad]},null,1));
 fs.writeFileSync('QA-142-P5B-PARTS-KO.csv','\ufeff'+[['번호','게임','구성품','모형','근거 구분','화면 신호','장면','원본 파일','대조 패턴','남은 검증'],...results].map(a=>a.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
