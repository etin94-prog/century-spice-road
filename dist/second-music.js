// Original sixteen-bar chamber arrangements. Only the current table's ensemble loads.
const secondMusic=(()=>{
  const id=Number(new URLSearchParams(location.search).get('game'));
  // Tempo, tonic, ensemble, eight-note theme. The second phrase answers the first.
  const scores=[
    [66,62,0,'02432104'],[72,57,0,'04523120'],[82,62,1,'20315420'],[76,65,1,'42105321'],
    [68,60,2,'20465310'],[77,57,0,'02436521'],[88,67,1,'42031250'],[84,62,3,'03254210'],
    [74,59,0,'31025420'],[91,62,3,'24130532'],[85,60,3,'03241520'],[78,65,1,'02453210'],
    [82,55,0,'03543012'],[88,57,1,'43102542'],[79,60,4,'02413210'],[73,62,0,'31032104'],
    [70,64,2,'05241320'],[86,65,3,'21305420'],[88,62,4,'02354210'],[81,57,4,'43201520'],
    [76,60,3,'03254120'],[80,67,3,'25103420'],[71,59,0,'40213520'],[75,62,2,'05231042'],
    [87,65,4,'21324010'],[78,57,0,'03465120'],[72,60,0,'32054310'],[83,62,4,'04132510'],
    [88,65,3,'02453142'],[70,59,2,'04165320'],[85,62,1,'42103254'],[67,57,0,'02435621'],
    [71,64,2,'20413520'],[78,62,4,'03214025'],[82,60,3,'04235120'],[69,65,2,'02465420'],
    [84,67,4,'31250420'],[72,62,2,'20431520'],[76,60,3,'02514320'],[74,59,2,'32041520'],
    [83,65,4,'01425320'],[89,62,3,'25310420'],[75,57,1,'03265410'],[70,64,2,'04235104'],
    [68,60,5,'20354210'],[73,65,5,'04125320'],[78,62,0,'42051320'],[71,67,5,'03542120'],
    [66,60,5,'24031520'],[74,62,5,'03215420'],[79,65,2,'21405320']
  ];
  if(!scores[id-1])return null;
  const P='piano',H='harp',G='guitar-nylon',C='cello';
  const bands=[
    [C,P,P,[0,2,3,5,7,8,10],[0,5,2,4]],
    [P,G,C,[0,2,3,5,7,9,10],[0,3,1,4]],
    [H,P,C,[0,2,4,5,7,9,11],[0,5,3,4]],
    [G,P,G,[0,2,4,5,7,9,10],[0,3,5,4]],
    [H,G,G,[0,2,4,5,7,9,11],[0,4,5,3]],
    [P,H,P,[0,2,4,6,7,9,11],[0,1,5,4]]
  ];
  const [tempo,tonic,ensemble,theme]=scores[id-1];
  const [lead,accomp,bass,scale,changes]=bands[ensemble];
  const interval=30/tempo, degree=n=>tonic+12*Math.floor(n/7)+scale[(n%7+7)%7];
  const voicings=[[0,4,2,6],[0,2,4,2],[0,4,6,2],[0,2,5,4]];
  function render(tick,time,play){
    const bar=Math.floor(tick/8)%16, pulse=tick%8,phrase=bar>>2;
    const chord=changes[(bar+(phrase===2?2:0))%4];
    const swell=0.86+0.12*Math.sin(Math.PI*bar/8);
    const onset=time+((pulse%2)*.019+.007*Math.sin(tick*2.12));
    const note=(inst,d,len,gain,delay=0)=>play(inst,degree(d),onset+delay,len*interval,gain*swell);
    if(pulse===0)note(bass,chord-7,4.6,.40);
    if(pulse===5&&bar%2===0)note(bass,chord-3,2,.24);
    if(pulse%2===(ensemble===1?1:0)&&!(bar%4===3&&pulse>4)){
      const step=voicings[(phrase+id)%4][pulse>>1];
      note(accomp,chord+step,2.4,.28,.014);
      if(pulse===2&&phrase!==0)note(accomp,chord+step+2,1.9,.15,.038);
    }
    const rhythm=[[0,3,4,6],[0,2,5],[1,3,6],[0,4]][(bar+id)%4];
    const slot=rhythm.indexOf(pulse);
    if(slot>=0){
      const motif=Number(theme[(bar*2+slot+(phrase===2?3:0))%8]);
      const d=bar%4===3&&slot===rhythm.length-1?chord+2:motif+(phrase===2?2:0);
      note(lead,d+(lead===C?0:7),((rhythm[slot+1]??8)-pulse)*.93,.50);
    }
  }
  return {id,interval,render,...chamberSampler([lead,accomp,bass])};
})();
