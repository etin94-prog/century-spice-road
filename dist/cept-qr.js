// A small QR encoder (byte mode, error correction M, versions 1-12) for the invitation on the shared screen, so the
// address of a room is never sent to a picture service.
const CepterQR=(()=>{
  // Per version: error codewords per block, then [blocks, data codewords] for each block group.
  const table=[null,[10,[1,16]],[16,[1,28]],[26,[1,44]],[18,[2,32]],[24,[2,43]],[16,[4,27]],[18,[4,31]],[22,[2,38],[2,39]],[22,[3,36],[2,37]],[26,[4,43],[1,44]],[30,[1,50],[4,51]],[22,[6,36],[2,37]]];
  const centers=[null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58]];
  const exp=[],log=[];for(let i=0,x=1;i<255;i++){exp[i]=x;log[x]=i;x<<=1;if(x&256)x^=285;}
  const mul=(a,b)=>a&&b?exp[(log[a]+log[b])%255]:0;
  function remainder(data,n){
    let gen=[1];
    for(let i=0;i<n;i++){const next=Array(gen.length+1).fill(0);gen.forEach((g,k)=>{next[k]^=g;next[k+1]^=mul(g,exp[i]);});gen=next;}
    const rest=[...data,...Array(n).fill(0)];
    for(let i=0;i<data.length;i++){const f=rest[i];if(f)gen.forEach((g,k)=>{rest[i+k]^=mul(g,f);});}
    return rest.slice(data.length);
  }
  function codewords(bytes){
    for(let v=1;v<table.length;v++){
      const [ec,...groups]=table[v],room=groups.reduce((n,[c,d])=>n+c*d,0),head=v<10?8:16;
      if(4+head+bytes.length*8>room*8)continue;
      let bits='0100'+bytes.length.toString(2).padStart(head,'0')+bytes.map(b=>b.toString(2).padStart(8,'0')).join('');
      bits+='0'.repeat(Math.min(4,room*8-bits.length));bits+='0'.repeat((8-bits.length%8)%8);
      const data=bits.match(/.{8}/g).map(b=>parseInt(b,2));
      for(let i=0;data.length<room;i++)data.push(i%2?17:236);
      const blocks=[];let at=0;
      for(const [count,size] of groups)for(let i=0;i<count;i++){blocks.push(data.slice(at,at+size));at+=size;}
      const checks=blocks.map(b=>remainder(b,ec)),out=[];
      for(let i=0;i<Math.max(...blocks.map(b=>b.length));i++)for(const b of blocks)if(i<b.length)out.push(b[i]);
      for(let i=0;i<ec;i++)for(const c of checks)out.push(c[i]);
      return {v,out};
    }
    throw Error('QR 코드로 만들기에 주소가 너무 깁니다.');
  }
  const masks=[(r,c)=>(r+c)%2===0,r=>r%2===0,(r,c)=>c%3===0,(r,c)=>(r+c)%3===0,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2===0,
    (r,c)=>r*c%2+r*c%3===0,(r,c)=>(r*c%2+r*c%3)%2===0,(r,c)=>((r+c)%2+r*c%3)%2===0];
  const bch=(value,poly,shift)=>{let rest=value<<shift;const top=31-Math.clz32(poly);while(rest&&31-Math.clz32(rest)>=top)rest^=poly<<(31-Math.clz32(rest)-top);return value<<shift|rest;};
  function build(v,out,mask){
    const n=17+4*v,m=Array.from({length:n},()=>Array(n).fill(null)),set=(r,c,on)=>{if(r>=0&&c>=0&&r<n&&c<n)m[r][c]=on?1:0;};
    for(const [r,c] of [[0,0],[0,n-7],[n-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){
      const ring=Math.max(Math.abs(i-3),Math.abs(j-3));set(r+i,c+j,ring!==2&&ring!==4);
    }
    for(let i=8;i<n-8;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
    const at=centers[v],last=at.at(-1);
    for(const r of at)for(const c of at)if(!(r===6&&c===6||r===6&&c===last||r===last&&c===6))
      for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)set(r+i,c+j,Math.max(Math.abs(i),Math.abs(j))!==1);
    // Level M is 00, so the format holds the mask alone.
    const format=bch(mask,1335,10)^21522;
    for(let i=0;i<15;i++){
      const on=format>>i&1;
      if(i<6)set(i,8,on);else if(i<8)set(i+1,8,on);else set(n-15+i,8,on);
      if(i<8)set(8,n-1-i,on);else if(i<9)set(8,7,on);else set(8,14-i,on);
    }
    set(n-8,8,1);
    if(v>6){const info=bch(v,7973,12);for(let i=0;i<18;i++){const on=info>>i&1;set(Math.floor(i/3),n-11+i%3,on);set(n-11+i%3,Math.floor(i/3),on);}}
    let bit=0,up=true;
    for(let c=n-1;c>0;c-=2){
      if(c===6)c--;
      for(let k=0;k<n;k++){const r=up?n-1-k:k;for(const x of [c,c-1])if(m[r][x]==null){
        const on=(out[bit>>3]>>(7-bit%8)&1)||0;bit++;m[r][x]=on^(masks[mask](r,x)?1:0);
      }}
      up=!up;
    }
    return m;
  }
  function penalty(m){
    const n=m.length;let score=0,dark=0;
    for(const lines of [m,m[0].map((_,c)=>m.map(row=>row[c]))])for(const line of lines){
      let run=1;for(let i=1;i<=n;i++){if(i<n&&line[i]===line[i-1])run++;else{if(run>4)score+=run-2;run=1;}}
      const text=line.join('');for(const p of ['10111010000','00001011101'])for(let i=text.indexOf(p);i>=0;i=text.indexOf(p,i+1))score+=40;
    }
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){dark+=m[r][c];if(r&&c&&m[r][c]===m[r-1][c]&&m[r][c]===m[r][c-1]&&m[r][c]===m[r-1][c-1])score+=3;}
    return score+10*Math.floor(Math.abs(dark*20/(n*n)-10));
  }
  function matrix(text){
    const {v,out}=codewords([...new TextEncoder().encode(text)]);
    return masks.map((_,i)=>build(v,out,i)).reduce((best,m)=>penalty(m)<penalty(best)?m:best);
  }
  function svg(text){
    const m=matrix(text),n=m.length+8,ns='http://www.w3.org/2000/svg',node=document.createElementNS(ns,'svg');
    node.setAttribute('viewBox','0 0 '+n+' '+n);node.setAttribute('shape-rendering','crispEdges');
    node.setAttribute('role','img');node.setAttribute('aria-label','참가 주소 QR 코드');node.setAttribute('class','cept-qr');
    const back=document.createElementNS(ns,'rect'),path=document.createElementNS(ns,'path');
    back.setAttribute('width',n);back.setAttribute('height',n);back.setAttribute('fill','#fff');
    path.setAttribute('d',m.flatMap((row,r)=>row.flatMap((on,c)=>on?['M'+(c+4)+' '+(r+4)+'h1v1h-1z']:[])).join(''));path.setAttribute('fill','#000');
    node.append(back,path);return node;
  }
  return {matrix,svg};
})();
if(typeof module!=='undefined')module.exports=CepterQR;
