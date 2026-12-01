// Scenery painted under a board that has no picture of its own: the lands lie on a body of ground shaped by the
// route, each with the terrain of its element around it, set in the sea, sky or mist of its edition.
const CepterScenery=(()=>{
  const margin=30,density=10;
  const themes={
    sea:{around:['#0d2740','#134a6b','#1b6d8c'],kind:'waves',shore:'#3fa3b8',sand:'#cdb98a',ground:['#6f8f4f','#55783f']},
    dusk:{around:['#1b1436','#3a2a63','#6a4a86'],kind:'waves',shore:'#8d6fb0',sand:'#d2b99a',ground:['#7b8a56','#5d7046']},
    meadow:{around:['#2c4a2c','#3f6a38','#5d8a48'],kind:'grass',shore:'#6f9a55',sand:'#8faf63',ground:['#86a85a','#6a9148']},
    canyon:{around:['#1f1512','#3b2a20','#5a4030'],kind:'fog',shore:'#7a5a40',sand:'#b8946a',ground:['#a48a5a','#86704a']},
    sky:{around:['#0b1f3d','#1d4f86','#58a3d6'],kind:'clouds',shore:'#9fd0ee',sand:'#b9a888',ground:['#7fa35c','#5f8648']},
    grove:{around:['#0c1d18','#17382c','#2a5a40'],kind:'fog',shore:'#3f7a58',sand:'#9aa56c',ground:['#6f9a52','#4f7a40']}
  };
  const byEdition={ps2:'sea',dc:'sea',saturn:'sea',ps1:'dusk','3ds':'meadow',saga:'canyon',revolt:'sky',begins:'grove'};
  const terrain=[['#5a2a22','#c2512c','#ffb04a'],['#1f6f9a','#3fb1cf','#c9f4f6'],['#3d6b2d','#6fa043','#cfe58a'],['#7a6aa8','#b9a6dc','#f4e6ff']];
  const paved=['#6a5f4d','#a8966f','#e6d6a8'];
  const seeded=seed=>()=>{seed=Math.imul(seed^seed>>>15,2246822507)+0x9e3779b9|0;seed^=seed>>>13;return ((Math.imul(seed,3266489909)>>>0)%100000)/100000;};
  const cache=new Map();
  function tabletop(ctx,m,unit,px,theme,random){
    const {width:w,height:h}=ctx.canvas;
    const wash=ctx.createRadialGradient(w*.38,h*.28,10,w*.52,h*.51,w*.62);
    wash.addColorStop(0,'#4c4944');wash.addColorStop(.62,'#2b292a');wash.addColorStop(1,'#181719');
    ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
    const project=(row,col)=>[px((m.rows+.3)*unit/density)+(col-row)*unit,px(11)+(row+col-1)*unit*.5];
    const corners=[project(.22,.22),project(.22,m.cols+.78),project(m.rows+.78,m.cols+.78),project(m.rows+.78,.22)];
    function plate(offset,scale,fill){
      const cx=(corners[0][0]+corners[2][0])/2,cy=(corners[0][1]+corners[2][1])/2;
      ctx.beginPath();corners.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](cx+(x-cx)*scale,cy+(y-cy)*scale+offset));ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();
    }
    ctx.shadowColor='#09080ae0';ctx.shadowBlur=30;ctx.shadowOffsetY=18;plate(15,1,'#32261f');ctx.shadowBlur=ctx.shadowOffsetY=0;
    const wood=ctx.createLinearGradient(corners[3][0],0,corners[1][0],0);
    wood.addColorStop(0,'#704834');wood.addColorStop(.49,'#855a41');wood.addColorStop(.51,'#4d3027');wood.addColorStop(1,'#392622');
    plate(13,1,wood);plate(3,1,'#b68d67');plate(0,1,'#77523d');plate(0,.977,'#dfbc82');plate(0,.969,'#41322e');
    const felt=ctx.createLinearGradient(0,corners[0][1],0,corners[2][1]);
    felt.addColorStop(0,theme.around[1]);felt.addColorStop(.5,theme.around[0]);felt.addColorStop(1,'#172425');
    plate(0,.957,felt);ctx.save();ctx.clip();
    for(let i=0;i<4600;i++){ctx.fillStyle=i%2?'#ffffff12':'#00000017';ctx.fillRect(random()*w,random()*h,2.4,1);}
    const [cx,cy]=project((m.rows+1)/2,(m.cols+1)/2);
    ctx.translate(cx,cy);ctx.scale(1,.5);ctx.strokeStyle='#e9c98b40';ctx.lineWidth=2;
    for(const radius of [.72,.8]){ctx.beginPath();ctx.arc(0,0,unit*radius,0,Math.PI*2);ctx.stroke();}
    ctx.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=unit*(i%2?.21:i%4?.51:.87);ctx[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}ctx.closePath();ctx.stroke();ctx.restore();
    ctx.canvas.className='map-scenery';ctx.canvas.setAttribute('aria-hidden','true');ctx.canvas.dataset.around='#181719';
    return ctx.canvas;
  }
  function paint(m,types,edition,id){
    const half=100/(m.rows+m.cols+.6),height=18+.5*(m.rows+m.cols)*half;
    const canvas=document.createElement('canvas');
    canvas.width=(100+margin*2)*density;canvas.height=Math.round((height+margin*2)*density);
    const ctx=canvas.getContext('2d'),theme=themes[byEdition[edition]]||themes.sea;
    let seed=2166136261;for(const ch of String(id)+m.position.length)seed=Math.imul(seed^ch.codePointAt(0),16777619);
    const random=seeded(seed>>>0),W=canvas.width,H=canvas.height;
    const px=v=>(v+margin)*density;
    const centres=m.position.map(([r,c])=>[px((m.rows+c-r+.3)*half),px(11+(r+c-2)*half*.5+half/2)]);
    const unit=half*density;
    if(/^new-\d+$/.test(id))return tabletop(ctx,m,unit,px,theme,random);
    // What lies around the land.
    const around=ctx.createLinearGradient(0,0,0,H);
    theme.around.forEach((c,i)=>around.addColorStop(i/2,c));
    ctx.fillStyle=around;ctx.fillRect(0,0,W,H);
    if(theme.kind==='waves'){
      ctx.lineWidth=2;ctx.lineCap='round';
      for(let i=0;i<260;i++){
        const x=random()*W,y=random()*H,w=14+random()*34;
        ctx.strokeStyle='rgba(255,255,255,'+(.05+random()*.12)+')';
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w/2,y-4-random()*4,x+w,y);ctx.stroke();
      }
    }else if(theme.kind==='clouds'){
      for(let i=0;i<46;i++){
        const x=random()*W,y=random()*H,r=30+random()*70;
        for(let k=0;k<4;k++){
          const g=ctx.createRadialGradient(x+k*r*.7,y+(k%2)*r*.25,0,x+k*r*.7,y+(k%2)*r*.25,r);
          g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');
          ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+k*r*.7,y+(k%2)*r*.25,r,0,7);ctx.fill();
        }
      }
    }else if(theme.kind==='fog'){
      for(let i=0;i<40;i++){
        const x=random()*W,y=random()*H,rx=120+random()*220,ry=18+random()*30;
        const g=ctx.createRadialGradient(x,y,0,x,y,rx);
        g.addColorStop(0,'rgba(255,240,215,.09)');g.addColorStop(1,'rgba(255,240,215,0)');
        ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);ctx.translate(-x,-y);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,rx,0,7);ctx.fill();ctx.restore();
      }
    }else{
      for(let i=0;i<700;i++){
        const x=random()*W,y=random()*H;
        ctx.fillStyle='rgba('+(random()>.5?'210,240,150':'30,60,30')+','+(.08+random()*.12)+')';
        ctx.fillRect(x,y,2,5+random()*5);
      }
    }
    // The body of land follows the route: shallows, shore, then ground.
    const body=(rx,ry,color,blur,lift=0)=>{
      ctx.save();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=blur;
      for(const [x,y] of centres){ctx.beginPath();ctx.ellipse(x,y+lift,rx,ry,0,0,7);ctx.fill();}
      ctx.restore();
    };
    if(theme.kind==='clouds'||theme.kind==='fog')body(unit*2.5,unit*1.5,'rgba(10,12,24,.42)',unit*.9,unit*.75);
    body(unit*3,unit*1.9,theme.shore+'66',unit*.9);
    body(unit*2.5,unit*1.55,theme.sand,unit*.35);
    body(unit*2.2,unit*1.32,theme.ground[0],unit*.3);
    // Uneven colour on the ground.
    ctx.save();ctx.globalCompositeOperation='source-atop';
    for(const [x,y] of centres)for(let i=0;i<5;i++){
      const dx=(random()-.5)*unit*4,dy=(random()-.5)*unit*2.4,r=unit*(.5+random()*.8);
      const g=ctx.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);
      g.addColorStop(0,theme.ground[1]+'aa');g.addColorStop(1,theme.ground[1]+'00');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,7);ctx.fill();
    }
    ctx.restore();
    // The terrain of each land spreads around its tile.
    centres.forEach(([x,y],n)=>{
      const tone=terrain[types[n]]||paved,g=ctx.createRadialGradient(x,y,unit*.3,x,y,unit*1.75);
      g.addColorStop(0,tone[1]+'e6');g.addColorStop(.55,tone[0]+'b0');g.addColorStop(1,tone[0]+'00');
      ctx.save();ctx.translate(x,y);ctx.scale(1,.58);ctx.translate(-x,-y);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,unit*1.75,0,7);ctx.fill();ctx.restore();
    });
    // Things standing around the lands, kept clear of every tile and drawn from the back forward.
    const clear=(x,y)=>centres.every(([cx,cy])=>Math.abs(x-cx)/unit+Math.abs(y-cy)/(unit/2)>1.5);
    const things=[];
    centres.forEach(([x,y],n)=>{
      const kind=typeof types[n]==='number'?types[n]:4;
      for(let i=0;i<4;i++){
        const a=random()*Math.PI*2,d=1.25+random()*.95,tx=x+Math.cos(a)*unit*d,ty=y+Math.sin(a)*unit*d*.6;
        if(clear(tx,ty))things.push([ty,tx,kind,.7+random()*.6,random()]);
      }
    });
    things.sort((a,b)=>a[0]-b[0]);
    const blob=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();};
    for(const [y,x,kind,size,pick] of things){
      const u=unit*.34*size;
      blob(x,y+u*.1,u*1.1,u*.35,'rgba(0,0,0,.28)');
      if(kind===0){
        // A cone of dark rock with a glowing mouth.
        ctx.fillStyle='#3a1c1a';ctx.beginPath();ctx.moveTo(x-u*1.1,y);ctx.lineTo(x-u*.3,y-u*1.6);ctx.lineTo(x+u*.3,y-u*1.6);ctx.lineTo(x+u*1.1,y);ctx.closePath();ctx.fill();
        ctx.fillStyle='#5a2a22';ctx.beginPath();ctx.moveTo(x-u*.3,y-u*1.6);ctx.lineTo(x+u*.3,y-u*1.6);ctx.lineTo(x+u*1.1,y);ctx.lineTo(x+u*.2,y);ctx.closePath();ctx.fill();
        const g=ctx.createRadialGradient(x,y-u*1.6,0,x,y-u*1.6,u*.9);
        g.addColorStop(0,'rgba(255,214,120,.95)');g.addColorStop(1,'rgba(255,110,40,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y-u*1.6,u*.9,0,7);ctx.fill();
      }else if(kind===1){
        // A pool with a ring of light and reeds.
        blob(x,y,u*1.2,u*.5,'#2f93b8');blob(x-u*.2,y-u*.08,u*.7,u*.24,'#8fdcec');
        ctx.strokeStyle='#2f6a3a';ctx.lineWidth=2;
        for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(x+u*(1+k*.15),y);ctx.lineTo(x+u*(1.05+k*.3),y-u*(.9+pick*.4));ctx.stroke();}
      }else if(kind===2){
        // A tree.
        ctx.fillStyle='#4a321f';ctx.fillRect(x-u*.12,y-u*.9,u*.24,u*.9);
        blob(x,y-u*1.3,u*.8,u*.75,'#2f5f2b');blob(x-u*.35,y-u*1,u*.55,u*.5,'#3d7634');blob(x+u*.3,y-u*1.5,u*.5,u*.45,'#5e9a45');
      }else if(kind===3){
        // A standing rock with cloud around its foot.
        ctx.fillStyle='#6f6494';ctx.beginPath();ctx.moveTo(x-u*.5,y);ctx.lineTo(x-u*.3,y-u*1.5);ctx.lineTo(x+u*.2,y-u*1.8);ctx.lineTo(x+u*.55,y);ctx.closePath();ctx.fill();
        ctx.fillStyle='#a99bd0';ctx.beginPath();ctx.moveTo(x-u*.3,y-u*1.5);ctx.lineTo(x+u*.2,y-u*1.8);ctx.lineTo(x+u*.05,y);ctx.lineTo(x-u*.5,y);ctx.closePath();ctx.fill();
        blob(x-u*.5,y-u*.1,u*.7,u*.3,'rgba(255,255,255,.55)');blob(x+u*.5,y,u*.6,u*.26,'rgba(255,255,255,.45)');
      }else{
        // A worn pillar.
        ctx.fillStyle='#8d8068';ctx.fillRect(x-u*.25,y-u*1.4,u*.5,u*1.4);
        ctx.fillStyle='#bfb08c';ctx.fillRect(x-u*.25,y-u*1.4,u*.18,u*1.4);ctx.fillRect(x-u*.38,y-u*1.55,u*.76,u*.2);
      }
    }
    // The edge of the picture fades into what lies around.
    const edge=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.72);
    edge.addColorStop(0,theme.around[0]+'00');edge.addColorStop(1,theme.around[0]);
    ctx.fillStyle=edge;ctx.fillRect(0,0,W,H);
    // Each side ends in exactly that colour, so no seam shows where the view runs past the picture.
    for(const [x0,y0,x1,y1] of [[0,0,0,H*.16],[0,H,0,H*.84],[0,0,W*.12,0],[W,0,W*.88,0]]){
      const side=ctx.createLinearGradient(x0,y0,x1,y1);
      side.addColorStop(0,theme.around[0]);side.addColorStop(1,theme.around[0]+'00');
      ctx.fillStyle=side;ctx.fillRect(0,0,W,H);
    }
    canvas.className='map-scenery';canvas.setAttribute('aria-hidden','true');
    canvas.dataset.around=theme.around[0];
    return canvas;
  }
  // Returns the scenery for the board as its lands stand now, painted once and kept.
  function forBoard(m,types,edition,id){
    const mark=edition+'|'+id+'|'+types.join(',');
    if(!cache.has(mark)){
      // Only the latest two are kept: a terrain change makes a new picture.
      if(cache.size>1)cache.delete(cache.keys().next().value);
      cache.set(mark,paint(m,types,edition,id));
    }
    return cache.get(mark);
  }
  return {forBoard,margin};
})();
