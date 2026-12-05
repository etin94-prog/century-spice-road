// Music for every screen of the PS2 edition, not only the board and the battle: the title, the journey's map, the
// story's scenes, the book editor, the archive, the shop, the last stretch of a match and its result. Each role has
// its own arrangement of this build's own writing, rendered to art/cept-ps2-<track>.mp3 by
// tools/render-cept-ps2-role-music.cjs in the style of the board and battle tracks (tools/render-cept-ps2-music.cjs).
// The screen picks the role; cept-library.js still plays the files, fades between them and keeps to the sound options.
const CeptMusicRoles=(()=>{
  // where: the screen the role plays on. once: a fanfare heard one time, after which `then` plays.
  const roles={
    title:{tracks:['role-title'],label:'타이틀',where:'첫 화면 · 대국 설정'},
    worldMap:{tracks:['role-world-map'],label:'여정 지도',where:'PS2 스토리 진행 · 여정 지도'},
    bookEdit:{tracks:['role-book-edit'],label:'북 편집',where:'북 편집'},
    archive:{tracks:['role-archive'],label:'자료실',where:'PS2 자료실'},
    story:{tracks:['role-story'],label:'이야기',where:'스토리 대화 장면 · 동료 선택'},
    storyTense:{tracks:['role-story-tense'],label:'결전 전야',where:'프롬스데일 · 천공의 제단 대화 장면'},
    ending:{tracks:['role-ending'],label:'에필로그',where:'천공의 제단 승리 후 에필로그'},
    field:{tracks:['field-1','field-2','field-3'],label:'지도',where:'대국 지도'},
    battle:{tracks:['battle-1','battle-2','battle-3'],label:'전투',where:'전투'},
    shop:{tracks:['role-shop'],label:'상점',where:'대국 중 카드 상점'},
    finalBoard:{tracks:['role-final-board'],label:'최종 결전',where:'천공의 제단 대국 지도'},
    suddenDeath:{tracks:['role-sudden-death'],label:'서든데스',where:'서든데스 · 연장 · 마지막 라운드'},
    medal:{tracks:['role-medal'],label:'메달 획득',where:'메달을 얻은 대국 결과',once:true,then:'win'},
    win:{tracks:['role-win'],label:'승리',where:'이긴 대국 결과'},
    lose:{tracks:['role-lose'],label:'패배',where:'지거나 비긴 대국 결과'}
  };
  // Intervals are semitones over root (a MIDI note). drums: none, soft, march, battle. pluck: arp, sparse, none.
  // lead: normal, long (held notes), none. jingle: a short fanfare that ends on a held chord instead of looping.
  const arrangements={
    'role-title':{tempo:84,root:50,bars:16,chords:[[0,4,7,11],[5,9,12,16],[-3,0,4,7],[7,11,14,17]],tune:[16,14,12,11,12,14,19,16],drums:'soft',pluck:'arp',lead:'long'},
    'role-world-map':{tempo:92,root:52,bars:16,chords:[[0,4,7,14],[-3,0,4,9],[5,9,12,16],[7,11,14,19]],tune:[12,14,16,19,16,14,12,11],drums:'march',pluck:'arp',lead:'normal'},
    'role-book-edit':{tempo:100,root:55,bars:16,chords:[[0,4,7,9],[-3,0,4,7],[2,5,9,12],[-5,-1,2,7]],tune:[9,7,4,7,12,11,9,7],drums:'soft',pluck:'arp',lead:'normal'},
    'role-archive':{tempo:88,root:57,bars:16,chords:[[0,3,7,10],[-2,2,5,9],[-4,0,3,7],[-5,-1,2,5]],tune:[7,10,12,10,7,5,3,5],drums:'none',pluck:'sparse',lead:'long'},
    'role-story':{tempo:70,root:48,bars:16,chords:[[0,3,7,10],[5,8,12,15],[-4,0,3,7],[-2,2,5,10]],tune:[15,14,12,10,12,7,8,10],drums:'none',pluck:'sparse',lead:'long'},
    'role-story-tense':{tempo:76,root:45,bars:16,chords:[[0,3,6,10],[-1,3,6,9],[0,3,7,10],[-4,-1,3,6]],tune:[12,11,15,14,12,9,10,6],drums:'soft',pluck:'sparse',lead:'long'},
    'role-ending':{tempo:66,root:53,bars:20,chords:[[0,4,7,11],[-3,0,4,7],[-7,-3,0,4],[-5,-1,2,7]],tune:[16,14,12,11,9,11,12,14],drums:'none',pluck:'arp',lead:'long'},
    'role-shop':{tempo:108,root:53,bars:16,chords:[[0,4,7,10],[5,9,12,15],[0,4,7,10],[7,11,14,17]],tune:[12,16,19,16,14,12,10,7],drums:'soft',pluck:'arp',lead:'normal'},
    'role-final-board':{tempo:104,root:43,bars:20,chords:[[0,3,7,10],[-4,0,3,7],[-7,-4,0,3],[-5,-1,2,5]],tune:[15,12,14,10,12,8,7,11],drums:'march',pluck:'arp',lead:'normal'},
    'role-sudden-death':{tempo:138,root:44,bars:24,chords:[[0,3,7,10],[1,4,8,11],[0,3,7,10],[-1,3,6,10]],tune:[12,13,15,12,11,13,10,8],drums:'battle',pluck:'arp',lead:'normal'},
    'role-medal':{tempo:120,root:55,bars:4,chords:[[0,4,7,12],[5,9,12,17],[7,11,14,17],[0,4,7,12]],tune:[12,16,19,17,19,24,23,24],drums:'march',pluck:'arp',lead:'normal',jingle:true},
    'role-win':{tempo:116,root:48,bars:12,chords:[[0,4,7,12],[5,9,12,17],[7,11,14,19],[0,4,7,12]],tune:[19,16,12,14,16,17,19,24],drums:'march',pluck:'arp',lead:'normal'},
    'role-lose':{tempo:64,root:45,bars:12,chords:[[0,3,7,10],[-4,0,3,8],[-7,-3,0,5],[-5,-1,2,7]],tune:[12,10,8,7,5,3,2,3],drums:'none',pluck:'sparse',lead:'long'}
  };
  // view: what is on the screen (see readView below). Returns a role name.
  function pickRole(view){
    if(view.scene)return view.scene==='ending'?'ending':view.scene==='tense'?'storyTense':'story';
    if(view.match){
      if(view.phase==='over')return view.medal?'medal':view.won?'win':'lose';
      if(view.battle)return 'battle';
      if(view.phase==='shop')return 'shop';
      if(view.suddenDeath)return 'suddenDeath';
      if(view.finalStage)return 'finalBoard';
      return 'field';
    }
    if(view.allyChoice)return 'story';
    if(view.editor)return 'bookEdit';
    if(view.library)return 'archive';
    if(view.storyMap)return 'worldMap';
    return 'title';
  }
  // settings: musicOn, stageMusic (follow the screen), fixed (a track chosen for matches). Returns the role to play,
  // or null where the role music keeps out: music off, the screen not followed, or a match on its chosen track.
  function plan(view,settings){
    if(!settings.musicOn||!settings.stageMusic&&!settings.fixed)return null;
    if(view.match&&settings.fixed)return null;
    if(!settings.stageMusic)return null;
    return pickRole(view);
  }
  return {roles,arrangements,pickRole,plan};
})();
if(typeof module!=='undefined')module.exports=CeptMusicRoles;

// On the page: the board and battle stay with cept-library.js (syncStageMusic, called by every redraw of the table);
// every other screen is followed here, from what is shown.
if(typeof document!=='undefined'&&typeof syncStageMusic==='function'&&typeof C!=='undefined'&&C.edition==='ps2'){
  (()=>{
    const {roles}=CeptMusicRoles,baseSync=syncStageMusic,baseNext=nextTrack,heard=new Set();
    for(const [role,{tracks,label}] of Object.entries(roles)){
      if(role==='field'||role==='battle')continue;
      musicScenes[role]=tracks;
      for(const track of tracks)trackTitles[track]=label;
    }
    const shown=id=>{const node=document.getElementById(id);return !!node&&!node.hidden;};
    const opened=id=>{const node=document.getElementById(id);return !!node&&!!node.open&&!node.hidden;};
    // The medal fanfare of one result is heard once.
    const medalToken=()=>{
      const story=s?.ps2Story,recent=typeof ps2Profile!=='undefined'?ps2Profile?.recent:null;
      return story&&recent&&recent.id===story.id&&recent.medals?.length?'medal:'+story.id+':'+recent.medals.join(','):null;
    };
    function readView(){
      const match=!!s&&!$('game').hidden,story=s?.ps2Story;
      let won=false;
      if(s&&s.phase==='over'){
        const reader=room?room.seat:Math.max(0,s.players.findIndex(p=>!p.ai));
        try{won=C.outcome(s).winners.includes(reader);}catch{won=false;}
      }
      const sceneNode=document.querySelector('.story-scene');
      let scene=null;
      if(sceneNode){
        scene='plain';
        if(story&&!story.trial&&sceneNode.classList.contains('ps2-cutscene')){
          if(story.stage===16&&s.phase==='over'&&won)scene='ending';
          else if(story.stage>=15&&s.phase!=='over')scene='tense';
        }
      }
      const token=match&&s.phase==='over'&&won?medalToken():null;
      return {match,scene,phase:s?.phase,battle:!!s?.battle,won,medal:!!token&&!heard.has(token),
        suddenDeath:!!s&&(!!s.suddenDeathArmed||!!s.overtime||!!s.roundLimit&&s.round>=s.roundLimit),
        finalStage:!!story&&!story.trial&&story.stage===16,
        allyChoice:opened('ps2StoryAlly'),editor:shown('lobby')&&opened('editor'),
        library:shown('lobby')&&opened('ps2Library'),storyMap:shown('lobby')&&opened('ps2StoryPanel')};
    }
    const settings=()=>({musicOn:$('musicOn').checked,stageMusic:$('stageMusic').checked,fixed:!!musicChoice.value});
    syncStageMusic=function(){
      const view=readView(),role=CeptMusicRoles.plan(view,settings());
      // The board and battle, and a match on its chosen track, are played as before.
      if(!role||role==='field'||role==='battle'){if(view.match)baseSync();return;}
      if(musicScene===role&&audio.src)return;
      const previous=musicScene;musicScene=role;
      baseNext(!!previous);
    };
    // A fanfare is not played again when it ends: what follows it plays instead.
    nextTrack=function(fade){
      const role=roles[musicScene];
      if(role?.once&&audio.ended){
        const token=medalToken();if(token)heard.add(token);
        musicScene=role.then;
      }
      return baseNext(fade);
    };
    let queued=false;
    const follow=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;syncStageMusic();});};
    // A story scene is laid over the page as a child of the body; screens and panels open and close by these two
    // attributes.
    new MutationObserver(follow).observe(document.body,{childList:true});
    new MutationObserver(follow).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','open']});
    $('musicOn').addEventListener('input',follow);$('stageMusic').addEventListener('change',follow);
    follow();
    window.ceptMusicRole={readView,get scene(){return musicScene;}};
  })();
}
