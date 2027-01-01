// Renders the land and the pieces of the Catan table (dist/art/catan) from real shapes with one sun, seen from the slant
// of the board (catan-relief.js angle: sin = .72).   node tools/catan-render.cjs <out folder for png> [name filter]
// Needs playwright and a browser with WebGL 2; tools/catan-webp.py turns the png files into the webp files of the game.
'use strict';
const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const out = process.argv[2], only = new RegExp(process.argv[3] || '.');
const lib = `#version 300 es
precision highp float;precision highp int;
uniform vec2 size;uniform vec4 box;uniform float rise;uniform int kind;uniform float seed;uniform vec3 paint;uniform float turn;
out vec4 color;
float hash(vec2 p){uvec2 q=uvec2(ivec2(floor(p*64.+.5))+40000)+uint(seed*977.);q=q*1664525u+1013904223u;q.x+=q.y*1664525u;q.y+=q.x*1664525u;q^=q>>16u;q.x+=q.y*1664525u;q.y+=q.x*1664525u;q^=q>>16u;return float(q.x>>8u)/16777216.;}
vec2 hash2(vec2 p){return vec2(hash(p),hash(p+17.17));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float ridged(vec2 p){float s=0.,a=.55,w=1.;for(int i=0;i<6;i++){float n=1.-abs(2.*noise(p)-1.);n*=n*w;w=clamp(n*1.7,0.,1.);s+=a*n;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.48;}return s;}
// Distance to the edge of a pointy hexagon of radius 1, positive inside. y is south.
float rim(vec2 p){p=abs(p);return .8660254-max(p.x,dot(p,vec2(.5,.8660254)));}
// The same without creases, for the lie of the land.
float shore(vec2 p){p=abs(p);float a=.8660254-p.x,b=.8660254-dot(p,vec2(.5,.8660254)),c=.8660254+dot(p,vec2(.5,-.8660254));return -log(exp(-9.*a)+exp(-9.*b)+exp(-9.*c)+exp(-9.*(.8660254+p.x-.0)))/9.+.02;}
const vec3 sun=normalize(vec3(-.62,.95,-.52));
`;
const land = lib + `
// The heart of the tile stays low for the number; the rim runs out to the common ground.
float room(vec2 p){return smoothstep(.27,.50,length((p-vec2(0,.13))*vec2(1,1.08)))*smoothstep(.0,.26,shore(p));}
float trees(vec2 p,float cell,out float id){
  float best=0.;id=0.;vec2 g=floor(p/cell);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 c=g+vec2(x,y),h=hash2(c),q=(c+.5+(h-.5)*.7)*cell;
    float keep=smoothstep(.32,.44,length((q-vec2(0,.13))*vec2(1,1.1)))*smoothstep(.05,.10,rim(q));
    if(keep<.2)continue;
    float r=cell*(.58+.25*h.x),d=length(p-q)/r;
    if(d<1.){float a=atan(p.y-q.y,p.x-q.x),layers=fract((1.-d)*3.2);
      float k=(1.-d)*(.9+.25*layers)+.05*sin(a*7.+h.y*6.);k=max(k,0.)*(.20+.16*h.y)*keep;
      if(k>best){best=k;id=h.x*.999+.0005;}}
  }
  return best;
}
// A few summits round the back of the tile and low spurs in front, so the number is never in a pit.
float massif(vec2 p,float wide){
  vec2 w=p+.10*(vec2(fbm(p*3.+1.),fbm(p*3.+7.))-.5),j=.10*(hash2(vec2(2.))-.5);float m=0.;
  m=max(m,1.-length((w-vec2(-.34,-.36)-j)/wide));m=max(m,.92-length((w-vec2(.28,-.46)+j)/wide));m=max(m,.72-length((w-vec2(.60,-.06)-j)/(wide*.85)));
  m=max(m,.66-length((w-vec2(-.64,.04)+j)/(wide*.85)));m=max(m,.42-length((w-vec2(.40,.52))/(wide*.8)));m=max(m,.38-length((w-vec2(-.38,.52))/(wide*.8)));
  return max(0.,m)*smoothstep(.0,.16,shore(p))*smoothstep(.20,.36,length((p-vec2(0,.13))*vec2(1,1.08)));
}
// Small round things scattered over a meadow: how: share of the places taken.
float dots(vec2 p,float cell,float r,float share,vec2 flat_,float salt){
  float best=0.;vec2 g=floor(p/cell);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=g+vec2(x,y),h=hash2(c+salt),q=(c+.5+(h-.5)*.6)*cell;
    if(hash(c*1.7+salt+5.)>share||rim(q)<.14||length(q-vec2(0,.13))<.33)continue;float d=length((p-q)*flat_)/r;best=max(best,sqrt(max(0.,1.-d*d)));}return best;
}
float fields(vec2 p,out float id,out float edge){
  // A patchwork of strips, each ploughed in its own direction.
  vec2 q=mat2(.94,.34,-.34,.94)*p+.05*vec2(fbm(p*3.),fbm(p*3.+9.));
  vec2 s=q*vec2(2.3,3.0);s.x+=.5*mod(floor(s.y),2.);vec2 c=floor(s),f=fract(s);id=hash(c+3.);
  edge=min(min(f.x,1.-f.x)/2.3,min(f.y,1.-f.y)/3.0);
  vec2 d=id>.55?vec2(.97,.25):vec2(-.2,.98);
  return .012*sin(dot(q,d)*125.)+.05*id;
}
float height(vec2 p){
  float id,e,r=room(p);float h=.018*fbm(p*7.);
  if(kind==0)return h+.05*r*fbm(p*3.)+trees(p,.145,id);
  if(kind==1){float m=massif(p,.66);m=1.-(1.-m)*(1.-m);float v=m*(.20+.44*fbm(p*2.6+3.)+.10*ridged(p*3.5));float t=v*11.;t=(floor(t)+smoothstep(.5,1.,fract(t)))/11.;return h+mix(v,t,.62);}
  if(kind==2){float v=.20*r*smoothstep(.15,.85,noise(p*2.2+2.))+.05*r*noise(p*5.);return h*.5+v+.16*dots(p,.20,.075,.22,vec2(1),0.)+.055*dots(p,.17,.040,.24,vec2(.75,1.15),9.);}
  if(kind==3){float v=fields(p,id,e);return h*.4+.03*fbm(p*2.)+smoothstep(.0,.16,rim(p))*(.02+v*smoothstep(.004,.016,e));}
  if(kind==4){float m=massif(p,.66),v=ridged(p*2.1+1.7);return h+pow(m,1.12)*(.46+.60*v+.16*ridged(p*6.))+.05*r*v;}
  if(kind==5){float a=p.x*.8+p.y*1.9+.9*fbm(p*2.);float d=abs(fract(a*1.25)*2.-1.);return h*.3+r*(.12*smoothstep(0.,1.,d)+.03*noise(p*4.))+.0016*sin(a*46.+3.*noise(p*6.))*smoothstep(0.,.2,rim(p));}
  float m=massif(p,.60);return h+m*(.34+.42*ridged(p*2.3+8.)); // 6: gold
}
vec3 normalAt(vec2 p){float e=.0035;return normalize(vec3(height(p-vec2(e,0))-height(p+vec2(e,0)),2.*e,height(p-vec2(0,e))-height(p+vec2(0,e))));}
vec3 surface(vec2 p,float h,vec3 n,out float shine){
  float id=0.,e,f=fbm(p*9.),g=fbm(p*26.+3.),r=room(p),flat_=n.y;shine=0.;
  vec3 base=mix(vec3(.27,.34,.13),vec3(.40,.42,.19),f),c=base;
  float inside=smoothstep(.0,.17,rim(p)+.05*(f-.5));
  if(kind==0){float t=trees(p,.145,id);vec3 moss=mix(vec3(.10,.22,.08),vec3(.18,.33,.11),f);vec3 leaf=mix(vec3(.03,.16,.08),vec3(.10,.33,.12),id);leaf=mix(leaf,vec3(.20,.42,.14),smoothstep(.08,.30,t)*.55);c=t>.012?leaf*(.72+.6*g):moss;}
  else if(kind==1){float s=.5+.5*sin(h*95.+5.*f);c=mix(vec3(.50,.15,.07),vec3(.80,.35,.17),s*.6+.4*g);c=mix(c,vec3(.90,.52,.30),smoothstep(.86,1.,flat_)*.45*r);c=mix(c,vec3(.36,.10,.06),smoothstep(.75,.35,flat_)*.6);}
  else if(kind==2){c=mix(vec3(.20,.46,.10),vec3(.42,.66,.18),f*.7+.3*g);c=mix(c,vec3(.56,.74,.26),smoothstep(.03,.20,h)*.4);
    float b=dots(p,.20,.075,.22,vec2(1),0.),w=dots(p,.17,.040,.24,vec2(.75,1.15),9.);if(b>.02)c=mix(vec3(.06,.22,.06),vec3(.14,.36,.10),g);if(w>.05)c=vec3(1.,.98,.92);if(dots(p-vec2(.040,.006),.17,.019,.24,vec2(1),9.)>.05)c=vec3(.10,.08,.07);}
  else if(kind==3){fields(p,id,e);vec3 a=mix(vec3(.86,.50,.07),vec3(.98,.68,.17),fract(id*7.));a=id<.20?vec3(.62,.32,.07):id>.88?vec3(.56,.54,.14):a;c=a*(.82+.36*g);c=mix(vec3(.45,.42,.16),c,smoothstep(.004,.014,e));}
  else if(kind==4){c=mix(vec3(.28,.30,.34),vec3(.52,.54,.58),g*.7+.3*f);c=mix(c,vec3(.30,.34,.25),(1.-smoothstep(.04,.16,h))*.75);float snow=smoothstep(.33,.44,h+.24*(f-.5))*smoothstep(.12,.40,flat_);c=mix(c,vec3(1.15,1.18,1.25),snow);}
  else if(kind==5){c=mix(vec3(.84,.64,.36),vec3(.97,.83,.56),f*.6+.4*g);}
  else{c=mix(vec3(.38,.27,.16),vec3(.60,.45,.25),g);float v=smoothstep(.62,.74,ridged(p*2.6+2.));c=mix(c,vec3(1.,.78,.16),v*.9);shine=v;}
  // Around the number the same land lies open, lighter and without detail.
  return mix(base,c,inside);
}
void main(){
  vec2 uv=gl_FragCoord.xy/size;float u=mix(box.x,box.y,uv.x),v=mix(box.z,box.w,uv.y),low=sqrt(max(0.,1.-rise*rise));
  // v = -z*rise + y*low: walk the ray down from the top of the highest hill.
  float y=1.25,step_=.0055;vec2 p;bool hit=false;float last=y;
  for(int i=0;i<250;i++){p=vec2(u,(y*low-v)/rise);if(rim(p)>-.10&&height(p)>=y){hit=true;break;}last=y;y-=step_;if(y<-.01)break;}
  if(hit){float a=y,b=last;for(int i=0;i<7;i++){float m=(a+b)*.5;p=vec2(u,(m*low-v)/rise);if(height(p)>=m)a=m;else b=m;}y=a;}
  p=vec2(u,(y*low-v)/rise);
  float edge=rim(p);if(edge<-.07){color=vec4(0);return;}
  float h=height(p),shine;vec3 n=normalAt(p),c=surface(p,h,n,shine);
  float light=1.;float s=.012;for(int i=0;i<60;i++){vec2 q=p+sun.xz*s/1.;float yy=h+.004+sun.y*s;if(yy>1.2)break;light=min(light,clamp(1.+(yy-height(q))*26.,0.,1.));s+=.013;}
  float open=0.;for(int i=0;i<10;i++){float a=float(i)*.628;float d=i%2==0?.05:.12;open+=clamp((height(p+d*vec2(cos(a),sin(a)))-h)/d,0.,1.6);}open=exp(-open*.16);
  float d=max(0.,dot(n,sun));
  vec3 lit=c*(vec3(1.34,1.24,1.06)*d*light+vec3(.34,.42,.56)*(.5+.5*n.y)*open+vec3(.10,.07,.04));
  lit+=shine*vec3(1.,.8,.3)*pow(max(0.,dot(reflect(-sun,n),normalize(vec3(0,rise,low)))),12.)*.9;
  lit=pow(clamp(lit/(1.+.12*lit),0.,1.),vec3(.84));
  lit=mix(vec3(dot(lit,vec3(.3,.59,.11))),lit,1.06);
  color=vec4(clamp(lit,0.,1.),smoothstep(-.07,.015,edge));
}`;
const piece = lib + `
float boxed(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
// A house with a gable along x: b = half width, height of the wall, half depth; g = height of the roof.
float walls(vec3 p,vec3 b,float g){float w=boxed(p-vec3(0,b.y*.5,0),vec3(b.x,b.y*.5,b.z),.012);float t=max(abs(p.x)-b.x,dot(vec2(abs(p.z),p.y-b.y-g),normalize(vec2(g,b.z))));return min(w,max(t,b.y-p.y-.02));}
float roof(vec3 p,vec3 b,float g){vec2 n=normalize(vec2(g,b.z));float d=dot(vec2(abs(p.z),p.y-b.y-g),n);float along=dot(vec2(abs(p.z),p.y-b.y-g),vec2(n.y,-n.x));float s=abs(d-.03)-.034;s=max(s,abs(p.x)-b.x-.055);s=max(s,along-length(vec2(g,b.z))-.075);return s-.008+.006*smoothstep(.3,.5,abs(fract(along*11.)-.5))+.004*smoothstep(.36,.5,abs(fract(p.x*11.)-.5));}
vec2 pick(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
// Materials: 0 painted wood, 1 lighter paint (roof), 2 dark wood, 3 warm light, 4 gold, 5 robber, 6 cloth, 7 steel, 8 dark paint
vec2 scene(vec3 p){
  vec2 r=vec2(9.,0.);
  if(kind==10){p.xz=rot(turn)*p.xz;vec3 b=vec3(.34,.30,.27);
    r=pick(r,boxed(p-vec3(0,.03,0),vec3(.42,.045,.35),.02),2.);r=pick(r,walls(p-vec3(0,.05,0),b,.27),0.);r=pick(r,roof(p-vec3(0,.05,0),b,.27),1.);
    r=pick(r,boxed(p-vec3(-.17,.56,-.10),vec3(.05,.13,.05),.01),2.);
    r=pick(r,boxed(p-vec3(-.10,.16,.27),vec3(.055,.10,.015),.008),2.);r=pick(r,boxed(p-vec3(.13,.21,.27),vec3(.065,.055,.014),.006),3.);r=pick(r,boxed(p-vec3(.34,.22,.0),vec3(.014,.055,.065),.006),3.);}
  else if(kind==11){p.xz=rot(turn)*p.xz;vec3 b=vec3(.30,.34,.26),q=p-vec3(.20,.05,.02);
    r=pick(r,boxed(p-vec3(0,.03,0),vec3(.60,.05,.38),.02),2.);r=pick(r,walls(q,b,.25),0.);r=pick(r,roof(q,b,.25),1.);
    vec3 t=p-vec3(-.30,.05,-.02);r=pick(r,boxed(t-vec3(0,.36,0),vec3(.20,.37,.20),.015),0.);r=pick(r,boxed(t-vec3(0,.73,0),vec3(.235,.035,.235),.01),8.);
    vec3 c=t-vec3(0,.76,0);float k=max(abs(c.x),abs(c.z));r=pick(r,max((k*.9+c.y*.52-.235)*.86,-c.y),1.);r=pick(r,length(c-vec3(0,.47,0))-.035,4.);r=pick(r,length((c-vec3(0,.53,0)).xz)-.010+step(.09,abs(c.y-.53)),4.);
    r=pick(r,boxed(t-vec3(0,.52,.20),vec3(.045,.08,.014),.006),3.);r=pick(r,boxed(t-vec3(0,.25,.20),vec3(.045,.06,.014),.006),3.);
    r=pick(r,boxed(q-vec3(-.05,.13,.26),vec3(.07,.13,.015),.008),2.);r=pick(r,boxed(q-vec3(.17,.20,.26),vec3(.055,.055,.014),.006),3.);r=pick(r,boxed(q-vec3(.30,.22,0),vec3(.014,.06,.06),.006),3.);}
  else if(kind==12){p.xz=rot(turn)*p.xz;float d=boxed(p-vec3(0,.085,0),vec3(.70,.085,.115),.035);d+=.010*smoothstep(.40,.5,abs(fract(p.x*4.3)-.5))*step(.1,p.y);r=pick(r,d,0.);r=pick(r,boxed(p-vec3(0,.165,0),vec3(.64,.014,.055),.01),1.);}
  else if(kind==13){float a=length(p.xz);float body=mix(.27,.115,smoothstep(.02,.62,p.y));float d=max((a-body-.012*sin(atan(p.z,p.x)*9.)*smoothstep(.6,.1,p.y))*.75,abs(p.y-.33)-.33);r=pick(r,d,5.);
    r=pick(r,boxed(p-vec3(0,.035,0),vec3(.30,.035,.30),.03)+max(0.,a-.30)*.9,8.);
    vec3 h=p-vec3(0,.76,0);float hood=length(h*vec3(1,.92,1))-.185;hood=smin(hood,length(p-vec3(0,.91,-.06))-.06,.12);hood=max(hood,-(length(h-vec3(0,-.015,.135))-.125));r=pick(r,hood,5.);r=pick(r,length(h-vec3(0,-.01,.02))-.125,9.);
    r=pick(r,min(length(h-vec3(-.045,.005,.14))-.018,length(h-vec3(.045,.005,.14))-.018),3.);
    float ring=length(vec2(a-.145,p.y-.60))-.030;r=pick(r,ring,4.);
    vec3 s=p-vec3(.24,.17,.13);r=pick(r,smin(length(s*vec3(1,1.1,1))-.15,length(s-vec3(0,.16,0))-.05,.07),2.);r=pick(r,length(vec2(length((s-vec3(0,.125,0)).xz)-.055,s.y-.125))-.014,4.);}
  else if(kind==14){p.xz=rot(turn)*p.xz;float w=.17*sqrt(max(0.,1.-p.x*p.x/.30));float d=max(max(abs(p.z)-w*(.55+.9*p.y),abs(p.y-.13)-.13-.10*p.x*p.x),abs(p.x)-.54);r=pick(r,d*.7,0.);r=pick(r,length((p-vec3(.02,.5,0)).xz)-.018+step(.45,abs(p.y-.5)),2.);
    vec3 s=p-vec3(.05,.58,0);float belly=.10*(1.-s.y*s.y*9.);r=pick(r,max(max(abs(s.z-belly)-.014,abs(s.y)-.27),abs(s.x)-.27+.1*s.y)*.6,6.);}
  // A harbour: a quay on posts with crates and barrels, and a round-bellied merchant ship moored behind it.
  else if(kind==16){vec3 k=p-vec3(-.02,0,.30);r=pick(r,boxed(k-vec3(0,.15,0),vec3(.60,.035,.16),.012)+.008*smoothstep(.36,.5,abs(fract(k.x*6.)-.5)),2.);
    vec3 o=vec3(mod(k.x+.55,.275)-.1375,k.y-.06,abs(k.z)-.12);r=pick(r,max(length(o.xz)-.032,abs(o.y)-.16)+max(0.,abs(k.x)-.6)*9.,2.);
    r=pick(r,boxed(k-vec3(.44,.27,.0),vec3(.09,.09,.09),.012),6.);r=pick(r,max(length(k.xz-vec2(-.46,.02))-.075,abs(k.y-.27)-.095),2.);r=pick(r,max(abs(length(k.xz-vec2(-.46,.02))-.075)-.008,abs(abs(k.y-.27)-.055)-.012),4.);
    vec3 b=p-vec3(0,0,-.16);b.xz=rot(-.12)*b.xz;float w=.24*sqrt(max(0.,1.-b.x*b.x/.42));float d=max(max(abs(b.z)-w*(.55+.8*b.y),abs(b.y-.15)-.15-.18*b.x*b.x),abs(b.x)-.62);r=pick(r,d*.65,2.);
    r=pick(r,max(abs(d+.01)-.018,abs(b.y-.27-.18*b.x*b.x)-.022)*.65,4.);r=pick(r,length((b-vec3(0,.66,0)).xz)-.02+step(.60,abs(b.y-.66)),2.);
    vec3 s=b-vec3(.0,.74,.03);float belly=.13*(1.-s.y*s.y*7.-s.x*s.x*3.);r=pick(r,max(max(abs(s.z-belly)-.014,abs(s.y)-.33),abs(s.x)-.40+.10*s.y)*.55,10.);r=pick(r,boxed(s-vec3(0,.34,0),vec3(.43,.018,.018),.008),2.);
    vec3 f=b-vec3(.10,1.27,0);r=pick(r,max(max(abs(f.z-.02*sin(f.x*20.))-.008,abs(f.y)-.05*(1.-f.x*3.)),abs(f.x)-.11)*.6,1.);}
  else{float a=length(p.xz);r=pick(r,max((a-mix(.24,.13,smoothstep(.0,.42,p.y)))*.8,abs(p.y-.24)-.24),0.);r=pick(r,max(a-.29,abs(p.y-.04)-.04)-.01,2.);
    vec3 h=p-vec3(0,.60,0);float m=length(h)-.155;r=pick(r,m,7.);r=pick(r,boxed(h-vec3(0,.0,.15),vec3(.10,.016,.02),.004),9.);r=pick(r,max(length(h.yz-vec2(.06,-.02))-.17,abs(h.x)-.025),1.);
    vec3 s=p-vec3(0,.30,.20);r=pick(r,max(length(s.xy*vec2(1,.85))-.135,abs(s.z)-.022),1.);r=pick(r,max(length(s.xy*vec2(1,.85))-.05,abs(s.z)-.036),4.);}
  return r;
}
vec3 normalAt(vec3 p){vec2 e=vec2(.0016,0);return normalize(vec3(scene(p+e.xyy).x-scene(p-e.xyy).x,scene(p+e.yxy).x-scene(p-e.yxy).x,scene(p+e.yyx).x-scene(p-e.yyx).x));}
float shade(vec3 p){float s=.03,l=1.;for(int i=0;i<50;i++){float d=scene(p+sun*s).x;l=min(l,10.*d/s);s+=clamp(d,.012,.08);if(l<.01||s>2.)break;}return clamp(l,0.,1.);}
void main(){
  vec2 uv=gl_FragCoord.xy/size;float u=mix(box.x,box.y,uv.x),v=mix(box.z,box.w,uv.y),low=sqrt(1.-rise*rise);
  vec3 dir=vec3(0,-rise,-low),up=vec3(0,low,-rise),p=vec3(u,0,0)+up*v-dir*3.;
  float t=0.;vec2 s;bool hit=false;for(int i=0;i<160;i++){s=scene(p+dir*t);if(s.x<.0008){hit=true;break;}t+=s.x*.8;if(t>6.)break;}
  vec3 q=p+dir*t;
  float ground=(p.y)/rise;vec3 f=p+dir*ground;
  if(!hit||q.y<-.002){float l=shade(f+vec3(0,.004,0)),near=exp(-max(0.,scene(f).x)*11.)*.45;color=vec4(.03,.05,.06,clamp((1.-l)*.50+near*.6,0.,.72)*smoothstep(0.,.13,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))));return;}
  vec3 n=normalAt(q),c;float gloss=.35,power=34.;int m=int(s.y+.5);float grain=fbm(vec2(q.x*5.+q.z*3.,q.y*38.+q.z*20.));
  if(m==0)c=paint*(.90+.18*grain);else if(m==1)c=mix(paint,vec3(1),.10)*(.92+.16*grain);else if(m==2){c=mix(vec3(.20,.11,.06),vec3(.36,.21,.11),grain);gloss=.15;}
  else if(m==3){c=vec3(1.,.83,.42);gloss=.1;}else if(m==4){c=vec3(.93,.68,.24);gloss=1.1;power=22.;}else if(m==5){c=mix(vec3(.085,.09,.115),vec3(.15,.155,.19),grain);gloss=.55;power=18.;}
  else if(m==6){c=mix(paint,vec3(1),.18)*(.9+.2*grain);gloss=.1;}else if(m==7){c=vec3(.66,.70,.76);gloss=1.1;power=26.;}else if(m==8){c=paint*.55+.02;}else if(m==10){c=vec3(1);gloss=.0;}else{c=vec3(.02);gloss=.0;}
  float l=shade(q+n*.006),d=max(0.,dot(n,sun)),ao=0.;for(int i=1;i<5;i++){float k=.045*float(i);ao+=(k-scene(q+n*k).x)/k;}ao=clamp(1.-ao*.17,.25,1.);
  vec3 eye=-dir;float sp=pow(max(0.,dot(normalize(sun+eye),n)),power)*gloss*l,edge=pow(1.-max(0.,dot(n,eye)),3.);
  vec3 lit=c*(vec3(1.35,1.27,1.14)*d*l+vec3(.40,.45,.55)*(.55+.45*n.y)*ao+vec3(.12,.09,.06)*ao)+sp+edge*.13*vec3(.8,.9,1.)*ao;
  if(m==3)lit=c*(.80+.35*d*l);
  if(m==10){c=vec3(.97,.90,.74)*(.93+.12*grain);lit=c*(.70+.10*ao+.16*n.y+.25*d*l);} // a sail lets the light through
  lit=pow(clamp(lit,0.,1.),vec3(.88));color=vec4(lit,1);
}`;
// Deep water from high above: slow swell, small crossing waves and a little light from the upper left, calm enough to lie
// under everything else. Deeper and darker to the edges.
const sea = lib + `
float swell(vec2 p){vec2 w=vec2(fbm(p*.9),fbm(p*.9+7.3));return noise(p*vec2(1.3,3.)+w*1.6)*.50+noise(p*vec2(3.4,8.6)+w*3.4)*.20+noise(p*vec2(7.5,20.)+w*6.)*.075+noise(p*vec2(15.,38.)+w*9.)*.028;}
void main(){
  vec2 uv=gl_FragCoord.xy/size,p=vec2(mix(box.x,box.y,uv.x),mix(box.z,box.w,uv.y));float e=.012,h=swell(p),hx=swell(p+vec2(e,0)),hy=swell(p+vec2(0,e));
  vec3 n=normalize(vec3((h-hx)/e*.15,1.,(h-hy)/e*.13));float l=dot(n,normalize(vec3(-.62,.95,.52)));
  float deep=smoothstep(.35,1.25,length((uv-.5)*vec2(1.9,1.8)))+.35*(fbm(p*.55+3.)-.5);
  vec3 c=mix(vec3(.125,.42,.46),vec3(.035,.17,.245),clamp(deep,0.,1.));
  c*=.70+.44*l+.20*(h-.5);c+=vec3(.55,.80,.80)*pow(max(0.,dot(n,normalize(vec3(-.36,1.,.34)))),60.)*.05*smoothstep(.5,.75,h);
  color=vec4(clamp(c,0.,1.),1.);
}`;
// name, shader, kind, [x0,x1,y0,y1] in hexagon radii (or piece units), width in pixels, more
const jobs = [], names = ['wood', 'brick', 'wool', 'grain', 'ore', 'desert', 'gold'];
names.forEach((name, kind) => { for (const view of ['tilt', 'top']) for (let v = 0; v < (kind < 5 ? 2 : 1); v++)
  jobs.push({ name: `land-${name}-${v}-${view}`, src: land, kind, seed: 3 + v * 5 + kind, rise: view === 'top' ? 1 : .72, box: view === 'top' ? [-1.05, 1.05, -1.15, 1.15] : [-1.05, 1.05, -.85, 1.45], width: 1200 }); });
const seats = [[.80, .045, .055], [.03, .20, .86], [1., .66, .02], [.02, .48, .17]];
seats.forEach((paint, seat) => {
  const add = (name, kind, box, width, turn = 0) => jobs.push({ name: `${name}-${seat}`, src: piece, kind, box, width, turn, paint, rise: .72 });
  add('village', 10, [-.62, .74, -.42, .78], 680, -.42);
  add('city', 11, [-.84, .96, -.52, 1.10], 900, -.36);
  // The three ways an edge of the board runs: a flat third of a turn apart.
  for (const [k, turn] of [[0, Math.PI / 2], [1, Math.PI / 6], [2, -Math.PI / 6]]) add('road' + k, 12, [-.84, .90, -.66, .80], 860, turn);
  add('ship', 14, [-.70, .82, -.36, .92], 720, -.3);
  add('knight', 15, [-.42, .62, -.34, .76], 520);
});
jobs.push({ name: 'sea', src: sea, kind: 0, box: [0, 6.4, 0, 4], width: 1600, rise: 1 });
jobs.push({ name: 'port', src: piece, kind: 16, box: [-.84, .84, -.33, 1.07], width: 960, paint: [.93, .87, .74], turn: 0, rise: .72 });
jobs.push({ name: 'robber', src: piece, kind: 13, box: [-.46, .76, -.36, 1.02], width: 610, paint: [.10, .10, .13], turn: 0, rise: .72 });
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || undefined, args: ['--use-angle=' + (process.env.ANGLE || 'vulkan'), '--enable-gpu', '--disable-gpu-watchdog'] }), page = await browser.newPage();
  page.on('console', m => /GPU stall/.test(m.text()) || console.log(m.text()));
  await page.evaluate(() => {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true }), made = new Map();
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    window.draw = async ({ src, kind, seed = 1, rise, box, width, paint = [1, 1, 1], turn = 0 }) => {
      let p = made.get(src);
      if (!p) { p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0,1);}')); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, src)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); made.set(src, p); }
      const W = canvas.width = width, H = canvas.height = Math.round(width * (box[3] - box[2]) / (box[1] - box[0])), at = n => gl.getUniformLocation(p, n);
      gl.useProgram(p); gl.viewport(0, 0, W, H); gl.uniform2f(at('size'), W, H); gl.uniform4f(at('box'), ...box); gl.uniform1f(at('rise'), rise); gl.uniform1i(at('kind'), kind); gl.uniform1f(at('seed'), seed); gl.uniform3f(at('paint'), ...paint); gl.uniform1f(at('turn'), turn);
      // In strips, so that no single draw keeps the screen of this computer waiting.
      gl.enable(gl.SCISSOR_TEST); const one = new Uint8Array(4);
      for (let y = 0; y < H; y += 60) { gl.scissor(0, y, W, 60); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); }
      if (gl.getError() || gl.isContextLost()) throw Error('the drawing was lost');
      return canvas.toDataURL('image/png').split(',')[1];
    };
  });
  for (const { name, ...job } of jobs.filter(j => only.test(j.name))) { const t = Date.now(); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(await page.evaluate(j => draw(j), job), 'base64')); console.log(name, Date.now() - t + 'ms'); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
