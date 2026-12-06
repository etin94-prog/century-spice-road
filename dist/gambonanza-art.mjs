// Original small-grid silhouettes. Keep the same outlines at pocket and board sizes.
const heads={
 P:'M10 4h4v1h2v2h1v4h-1v2h-2v2h-4v-2H8v-2H7V7h1V5h2Z',
 R:'M5 3h3v3h2V3h4v3h2V3h3v7h-2v2h-2v4H9v-4H7v-2H5Z',
 N:'M6 16v-2h2v-2h2V9H9v1H8v1H4V8h1V7h1V6h1V5h2V2h2v2h2V2h1v2h2v2h2v3h1v7Z',
 B:'M11 1h2v2h-2ZM10 5h4v1l-4 5 1 1 5-5v1h1v4h-1v2h-2v2h-4v-2H8v-2H7V9h1V7h2Z',
 Q:'M3 6h2v2h1v1h2V5h1l2 4 1-6 2 6 2-4h1v4h1V8h1V6h2l-2 7h-2v3H7v-3H5ZM2 4h2v2H2zm5-2h2v2H7zm4-2h2v2h-2zm5 2h2v2h-2zm5 2h2v2h-2Z',
 K:'M11 1h2v2h2v1h-2v3h3V6h2v1h2v5h-2v2h-2v2H8v-2H6v-2H4V7h2V6h2v1h3V4H9V3h2Z'
}
export function wallpaper(){
 const figures=['N','P','B','R','Q','K']
 const motif=figures.map((t,i)=>'<g transform="translate('+(i%3*72+(i>=3?32:0))+' '+(i>=3?72:0)+') rotate('+(i%2?38:-38)+' 20 20) scale(1.65)"><path d="'+heads[t]+' '+stem+'"/></g>').join('')
 return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="216" height="144" viewBox="0 0 216 144">'+motif+'<g transform="translate(-216)">'+motif+'</g></svg>')+'")'
}
const stem='M8 14h8v2h-1v1h2v1h1v2h2v2H4v-2h2v-2h1v-1h2v-1H8Z'
const shine={P:'M9 7h2v1h-1v2H9Z',R:'M7 8h9v1H7Z',N:'M13 6h2v1h1v2h-1V8h-2Z',B:'M9 9h1v2H9Z',Q:'M7 12h10v1H7Z',K:'M6 8h3v1H7v2H6Z'}
const svg=(body,cls='man')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 24 24" shape-rendering="crispEdges">'+body+'</svg>'
const path=(d,fill,stroke='none',w=0)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const outline='#21171e'
export function figurine({t,s}){
 const dark=s<0,base=dark?'#864555':'#f6e2b9',shade=dark?'#532c41':'#bb9479'
 return svg([heads[t],stem].map(d=>path(d,base,outline,2.2)).join('')+
  path(heads[t],base)+path('M8 14h8v1H8zm1 2h6v1H9zm-2 3h10v1H7zm-2 2h14v1H5Z',shade)+
  path(shine[t]+'M7 18h5v1H7Z',dark?'#c4767c':'#fff8de')+
  path('M8 14h8v1H8zm-2 5h12v1H6Z'+(t==='N'?'M9 6h2v1H9Z':''),outline))
}
export {relic} from './gambonanza-signatures.mjs'
const shapes={coin:'M8 3h8v2h3v3h2v8h-2v3h-3v2H8v-2H5v-3H3V8h2V5h3Z'}
export function tokenArt(kind,tier){
 const ink={slot:'#569f68',pin:'#627aba',capsule:'#aa5361'}[kind]
 const inner=kind==='slot'?path('M6 9h12v6H6Z','#fff2cb',outline,1)+[8,11,14].map(x=>path('M'+x+' 10h2v3h-2Z',ink)).join(''):
  kind==='pin'?path('M8 8h2v2H8zm6 0h2v2h-2zm-3 4h2v2h-2zm-4 4h2v1H7zm8 0h2v1h-2Z','#fff8ce'):
  path('M9 6h6v2h2v7h-2v2H9v-2H7V8h2Z','#ffdca2',outline,1)+path('M8 11h8v2H8Z',ink)
 return svg(path(shapes.coin,'#ffe5ac',outline,2)+'<circle cx="12" cy="12" r="8" fill="'+ink+'" stroke="#31232c"/>'+inner+
  Array.from({length:tier},(_,i)=>path('M'+(11-(tier-1)*2+i*4)+' 19h2v3h-2Z','#fff7cf',outline,1)).join(''),'medallion')
}
