// Decode only artwork requested by the active table. Geometry stays in table coordinates.
const images = new Map();
function artwork(name) {
  if (!images.has(name)) {
    const image = new Image();
    image.src = new URL('./art/worldwide/table/' + name + '.webp', import.meta.url);
    images.set(name, image);
  }
  const image = images.get(name);
  return image.complete && image.naturalWidth ? image : null;
}
// Cut the highlight to the original alpha silhouette, including gaps in the model.
const glazed = new Map();
function finish(name,image) {
  if (glazed.has(name)) return glazed.get(name);
  const canvas=document.createElement('canvas');
  const ratio=Math.min(1,320/Math.max(image.width,image.height));
  const w=canvas.width=Math.round(image.width*ratio),h=canvas.height=Math.round(image.height*ratio);
  const ctx=canvas.getContext('2d');
  if (!ctx) return image;
  ctx.drawImage(image,0,0,w,h);
  ctx.globalCompositeOperation='source-atop';
  const light=ctx.createLinearGradient(0,0,w*.26,h);
  light.addColorStop(0,'#fff8cf70');
  light.addColorStop(.27,'#ffffff12');
  light.addColorStop(.62,'#ffffff00');
  light.addColorStop(.94,'#210c1261');
  light.addColorStop(1,'#ffdf9b54');
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  if(name==='golf-ball'){
    ctx.fillStyle='#28364148';
    for(let j=0;j<12;j++)for(let i=0;i<12;i++){
      ctx.beginPath();ctx.arc((i+(j%2)*.5)*w/12,j*h/12,w/42,0,Math.PI*2);ctx.fill();
    }
  }
  if(name==='trout'){
    ctx.fillStyle='#aaeeff47';
    for(let i=2;i<15;i++)ctx.fillRect(i*w/18,h*.41,w*.023,h*.16);
  }
  if(name.endsWith('-curling')||name==='pin'||name.endsWith('-boxer')){
    ctx.fillStyle='#fff2bf66';
    ctx.fillRect(0,h*(name==='pin'?.36:.67),w,h*.035);
  }
  glazed.set(name,canvas);
  return canvas;
}
export function miniature(g, name, x, y, width, height) {
  const image = artwork(name);
  if (!image) return false;
  const scale = Math.min(width / image.width, height / image.height);
  const w = image.width * scale, h = image.height * scale;
  const face=finish(name,image);
  if(!globalThis.tableMiniature?.(g,name,face,x,y,w,h))g.drawImage(face, x - w / 2, y - h / 2, w, h);
  return true;
}
export function material(g, name, opacity, x = 0, y = 0, width = 600, height = 360) {
  const image = artwork(name);
  if (!image) return false;
  g.save();
  g.globalAlpha = opacity;
  g.drawImage(image, x, y, width, height);
  g.restore();
  return true;
}
