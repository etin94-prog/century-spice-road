// Frame watch for the table. With ?perf=1 (or after it was once opened that way) a small panel shows the frame rate,
// the frames that took too long and in what scene, and copies a report to send. Without it, the same watch quietly
// turns on the light mode on a device that keeps dropping frames, and remembers that it did.
(function(){
  const root=document.documentElement,params=new URLSearchParams(location.search);
  const store=(key,value)=>{try{if(value===undefined)return localStorage.getItem(key);if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);}catch{return null;}};
  if(params.get('perf')==='1')store('cept-perf','1');
  if(params.get('perf')==='0')store('cept-perf',null);
  if(params.get('lite')==='0'){store('cept-lite',null);store('cept-lite-off','1');}
  if(params.get('lite')==='1'){store('cept-lite','1');store('cept-lite-off',null);}
  const showPanel=store('cept-perf')==='1';
  if(store('cept-lite')==='1')root.classList.add('cept-lite');
  // The light mode says so once, briefly, and can be turned back in the options (no address to edit on a phone).
  const liteText='화면이 자주 끊겨 가벼운 연출로 바꿨습니다. 옵션(♪)에서 되돌릴 수 있습니다.';
  const syncLite=()=>{const box=document.getElementById('liteMotion');if(box)box.checked=root.classList.contains('cept-lite');};
  const announceLite=()=>{
    syncLite();const notice=document.getElementById('notice');if(!notice)return;
    notice.textContent=liteText;setTimeout(()=>{if(notice.textContent===liteText)notice.textContent='';},5000);
  };
  const liteBox=document.getElementById('liteMotion');
  if(liteBox){
    syncLite();
    liteBox.onchange=()=>{
      root.classList.toggle('cept-lite',liteBox.checked);
      if(liteBox.checked){store('cept-lite','1');store('cept-lite-off',null);}else{store('cept-lite',null);store('cept-lite-off','1');}
    };
  }
  const scene=()=>{
    try{
      if(typeof s!=='object'||!s)return 'lobby';
      const fx=['draw-show','chain-info','lap-bonus','dice-spin','map-effect','card-flight','walking-cepter'].filter(c=>document.querySelector('.'+c));
      return (s.battle?'battle':s.phase)+(fx.length?' · '+fx.join('+'):'');
    }catch{return '?';}
  };
  let observes=false;
  const record={since:Date.now(),frames:0,long:0,over100:0,blockedMs:0,worst:0,scenes:{}};
  let last=performance.now(),window10=[];
  const tick=now=>{
    const gap=now-last;last=now;
    const game=document.getElementById('game');
    // Only frames while a match is on screen and the tab is in front count.
    if(game&&!game.hidden&&document.visibilityState==='visible'&&gap<2000){
      record.frames++;
      // Long frames are counted here only where the browser does not report them itself.
      if(!observes&&gap>50){
        record.long++;record.blockedMs+=gap-16.7;if(gap>100)record.over100++;record.worst=Math.max(record.worst,gap);
        const k=scene(),e=record.scenes[k]||(record.scenes[k]={n:0,ms:0,worst:0});e.n++;e.ms+=gap;e.worst=Math.max(e.worst,gap);
        if(!/battle/.test(k)&&gap>80&&now>15000)window10.push(now);
      }
      // Ten frames over 80 ms outside battle within ten seconds, after the first moments of loading: this device is
      // struggling, so the light mode comes on.
      if(!observes)window10=window10.filter(t=>now-t<10000);
      if(!observes&&window10.length>=10&&!root.classList.contains('cept-lite')&&store('cept-lite-off')!=='1'){
        root.classList.add('cept-lite');store('cept-lite','1');window10=[];
        announceLite();
      }
    }
    if(panel)paint(now);
    requestAnimationFrame(tick);
  };
  let panel=null,painted=0,fpsFrames=0,fpsSince=performance.now(),fps=0;
  const paint=now=>{
    fpsFrames++;
    if(now-fpsSince>=1000){fps=Math.round(fpsFrames*1000/(now-fpsSince));fpsFrames=0;fpsSince=now;}
    if(now-painted<500)return;painted=now;
    panel.querySelector('b').textContent=fps+' fps';
    panel.querySelector('span').textContent='긴 프레임 '+record.long+' · 0.1초+ '+record.over100+' · 최악 '+Math.round(record.worst)+'ms'+(root.classList.contains('cept-lite')?' · 가벼운 연출':'');
  };
  const entries=[];
  let activeBattle;
  window.ceptBattleTiming={
    entries,
    begin(state,start){
      activeBattle={attacker:state.battle.inv,round:state.round,start};
      entries.push(activeBattle);if(entries.length>48)entries.shift();
    },
    mark(key,row=activeBattle){
      if(row&&row[key]==null)row[key]=Math.round((performance.now()-row.start)*10)/10;
    },
    frame(key){
      const row=activeBattle;
      requestAnimationFrame(()=>this.mark(key,row));
    },
    cards(stage){
      const row=activeBattle;
      Promise.all([...stage.querySelectorAll('.duel-card > img')].map(img=>img.decode())).then(()=>{
        requestAnimationFrame(()=>this.mark('cardsReady',row));
      }).catch(()=>{});
    }
  };
  const report=()=>{
    const scenes=Object.entries(record.scenes).sort((a,b)=>b[1].ms-a[1].ms).slice(0,12).map(([k,v])=>k+' — '+v.n+'회, 최악 '+Math.round(v.worst)+'ms');
    const minutes=((Date.now()-record.since)/60000).toFixed(1);
    return ['컬드셉트 성능 기록',navigator.userAgent,innerWidth+'×'+innerHeight+' · dpr '+devicePixelRatio+' · '+minutes+'분',
      '프레임 '+record.frames+' · 50ms+ '+record.long+' · 100ms+ '+record.over100+' · 막힌 시간 '+Math.round(record.blockedMs)+'ms · 최악 '+Math.round(record.worst)+'ms',
      '가벼운 연출: '+(root.classList.contains('cept-lite')?'켜짐':'꺼짐'),'장면별:',...scenes,...entries.map(row=>'전투 진입(ms) '+JSON.stringify(row))].join('\n');
  };
  if(showPanel){
    panel=document.createElement('div');panel.className='perf-panel';panel.setAttribute('role','status');
    const fpsLine=document.createElement('b'),detail=document.createElement('span'),copy=document.createElement('button'),reset=document.createElement('button');
    copy.type=reset.type='button';copy.textContent='기록 복사';reset.textContent='초기화';
    copy.onclick=async()=>{const text=report();try{await navigator.clipboard.writeText(text);copy.textContent='복사됨';}catch{prompt('아래 기록을 복사해 보내 주세요',text);}setTimeout(()=>{copy.textContent='기록 복사';},1500);};
    reset.onclick=()=>{Object.assign(record,{since:Date.now(),frames:0,long:0,over100:0,blockedMs:0,worst:0,scenes:{}});};
    panel.append(fpsLine,detail,copy,reset);
    const place=()=>document.body?document.body.append(panel):setTimeout(place,50);place();
  }
  window.ceptPerf={record,report};
  // Where the browser reports long frames itself, nothing runs on every frame unless the panel is open; elsewhere a
  // frame loop does the watching.
  observes=typeof PerformanceObserver!=='undefined'&&PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame');
  if(observes){
    new PerformanceObserver(list=>{
      for(const entry of list.getEntries()){
        const game=document.getElementById('game');if(!game||game.hidden)continue;
        const gap=entry.duration;if(gap<=50)continue;
        record.long++;record.blockedMs+=gap-16.7;if(gap>100)record.over100++;record.worst=Math.max(record.worst,gap);
        const k=scene(),e=record.scenes[k]||(record.scenes[k]={n:0,ms:0,worst:0});e.n++;e.ms+=gap;e.worst=Math.max(e.worst,gap);
        const now=entry.startTime+gap;
        if(!/battle/.test(k)&&gap>80&&now>15000)window10.push(now);
        window10=window10.filter(t=>now-t<10000);
        if(window10.length>=10&&!root.classList.contains('cept-lite')&&store('cept-lite-off')!=='1'){
          root.classList.add('cept-lite');store('cept-lite','1');window10=[];
          announceLite();
        }
      }
    }).observe({type:'long-animation-frame',buffered:false});
  }
  if(showPanel||!observes)requestAnimationFrame(tick);
})();
