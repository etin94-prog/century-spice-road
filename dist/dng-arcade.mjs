// Approximate the public 2.0.8 board geometry. The ball, velocity and RNG
// live in the run so pausing or reloading cannot reroll a prize.
export const pins=[
 ...[80,100,120,140,160].map(x=>[x,42]),
 ...[60,80,100,120,140,160,180].map(x=>[x,66]),
 ...[65,85,155,175].map(x=>[x,86]),
 ...[100,120,140].map(x=>[x,97]),
 ...[46,194].map(x=>[x,120]),
 ...[0,1,2,3].flatMap(i=>[[64-i*4,28+i*6],[176+i*4,28+i*6],[21+i*4,87+i*6],[219-i*4,87+i*6]])
]
export const cups=[[45,150],[76,124],[120,138],[164,124],[195,150]]
export const labels={gift:'선물',limb:'팔다리',mystery:'?',identity:'정체성',star:'★'}
export const bundles=[[1,0],[5,300],[10,500]]
export function launch(strength,jitter){
 return {x:224,y:23,vx:-(.65+strength*.031+jitter*.11),vy:-.83,age:0}
}
export function stepBall(ball){
 for(let n=0;n<5;n++){
  const b=ball
  b.age++;b.vy=Math.min(3,b.vy+.047);b.x+=b.vx;b.y+=b.vy
  if(b.x<9||b.x>231){b.x=Math.max(9,Math.min(231,b.x));b.vx*=-.76}
  for(const [x,y] of pins){
   const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)
   if(!d||d>=5.6)continue
   const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny
   b.x=x+nx*5.6;b.y=y+ny*5.6
   if(v<0){b.vx-=1.65*v*nx;b.vy-=1.65*v*ny}
  }
  const i=cups.findIndex(([x,y])=>Math.abs(b.x-x)<12&&Math.abs(b.y-y)<3&&b.vy>0)
  if(i>=0)return i
  if(b.y>197||b.age>1300)return -1
 }
 return null
}
