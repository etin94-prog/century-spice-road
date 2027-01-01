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
  // Project artwork and hit regions together so edges and intersections still align.
  function angle([x,y,width,height]){
    const shear=.14, rise=.72, pivot=277;
    return {
      transform:'matrix(1 0 '+shear+' '+rise+' '+(-pivot*shear)+' '+(pivot*(1-rise))+')',
      view:[x+(y-pivot)*shear,y*rise+pivot*(1-rise),width+height*shear,height*rise].join(' ')
    };
  }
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
  function pips(t){
    const n=6-Math.abs(7-t.num);
    return '<g class="rel-pips" fill="'+(hot(t)?'#c8231a':'#283632')+'">'+Array.from({length:n},(_,i)=>'<ellipse cx="'+((i-(n-1)/2)*4.2).toFixed(1)+'" cy="34" rx="1.6" ry="2.1"/>').join('')+'</g>';
  }
  function tile(t,x,y,robbed,merchant,name,pirate,angled) {
    if(t.res===-2)return '<g transform="translate('+x+' '+y+')"><polygon points="'+surface+'" fill="#387f84" stroke="#70a4a0" stroke-width=".7"/><path d="M-22 -5q6 -4 12 0t12 0m2 10q5 -3 10 0t10 0" fill="none" stroke="#8cbab4"/>'+(pirate?'<text fill="white">해적</text>':'')+'</g>';
    const kind=t.res===8?4:t.res<0?5:t.res;
    const edge=angled?'<path d="M-45 26L0 52v13l-45-26Z" fill="url(#rel-cliff-lit)"/><path d="M0 52l45-26v13L0 65Z" fill="url(#rel-cliff-shade)"/>':'<path d="M-45 26L0 52l45-26v4L0 56l-45-26Z" fill="#654c34"/>';
    return '<g transform="translate('+x+' '+y+')">'+edge+use('tile'+kind,0,0)+detail(kind,x,y)+
      (t.res===8?'<path d="M-16 -3l5 -6 6 3 -2 6zM5 -4l3 -7 7 4 -2 6z" fill="#ffd75e" stroke="#a27627"/>':'')+
      '<text y="4" fill="#fff9e4" stroke="#384031" stroke-width="3" paint-order="stroke" font-size="12">'+(merchant?'상인 · ':'')+name+'</text>'+
      (robbed||t.num?'<ellipse cy="28" rx="15" ry="15" fill="#78664c"/><ellipse cy="26" rx="15" ry="15" fill="'+(robbed?'#31433e':'#fff0c8')+'"/><text y="'+(robbed?26:22)+'" fill="'+(robbed?'white':hot(t)?'#c8231a':'#283632')+'" font-size="'+(robbed?11:16)+'">'+(robbed?'도둑':t.num)+'</text>'+(robbed?'':pips(t)):'')+'</g>';
  }
  function building(x,y,owner,color,city){
    const walls=city?'M-13-5 1 0v10l-14-5z':'M-10-5 0-1v9l-10-4z';
    const side=city?'M1 0 14-7v10L1 10z':'M0-1 10-6v9L0 8z';
    const roof=city?'M-15-5 -8-14 0-12 7-21 15-10 14-7 1 0Z':'M-12-5 -5-15 5-11 12-6 0 0Z';
    return '<g class="rel-piece" transform="translate('+x+' '+y+') scale(1.22)">'+
      '<ellipse cx="3" cy="6" rx="14" ry="5" fill="#142820" opacity=".58"/>'+
      '<path d="'+walls+'" fill="'+color+'" stroke="#1e2829"/>'+
      '<path d="'+side+'" fill="'+color+'" stroke="#1e2829"/>'+
      '<path d="'+side+'" fill="#161a22" opacity=".43"/>'+
      // A board theme repaints roofs; in TV mode a roof keeps the colour of its seat.
      '<path class="rel-roof" d="'+roof+'" fill="'+color+'" stroke="#28312d"'+(window.BoardTv?' style="fill:'+color+';stroke:#28312d"':'')+'/>'+
      '<path d="'+roof+'" fill="#fff8e1" opacity=".22"/>'+
      '<path d="'+(city?'M-15-5L-8-14 0-12 1 0Z M0-12L7-21 10-8Z':'M-12-5L-5-15 0 0Z')+'" fill="#fff0b2" opacity=".44"/><path d="'+(city?'M-12-5L0 0 14-7':'M-10-5L0-1 10-6')+'" fill="none" stroke="#4b2415" stroke-width="1.4"/><path d="M-9-1v4" stroke="#3b2419" stroke-width="2.2"/><path d="M-6 0v4m3-2v4" stroke="#ffe7ad" stroke-width="1" opacity=".8"/>'+
      '<text x="4" y="2" fill="#fff7dc" stroke="#192421" stroke-width="2" paint-order="stroke" font-size="8">'+(owner+1)+'</text></g>';
  }
  return {defs,tile,building,angle};
})();
