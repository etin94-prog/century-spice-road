// Instrument only the test server. Never count a call to a painted layer as a mesh.
const points={
 'ww-precision.js':[
 ['g.fillStyle=\'#10160c\';','pit'],['const wave=calm.matches ? 0 : Math.sin(a.time*3.1)','flag'],
 ['const metal=g.createLinearGradient(-4,0,4,0);','bar'],['circle(g, p.x, p.y, 15, gradient','pit'],['line(g, sx + 2, sy + 3','bar'],
 ["still(a, g, 'lane', lane);",'pit'],["still(a, g, 'board', boardFace);",'bull'],
 ["still(a, g, 'sheet' + v.mode",'bull'],['const bx=ahead.x+side','bar']],
 'ww-arcade.js':[
 ['// Brass team marker','flag'],['// Inset goal mouths','goal'],['const swing = p ? (duo','rail'],
 ["still(a, g, 'ring', ringside);",'rail'],["still(a, g, 'circuit', circuit);",'rail'],
 ['// Chequered pennant','flag'],['// Tension bends the tip','bar']],
 'ww-field-sports.js':[['const p = court(players[i],','soldier'],['const left = court(-1.14','rail'],
 ['oval(g,x+2,y+1,size+1','baseball'],['for(const [x,y] of basesXY.slice','square']]
};
module.exports=(name,text)=>{
 for(const [needle,kind] of points[name]||[]){
  if(!text.includes(needle))continue;
  const line=text.slice(0,text.indexOf(needle)).split('\n').length;
  text=text.replace(needle,'globalThis.paintLog?.add('+JSON.stringify(kind+' '+name+'#'+line)+');'+needle)
 }
 return text
}