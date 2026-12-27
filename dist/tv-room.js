// One shared screen (a PC on the TV) and up to four phones. The screen opens the room, takes no seat and runs the game;
// each phone takes a seat, reads only its own view and sends a choice when it is its turn. Nothing here knows a game:
// a view is any JSON the screen writes for that seat, an action is any JSON a phone sends back.
//
// The rooms live under ceptRooms, whose rules (database.rules.json) were written for this shape in the Culdcept TV
// mode: a seatless table (meta.table), phone seats s0..s3 with names chosen before the start, views/sN readable only
// by that seat, and one pending request checked against the current actor and revision. Using them means no rules
// deploy is needed. meta.edition says which game a room belongs to ("salon:inca"), so the Culdcept pages never take it.
const TvRoom=(()=>{
  const emulator=new URL(location.href).searchParams.get('emulator');
  const local=['localhost','127.0.0.1'].includes(location.hostname)&&emulator!==null;
  // emulator=1 uses the usual ports; a check running beside another one may name its own ("9001,9199").
  const [dbPort,authPort]=/^\d+,\d+$/.test(emulator||'')?emulator.split(',').map(Number):[9000,9099];
  let service,connecting;
  // One sign-in per page. Two calls at once (the phone's automatic rejoin and its join button) would each sign in
  // anonymously, and the uid one of them returned would no longer be the one the database sees.
  function connect(){
    if(service)return Promise.resolve(service);
    connecting??=open().catch(e=>{connecting=null;throw e;});
    return connecting;
  }
  async function open(){
    const config=local?{projectId:'demo-century',apiKey:'demo-key',databaseURL:'https://demo-century-default-rtdb.firebaseio.com'}:
      await fetch('./firebase-config.json').then(r=>{if(!r.ok)throw Error('온라인 설정을 읽을 수 없습니다.');return r.json();});
    const base='https://www.gstatic.com/firebasejs/13.0.0/';
    const [app,auth,db]=await Promise.all(['app','auth','database'].map(name=>import(base+'firebase-'+name+'.js')));
    // Its own app: the wallet on the same page signs in through the default one, and a TV room needs nothing from that.
    const instance=app.getApps().find(x=>x.name==='tv-room')||app.initializeApp(config,'tv-room'),a=auth.getAuth(instance),database=db.getDatabase(instance);
    if(local&&!a.emulatorConfig){auth.connectAuthEmulator(a,'http://127.0.0.1:'+authPort,{disableWarnings:true});db.connectDatabaseEmulator(database,'127.0.0.1',dbPort);}
    await a.authStateReady();const user=a.currentUser||(await auth.signInAnonymously(a)).user;
    service={db,database,uid:user.uid};
    return service;
  }
  const ref=(id,child='')=>service.db.ref(service.database,'ceptRooms/'+id+(child?'/'+child:''));
  const newId=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const validId=id=>/^[a-f0-9]{32}$/.test(id||'');

  // The screen. needed: how many phones will sit (1-4).
  async function create(kind,needed){
    const {db,uid}=await connect(),id=newId();
    await db.set(ref(id),{meta:{host:uid,needed,edition:kind,table:true},revision:0,actor:-1});
    return id;
  }
  // Everything in the room, for the screen only (the rules let no one else read the whole room).
  async function watch(id,onRoom,onError){
    const {db}=await connect();
    return db.onValue(ref(id),snap=>onRoom(snap.val()),onError);
  }
  // Writes every seat's view at once with the next revision, and clears the request it answers.
  // actor: the seat whose phone may send the next choice, -1 when no phone may.
  async function publish(id,revision,actor,views,state){
    const {db}=service,patch={revision,actor,pending:null,views:{}};
    for(const [seat,view] of Object.entries(views))patch.views['s'+seat]=JSON.stringify(view);
    if(state!==undefined)patch.state=state;
    await db.update(ref(id),patch);
  }
  async function drop(id){try{const {db}=await connect();await db.remove(ref(id));}catch{}}

  // A phone. Returns its seat; the same browser gets the same seat back after a reload.
  async function join(id,name){
    if(!validId(id))throw Error('참가 주소가 올바르지 않습니다.');
    const {db,uid}=await connect();
    const meta=(await db.get(ref(id,'meta'))).val();
    if(!meta?.table)throw Error('TV 방을 찾을 수 없습니다. TV 화면의 QR 코드를 다시 찍어 주세요.');
    const seats=(await db.get(ref(id,'seats'))).val()||{};
    for(const [slot,owner] of Object.entries(seats))if(owner===uid)return {seat:Number(slot[1]),meta};
    for(let i=0;i<meta.needed;i++){
      if(seats['s'+i])continue;
      try{await db.update(ref(id),{['seats/s'+i]:uid,['names/s'+i]:String(name||'').trim().slice(0,12)||(i+1)+'번'});return {seat:i,meta};}
      catch(e){const owner=(await db.get(ref(id,'seats/s'+i))).val();if(owner===uid)return {seat:i,meta};if(!owner)throw e;}
    }
    throw Error('자리가 모두 찼습니다.');
  }
  // This browser's seat in the room, or -1.
  async function seatOf(id){
    const {db,uid}=await connect();
    const seats=(await db.get(ref(id,'seats'))).val()||{};
    const slot=Object.keys(seats).find(k=>seats[k]===uid);
    return slot?Number(slot[1]):-1;
  }
  async function watchSeats(id,onSeats){
    const {db}=await connect();
    return db.onValue(ref(id,'seats'),snap=>onSeats(snap.val()||{}));
  }
  async function watchView(id,seat,onView,onError){
    const {db}=await connect();
    return db.onValue(ref(id,'views/s'+seat),snap=>{const text=snap.val();onView(text?JSON.parse(text):null);},onError);
  }
  // Refused by the rules unless this seat is the actor and the revision is current: a stale tap simply fails.
  async function send(id,seat,revision,action){
    const {db}=await connect();
    await db.set(ref(id,'pending'),{seat,revision,action:JSON.stringify(action)});
  }
  return {get emulator(){return emulator;},connect,create,watch,publish,drop,join,seatOf,watchSeats,watchView,send,validId,get local(){return local;},get uid(){return service?.uid;}};
})();
