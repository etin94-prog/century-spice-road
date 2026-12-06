import test from 'node:test'
import assert from 'node:assert/strict'
import * as C from '../dist/passant-chess.mjs'
import * as R from '../dist/passant-run.mjs'
import {setups,bosses,badges,coins} from '../dist/passant-data.mjs'
const u=C.unit
function board(map){
 const g=R.create({seed:7});R.start(g,'standard')
 const b=g.b;b.a.fill(null);b.badges=[];b.tiles={};b.goal=12
 for(const [i,t] of Object.entries(map))b.a[i]=u(t.toUpperCase(),t===t.toUpperCase()?1:-1)
 return b
}
const has=(b,s,i,j)=>C.legal(b,s,i).some(m=>m.j===j)
test('standard chess opening legal tree through three plies',()=>{
 const b=board({})
 for(const [i,t] of [...'RNBQKBNRPPPPPPPP'].entries()){b.a[i]=u(t);b.a[i^56]=u(t,-1)}
 function count(b,s,d){return d?C.legal(b,s).reduce((v,m)=>v+count(C.move(b,m),-s,d-1),0):1}
 assert.deepEqual([1,2,3].map(d=>count(b,1,d)),[20,400,8902])
})
test('castling, pins, en passant and promotion',()=>{
 const b=board({4:'K',7:'R',60:'k'})
 assert.ok(has(b,1,4,6));b.a[53]=u('R',-1);assert.ok(!has(b,1,4,6))
 const n=board({4:'K',12:'R',60:'r',63:'k'})
 assert.ok(!has(n,1,12,11))
 const p=board({4:'K',60:'k',36:'P',51:'p',48:'P'})
 const q=C.move(p,C.legal(p,-1,51).find(m=>m.j===35))
 assert.equal(C.move(q,C.legal(q,1,36).find(m=>m.j===43)).a[35],null)
 assert.equal(C.move(q,C.legal(q,1,48)[0],'N').a[56].t,'N')
})
test('courtesan blocks, archer stays, duck free action and check ends turn',()=>{
 const b=board({4:'K',60:'k',27:'C',28:'r',0:'A',18:'p'})
 assert.deepEqual(C.legal(b,-1,28),[])
 assert.equal(C.move(b,{i:0,j:18}).a[0].t,'A')
 const g=R.create();g.phase='battle';g.b=board({4:'K',60:'k',56:'R',57:'D',48:'p'})
 assert.ok(R.act(g,{i:57,j:58}));assert.equal(g.b.side,1)
 assert.ok(R.act(g,{i:58,j:24}));assert.equal(g.b.side,-1)
 assert.ok(!has(g.b,-1,48,24))
})
test('a rescue coin prevents premature mate, lock restores mate',()=>{
 const b=board({0:'K',18:'k',17:'q'})
 b.coins=['remove'];b.a[9]=b.a[17];b.a[17]=null
 assert.ok(C.check(b,1));assert.equal(C.legal(b,1).length,0)
 assert.equal(C.finishTurn(b,-1),'')
 b.boss='lock';assert.equal(C.finishTurn(b,-1),'패배')
})
test('all four wins, stalemate and mate-only challenge',()=>{
 const b=board({0:'k',18:'K',9:'Q',63:'p'})
 b.a[63]=null;b.modes=['mate'];assert.equal(C.finishTurn(b,1),'체크메이트')
 b.a[17]=b.a[9];b.a[9]=null;assert.equal(C.finishTurn(b,1),'무승부');assert.equal(b.draw,'stalemate') // Only mate wins here, so a stalemate replays the round.
 const stale=board({0:'k',18:'K',17:'Q',7:'p'});assert.equal(C.finishTurn(stale,1),'스테일메이트 승리')
 b.modes=[];assert.equal(C.finishTurn(b,1),'전멸 승리')
 const n=board({4:'K',60:'k',12:'R',48:'p'});n.streak=5
 assert.equal(C.finishTurn(n,1),'연속 체크 승리')
 const lead=board({4:'K',60:'k',11:'R',48:'p'})
 lead.score=lead.goal;assert.equal(C.finishTurn(lead,-1),'');assert.equal(C.finishTurn(lead,-1),'점수 승리')
})
test('coin consumption, undo, deterministic AI and persistent formation',()=>{
 const g=R.create({seed:42});R.start(g,'standard')
 assert.ok(R.act(g,{coin:0,i:12}));assert.equal(g.b.coins.length,0);assert.equal(g.army[12].t,'P')
 R.undo(g);assert.equal(g.b.undos,2);assert.equal(g.b.coins.length,1)
 R.act(g,{i:12,j:28});const copy=JSON.parse(JSON.stringify(g));R.reply(g);R.reply(copy);assert.deepEqual(g.b,copy.b)
 R.undo(g);assert.equal(g.b.a[12].t,'P');assert.equal(g.b.undos,1)
})
test('shop limits, linked pieces, resale, rerolls and skip without shop',()=>{
 const g=R.create();R.shop(g);g.money=100
 g.stock[0]={type:'badge',id:'duck'};assert.ok(R.buy(g,0,0));assert.ok(g.army.some(p=>p?.t==='D'))
 R.recycle(g,'badge',1);assert.ok(!g.army.some(p=>p?.t==='D'))
 const balance=g.money;R.reroll(g);assert.equal(g.money,balance-2);assert.equal(g.roll,3)
 g.coins=Array(4).fill('money');g.stock[1]={type:'coin',id:'queen'};assert.equal(R.buy(g,1),false)
 R.select(g);R.skip(g);assert.equal(g.pack.length,3);R.closePack(g);assert.equal(g.round,1);assert.equal(g.phase,'select')
 R.skip(g);R.closePack(g);R.skip(g);assert.equal(g.pack,null)
})
test('all setups, boss effects, badges and coin targets execute',()=>{
 for(let setup=0;setup<setups.length;setup++)for(const boss of Object.keys(bosses)){
  const g=R.create({setup,seed:11});g.round=2;R.select(g);g.boss=boss
  assert.ok(R.start(g,'standard'),setup+' '+boss);assert.ok(C.legal(g.b,1).length)
 }
 for(const id of Object.keys(badges)){
  const g=R.create();g.badges=[id];assert.ok(R.start(g,'standard'));assert.ok(C.legal(g.b,1).length)
 }
 for(const k of Object.keys(coins)){
  const b=board({4:'K',60:'k',8:'P',9:'P',49:'p'});b.coins=[k];b.lost=[u('N')]
  const i=C.targets(b,k)[0],j=C.targets(b,k,i)[0],n=C.useCoin(b,0,i,j)
  assert.ok(n,k);assert.equal(n.coins.length,0);assert.equal(b.coins.length,1)
 }
})
test('15 round campaign transitions through final boss, endless curse and defeat undo',()=>{
 const g=R.create({seed:62})
 for(let i=0;i<15;i++){
  assert.equal(g.round,i);assert.ok(R.start(g,'standard'))
  g.b=board({4:'K',60:'k',0:'R',48:'p'})
  assert.ok(R.act(g,{i:0,j:48}));assert.equal(g.result,'전멸 승리')
  R.settle(g);assert.equal(g.result,'')
  if(i<14){assert.equal(g.phase,'shop');R.select(g)}
 }
 assert.equal(g.phase,'win');assert.equal(g.wins,15)
 R.shop(g);R.select(g);R.skip(g);R.closePack(g);R.skip(g);R.closePack(g)
 assert.ok(g.curse);R.payCurse(g,'challenge');assert.ok(g.modes.includes('iron'))
 assert.ok(R.start(g,'standard'));assert.equal(g.b.undos,0)
})
test('gold pays only on survival and a king must visit a grave',()=>{
 const b=board({4:'K',41:'k',0:'R',32:'p',50:'p'})
 b.a[32].m='ghost';b.a[0].m='gold'
 const n=C.move(b,{i:0,j:32});assert.equal(n.money,b.money);assert.equal(n.score,1)
 assert.equal(n.graves[32].t,'P');assert.equal(R.winnings({round:0,b:n,badges:[]}).survivors,1)
 const r=C.move(n,{i:41,j:32});assert.equal(r.graves[32],undefined);assert.equal(r.a.filter(p=>p?.t==='P').length,2)
 r.a[50].poison=1;C.tick(r,-1);assert.equal(r.a[50],null)
})
test('atomic sacrifices the capturer and protects adjacent kings from mutual capture',()=>{
 const b=board({4:'K',60:'k',0:'R',32:'p',33:'n'})
 b.badges=['atomic'];const n=C.move(b,{i:0,j:32})
 assert.equal(n.a[32],null);assert.equal(n.a[33],null);assert.equal(n.stats.explosive,2)
 const k=board({4:'K',12:'k',5:'p'});k.badges=['atomic']
 assert.ok(!C.check(k,1));assert.ok(!has(k,1,4,5))
})
test('cannon recoil spares adjacent kings and courtesans never bind kings',()=>{
 const b=board({4:'K',41:'k',8:'T',0:'n',32:'p',33:'n',42:'C'})
 assert.equal(C.blocked(b,41),false)
 const n=C.move(b,{i:8,j:32});assert.equal(n.a[0].t,'T');assert.equal(n.a[32],null);assert.equal(n.a[41].t,'K');assert.ok(!n.fallen)
})
test('slip precedes push, jumps do not slide, edge losses count',()=>{
 const b=board({4:'K',60:'k',0:'R',56:'p',1:'N'});b.badges=['slip','push']
 assert.equal(C.landing(b,1,18),18)
 const n=C.move(b,{i:0,j:40});assert.equal(n.a[48].t,'R');assert.equal(n.a[56],null);assert.equal(n.stats.pushed,1)
})
test('multiple kings, royal movement and kingless armies',()=>{
 const b=board({4:'K',0:'K',56:'r',60:'k'})
 assert.ok(has(b,-1,56,0));const n=C.move(b,{i:56,j:0});assert.ok(!n.fallen);assert.deepEqual(C.kings(n,1),[4])
 const g=R.create();R.equip(g,'twins');R.equip(g,'dragon')
 assert.equal(g.army.filter(p=>p?.t==='Y').length,2)
 const h=R.create();R.equip(h,'noKing');R.start(h,'standard');assert.equal(C.king(h.b,1),-1);assert.ok(C.legal(h.b,1).length)
})
test('special tiles, extra turns, own en passant and exact undo',()=>{
 const g=R.create();R.start(g,'standard');g.b.tiles[28]='extra'
 assert.ok(R.act(g,{i:12,j:28}));assert.equal(g.b.side,1)
 assert.ok(R.act(g,{i:11,j:20}));assert.equal(g.b.a[28],null);assert.equal(g.b.stats.ownEp,1)
 R.undo(g);assert.equal(g.b.a[28].t,'P');R.undo(g);assert.equal(g.b.tiles[28],'extra')
 const b=board({4:'K',60:'k',8:'P'});b.tiles[16]='copy'
 const copy=C.move(b,{i:8,j:16})
 assert.equal(copy.a.filter(p=>p?.t==='P').length,1)
 assert.equal(copy.copies[0].t,'P')
})
test('money coin targets either army, pays half and passes',()=>{
 const g=R.create();R.start(g,'standard');g.b.coins=['money'];g.b.a[51]=u('R',-1)
 const before=g.b.money;assert.ok(R.act(g,{coin:0,i:51}))
 assert.equal(g.b.money,before+2);assert.equal(g.b.side,-1);assert.equal(g.b.a[51].t,'R')
})
test('automatic promotion follows badge, men double-step, zombies wait',()=>{
 const b=board({4:'K',60:'k',48:'P',9:'M',1:'R',57:'r'})
 b.badges=['royal','zRook'];assert.ok(has(b,1,9,25))
 assert.equal(C.move(b,C.legal(b,1,48).find(m=>m.j===56)).a[56].t,'Z')
 const n=C.move(b,{i:57,j:1});assert.equal(n.waiting.length,1)
 for(let t=1;t<4;t++){C.finishTurn(n,-1);assert.equal(n.waiting.length,1)}
 C.finishTurn(n,-1);assert.equal(n.waiting.length,0)
})
test('frozen shop stock survives a reroll and a new shop, then releases on purchase',()=>{
 const g=R.create();R.shop(g);g.money=200
 const item=g.stock[4];R.lockOffer(g,4);R.reroll(g);R.shop(g)
 assert.deepEqual(g.stock[4],item);assert.ok(R.buy(g,4));assert.ok(!g.frozen[4])
 g.stock[0]={type:'upgrade',id:'slot'};assert.ok(R.buy(g,0));assert.equal(g.slots,1)
})
test('all scenarios load, timed earnings, shelf life and badge milestones',async()=>{
 const {migrate,achievements,record}=await import('../dist/passant-progress.mjs')
 for(let scenario=1;scenario<=8;scenario++){
  const g=R.create({scenario,seed:7});assert.equal(g.army.length,16);assert.ok(R.start(g,'standard'))
 }
 const g=R.create({scenario:8});R.start(g,'standard')
 const money=g.b.money;assert.ok(R.act(g,{i:12,j:28,elapsed:3}));assert.equal(g.b.money,money+1);assert.ok(!g.b.bulletMissed);assert.ok(!g.b.rapidMissed)
 const d={run:g};migrate(d);assert.equal(achievements(d).length,47)
 g.b.stats.frozen=120;assert.deepEqual(record(d,g,true),['icePawn']);assert.deepEqual(record(d,g,true),[])
 const h=R.create({modes:['shelf']});h.age=[5];R.shop(h);assert.equal(h.badges.length,1)
 h.age=[6];R.shop(h);assert.equal(h.badges.length,0)
})
test('opponent control, paid upgrade, second player and delayed permanent loss',()=>{
 const g=R.create();g.badges=['puppet','forge'];R.start(g,'standard')
 assert.ok(R.act(g,{puppet:true,i:50,j:42}));assert.equal(g.b.puppets,1);assert.equal(g.b.side,-1)
 const h=R.create({modes:['second']});R.start(h,'standard');assert.equal(h.b.side,-1)
 R.reply(h);assert.equal(h.b.side,1)
 const n=R.create();n.badges=['forge'];R.start(n,'standard');const balance=n.b.money
 assert.ok(R.act(n,{forge:true}));assert.equal(n.b.money,balance-2)
 n.b.removed=[8];n.result='전멸 승리';R.settle(n);assert.equal(n.army[8],null)
})
test('yard sale is seeded, survives reload and protects linked pieces and the last kingless unit',()=>{
 const g=R.create({seed:7});g.curse=true
 const copy=JSON.parse(JSON.stringify(g)),cash=g.money
 R.payCurse(g,'yard');R.payCurse(copy,'yard');assert.deepEqual(g.army,copy.army)
 assert.equal(g.money,cash+2);assert.equal(g.army[3].link,'court');assert.equal(g.curse,false)
 const h=R.create();R.equip(h,'noKing');h.army.fill(null);h.army[0]=u('N');h.curse=true
 R.payCurse(h,'yard');assert.equal(h.curse,true);assert.equal(h.army[0].t,'N')
})
test('rank restriction makes room for purchases and rejects impossible upgrades',()=>{
 const g=R.create({modes:['rank']});g.army[8]=null;g.army[9]=null
 for(let i=0;i<8;i++)if(!g.army[i])g.army[i]=u('R')
 g.army[0]=u('P');R.shop(g);g.money=100;g.stock[0]={type:'piece',id:'N'}
 assert.ok(R.buy(g,0));assert.equal(g.army[0].t,'N');assert.equal(g.army[8].t,'P')
 assert.equal(R.canUpgrade(g,g.army[8],'evolve'),true) // Pawn can still become a Man.
 g.army[8]=u('M');assert.equal(R.canUpgrade(g,g.army[8],'evolve'),false)
 R.select(g);assert.ok(R.start(g,'standard'))
})
test('battle recycling can be undone and removes linked units on settlement',()=>{
 const g=R.create();R.equip(g,'income');R.equip(g,'bank');R.start(g,'standard')
 const cash=g.b.money;R.recycle(g,'badge',0);assert.equal(g.b.a[3],null);assert.ok(g.b.money>cash)
 R.undo(g);assert.equal(g.b.a[3].link,'court');assert.equal(g.b.money,cash)
 R.recycle(g,'badge',0);R.recycle(g,'badge',1);g.result='전멸 승리';R.settle(g)
 assert.deepEqual(g.badges,['income']);assert.equal(g.army[3],null);assert.deepEqual(g.age,[1])
})
test('sliding off the edge removes the mover but cannot lose the last king',()=>{
 const b=board({0:'R',4:'K',60:'k'});b.badges=['slip']
 assert.equal(C.landing(b,0,56),-1);assert.equal(C.move(b,{i:0,j:56}).a[56],null)
 b.a[4]=null;b.a[12]=u('K');assert.equal(C.landing(b,12,4),-1);assert.ok(!has(b,1,12,4))
})
test('cannon at the edge leaves the board and its explosion still resolves',()=>{
 const b=board({4:'K',60:'k',0:'T',32:'p',33:'n'})
 assert.equal(C.landing(b,0,32),-1)
 const n=C.move(b,{i:0,j:32});assert.equal(n.a[0],null);assert.equal(n.a[33],null);assert.equal(n.a[32],null)
})
test('loss summons a dummy whose movement changes only inside the royal aura',()=>{
 const b=board({1:'K',60:'k',8:'P',56:'r'});b.badges=['dummy','presence']
 const n=C.move(b,{i:56,j:8});const i=n.a.findIndex(p=>p?.t==='g');assert.ok(i>=0)
 n.a[0]=n.a[i];if(i)n.a[i]=null
 assert.equal(C.movement(n,0),'P')
 n.a[1]=null;n.a[4]=u('K');assert.equal(C.movement(n,0),'g');assert.deepEqual(C.pseudo(n,0),[])
 assert.equal(b.a[0],null)
})
test('mirror boss copies two units even against a full back line without stealing origins',()=>{
 const g=R.create({seed:7});g.round=14;R.select(g);g.boss='mirror'
 g.army[0]=u('Z');g.army[1]=u('Z')
 for(let i=48;i<64;i++)if(i!==60)g.enemies.standard[i]=u('P',-1)
 R.start(g,'standard')
 const copies=g.b.a.filter(p=>p?.s===-1&&p.t==='Z')
 assert.equal(copies.length,2);assert.ok(copies.every(p=>p.origin==null));assert.equal(g.b.a[60].t,'K')
})
test('buffalo loses zebra jump and promotes, vampire changes identity after capturing',()=>{
 const b=board({4:'K',60:'k',27:'U',0:'O',10:'r'})
 assert.ok(has(b,1,27,37));assert.ok(has(b,1,27,38));assert.ok(!has(b,1,27,53))
 assert.equal(C.promotesTo(b,b.a[27]),'Z')
 assert.ok(has(b,1,0,10));assert.equal(C.move(b,{i:0,j:10}).a[10].t,'R')
 for(const [boss,t] of [['buffalo','U'],['vampire','O']]){
  const g=R.create({seed:5});g.round=14;R.select(g);g.boss=boss
  R.start(g,'standard');assert.ok(g.b.a.some(p=>p?.s===-1&&p.t===t))
 }
})
test('poison checks exposure at turn start, moving clears it, ghosts are immune',()=>{
 const b=board({4:'K',60:'k',8:'P',9:'P',10:'P'})
 b.a[10].m='ghost';b.tiles={8:'toxic',9:'toxic',10:'toxic',16:'toxic'}
 C.expose(b,1);assert.ok(b.a[8].exposed);assert.ok(!b.a[10].exposed)
 const n=C.move(b,{i:8,j:16});C.tick(n,1)
 assert.equal(n.a[9],null);assert.equal(n.a[16].t,'P');assert.equal(n.a[10].t,'P')
 assert.ok(b.a[8].exposed);b.badges=['kingWind'];assert.equal(C.move(b,{i:4,j:5}).tiles[4],'toxic')
})
test('Winning Bet uses patched $2 downward trades, Butterfly upgrades identical captures',()=>{
 const b=board({4:'K',60:'k',0:'R',8:'r',16:'q'})
 b.badges=['bet','butterfly'];b.a[0].bet=true
 const n=C.move(b,{i:0,j:8});assert.equal(n.money,b.money+2);assert.ok([7,8,9].includes(C.value(n.a[8])))
 b.a[8]=null;assert.equal(C.move(b,{i:0,j:16}).money,b.money)
})
test('start rewards, end rewards, copies and resale are settled once',()=>{
 const g=R.create({seed:4});g.badges=['takeTwo','pan','lostCoins','bank'];g.slots=1
 R.start(g,'standard');g.b.money=25
 assert.equal(R.winnings(g).interest,5);assert.equal(R.winnings(g).income,2)
 const count=g.army.filter(Boolean).length
 g.result='전멸 승리';R.settle(g);assert.equal(g.army.filter(Boolean).length,count+1)
 assert.equal(g.bonus[g.badges.indexOf('bank')],1)
})
test('custom rainbow stacking, shared modifiers, full formation and promotion machine',()=>{
 const g=R.create({editor:true});g.badges=[]
 for(let i=0;i<4;i++)R.editorAdd(g,'badge','rainbow')
 assert.equal(g.badges.length,4);R.start(g,'standard')
 assert.equal(g.b.a.filter(p=>p?.m==='rainbow').length,8)
 const b=board({4:'K',60:'k',8:'P',9:'P',10:'P'});b.badges=['love'];C.grant(b,8,'gold')
 assert.ok(!b.a[8].m);assert.equal(b.a[9].m,'gold');assert.equal(b.a[10].m,'gold')
 const h=R.create({scenario:1});h.badges=['boys','third','promoter'];R.start(h,'standard')
 assert.equal(h.b.a[8].t,'M');assert.ok(h.b.a.slice(16,24).every(Boolean))
 assert.equal(C.useCoin(h.b,0,8).a[8].t,'Q')
})
test('archduke fills vacant home squares after capture, without overwriting the capturer',()=>{
 const b=board({4:'K',60:'k',8:'I',56:'r'}),n=C.move(b,{i:56,j:8})
 assert.equal(n.a[8].s,-1);assert.equal(n.a.slice(0,16).filter(p=>p?.t==='P').length,14)
})
test('shared slots only borrow unused space and cannot be sold while occupied',async()=>{
 const {badgeLimit,coinLimit}=await import('../dist/passant-data.mjs')
 const g=R.create();g.badges=['estate','bank','bet','income'];g.coins=['money','money']
 assert.equal(badgeLimit(g),6);assert.equal(coinLimit(g),4)
 g.badges.push('rainbow');assert.equal(coinLimit(g),3);assert.notEqual(R.resale(g,'badge',0),null)
 g.badges.push('boys');assert.equal(R.resale(g,'badge',0),null)
 g.badges=['sugnoma','bank'];g.coins=Array(6).fill('money')
 assert.equal(coinLimit(g),6);assert.equal(R.resale(g,'badge',0),null)
})
test('late endless third rank and curse setting persist across stage selection',()=>{
 const g=R.create();g.round=29;g.disableCurses=true;R.select(g)
 assert.equal(g.curse,false);assert.ok(g.enemies.standard.slice(40,48).every(p=>p?.t==='T'))
 g.disableCurses=false;R.select(g);assert.ok(g.curse)
})
test('VIP and coin exchange use run totals to supply temporary pieces',()=>{
 for(const [id,key,budget] of [['vip','rolls',2],['exchange','spent',3]]){
  const g=R.create({seed:7});g.badges=[id,'undeserved'];g.stats[key]=1
  R.start(g,'standard')
  const units=g.b.a.filter(p=>p?.s===1&&p.origin==null)
  assert.equal(units.reduce((n,p)=>n+C.value(p),0),budget)
  assert.ok(units.every(p=>p.m));assert.equal(g.army.filter(Boolean).length,10)
 }
})
test('field promotion, positive square, blessed and coin resale',()=>{
 const b=board({4:'K',60:'k',12:'p',8:'P'});b.tiles[12]='fairy';b.badges=['blessed']
 const n=C.move(b,{i:4,j:12});assert.equal(n.a[12].t,'Y');assert.ok([3,4,5].includes(C.value(n.a[8])))
 b.tiles[16]='positive';assert.ok(C.move(b,{i:8,j:16}).a[16].m)
 const g=R.create();g.badges=['salesman'];assert.equal(R.resale(g,'coin',0),coins.queen[1])
})
test('six blast losses summon a single reinforcement and undo snapshots stay unchanged',()=>{
 const b=board({0:'K',63:'k',11:'R',35:'p',34:'p',36:'p',42:'p',43:'p',44:'p',26:'p'})
 b.badges=['atomic','debris']
 const n=C.move(b,{i:11,j:35});assert.equal(n.blastKills,6)
 assert.equal(n.a.filter(p=>p?.s===1&&C.normal(p)).length,1)
 assert.equal(b.blastKills,undefined)
})
test('every badge survives a short saved game paired with a rotating boss',()=>{
 const ids=Object.keys(bosses)
 for(const [i,id] of Object.keys(badges).entries()){
  let g=R.create({seed:i+11,editor:true})
  R.editorAdd(g,'badge',id);assert.ok(g.badges.includes(id),id)
  g.round=2;R.select(g);g.boss=ids[i%ids.length]
  assert.ok(R.start(g,'standard'),id)
  for(let ply=0;ply<3&&!g.result;ply++){
   if(g.b.side===-1)R.reply(g)
   else{
    const moves=C.legal(g.b,1)
    if(!moves.length){assert.ok(C.canRescue(g.b),id);break}
    assert.ok(R.act(g,moves[i%moves.length]),id)
   }
   g=JSON.parse(JSON.stringify(g))
   assert.ok(Number.isFinite(g.b.money)&&Number.isFinite(g.b.score),id)
   for(const p of g.b.a)if(p)assert.ok(Number.isFinite(C.value(p)),id)
  }
 }
})
test('Four Naan replaces the observed squares and disables check until the last king',()=>{
 const g=R.create({seed:31});g.round=14;g.boss='four';R.select(g);R.start(g,'standard')
 assert.deepEqual(C.kings(g.b,-1),[49,54,59,60])
 assert.deepEqual(g.b.bossChanges.map(x=>x.i),[49,54,59])
 assert.equal(C.check(g.b,-1),false)
 for(const [boss,i,t] of [['buffalo',62,'U'],['vampire',61,'O']]){
  const h=R.create();h.round=11;h.boss=boss;R.select(h)
  assert.equal(h.enemies.standard[i],null);R.start(h,'standard');assert.equal(h.b.a[i].t,t)
 }
})
test('Unstable rolls after taking, never deletes a captured piece from the next formation',()=>{
 const b=board({4:'K',60:'k',0:'R',8:'p'});b.a[0].m='unstable';b.a[0].origin=0
 const outcomes=new Set()
 for(let seed=1;seed<=128;seed++){
  b.seed=Math.imul(seed,0x9e3779b1)>>>0
  const n=C.move(b,{i:0,j:8});outcomes.add(!!n.a[8]);assert.deepEqual(n.removed,[])
  const captured=C.move(b,{i:8,j:0});assert.deepEqual(captured.removed,[])
 }
 assert.equal(outcomes.size,2)
 const g=R.create();g.badges=['rookEmpress'];g.army[0]=u('R')
 R.start(g,'standard');assert.equal(g.b.a[0].t,'L');assert.equal(g.b.a[0].m,'unstable');assert.equal(g.army[0].t,'R')
})
test('Frying Pan and Nest Egg accrue at entry, including in battle sales and duplicate copies',()=>{
 const g=R.create();g.badges=['pan','egg','egg'];g.bonus=[0,1,8]
 R.start(g,'standard');assert.deepEqual(g.b.bonus,[1,5,12])
 assert.equal(R.battlePrice(g,'badge',1),6);assert.equal(R.battlePrice(g,'badge',2),13)
 R.recycle(g,'badge',1);assert.deepEqual(g.b.bonus,[1,12]);assert.deepEqual(g.history.at(-1).bonus,[1,5,12])
 g.result='전멸 승리';R.settle(g);assert.deepEqual(g.bonus,[1,12]);assert.equal(R.resale(g,'badge',1),13)
 assert.equal(R.rockPrice(g),-6)
})
test('legacy resale and stock migrate once, including undo snapshots',async()=>{
 const {migrate}=await import('../dist/passant-progress.mjs')
 const snapshot=()=>({badges:['dividends','egg'],inflation:{dividends:2,egg:2},egg:9})
 const d={run:{...snapshot(),b:snapshot(),history:[snapshot()],stock:[{type:'badge',id:'dividends'}]},crowns:['dividends']}
 migrate(d);migrate(d)
 assert.deepEqual(d.run.bonus,[2,11]);assert.deepEqual(d.run.history[0].bonus,[2,14])
 assert.equal(d.run.stock[0].id,'pan');assert.deepEqual(d.crowns,['pan']);assert.equal(d.run.extras,true)
})
test('Rainbow returns after landing without replacing the capturing piece',()=>{
 const b=board({4:'K',60:'k',0:'B',9:'r'});b.a[0].m='rainbow'
 const n=C.move(b,{i:9,j:0});assert.equal(n.a[0].s,-1)
 assert.ok(n.a.some(p=>p?.s===1&&C.normal(p)&&C.value(p)<3))
})
test('new runs exclude local bosses by default and offer them when enabled',async()=>{
 const {extraBosses}=await import('../dist/passant-data.mjs')
 const base=R.create({seed:17}),extra=R.create({seed:17,extras:true});let seen=false
 for(let i=0;i<80;i++){R.select(base);R.select(extra);assert.ok(!extraBosses.includes(base.boss));seen||=extraBosses.includes(extra.boss)}
 assert.ok(seen)
})
test('every badge has SVG artwork, and base shop prices match displayed piece values',async()=>{
 const {emblem}=await import('../dist/passant-art.mjs')
 for(const [id,d] of Object.entries(badges)){
  const svg=emblem(d[3],id);assert.ok(svg.includes('<svg')&&!svg.includes('undefined'),id)
 }
 for(const [id,price] of [['Q',9],['Z',14],['N',3]])assert.equal(R.price({badges:[]},{type:'piece',id}),price)
})

test('Hidden Bomb marks a square, waits for a friendly landing and includes the center',()=>{
 const g=R.create();g.badges=['hiddenBomb'];R.start(g,'standard')
 assert.deepEqual(Object.values(g.b.tiles),['blast']);assert.ok(!g.b.a.some(p=>p?.bomb))
 const b=board({4:'K',60:'k',16:'R',26:'p',25:'N',35:'r'})
 b.tiles[24]='blast'
 const n=C.move(b,{i:16,j:24})
 assert.equal(n.tiles[24],undefined);assert.equal(n.a[24],null);assert.equal(n.a[25],null)
 assert.equal(n.a[26].t,'P');assert.ok(n.events.some(e=>e.kind==='burst'))
 const enemy=board({4:'K',60:'k',32:'r',25:'P'});enemy.tiles[24]='blast'
 const e=C.move(enemy,{i:32,j:24});assert.equal(e.a[24].t,'R');assert.equal(e.tiles[24],'blast')
})
test('Knights to Princesses affects every starting knight only for this match',()=>{
 const g=R.create();g.army[0]=u('N');g.army[1]=u('N');g.badges=['knightPrincess']
 R.start(g,'standard')
 for(const p of g.b.a.slice(0,2)){assert.equal(p.t,'J');assert.equal(p.m,'unstable')}
 assert.equal(C.promotesTo(g.b,u('N')),null)
 g.result='전멸 승리';R.settle(g);assert.equal(g.army[0].t,'N')
})
test('reserved offers and crowns retain the merged bomb badge across reloads',async()=>{
 const {migrate}=await import('../dist/passant-progress.mjs')
 const g=R.create();g.badges=['mine'];g.frozen={1:{type:'badge',id:'mine'}}
 const d={run:g,crowns:['mine','hiddenBomb']};migrate(d)
 assert.deepEqual(d.crowns,['hiddenBomb']);assert.equal(g.badges[0],'hiddenBomb')
 assert.equal(g.frozen[1].id,'hiddenBomb')
})


test('Sharp Edges marks only the eight central flank cells and threatens both sides',()=>{
 const g=R.create();g.badges=['edges'];R.start(g,'standard')
 assert.deepEqual(Object.keys(g.b.tiles).map(Number),[16,23,24,31,32,39,40,47])
 for(const side of [1,-1]){
  const b=board({4:'K',60:'k'});b.tiles={...g.b.tiles};b.a[16]=u('N',side)
  C.expose(b,side);C.tick(b,side);assert.equal(b.a[16],null)
 }
})
test('Ghost Badge rolls on capture, tracks original slots through settlement and does not mutate undo',()=>{
 const g=R.create();g.army[0]=u('R');g.badges=['spectral'];R.start(g,'standard')
 assert.ok(!g.b.a.some(p=>p?.m==='ghost'))
 const b=board({0:'R',4:'K',8:'p',60:'k'});b.badges=['spectral'];b.a[0].origin=0
 let hits=0
 for(let i=0;i<1024;i++){
  b.seed=Math.imul(i,0x9e3779b1)>>>0
  const n=C.move(b,{i:0,j:8})
  if(n.a[8].m==='ghost'){hits++;g.b=n}
 }
 assert.ok(hits>=115&&hits<=141);assert.equal(b.ghosted,undefined);assert.equal(b.a[0].m,undefined)
 assert.deepEqual(g.b.ghosted,[0]);g.b.a[8]=null
 g.result='전멸 승리';R.settle(g);assert.equal(g.army[0].m,'ghost')
})
test('Twin kings take c8 and f8, and No Mistakes starts at zero even with extra undos',()=>{
 const g=R.create();g.round=11;g.boss='twins';R.select(g);R.start(g,'standard')
 assert.deepEqual(C.kings(g.b,-1),[58,61]);assert.equal(C.check(g.b,-1),false)
 g.boss='mistakes';g.badges=['rewind'];R.select(g);R.start(g,'standard');assert.equal(g.b.undos,0)
})
test('shop sampling uses observed bands, triples archer weight and keeps both upgrade positions possible',async()=>{
 const {shopOdds,observations}=await import('../dist/passant-odds.mjs')
 assert.equal(new Set(observations.map(([id,t])=>id+t)).size,observations.length)
 const ids=['P','N','B','A','R','Q'],g=R.create({seed:99})
 const weights=R.shopPieceWeights(g,ids)
 g.badges=['rangedStock'];const boosted=R.shopPieceWeights(g,ids)
 assert.equal(boosted[3],3*weights[3]);assert.equal(boosted[4],weights[4])
 assert.deepEqual(R.shopBadgeWeights(['pan','bet','medic']),[shopOdds.badges[3],shopOdds.badges[4],shopOdds.badges[6]])
 let pair=false,duplicate=false,special=0
 for(let i=0;i<1500;i++){
  R.shop(g)
  pair||=g.stock[2].type==='upgrade'&&g.stock[3].type==='upgrade'
  duplicate||=g.stock[4].id===g.stock[5].id
  assert.notEqual(g.stock[0].id,g.stock[1].id)
  special+=g.stock.slice(4,7).filter(o=>o.m).length
 }
 assert.ok(pair&&duplicate)
 assert.ok(Math.abs(special/4500-shopOdds.modified[0]/shopOdds.modified[1])<.015)
})
test('free discounted pawn, Window Shopper progression, first resale and migration',async()=>{
 const g=R.create();g.badges=['window','turnover'];g.wins=1;g.money=20;R.shop(g)
 assert.equal(g.roll,0);R.reroll(g);assert.equal(g.money,20);assert.equal(g.roll,1)
 R.reroll(g);assert.equal(g.money,19);assert.equal(g.roll,2)
 g.stock[0]={type:'piece',id:'P',m:'unstable'};assert.equal(R.price(g,g.stock[0]),0)
 assert.ok(R.buy(g,0));const i=g.army.findIndex(p=>p?.paid===0);assert.equal(R.resale(g,'piece',i),0)
 R.recycle(g,'piece',i);assert.equal(R.resale(g,'badge',0),1)
 const {migrate}=await import('../dist/passant-progress.mjs')
 g.badges=['firstRoll','target'];migrate({run:g});assert.deepEqual(g.badges,['window','hunter'])
})
test('boss odds use only eligible candidates and exclude the previous stage',()=>{
 const g=R.create({seed:11});assert.equal(g.bossChoices,20)
 const previous=g.boss;g.round=3;R.select(g);assert.equal(g.bossChoices,19);assert.notEqual(g.boss,previous)
 assert.equal(R.create({extras:true}).bossChoices,29)
})


test('Gun for Hire charges only surviving temporary mercenaries',()=>{
 const g=R.create({seed:9});g.round=2;R.select(g);g.boss='mercenary';R.start(g,'standard')
 const ids=C.indices.filter(i=>g.b.a[i]?.m==='merc')
 assert.equal(ids.length,5);assert.ok(ids.every(i=>g.b.a[i].temporary&&g.b.a[i].s===1))
 assert.equal(R.winnings(g).survivors,-5);g.b.a[ids[0]]=null;assert.equal(R.winnings(g).survivors,-4)
 assert.ok(!g.army.some(p=>p?.m==='merc'))
})
test('Hand-Off uses one neighbouring ally and a captured dummy cannot replace itself',()=>{
 const b=board({4:'K',60:'k',8:'P',9:'P',56:'r',15:'B'})
 b.a[8].m='gold';b.badges=['handoff']
 const n=C.move(b,{i:56,j:8});assert.equal(n.a[9].m,'gold');assert.ok(!n.a[15].m);assert.ok(!b.a[9].m)
 b.a[8]=u('g');b.badges=['dummy'];assert.ok(!C.move(b,{i:56,j:8}).a.some(p=>p?.t==='g'))
})
test('Positivity on promotion, rainbow threshold and Bullet round payout',()=>{
 const b=board({4:'K',60:'k',48:'P'});b.badges=['positivity']
 assert.ok(['gold','ghost','rainbow'].includes(C.move(b,{i:48,j:56,up:true}).a[56].m))
 const a=board({4:'K',60:'k',8:'P',56:'r'});a.a[8].m='rainbow'
 assert.equal(C.move(a,{i:56,j:8}).a.filter(C.normal).length,1)
 const g=R.create();g.badges=['bullet'];R.start(g,'standard')
 assert.equal(R.winnings(g).income,5);assert.ok(R.act(g,{i:12,j:28,elapsed:4.1}));assert.equal(R.winnings(g).income,0)
})
// Regression tests for the independent parity review (research_notes/Passant/independent-review/08).
test('a push that would drop the last king off the board counts as check',()=>{
 const b=board({0:'K',15:'P',63:'k',26:'n'});b.boss='push'
 assert.ok(C.check(b,1))
 const w=board({1:'K',15:'P',63:'k',26:'n'});w.boss='push'
 assert.ok(!has(w,1,1,0));assert.ok(has(w,1,1,10))
 const mine=board({7:'K',56:'k',34:'N'});mine.badges=['push']
 assert.ok(C.check(mine,-1))
})
test('ducks can be captured, rocks still block',()=>{
 const b=board({4:'K',60:'k',36:'D',44:'r',20:'X',52:'r'})
 assert.ok(has(b,-1,44,36));const n=C.move(b,{i:44,j:36});assert.equal(n.a[36].t,'R');assert.equal(n.score,0)
 assert.ok(!has(b,-1,52,20))
})
test('rook-men do not promote again on the last rank and selling twins keeps a king',()=>{
 const b=board({4:'K',60:'k'});b.badges=['rookMan','positivity']
 assert.equal(C.promotesTo(b,u('e')),null);assert.equal(C.promotesTo(b,u('R')),'e')
 const g=R.create({seed:9});R.equip(g,'twins');R.start(g,'standard')
 const a=g.b;a.a.fill(null);a.badges=['court','twins'];a.bonus=[0,0];a.goal=99
 a.a[5]=u('K',1,{link:'twins'});a.a[8]=u('P');a.a[60]=u('K',-1);a.a[61]=u('R',-1)
 assert.equal(R.battlePrice(g,'badge',1),null);R.recycle(g,'badge',1);assert.equal(C.kings(g.b,1).length,1)
})
test('Unwanted keeps the last kingless unit and Permanent keeps traits gained in the match',()=>{
 const g=R.create({seed:3,setup:4});g.army=Array(16).fill(null);g.army[3]=u('R');g.badges=['noKing','unwanted'];g.age=[0,0];g.bonus=[0,0]
 R.start(g,'standard');g.result='전멸 승리';R.settle(g);assert.equal(g.army.filter(Boolean).length,1)
 const h=R.create({seed:21});R.equip(h,'permanent');R.start(h,'standard')
 const i=h.b.a.findIndex((p,k)=>k>=8&&k<16&&p?.s===1&&p.t==='P'&&!p.m),o=h.b.a[i].origin
 h.b.tiles[i+8]='positive';assert.ok(R.act(h,{i,j:i+8}));const m=h.b.a[i+8].m
 h.result='전멸 승리';R.settle(h);assert.equal(h.army[o].m,m)
})
test('pawn coin always makes a pawn and every coin but Time ends the turn',()=>{
 const b=board({4:'K',60:'k',58:'N',27:'N',51:'p'});b.coins=['demote']
 assert.ok(!C.targets(b,'demote').includes(58));assert.equal(C.useCoin(b,0,27).a[27].t,'P')
 const g=R.create({seed:77});R.start(g,'standard');const a=g.b;a.a.fill(null);a.badges=[];a.goal=99
 Object.assign(a.a,{4:u('K'),12:u('R'),60:u('K',-1),51:u('P',-1)});a.coins=['jump'];a.tiles={27:'extra'};a.side=1
 assert.ok(R.act(g,{coin:0,i:12,j:27}));assert.equal(g.b.side,-1)
})
test('Trap Card, Push the Button, King Knights and Field Promotion follow the original text',()=>{
 const b=board({4:'K',60:'k',8:'P',9:'N',17:'p'});b.badges=['trap']
 const n=C.move(b,{i:17,j:8});assert.equal(n.a[9].t,C.stronger('N')[0]);assert.ok(C.value(n.a[9])>3)
 const t=board({4:'K',60:'k',12:'R',50:'p',51:'p'});t.tiles[28]='button'
 assert.equal(C.move(t,{i:12,j:28}).a.filter(p=>p?.s===-1&&p.t==='P').length,1)
 const k=board({4:'K',60:'k',27:'N'});k.badges=['knight'];assert.ok(has(k,1,27,36));assert.ok(has(k,1,27,35))
 const f=board({4:'K',60:'k',11:'N'});f.tiles[19]='fairy'
 const v=C.move(f,{i:11,j:19}).a[19];assert.ok(v.t!=='N'&&[6,7].includes(C.value(v)))
})
test('timers, capped income and new boss badges',()=>{
 const g=R.create();g.badges=['rapid'];R.start(g,'standard')
 assert.ok(R.act(g,{i:12,j:28,elapsed:11}));assert.ok(g.b.rapidMissed);assert.equal(R.winnings(g).income,-3)
 const r=R.create();r.badges=['bank','noMistakes'];R.start(r,'standard');r.b.money=200
 assert.equal(R.winnings(r).interest,10);assert.equal(R.winnings(r).income,5)
 const s=R.create();s.money=50;R.shop(s);s.pack=[{type:'bonus',id:'interest'}];assert.ok(R.buy(s,0));assert.equal(s.money,70)
 const k=R.create({seed:5});k.round=2;R.select(k);k.boss='kingless';R.start(k,'standard')
 assert.equal(C.kings(k.b,-1).length,0);assert.ok(!C.check(k.b,-1))
 const c=R.create({seed:5});c.round=2;R.select(c);c.boss='artillery';R.start(c,'standard')
 assert.ok(c.b.a.some(p=>p?.s===-1&&p.t==='T'))
})
test('endless curses are not guaranteed and always offer a usable choice',()=>{
 let cursed=0
 for(let seed=1;seed<=200;seed++){
  const g=R.create({seed});g.round=17;R.select(g)
  if(!g.curse)continue
  cursed++;g.money=0;const list=R.curseOptions(g);assert.equal(list.length,3)
  const pick=list.find(k=>!['pay'].includes(k)&&(k!=='yard'||R.yardCount(g))&&(k!=='badges'||R.curseBadgeCount(g)))
  R.payCurse(g,pick);assert.equal(g.curse,false,pick)
 }
 assert.ok(cursed>50&&cursed<200)
})
test('old archbishops, dragon knights and gift badges migrate',async()=>{
 const {migrate}=await import('../dist/passant-progress.mjs')
 const g=R.create();g.army[0]=u('H');g.army[1]=u('V');g.badges=['gift'];g.stock=[{type:'piece',id:'V'}]
 const d={run:g};migrate(d)
 assert.equal(g.army[0].t,'J');assert.equal(g.army[1].t,'f');assert.deepEqual(g.badges,['lazy']);assert.equal(g.stock[0].id,'f')
})
test('only-checkmate mode replays the round instead of losing when the enemy cannot move',()=>{
 const stalemate=modes=>{
  const g=R.create({seed:7,modes});R.start(g,'standard')
  const b=g.b;b.a.fill(null);b.badges=[];b.tiles={};b.side=1
  b.a[0]=u('K');b.a[5]=u('Q');b.a[63]=u('K',-1);b.a[48]=u('P',-1);b.a[40]=u('P')
  assert.ok(R.act(g,{...C.legal(b,1,5).find(m=>m.j===53)}))
  return g
 }
 const g=stalemate(['mate'])
 assert.equal(g.result,'무승부');assert.equal(g.b.draw,'stalemate');assert.ok(!R.lost(g))
 const round=g.round;R.settle(g);assert.equal(g.phase,'select');assert.equal(g.round,round)
 assert.equal(stalemate([]).result,'스테일메이트 승리')
})
test('only-checkmate mode ends repeated or capture-free matches as a replay',()=>{
 const g=R.create({seed:7,modes:['mate']});R.start(g,'standard')
 let b=g.b;b.a.fill(null);b.badges=[];b.tiles={};b.side=1
 b.a[4]=u('K');b.a[1]=u('N');b.a[60]=u('K',-1);b.a[57]=u('N',-1)
 const path=[[1,18],[57,42],[18,1],[42,57]],results=[]
 for(let ply=0;ply<12;ply++){
  const [i,j]=path[ply%4],s=ply%2?-1:1
  b=C.move(b,C.legal(b,s,i).find(m=>m.j===j));results.push(C.finishTurn(b,s))
 }
 assert.deepEqual(results.slice(0,8),Array(8).fill(''))
 assert.equal(results[8],'무승부');assert.equal(b.draw,'repeat')
 const q=C.fork(b);q.seen={};q.side=1;q.count=q.a.filter(Boolean).length;q.quiet=99
 const n=C.move(q,C.legal(q,1,1).find(m=>m.j===18));assert.equal(C.finishTurn(n,1),'무승부');assert.equal(n.draw,'quiet')
 const normal=R.create({seed:7});R.start(normal,'standard')
 let c=normal.b;c.a.fill(null);c.badges=[];c.tiles={};c.side=1;c.goal=99
 c.a[4]=u('K');c.a[1]=u('N');c.a[60]=u('K',-1);c.a[57]=u('N',-1)
 for(let ply=0;ply<12;ply++){const [i,j]=path[ply%4],s=ply%2?-1:1;c=C.move(c,C.legal(c,s,i).find(m=>m.j===j));assert.equal(C.finishTurn(c,s),'')}
})
