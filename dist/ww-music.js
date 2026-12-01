'use strict';
// Original miniature scores. Each line supplies a tempo, tonic (MIDI), ensemble and an
// eight-eighth-note theme. Digits are scale degrees, dots are rests; the answer develops
// over an eight-bar phrase. Voices share the game's existing music gain and audio context.
const worldwideMusic = (() => {
  const parts = [
    [82,62,'mallet','0.245.21'], [100,60,'pluck','02.4.310'], [108,65,'club','4.20.356'],
    [92,57,'mallet','03.42.10'], [104,64,'glass','0.34.621'], [74,55,'strings','2.410.32'],
    [96,62,'glass','05.42.31'], [88,60,'club','24.350.1'], [112,65,'pluck','024.3.10'],
    [69,57,'silk','0.2.4532'], [106,62,'mallet','4.102.53'], [95,59,'glass','02.53.42'],
    [114,60,'club','03.54.21'], [90,55,'pluck','245.2.10'], [76,62,'strings','0.342.14'],
    [68,58,'strings','4.32.010'], [72,62,'silk','0.4.2351'], [89,64,'silk','2.403.21'],
    [81,57,'silk','05.42.10'], [80,60,'glass','4.210.35'], [115,64,'club','2.450.31'],
    [93,58,'lounge','4.3.2105'], [78,55,'lounge','2.45.310'], [101,62,'lounge','04.235.1'],
    [98,60,'pluck','2.46.532'], [134,62,'club','024.5310'], [71,65,'glass','0.420.13'],
    [102,57,'strings','0.35.210'], [117,64,'mallet','23.504.1'], [108,60,'club','4.230.15'],
    [72,62,'links','4..2.013'], [84,55,'lounge','2.3.5104'], [120,60,'club','0.2453.1'],
    [94,62,'pluck','0.534.21'], [97,57,'mallet','25.40.31'], [112,65,'clay','0.24.531'],
    [126,62,'club','03.502.4'], [72,64,'glass','2..410.3'], [128,57,'strings','0.302.45'],
    [116,60,'organ','024.5.42'], [132,64,'glass','0.54.312'], [142,57,'club','0245.310'],
    [64,65,'links','0..4.253'], [110,55,'strings','0.130.42'], [118,58,'strings','02.305.4'],
    [121,60,'mallet','43.201.5'], [106,65,'glass','024.6.53'], [83,62,'pluck','2.510.34'],
    [66,60,'silk','4.20.314'], [77,65,'lounge','0.243.51'], [73,57,'links','2..410.5'],
  ];
  const P='piano',H='harp',G='guitar-nylon',C='cello';
  // Upper voice, comping, bass, note length, mode, chord progression.
  const bands={
    mallet:[H,G,P,.65,[0,2,4,7,9,12,14],[0,3,4,0]],
    pluck:[G,H,G,.74,[0,2,4,5,7,9,11],[0,5,3,4]],
    club:[P,G,P,.66,[0,2,4,5,7,9,10],[0,3,1,4]],
    glass:[H,P,C,.94,[0,2,4,7,9,12,14],[0,1,3,2]],
    strings:[C,P,G,1.3,[0,2,3,5,7,8,10],[0,2,5,4]],
    silk:[H,G,C,1.1,[0,2,5,7,9,12,14],[0,2,1,3]],
    lounge:[P,G,C,.99,[0,2,3,5,7,9,10],[0,3,1,4]],
    links:[G,H,C,1.45,[0,2,4,6,7,9,11],[0,1,5,4]],
    clay:[G,P,G,.58,[0,2,4,5,7,9,11],[0,4,5,3]],
    organ:[P,H,P,.82,[0,2,4,5,7,9,10],[0,3,5,4]]
  };
  const route=location.pathname.split('/').pop(),q=new URLSearchParams(location.search);
  const extra=[
    [98,65,'pluck','2.035421'], // Hula: easy nylon-guitar swing
    [78,62,'silk','05.421.0'], // Tichu: pentatonic harp with cello answer
    [81,62,'silk','04.23510'], // spice trade
    [72,65,'glass','4.206321'], // gems and Renaissance guilds
    [86,67,'links','0.245213'],[78,60,'pluck','240.3152'], // sea routes and settlements
    [84,62,'silk','2.504310'],[76,64,'links','304.6210'],[88,57,'strings','035.4210']
  ];
  const table=q.get('table')||q.get('room')||'';
  const room=/^[a-f0-9]{32}$/.test(table)?table:'';
  const combo=room?(room[12]==='e'?({c012:'12',c013:'13',c123:'123'})[room.slice(8,12)]:null):q.get('combo');
  const newWorld=room?room.startsWith('ce000003'):q.get('edition')==='3';
  const expedition={'12':58,'13':59,'123':60};
  const salonScores={azul:55,lost:54,stop:31,lucky:40,six:13,santorini:56,sale:23,thanks:12,schotten:17,coloretto:10,quarto:6,society:55,lama:25,red:38,worms:4,thegame:18,quixo:11,gobble:1,inca:57,set:48};
  const id=route==='salon.html'?salonScores[q.get('game')]:route==='world-table.html'?Number(q.get('game')):route==='blackjack.html'?22:
    route==='card-table.html'?(q.get('game')==='hula'?52:23):route==='tichu.html'?53:
    route==='spice.html'?54:route==='splendor.html'?55:route==='expedition.html'?
    expedition[combo]||(newWorld?57:56):0;
  const part=id<=51?parts[id-1]:extra[id-52];if(!part)return null;
  const [tempo,tonic,ensemble,motif]=part,[lead,comp,bass,sustain,scale,changes]=bands[ensemble];
  const interval=30/tempo,degree=n=>tonic+scale[(n%7+7)%7]+12*Math.floor(n/7);
  const sampler=chamberSampler([lead,comp,bass]);
  function render(tick,time,play){
    const bar=Math.floor(tick/8)%16,pulse=tick%8,phrase=bar>>2;
    const root=changes[(Math.floor(bar/2)+(phrase===2?2:0))%4];
    const at=time+.009+.006*Math.sin(tick*1.61)+(pulse%2)*(ensemble==='lounge'?.043:.013);
    const note=(inst,d,length,level,delay=0)=>play(degree(d),at+delay,length*interval,level,inst);
    if(pulse===0||pulse===4)note(bass,root-7+(pulse?4:0),pulse?2:3.5,pulse?.22:.34);
    if(pulse===2||pulse===6){
      note(comp,root+2,2.35,.22);note(comp,root+(bar%4===3?6:4),2.05,.18,.028);
    }
    const char=motif[(pulse+(phrase===2?2:bar%4===3?1:0))%8];
    if(char!=='.'){
      const d=Number(char)+root+(lead===C?0:7);
      note(lead,d,sustain*(pulse%2?1:1.5),(.35+.06*Math.cos(pulse))*(phrase===2?.91:1));
    }
    if(bar%4===3&&pulse===7)note(comp,root+1,1.6,.19,.022);
  }
  function adapt(player){return (pitch,time,duration,gain,instrument)=>player(instrument,pitch,time,duration,gain);}
  let live=null;
  function getPlayer(ctx,out){const player=sampler.getPlayer(ctx,out);return player?(live??=adapt(player)):null;}
  async function prepare(ctx,out){return adapt(await sampler.prepare(ctx,out));}
  return {id,interval,render,getPlayer,prepare};
})();
