/* Miniatures share the board's coordinate system so intersections remain tappable. */
const islandRelief = (() => {
  const surface = '0,-52 45,-26 45,26 0,52 -45,26 -45,-26';
  const base = ['#709557','#b67c50','#abc578','#d2ac56','#9a9985','#dcb97d'];
  const use = (id,x,y,scale=1) => '<use href="#rel-'+id+'" transform="translate('+x+' '+y+') scale('+scale+')"/>';
  const ridge = (x,y,size) => use('ridge',x,y,size);
  const tree = (x,y,size) => use('pine',x,y,size);
  const sheep = (x,y,size) => use('sheep',x,y,size);
  const hills = '<path d="M-38 -4Q-23 -31 -5 -14T36 -6Q14 4 -10 1Z" fill="#799256"/><path d="M-37 -5Q-20 -32 -5 -15Q-19 -20 -36 -3Z" fill="#c2d993"/>';
  const field = '<path d="M-38 -5l25 -22 39 10 -25 22z" fill="#a26b33"/>'+Array.from({length:8},(_,i)=>'<path d="M'+(-35+i*4.7)+' '+(-5+i*1.15)+'l24 -20" stroke="#f5d777" stroke-width="2.7"/>').join('');
  const scenes = [
    [[-21,-5,.8],[0,-13,1],[20,-6,.78],[-9,0,1.1],[11,4,.93]].map(v=>tree(...v)).join(''),
    '<g fill="#bd7246" stroke="#a05d3d" stroke-width="1.3"><path d="M-37 -7l9 -16 17 -4 10 12 15 -6 20 12 -7 10 -26 -1 -13 6z"/></g><path d="M-37 -7l14 -7 11 -13 -16 4zM-8 -14l7 -1 15 -6 -4 8 -11 4z" fill="#ebaa74"/><path d="M-23 -14l13 4 -2 12 -16 -6zM10 -13l24 4 -7 10 -19 -5z" fill="#945638"/>',
    hills+sheep(-18,-5,.9)+sheep(10,-10,.75)+sheep(22,1,.65),
    field,
    ridge(-16,-3,.83)+ridge(4,-8,1.05)+ridge(23,1,.70),
    '<path d="M-38 -3q19 -24 38 -15t37 9q-19 -4 -34 5t-41 1" fill="#eaca8c"/><path d="M-36 -2q20 -6 35 -15 -8 17 -35 15M3 -3q16 -13 34 -6 -17 1 -34 10" fill="#bb955e"/>'
  ];
  const shapes =
    '<g id="rel-pine"><ellipse cx="4" cy="2" rx="10" ry="3" fill="#294535" opacity=".33"/><path d="M-2 -8h4v10h-4z" fill="#70513b"/><path d="M0 -29l-8 13h4l-7 12 11 3 10 -3 -6 -12h3z" fill="#2d674b"/><path d="M0 -29l-8 13h4l-7 12 9 -1z" fill="#62a16c"/></g>'+
    '<g id="rel-ridge"><path d="M-21 1l12 -15 8 -17 11 12 12 20 -17 4z" fill="#83877e"/><path d="M-21 1l20 -32 -4 22 -6 5z" fill="#c3c6b5"/><path d="M-1 -31l11 12 12 20 -14 -7z" fill="#596a67"/><path d="M-9 -16l8 -15 8 9 -4 -1 -4 -2 -4 8z" fill="#e6e8d8"/></g>'+
    '<g id="rel-sheep"><ellipse cx="2" cy="2" rx="8" ry="2.7" fill="#678053"/><path d="M-4 -2v4m6 -4v4" stroke="#574a3a" stroke-width="2"/><ellipse cy="-4" rx="7" ry="4" fill="#fff0cc"/><ellipse cx="6" cy="-4" rx="2.7" ry="3.2" fill="#675a46"/></g>';
  const defs = '<defs><clipPath id="rel-surface"><polygon points="'+surface+'"/></clipPath>'+shapes+'<linearGradient id="rel-light" x2=".85" y2="1"><stop stop-color="#fff2bb" stop-opacity=".22"/><stop offset="1" stop-color="#253a2f" stop-opacity=".18"/></linearGradient>'+
    '<pattern id="rel-grain" width="13" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".65" fill="#fff2cd"/><circle cx="9" cy="8" r=".65" fill="#292f28"/><path d="M5 6l2 1m3-5l2-1" stroke="#fff2cd" stroke-width=".5"/></pattern><linearGradient id="rel-cliff-lit" x2="0" y2="1"><stop stop-color="#9d7651"/><stop offset="1" stop-color="#453227"/></linearGradient>'+
    '<linearGradient id="rel-cliff-shade" x2="0" y2="1"><stop stop-color="#6c5139"/><stop offset="1" stop-color="#322b23"/></linearGradient>'+
    scenes.map((scene,i)=>'<g id="rel-tile'+i+'"><polygon points="'+surface+'" fill="'+base[i]+'"/><image class="rel-terrain" href="'+tableTheme.terrain(i)+'" x="-45" y="-52" width="90" height="104" preserveAspectRatio="xMidYMid slice" clip-path="url(#rel-surface)" opacity=".92"/><polygon points="'+surface+'" fill="url(#rel-light)" stroke="#fff2c4" stroke-opacity=".58"/><polygon points="'+surface+'" fill="url(#rel-grain)" opacity=".26"/><g opacity=".10">'+scene+'</g></g>').join('')+'</defs>';
  // The board is seen from 46 degrees above, without perspective: what lies flat loses height, what stands keeps it.
  // The pictures in art/catan are drawn for this slant (tools/catan-render.cjs). pivot: the line that stays where it is.
  const rise=.72, pivot=277;
  const point=(x,y)=>[x,y*rise+pivot*(1-rise)];
  const flat=`matrix(1 0 0 ${rise} 0 ${pivot*(1-rise)})`;
  // A small, fixed arrangement per tile. Keep the centre open for labels and dice.
  const details=[
    tree(-15,-11,.60)+tree(-4,-12,.76)+tree(9,-16,.49),
    '<path d="M-20-11l5-12 13-2 6 7-7 10z" fill="#a44c2c"/><path d="M-20-11l5-12 13-2-6 8z" fill="#efa867"/><path d="M-8-17l6-8 6 7-7 10z" fill="#783621"/>',
    sheep(-10,-16,.75)+sheep(6,-9,.56),
    '<path fill="#e0ad52" stroke="#795432" d="M-11-10v-16h14v16z"/><path fill="#8c432b" d="M-14-25l10-6 10 6z"/><path d="M-4-14v-8m-9-8 18 14m-16 1 14-17" stroke="#fff3c9" stroke-width="2.5"/>',
    ridge(-6,-10,.82)+ridge(11,-9,.49),
    '<path d="M-28-12Q-13-28 11-23L-9-12Z" fill="#ffd38b"/><path d="M11-23L-9-12H23Z" fill="#ba7449"/>'
  ];
  function detail(kind,x,y){
    const seed=Math.abs(Math.round(x*13+y*17));
    const side=seed%2?-1:1;
    const scale=.78+seed%7*.045;
    return '<g class="rel-detail" aria-hidden="true" transform="translate('+(seed%13-6)+' 0) scale('+side*scale+' '+scale+')"><ellipse cy="-10" rx="17" ry="3" fill="#281806" opacity=".24"/>'+details[kind]+'</g>';
  }
  // The dots printed under a number: how many of the 36 rolls of two dice give it. 6 and 8 are red.
  const hot=t=>t.num===6||t.num===8;
  const pictured=tableTheme.theme==='original';
  const file=name=>CatanLook.file(name);
  const lands=['wood','brick','wool','grain','ore','desert'];
  // The next step of every land is fetched while the present one is shown: no land is empty while its picture comes.
  const fetched=new Map();
  function ahead(t,view){
    if(t.res<0||!t.num||typeof Image==='undefined')return;
    const next=raised(t,wealth(t)+1,view);
    if(next&&!fetched.has(next)){const i=new Image();i.src=next;fetched.set(next,i);}
  }
  const kindOf=t=>t.res<0?5:t.res===8?6:t.res;
  // A tile of land. Original boards show the rendered landscape; a board theme keeps its own painting, laid flat.
  function tile(t,x,y,angled,index=''){
    if(t.res===-2)return '';
    if(!pictured){
      const kind=t.res===8?4:t.res<0?5:t.res,edge=angled?'<path d="M-45 26L0 52v13l-45-26Z" fill="url(#rel-cliff-lit)"/><path d="M0 52l45-26v13L0 65Z" fill="url(#rel-cliff-shade)"/>':'';
      return '<g transform="'+(angled?flat:'')+' translate('+x+' '+y+')">'+edge+use('tile'+kind,0,0)+detail(kind,x,y)+'</g>';
    }
    const [,Y]=angled?point(x,y):[x,y];
    const view=angled?'-tilt':'-top';
    ahead(t,view);
    return picture(seen(t,x,y,view),x,Y,angled,' data-land="'+index+'"');
  }
  const seen=(t,x,y,view)=>{const k=kindOf(t);return raised(t,wealth(t),view)||file('land-'+(k===6?'gold-0':lands[k]+'-'+(k<5?Math.abs(Math.round(x*7+y*3))%2:0))+view);};
  const picture=(href,x,Y,angled,more='')=>'<image'+more+' href="'+href+'" x="'+(x-57.75)+'" y="'+(Y-(angled?79.75:63.25))+'" width="115.5" height="126.5"/>';
  // What stands tall at the back of a land (catan-cover.js) once more, over the roads and edges behind it: a road runs
  // behind a palace, not across its walls. ways: [a, b, colour] of the roads there; they shine through as a thin line.
  function cover(t,x,y,index,ways){
    if(!pictured||t.res===-2)return '';
    const href=seen(t,x,y,'-tilt'),[,Y]=point(x,y),tall=(window.CATAN_COVER||{})[href.replace(/^art\//,'').replace(/-tilt\.webp$/,'')];
    if(!tall)return '';
    const d=tall.map(v=>'M'+v.map((n,i)=>((i%2?Y:x)+n).toFixed(1)).join(' ')+'Z').join('');
    return '<g data-grown="'+index+'a"><clipPath id="tall'+index+'"><path d="'+d+'"/></clipPath><g clip-path="url(#tall'+index+')">'+picture(href,x,Y,true)+ways.map(([a,b,c])=>'<path class="behind" d="M'+a+'L'+b+'" stroke="'+c+'"/>').join('')+'</g></g>';
  }
  // However many buildings a rich land carries, its edge keeps the colour of what it yields; the edge grows with the steps.
  const hues=['#2f8f3a','#e0622c','#a6e05a','#f0b92e','#9fb3c8'];
  function rim(t,x,y,angled,index){
    const level=wealth(t);if(!level)return '';
    const d=hexagon(x,y,48.5,angled),w=1.6+Math.min(level,6)*.35;
    return '<g data-grown="'+index+'a"><path d="'+d+'" fill="none" stroke="#1a1408" stroke-opacity=".55" stroke-width="'+(w+1.6).toFixed(2)+'" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="'+hues[trade(t)]+'" stroke-width="'+w.toFixed(2)+'" stroke-linejoin="round"/></g>';
  }
  // The step of a land under its number, seen from across the room: a star for each of the six, then one to three crowns.
  function stars(t,X,Y,index){
    const n=wealth(t);if(!n)return '';
    const one=(x,y,k)=>'M'+Array.from({length:10},(_,i)=>{const a=(i/5-.5)*Math.PI,q=i%2?k*.45:k;return (x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1);}).join('L')+'Z';
    const crown=(x,y)=>'M'+[[-5.6,3.8],[-6.6,-3.4],[-3,-.4],[0,-5.4],[3,-.4],[6.6,-3.4],[5.6,3.8]].map(([a,b])=>(x+a).toFixed(1)+' '+(y+b).toFixed(1)).join('L')+'Z',m=n>6?n-6:n,gap=n>6?14.5:7.4;
    return '<path class="rel-stars" data-grown="'+index+'b" data-stars="'+n+'" d="'+Array.from({length:m},(_,i)=>{const x=X+(i-(m-1)/2)*gap;return n>6?crown(x,Y+.6):one(x,Y,4.2);}).join('')+'" fill="#ffd94a" stroke="#2a1a04" stroke-width="2" paint-order="stroke" stroke-linejoin="round"/>';
  }
  const hexagon=(x,y,size,angled)=>'M'+[[0,-1],[.866,-.5],[.866,.5],[0,1],[-.866,.5],[-.866,-.5]].map(([a,b])=>{const px=x+a*size,py=y+b*size;return (angled?point(px,py):[px,py]).map(v=>v.toFixed(1)).join(' ');}).join('L')+'Z';
  // Shallow water, a beach and the ground all tiles lie on. centres: the land tiles; seas: open water one may sail.
  function coast(centres,seas,angled){
    const d=centres.map(([x,y])=>hexagon(x,y,55,angled)).join(''),line=(w,c,o,dy=0)=>'<path d="'+d+'"'+(dy?' transform="translate(0 '+dy+')"':'')+' fill="'+c+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" opacity="'+o+'"/>';
    return '<path d="'+seas.map(([x,y])=>hexagon(x,y,53,angled)).join('')+'" fill="#4aa3a8" fill-opacity=".16" stroke="#c9f0e4" stroke-opacity=".30" stroke-width="1"/>'+
      line(44,'#4fb6b4',.28)+line(31,'#7fd3c4',.42)+line(21,'#c4ecd2',.55)+line(13,'#8a6540',1,angled?6:2)+line(13,'#efdca6',1)+line(3,'#66702f',1);
  }
  // The name of a land on a ribbon of its colour with the sign of what it yields: the five are told apart without reading.
  const ribbons=['#1d6a2a','#b8441b','#5c961c','#b57a05','#4a628a'],signs=['<path d="M0-4.6l3.6 4.4h-1.9l2.6 3.2h-3.5v1.6h-1.6v-1.6h-3.5l2.6-3.2h-1.9Z"/>','<path d="M-4.4-3.4h4v2.8h-4Zm4.9 0h3.9v2.8h-3.9Zm-2.6 3.6h4.4v2.8h-4.4Zm-2.3 0h1.5v2.8h-1.5Zm7.5 0h1.9v2.8h-1.9Z"/>','<path d="M-3.6 1.9a2 2 0 0 1-.3-3.7a2.2 2.2 0 0 1 3.3-1.6a2.2 2.2 0 0 1 3.4 1.2a2 2 0 0 1 .3 4.1h-.9v2h-1.2v-2h-2.6v2h-1.2v-2Z"/>','<path d="M-.5 4.4v-3.2q-2.7-.2-2.9-2.6q2 0 2.9 1.5v-1.1q-2.4-.6-2.3-2.8q1.7.3 2.3 1.5q-.3-1.5.5-2.7q.8 1.2.5 2.7q.6-1.2 2.3-1.5q.1 2.2-2.3 2.8v1.1q.9-1.5 2.9-1.5q-.2 2.4-2.9 2.6v3.2Z"/>','<path d="M-2.4-3.6h4.8l2.2 2.7l-4.6 5l-4.6-5Zm-.4 2.7l2.8 3l2.8-3Z" fill-rule="evenodd"/>'];
  function ribbon(t,X,Y,name){
    const k=t.res<0?-1:trade(t);
    if(!pictured||!(k in ribbons))return '<text class="rel-name" x="'+X+'" y="'+Y+'" fill="#fffbe8" stroke="#26301c" stroke-width="2.6" paint-order="stroke" font-size="9">'+name+'</text>';
    const w=name.length*8.6+17,x=X-w/2;
    return '<rect x="'+x.toFixed(1)+'" y="'+(Y-6.2).toFixed(1)+'" width="'+w.toFixed(1)+'" height="12.4" rx="6.2" fill="'+ribbons[k]+'" stroke="#fff6da" stroke-width="1"/><g fill="#fff6da" transform="translate('+(x+8).toFixed(1)+' '+Y.toFixed(1)+')">'+signs[k]+'</g><text class="rel-name" x="'+(X+5.2).toFixed(1)+'" y="'+(Y+.2).toFixed(1)+'" fill="#fff" font-size="8.6">'+name+'</text>';
  }
  // The number on its disc, and above it the name of the land.
  function token(t,x,y,name,robbed,angled,index=''){
    const [X,Y0]=angled?point(x,y):[x,y],Y=Y0+(angled?8:9),ry=angled?12.6:15.5,n=6-Math.abs(7-t.num),ink=hot(t)?'#c8231a':'#283632';
    const disc=pictured&&t.num&&CatanLook.picture('token'); // a set may bring a disc of its own
    return (t.num?'<g class="rel-token"'+(robbed?' opacity=".62"':'')+'><g class="rel-disc"><ellipse cx="'+X+'" cy="'+(Y+4.5)+'" rx="17" ry="'+(ry+1)+'" fill="#10180f" opacity=".35"/>'+(disc?'<image href="'+disc+'" x="'+(X-18)+'" y="'+(Y-ry*1.16)+'" width="36" height="'+ry*2.32+'" preserveAspectRatio="none"/>':'<ellipse cx="'+X+'" cy="'+(Y+2.6)+'" rx="15.5" ry="'+ry+'" fill="#a98652"/><ellipse cx="'+X+'" cy="'+Y+'" rx="15.5" ry="'+ry+'" fill="#fff3d2" stroke="#d9bb80" stroke-width="1.2"/>')+'</g>'+
      '<text class="rel-digit" x="'+X+'" y="'+(Y-2.2)+'" fill="'+ink+'" font-size="17.5">'+t.num+'</text><g class="rel-pips" fill="'+ink+'">'+Array.from({length:n},(_,i)=>'<circle cx="'+(X+(i-(n-1)/2)*4).toFixed(1)+'" cy="'+(Y+8)+'" r="1.5"/>').join('')+'</g></g>':'')+
      '<g class="rel-ribbon"'+(name.includes('·')?' data-told':'')+'>'+ribbon(t,X,Y-(t.num?ry+7:0),name)+'</g>'+stars(t,X,Y+ry+3.6,index);
  }
  // The pieces: what part of its picture stands where. [left, right, below, above] the point it stands on, and board units per picture unit.
  const pieces={village:[-.62,.74,-.42,.78,34],city:[-.84,.96,-.52,1.10,31],road:[-.84,.90,-.66,.80,30],ship:[-.70,.82,-.36,.92,31],knight:[-.42,.62,-.34,.76,33],robber:[-.46,.76,-.36,1.02,38]};
  function piece(kind,name,x,y){
    const [l,r,b,a,k]=pieces[kind];
    return '<image href="'+file(name)+'" x="'+(x+l*k).toFixed(1)+'" y="'+(y-a*k).toFixed(1)+'" width="'+((r-l)*k).toFixed(1)+'" height="'+((a-b)*k).toFixed(1)+'"/>';
  }
  // It stands on a plate of its seat's colour, so that no castle of a rich land is taken for it.
  // x, y: where it stands on the screen side of the slant. The seat's number helps where colours do not.
  // A dark ring under the plate lifts it off whatever has grown around it. fine, 0 to 3: how rich the lands around it are
  // (catan-view.js); a golden rim, then lamps along it, then a pennant. Looks only: a village stays a village.
  const building=(x,y,owner,city,fine=0)=>{
    const rx=city?24:19,ry=city?15:12,Y=y+4,ring=(k,c,w,o=1)=>'<ellipse cx="'+x+'" cy="'+Y+'" rx="'+(rx+k)+'" ry="'+(ry+k*.72)+'" fill="'+c+'" opacity="'+o+'"/>'.replace('opacity="1"','');
    const lamps=fine>1?Array.from({length:city?9:7},(_,i,a=(8+164*i/(city?8:6))*Math.PI/180)=>'<circle cx="'+(x+Math.cos(a)*(rx+.6)).toFixed(1)+'" cy="'+(Y+Math.sin(a)*(ry+.6)).toFixed(1)+'" r="1.9" fill="#fff6b0" stroke="#8a4b00" stroke-width=".7"/>').join(''):'';
    const px=x-(city?17:14),py=y-(city?29:22),flag=fine>2?'<path d="M'+px+' '+(py+27)+'V'+(py-3)+'" stroke="#3a2403" stroke-width="2.6" stroke-linecap="round"/><path d="M'+px+' '+(py+27)+'V'+(py-3)+'" stroke="#ffd94a" stroke-width="1.3" stroke-linecap="round"/><path d="M'+px+' '+(py-3)+'l-12 3.6l4 2.4l-4 2.6l12 1.4Z" fill="'+colors[owner]+'" stroke="#fff3c4" stroke-width="1" stroke-linejoin="round"/>':'';
    return '<g class="rel-piece"'+(fine?' data-fine="'+fine+'"':'')+'>'+ring(6,'#06100d',0,.42)+ring(3.6,fine?'#ffc93c':'#0d1a17',0,fine?.95:.85)+'<ellipse cx="'+x+'" cy="'+Y+'" rx="'+rx+'" ry="'+ry+'" fill="'+colors[owner]+'" stroke="#fffbe8" stroke-width="2"/>'+flag+piece(city?'city':'village',(city?'city-':'village-')+owner,x,y+3)+'<text x="'+(x+(city?17:13))+'" y="'+(y+9)+'" fill="#fff" stroke="#151c1c" stroke-width="2.2" paint-order="stroke" font-size="7.5">'+(owner+1)+'</text>'+lamps+'</g>';
  };
  // a, b: the two ends of the edge. The pictures of a road know the three ways an edge runs on the slanted board.
  function road([ax,ay],[bx,by],owner,color,angled){
    const x=(ax+bx)/2,y=(ay+by)/2;
    const cut=(p,q)=>p+(q-p)*.15,line=(w,c,dy=0)=>'<line x1="'+cut(ax,bx)+'" y1="'+(cut(ay,by)+dy)+'" x2="'+cut(bx,ax)+'" y2="'+(cut(by,ay)+dy)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
    if(angled)return line(13,'#06100d8c',1.6)+line(10.5,color,1.2)+piece('road','road'+(Math.abs(ax-bx)<2?0:(bx-ax)*(by-ay)>0?1:2)+'-'+owner,x,y+1);
    return line(15,'#06100d8c',1)+line(11,'#10181a88',2.5)+line(10,'#151c1c')+line(7.5,color)+line(2,'#ffffff66',-1.5);
  }
  const ship=(x,y,owner)=>piece('ship','ship-'+owner,x,y+4);
  const knight=(x,y,owner,level,active)=>'<g'+(active?'':' opacity=".82"')+'>'+(active?'<ellipse cx="'+x+'" cy="'+(y+3)+'" rx="14" ry="8.5" fill="none" stroke="#ffe27a" stroke-width="2.5"/>':'')+piece('knight','knight-'+owner,x,y+3)+'<text x="'+x+'" y="'+(y+11)+'" font-size="9.5" fill="'+(active?'#ffe27a':'#fff')+'" stroke="#141d1e" stroke-width="2.6" paint-order="stroke">'+(active?'▲':'△')+level+'</text></g>';
  const robber=(x,y)=>piece('robber','robber',x,y);
  // Where the ship of a harbour lies: well off the shore, straight out from the edge a-b of the land whose middle is own.
  // Closer in where another island (lands: the middles of all lands) lies opposite.
  function berth([ax,ay],[bx,by],[ox,oy],lands){
    const mx=(ax+bx)/2,my=(ay+by)/2,d=Math.hypot(mx-ox,my-oy)||1;
    const at=far=>[mx+(mx-ox)/d*far,my+(my-oy)/d*far],far=[54,46,38].find(far=>{const [x,y]=at(far);return lands.every(([X,Y])=>Math.hypot(x-X,y-Y)>72);})||32,[x,y]=at(far);
    return [x,y+12];
  }
  // The footbridge from one corner to that ship: an arched deck on piles with a rail on both sides, and a wooden landing on
  // the corner itself, as that is the place that trades here. Who has built there sees it in the colour of the seat.
  // One harbour is one thing: the water between its two bridges has the colour of what it trades, and so have its decks,
  // its landings (each with the sign of it) and the edge of its sign.
  const goodsHue=goods=>goods<0?'#f4ead2':hues[goods],goodsInk=goods=>goods<0?'#173f45':ribbons[goods];
  const quay=(a,b,[x,y],goods)=>'<path class="rel-quay" d="M'+a+'L'+x+' '+(y-12)+'L'+b+'Z" fill="'+goodsHue(goods)+'" fill-opacity=".5" stroke="'+goodsHue(goods)+'" stroke-opacity=".9" stroke-width="2" stroke-linejoin="round"/>';
  function pier([ax,ay],[sx,sy],color,angled,goods){
    const X=sx,Y=sy-12,far=Math.hypot(X-ax,Y-ay),ux=(X-ax)/far,uy=(Y-ay)/far,len=far-15,n=Math.max(5,Math.round(len/4.2)),f=v=>v.toFixed(1);
    const s=ux<0?-1:1,nx=-uy*5*s,ny=Math.max(Math.abs(ux)*5*(angled?.8:1),0),lift=t=>angled?3+7*Math.sin(Math.PI*t):0;
    // k: -1 the far side, 1 the near side; up: above the deck.
    const at=(t,k,up=0)=>f(ax+ux*len*t+nx*k)+' '+f(ay+uy*len*t+ny*k-lift(t)-up),steps=Array.from({length:n+1},(_,i)=>i/n),side=(k,up)=>steps.map(t=>at(t,k,up)).join('L'),back=(k,up)=>[...steps].reverse().map(t=>at(t,k,up)).join('L');
    const posts=steps.filter((_,i)=>i%2===0),tall=angled?6.5:0,rail=k=>(tall?'<path d="'+posts.map(t=>'M'+at(t,k)+'L'+at(t,k,tall)).join('')+'" stroke="#3a2312" stroke-width="1.7"/>':'')+'<path d="M'+side(k,tall)+'" stroke="#23140a" stroke-width="3.6"/><path d="M'+side(k,tall)+'" stroke="'+(color||goodsHue(goods))+'" stroke-width="2.1"/>';
    return '<g class="rel-pier"'+(color?' data-own':'')+' fill="none" stroke-linejoin="round" stroke-linecap="round">'+
      '<path d="M'+f(ax+2)+' '+f(ay+7)+'L'+f(ax+ux*len+2)+' '+f(ay+uy*len+7)+'" stroke="#06222a" stroke-width="9" opacity=".38"/>'+
      (angled?'<path d="'+posts.slice(1).flatMap(t=>[-1,1].map(k=>'M'+at(t,k)+'V'+f(ay+uy*len*t+ny*k+6))).join('')+'" stroke="#3b2413" stroke-width="2.4"/><path d="'+posts.slice(1).map(t=>{const x=ax+ux*len*t+nx,y=ay+uy*len*t+ny+6.4;return 'M'+f(x-3.4)+' '+f(y)+'h6.8';}).join('')+'" stroke="#d8f6ee" stroke-width="1" opacity=".65"/><path d="M'+side(1,0)+'L'+back(1,-3.4)+'Z" fill="#6a4020" stroke="#2c1a0c" stroke-width=".8"/>':'')+
      rail(-1)+'<path d="M'+side(-1,0)+'L'+back(1,0)+'Z" fill="#d9a968" stroke="#3a2312" stroke-width="1"/><path d="M'+side(-1,0)+'L'+back(1,0)+'Z" fill="'+goodsHue(goods)+'" opacity=".72"/><path d="'+steps.slice(1,-1).map(t=>'M'+at(t,-1)+'L'+at(t,1)).join('')+'" stroke="#7a4d26" stroke-width=".9"/>'+rail(1)+
      '<ellipse cx="'+f(ax)+'" cy="'+f(ay+2.4)+'" rx="9.5" ry="'+(angled?7:9.5)+'" fill="#3a2312"/><ellipse cx="'+f(ax)+'" cy="'+f(ay)+'" rx="9.5" ry="'+(angled?7:9.5)+'" fill="'+goodsInk(goods)+'" stroke="'+(color||'#fff6da')+'" stroke-width="1.8"/>'+
      (goods<0?'<text x="'+f(ax)+'" y="'+f(ay+.3)+'" fill="#fff6da" font-size="8">3:1</text>':'<g fill="#fff6da" stroke="none" transform="translate('+f(ax)+' '+f(ay)+') scale(1.15)">'+signs[goods]+'</g>')+'</g>';
  }
  // A harbour: a moored ship that shows what is traded there (goods: a resource, -1 for everything), and its rate.
  function harbour(x,y,goods,text){
    const shown=pictured&&CatanLook.picture('port-'+(goods<0?'any':lands[goods])),w=text.length*5+9;
    if(!shown)return '<rect x="'+(x-25)+'" y="'+(y-8.5)+'" width="50" height="19" rx="5" fill="#0c2326" opacity=".5"/><rect x="'+(x-25)+'" y="'+(y-10)+'" width="50" height="19" rx="5" fill="#173f45" stroke="#e3c98e" stroke-width="1.2"/><text x="'+x+'" y="'+y+'" fill="#fff2bc" font-size="11">'+text+'</text>';
    return '<image href="'+shown+'" x="'+(x-27)+'" y="'+(y-37)+'" width="54" height="45"/><rect x="'+(x-w/2)+'" y="'+(y+1.5)+'" width="'+w+'" height="13" rx="4" fill="#173f45" stroke="'+goodsHue(goods)+'" stroke-width="1.6"/><text x="'+x+'" y="'+(y+8.2)+'" fill="#fff2bc" font-size="9.5">'+text+'</text>';
  }
  // A land the dice chose prospers, in nine steps that reach to the end of a long game: in forty games of four the best
  // numbers came 16 times (median), 23 to 30 in the long ones, and 44 at most. Looks only.
  const steps=[1,2,4,6,9,12,16,20,25],works=[['벌목장','오두막 마을','제재소','망루 숲마을','숲의 성','황금 숲 궁전','숲 대궁전','등불 켠 숲 대궁전','숲 불꽃 축제'],['벽돌터','가마 마을','벽돌 공장','망루 벽돌 마을','붉은 벽돌 성','황금 벽돌 궁전','벽돌 대궁전','등불 켠 벽돌 대궁전','벽돌 불꽃 축제'],['울타리 목장','헛간 목장','큰 목장','망루 목장','흰 양털 성','황금 목장 궁전','목장 대궁전','등불 켠 목장 대궁전','목장 불꽃 축제'],['볏단 들판','곳간 마을','풍차 마을','망루 밀 마을','들판의 성','황금 들판 궁전','들판 대궁전','등불 켠 들판 대궁전','들판 불꽃 축제'],['광석 수레','광산','제련소','망루 광산 마을','산속의 성','황금 광산 궁전','광산 대궁전','등불 켠 광산 대궁전','광산 불꽃 축제']];
  const wealth=t=>pictured&&t.res>=0&&t.num?steps.filter(n=>(t.grown||0)>=n).length:0;
  const trade=t=>t.res===8?4:t.res;
  // The picture of that land (up-<land>-<step>), if it comes from the same set as the land itself: two hands on one tile
  // would not fit together. A set without one keeps its land and gets the small works of grown() on it.
  function raised(t,level,view){
    if(!level)return '';
    const land=file('land-'+lands[trade(t)]+'-0'+view),from=f=>f.slice(0,f.lastIndexOf('/'));
    // A set with fewer steps stays at its richest one.
    for(let n=level;n;n--){const up=file('up-'+lands[trade(t)]+'-'+n+view);if(from(up)===from(land))return up;}
    return '';
  }
  const work=(t,step)=>file('grow-'+lands[trade(t)]+'-'+step);
  function grown(t,k,x,y,angled){
    const level=wealth(t);if(!level||raised(t,level,angled?'-tilt':'-top'))return '';
    const [X,Y]=angled?point(x,y):[x,y],put=(step,slot,dx,dy)=>'<image data-grown="'+k+slot+'" href="'+work(t,step)+'" x="'+(X+dx-20.5).toFixed(1)+'" y="'+(Y+dy-27.5).toFixed(1)+'" width="41" height="41"/>';
    return put(1,'a',-24,-12)+(level>1?put(Math.min(3,level),'b',23,-13):'');
  }
  // Every picture the table may need, fetched before it is needed.
  function preload(){if(pictured)for(const o of [0,1,2,3])for(const n of ['village-','city-','road0-','road1-','road2-'])new Image().src=file(n+o);}
  return {defs,tile,cover,rim,coast,token,building,road,ship,knight,robber,harbour,berth,pier,quay,grown,wealth,works,steps,pictured,point,hexagon,preload,rise};
})();
