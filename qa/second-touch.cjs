// Second 51 direct touch: the board takes the input instead of separate buttons.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:8287/';
(async()=>{const b=await chromium.launch({channel:process.env.QA_CHANNEL||'msedge'});try{
const p=await b.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true});p.setDefaultTimeout(6000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
const open=async id=>{await p.goto(base+'second.html?game='+id);await p.evaluate(()=>localStorage.clear());await p.reload();await p.locator('#surface > *').first().waitFor();await p.waitForLoadState('networkidle');};
const saved=id=>p.evaluate(id=>JSON.parse(localStorage.getItem('second-table-v1-'+id))?.state??null,id);
const center=async loc=>{const r=await loc.boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
const drag=async(from,to,steps=6)=>{const [x,y]=await center(from),[u,v]=Array.isArray(to)?to:await center(to);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(u,v,{steps});await p.mouse.up();await p.waitForTimeout(80);};
// One header row on a phone.
await open(15);assert((await p.locator('header').boundingBox()).height<70,'header fits one row');
// Nim: touching the third of seven stones takes five; the first touch only previews.
const stone=()=>p.locator('.heap-choice').nth(2).locator('.heap-token').nth(2);
await stone().tap();assert.equal(await p.locator('.heap-token.taking').count(),5);assert.equal(await saved(15),null);
await stone().tap();assert.deepEqual((await saved(15)).heaps,[3,5,2]);
// Bids: a tap lifts the card, a second tap plays it; a flick up plays at once.
await open(10);await p.locator('.hand-card').nth(4).tap();assert.equal(await p.locator('.hand-card.lifted').count(),1);assert.equal(await saved(10),null);
await p.locator('.hand-card.lifted').tap();assert.equal((await saved(10)).ledger.length,1);
await open(11);const card=p.locator('.hand-card').nth(3),[cx,cy]=await center(card);await drag(card,[cx,cy-40],4);assert.equal((await saved(11)).phase,'reveal');
// Digits open beside the picked cell; a fixed cell explains itself.
await open(45);await p.locator('#surface .cell.legal').first().tap();assert.equal(await p.locator('.pick-pop .pop-key').count(),4);
await p.locator('.pick-pop .pop-key').nth(1).tap();assert.equal((await saved(45)).steps,1);
await p.locator('#surface .cell.fixed').first().tap({force:true});assert.match(await p.locator('#hint').innerText(),/처음부터/);
await open(29);await p.locator('#surface .cell').nth(12).tap();assert.deepEqual(await p.locator('.pick-pop .pop-key').allInnerTexts(),['S','O']);
// Dominoes are drawn with one finger.
await open(21);await drag(p.locator('#surface .cell').nth(0),p.locator('#surface .cell').nth(5));assert.deepEqual((await saved(21)).dominoes[0].slice(0,2),[0,5]);
// Jugs: tap a jug for its actions, drag one jug onto the other to pour.
await open(38);await p.locator('.glass-hit').nth(1).tap();await p.locator('.pick-pop .pop-key').first().tap();const [small,large]=(await saved(38)).jug;assert.deepEqual((await saved(38)).water,[0,large]);
await drag(p.locator('.glass-hit').nth(1),p.locator('.glass-hit').nth(0),5);assert.deepEqual((await saved(38)).water,[small,large-small]);
// River, flood and lamps are played where they are drawn.
await open(39);await p.locator('.rider.legal').nth(2).tap();assert.deepEqual((await saved(39)).bank,[1,0,1,0]);
await open(41);await p.locator('#surface .cell.legal').first().tap();assert.equal((await saved(41)).steps,1);
await open(44);await p.locator('#moves button').first().tap();assert.equal(await p.locator('.lamp-pad .lamp').count(),6);
// Card tables 3-8: chips lift and play, a swipe down on my card folds, the felt turns the round.
const swipe=async(loc,dy)=>{const [x,y]=await center(loc);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+dy,{steps:4});await p.mouse.up();await p.waitForTimeout(80);};
await open(3);await p.locator('.bet-1').tap();assert.equal(await p.locator('.bet-chip.lifted').count(),1);assert.equal(await saved(3),null);
await p.locator('.bet-1').tap();assert.equal((await saved(3)).phase,'reveal');
await p.locator('.tray').tap({position:{x:20,y:20}});assert.equal((await saved(3)).round,2);
await swipe(p.locator('#surface .playing').first(),60);assert.match((await saved(3)).note,/포기/);
await open(4);{const f=p.locator('#surface .playing');await drag(f.nth(0),f.nth(1),5);}assert.match(await p.locator('#stage').innerText(),/승부/);
await open(7);await swipe(p.locator('.call-card'),-60);assert.equal((await saved(7)).phase,'reveal');
await open(8);await p.locator('#surface .playing.legal').first().tap();await p.locator('#surface .playing.legal.lifted').tap();assert.equal((await saved(8)).phase,'reveal');
await open(5);await swipe(p.locator('#surface'),120);assert.equal((await saved(5)).phase,'choose');
await open(6);await p.getByRole('button',{name:'하이 20',exact:true}).tap();await p.locator('#surface button.legal').first().tap();assert.deepEqual(await p.locator('.pick-pop .pop-key').allInnerTexts(),['+','−','÷']);
assert.deepEqual(errors,[]);console.log('Second 51 direct touch: stones, hand, flick, cell pickers, drawn dominoes, jugs, river, flood, lamps and card tables 3-8 passed');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
