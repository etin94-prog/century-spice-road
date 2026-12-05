// Every screen of the PS2 edition has its own music (cept-music-roles.js): each role has an arrangement and a rendered
// stereo track, the screen picks the right role (title, journey map, book editor, archive, story scenes, board, shop,
// sudden death, final board, battle, medal, win, lose, ending), the switch goes through the existing player, and with
// the music turned off, or the screen-following option off, nothing new plays.
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const Roles=require('../dist/cept-music-roles.js');

// The roles, their arrangements and their files, without a browser.
const art=path.resolve(__dirname,'../dist/art');
const expected=['title','worldMap','bookEdit','archive','story','storyTense','ending','field','battle','shop','finalBoard','suddenDeath','medal','win','lose'];
assert.deepEqual(Object.keys(Roles.roles).sort(),[...expected].sort(),'the role list');
for(const [role,{tracks,label,where}] of Object.entries(Roles.roles)){
  assert.ok(tracks.length&&label&&where,role+' has tracks, a label and a screen');
  for(const track of tracks){
    if(!/^(field|battle)-\d$/.test(track)){
      const a=Roles.arrangements[track];
      assert.ok(a,role+' has an arrangement for '+track);
      assert.ok(a.tempo>40&&a.tempo<200&&a.bars>=4&&a.chords.length&&a.tune.length,track+' is a whole arrangement');
    }
    const file=path.join(art,'cept-ps2-'+track+'.mp3');
    assert.ok(fs.existsSync(file)&&fs.statSync(file).size>100000,track+' is rendered ('+file+')');
  }
}
assert.deepEqual(Object.keys(Roles.arrangements).sort(),Object.values(Roles.roles).flatMap(r=>r.tracks).filter(t=>t.startsWith('role-')).sort(),'every arrangement belongs to a role');
const lobby={match:false},match={match:true,phase:'spell'};
const cases=[
  [lobby,'title'],[{...lobby,storyMap:true},'worldMap'],[{...lobby,editor:true,storyMap:true},'bookEdit'],
  [{...lobby,library:true},'archive'],[{...lobby,allyChoice:true},'story'],[{...lobby,scene:'plain'},'story'],
  [{...lobby,scene:'tense'},'storyTense'],[{...match,phase:'over',won:true,scene:'ending'},'ending'],
  [match,'field'],[{...match,battle:true},'battle'],[{...match,phase:'shop'},'shop'],[{...match,suddenDeath:true},'suddenDeath'],
  [{...match,finalStage:true},'finalBoard'],[{...match,finalStage:true,battle:true},'battle'],
  [{...match,phase:'over',won:true,medal:true},'medal'],[{...match,phase:'over',won:true},'win'],[{...match,phase:'over'},'lose']
];
for(const [view,role] of cases)assert.equal(Roles.pickRole(view),role,JSON.stringify(view));
const on={musicOn:true,stageMusic:true,fixed:false};
assert.equal(Roles.plan(lobby,on),'title');
assert.equal(Roles.plan(lobby,{...on,musicOn:false}),null,'music off plays nothing');
assert.equal(Roles.plan(match,{...on,musicOn:false}),null,'music off plays nothing in a match');
assert.equal(Roles.plan(lobby,{...on,stageMusic:false}),null,'screen-following off leaves the music alone');
assert.equal(Roles.plan({...match,phase:'shop'},{...on,fixed:true}),null,'a match on its chosen track keeps it');
assert.equal(Roles.plan(lobby,{...on,fixed:true}),'title','the chosen match track does not follow onto the title');

const serve=()=>new Promise(ok=>{const root=path.resolve(__dirname,'../dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'};
  const server=http.createServer((q,r)=>{const file=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!file.startsWith(root)){r.writeHead(403);r.end();return;}
    fs.readFile(file,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});r.end(d);});});
  server.listen(0,'127.0.0.1',()=>ok(server));});

// The page half needs Playwright; a run before the browser is installed checks the roles and their files only.
let playwright=null;
try{playwright=require('playwright');}catch{}
if(!playwright)console.log('music roles: '+Object.keys(Roles.roles).length+' roles with tracks and '+cases.length+' screen states checked; the page check is skipped (Playwright not installed)');
else (async()=>{
  const {chromium}=playwright;
  const server=await serve(),base='http://127.0.0.1:'+server.address().port+'/cept.html';
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--autoplay-policy=no-user-gesture-required']});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{try{localStorage.clear();}catch{}});
    await page.goto(base+'?preload=0');
    const src=()=>page.evaluate(()=>(document.getElementById('soundtrack').getAttribute('src')||'').split('/').pop());
    const until=async(name,want)=>{
      try{await page.waitForFunction(w=>(document.getElementById('soundtrack').getAttribute('src')||'').endsWith(w),'cept-ps2-'+want+'.mp3',{timeout:5000});}
      catch{assert.fail(name+': expected '+want+', heard '+await src()+' (role '+await page.evaluate(()=>ceptMusicRole.scene)+')');}
    };
    // The title plays on the setup screen, and its file decodes as a stereo track.
    await until('title screen','role-title');
    const decoded=await page.evaluate(async()=>{
      const context=new OfflineAudioContext(2,44100,44100),out={};
      for(const key of Object.values(CeptMusicRoles.roles).flatMap(r=>r.tracks).filter(t=>t.startsWith('role-'))){
        const music=await context.decodeAudioData(await (await fetch('art/cept-ps2-'+key+'.mp3')).arrayBuffer());
        out[key]=[music.numberOfChannels,Math.round(music.duration)];
      }
      return out;
    });
    for(const [key,[channels,seconds]] of Object.entries(decoded))assert.ok(channels===2&&seconds>=(key==='role-medal'?8:25),key+' decodes '+channels+'ch '+seconds+'s');
    // The lobby's panels.
    await page.evaluate(()=>{$('ps2StoryPanel').open=true;});await until('journey map','role-world-map');
    await page.evaluate(()=>{$('editor').open=true;});await until('book editor','role-book-edit');
    await page.evaluate(()=>{$('editor').open=false;$('ps2StoryPanel').open=false;$('ps2Library').open=true;});await until('archive','role-archive');
    await page.evaluate(()=>{$('ps2Library').open=false;});await until('back to the title','role-title');
    // A story scene, and the final chapters' scenes.
    await page.evaluate(()=>{openPS2Story(1);});await until('opening scene','role-story');
    await page.evaluate(()=>{document.querySelector('.story-skip').click();});
    // The board of a match (any of the three), then its shop, sudden death and battle.
    await page.waitForFunction(()=>/cept-ps2-field-[123]\.mp3$/.test(document.getElementById('soundtrack').getAttribute('src')||''),null,{timeout:5000});
    assert.equal(await page.evaluate(()=>!$('game').hidden&&ceptMusicRole.scene),'field');
    await page.evaluate(()=>{s.phase='shop';syncStageMusic();});await until('shop','role-shop');
    await page.evaluate(()=>{s.phase='spell';s.suddenDeathArmed=true;syncStageMusic();});await until('sudden death','role-sudden-death');
    await page.evaluate(()=>{delete s.suddenDeathArmed;s.ps2Story.stage=16;syncStageMusic();});await until('final board','role-final-board');
    await page.evaluate(()=>{s.ps2Story.stage=1;s.battle={at:0};syncStageMusic();});
    await page.waitForFunction(()=>/cept-ps2-battle-[123]\.mp3$/.test(document.getElementById('soundtrack').getAttribute('src')||''),null,{timeout:5000});
    // Results: a medal fanfare once, then the win; a loss.
    await page.evaluate(()=>{delete s.battle;s.phase='over';s.winner=0;ps2Profile.recent={id:s.ps2Story.id,medals:[1]};syncStageMusic();});await until('medal','role-medal');
    // The fanfare is played to its end (from just before it).
    await page.evaluate(async()=>{const a=$('soundtrack');if(a.readyState<1)await new Promise(ok=>a.addEventListener('loadedmetadata',ok,{once:true}));a.currentTime=a.duration-.3;if(a.paused)await a.play();});
    await page.waitForFunction(()=>ceptMusicRole.scene==='win',null,{timeout:8000});await until('after the medal','role-win');
    await page.evaluate(()=>syncStageMusic());assert.equal(await page.evaluate(()=>ceptMusicRole.scene),'win','the fanfare is not heard again');
    await page.evaluate(()=>{s.winner=1;syncStageMusic();});await until('loss','role-lose');
    await page.evaluate(()=>{s.ps2Story.stage=16;s.winner=0;ps2Profile.recent=null;ps2Scene(s,'win',()=>{});});await until('ending','role-ending');
    await page.evaluate(()=>{document.querySelector('.story-skip').click();});await until('win after the ending','role-win');
    // Music off: nothing plays and nothing new is loaded, on any screen.
    await page.evaluate(()=>{$('musicOn').checked=false;$('musicOn').dispatchEvent(new Event('input'));});
    const before=await src();
    await page.evaluate(()=>{lobby();});await page.waitForTimeout(400);
    await page.evaluate(()=>{$('editor').open=true;});await page.waitForTimeout(400);
    let silent=await page.evaluate(()=>({paused:$('soundtrack').paused,src:($('soundtrack').getAttribute('src')||'').split('/').pop()}));
    assert.deepEqual(silent,{paused:true,src:before},'music off: silent, no new track');
    // Screen-following off: the title does not take over either.
    await page.evaluate(()=>{$('editor').open=false;$('stageMusic').checked=false;$('stageMusic').dispatchEvent(new Event('change'));$('musicOn').checked=true;$('musicOn').dispatchEvent(new Event('input'));});
    await page.waitForTimeout(400);
    assert.equal(await src(),before,'screen-following off keeps what was loaded');
    // Turning it back on picks up the screen's role.
    await page.evaluate(()=>{$('stageMusic').checked=true;$('stageMusic').dispatchEvent(new Event('change'));});await until('title again','role-title');
    assert.deepEqual(errors,[]);
    console.log('music roles: '+Object.keys(Roles.roles).length+' roles with tracks, screen selection for '+cases.length+' states and the page, medal once, mute and follow-off silent');
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exit(1);});
