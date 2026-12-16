import { start, drawLead, play, ai } from './gostop-engine.mjs?v=eight-rooms-1'
const levels = ['Easy', 'Medium', 'Hard', 'Hell'],
  stakes = [1, 5, 10, 50]
export function roomId(n, stake, level) {
  return (
    'ab61' +
    n +
    stakes.indexOf(stake) +
    levels.indexOf(level) +
    crypto.randomUUID().replaceAll('-', '').slice(7)
  )
}
export function settings(id) {
  if (!/^ab61[23][0-3][0-3][a-f0-9]{25}$/.test(id))
    throw Error('잘못된 초대 링크입니다')
  return { n: +id[4], stake: stakes[id[5]], level: levels[id[6]] }
}
// The shared tables protocol grants write access in seat order. Between
// decisions, seats with no input advance the log with a deterministic pass.
export function session(id, seed, humans) {
  return {
    ...settings(id),
    seed,
    humans,
    k: 0,
    round: 0,
    ready: [],
    game: null,
  }
}
export function required(s) {
  const seat = s.k % s.n,
    g = s.game
  if (!g || g.phase === 'end') return s.ready[seat] != null ? 'pass' : 'ready'
  return seat === g.turn ? 'play' : 'pass'
}
export function advance(s, a) {
  const seat = s.k % s.n,
    g = s.game
  switch (required(s)) {
    case 'pass':
      if (a !== 'pass') throw Error('차례 오류')
      break
    case 'ready':
      if (!Number.isInteger(+a) || +a < 1 || +a > 1e9)
        throw Error('보유 칩을 확인하세요')
      s.ready[seat] = +a
      if (Array.from({ length: s.n }, (_, i) => s.ready[i]).every(Boolean)) {
        s.game = !g
          ? drawLead(s.seed, s.n, s.stake, s.ready)
          : start(
              (s.seed + Math.imul(s.round, 2654435761)) >>> 0,
              s.n,
              s.stake,
              g ? (g.winner < 0 ? g.lead : g.winner) : s.seed % s.n,
              g?.winner === -1,
              s.ready,
            )
        s.ready = []
        s.round++
      }
      break
    case 'play':
      s.game = play(g, a)
      break
  }
  s.k++
}
export function automatic(s, backup=false) {
  if (required(s) === 'pass') return 'pass'
  if (s.k % s.n < s.humans && (!backup || required(s)==='ready')) return null
  return required(s) === 'ready' ? '1000000000' : ai(s.game, s.level)
}
export async function connect(id, create, onRoom, onError) {
  settings(id)
  const local =
    ['localhost', '127.0.0.1'].includes(location.hostname) &&
    new URLSearchParams(location.search).has('emulator')
  const config = local
    ? {
        projectId: 'demo-century',
        apiKey: 'demo-key',
        databaseURL: 'https://demo-century-default-rtdb.firebaseio.com',
      }
    : await fetch('./firebase-config.json').then((r) => r.json())
  const [app, auth, db] = await Promise.all(
    ['app', 'auth', 'database'].map(
      (n) =>
        import(
          'https://www.gstatic.com/firebasejs/13.0.0/firebase-' + n + '.js'
        ),
    ),
  )
  const instance = app.getApps()[0] || app.initializeApp(config),
    a = auth.getAuth(instance),
    database = db.getDatabase(instance)
  if (local && !a.emulatorConfig) {
    auth.connectAuthEmulator(a, 'http://127.0.0.1:9099', {
      disableWarnings: true,
    })
    db.connectDatabaseEmulator(database, '127.0.0.1', 9000)
  }
  await a.authStateReady()
  const uid = (a.currentUser || (await auth.signInAnonymously(a)).user).uid
  const root = db.ref(database, 'tables/' + id),
    put = (path, data) => db.set(db.child(root, path), data)
  if (create)
    await db.set(root, {
      host: uid,
      format: 2,
      seed: crypto.getRandomValues(new Uint32Array(1))[0],
    })
  let joined = false
  try {
    joined = (await db.get(root)).exists()
  } catch {}
  if (!joined)
    for (let i = 1; i < settings(id).n; i++) {
      try {
        await put('seats/' + i, uid)
        joined = true
        break
      } catch {}
    }
  if (!joined) throw Error('빈자리가 없거나 종료된 초대입니다.')
  const roster=(await db.get(root)).val()
  const mine=[roster.host,roster.seats?.[1],roster.seats?.[2]].indexOf(uid)
  const seat=db.child(root,'presence/'+mine),path='connections/'+crypto.randomUUID()
  let offset=0,version=0
  const offTime=db.onValue(db.ref(database,'.info/serverTimeOffset'),v=>offset=v.val()||0)
  const offConnect=db.onValue(db.ref(database,'.info/connected'),async snap=>{
    const rev=++version
    if(!snap.val())return
    try{
      await db.onDisconnect(seat).update({[path]:null,changed:db.serverTimestamp()})
      if(rev===version)await db.update(seat,{[path]:true,changed:db.serverTimestamp()})
    }catch(e){onError(e)}
  })
  let pending = false,
    latest
  const api = {
    begin(humans) {
      const { n: total, level } = settings(id)
      return put('config', {
        humans,
        total,
        ...(humans < total ? { level2: level } : {}),
      })
    },
    now:()=>Date.now()+offset,
    async send(n, action, backup=false) {
      if (pending) return
      pending = true
      try {
        const row={n,action}
        if(backup)Object.assign(row,{substitute:true,subLevel:'Medium'})
        const target=db.child(root,'moves/t'+n)
        await db.runTransaction(target,old=>old===null?row:undefined,{applyLocally:false})
      } finally {
        pending = false
        if (latest) onRoom(latest, uid, api)
      }
    },
  }
  const offRoom=db.onValue(
    root,
    (snap) => {
      latest = snap.val()
      if (!pending) onRoom(latest, uid, api)
    },
    onError,
  )
  return ()=>{offRoom();offTime();offConnect()}
}
