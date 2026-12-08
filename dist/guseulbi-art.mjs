// 공방 장치 삽화. 한 번 그린 비트맵을 카드와 못 판에서 함께 쓴다.
import {GADGETS,TAGS} from './guseulbi-data.mjs'

// 각 못 주변의 장치 삽화까지 포함하는 판 가장자리.
export function frameProfile(board,slots,width,bottom){
 const center=width/2,top=46,outer=center-14
 if(board!=='hill'&&board!=='glass')return [{y:top,half:outer},{y:bottom,half:outer}]
 const section=(start,end,topWidth,bottomWidth)=>{
  const widths=new Map([[start,topWidth],[end,bottomWidth]])
  for(const slot of slots){
   if(slot.y+39<start||slot.y-40>end)continue
   const half=Math.abs(slot.x-center)+29
   for(const y of [Math.max(start,slot.y-40),Math.min(end,slot.y+39)]){
    widths.set(y,Math.max(widths.get(y)??0,half))
   }
  }
  const edge=[]
  for(const [y,half] of [...widths].sort(([a],[b])=>a-b)){
   while(edge.length>=2){
    const [a,b]=edge.slice(-2)
    if((b.half-a.half)*(y-b.y)>(half-b.half)*(b.y-a.y))break
    edge.pop()
   }
   edge.push({y,half})
  }
  return edge
 }
 if(board==='hill')return section(top,bottom,38,outer)
 const waist=slots.find(slot=>slot.row===4).y
 const upper=section(top,waist,outer,55),lower=section(waist,bottom,55,outer)
 upper.at(-1).half=Math.max(upper.at(-1).half,lower[0].half)
 return [...upper,...lower.slice(1)]
}

export function deviceArt(slot,aspect,bottom,pop=0){
 const size=(aspect>1.3?Math.min(96,30*aspect):39)+pop*6
 return {size,y:Math.min(slot.y,bottom-6-size*.44)}
}

const ink='#241729',cream='#fff0c9',orange='#ff9660',blue='#7af2e3',pink='#ff8cac',green='#b0f280'
const shapes={
 bell:[['M7 22H25L22 17V12Q22 6 16 5Q10 6 10 12V17Z'],['M14 25Q16 30 18 25Z',orange],['M14 5V3H18V5',cream]],
 spring:[['M6 24L24 24L8 19L24 15L8 11L24 7H8',null],['M5 25H27V28H5Z',cream]],
 gear:[['M12 4H20L21 8L26 7L29 13L26 16L29 20L25 26L21 25L19 29H13L11 25L7 26L3 20L6 16L3 12L7 7L11 8Z'],['M16 11A5 5 0 1 0 16 21A5 5 0 1 0 16 11Z',ink]],
 piggy:[['M6 10L10 5L14 10Q22 6 26 14H30V23H24L22 28H18L17 24H11L10 28H6V22Q1 18 6 10Z',pink],['M15 11H21M21 15H22M27 17V20',null]],
 candle:[['M11 14H21V28H11Z',cream],['M16 3Q24 12 16 15Q8 13 16 3Z'],['M12 18H15V22',null]],
 sprout:[['M15 26V14M7 25H25',null],['M16 19Q4 20 5 9Q15 8 16 19ZM16 17Q16 5 27 6Q28 17 16 17Z',green]],
 shrub:[['M13 27L14 20H19L20 27Z',orange],['M16 22Q3 25 4 15Q5 12 9 12Q8 5 16 4Q23 5 23 11Q30 11 29 18Q27 24 16 22Z',green]],
 dice:[['M5 5H27V27H5Z',cream],['M10 10H12V12H10ZM20 10H22V12H20ZM15 15H17V17H15ZM10 20H12V22H10ZM20 20H22V22H20Z',ink]],
 fish:[['M7 12Q18 4 27 12Q31 17 25 21Q15 27 7 19L2 24V8Z',blue],['M22 13H24V15H22Z',ink],['M16 11Q12 16 16 21',null]],
 pinwheel:[['M16 16L16 28',null],['M16 16L5 13L5 5L16 9ZM16 16L19 5L27 5L23 16Z',pink],['M16 16L27 19L27 27L16 23ZM16 16L13 27L5 27L9 16Z',blue]],
 balloon:[['M16 23L12 28L17 30',null],['M16 3Q31 3 27 15Q25 21 16 24Q5 20 5 12Q5 3 16 3Z',pink],['M9 11Q10 7 15 7',cream]],
 blossom:[['M16 10Q18 2 23 5Q27 7 24 13Q31 13 29 19Q27 24 21 21Q22 28 16 28Q10 28 11 21Q3 25 3 18Q3 13 10 13Q6 7 11 5Q15 4 16 10Z',pink],['M16 13A3 3 0 1 0 16 19A3 3 0 1 0 16 13Z',cream]],
 cat:[['M5 16L5 5L13 10H19L27 5V16Q31 27 16 28Q1 27 5 16Z',orange],['M7 8L11 12H7ZM25 8L21 12H25Z',pink],['M9 21Q16 17 23 21Q23 27 16 27Q9 27 9 21Z',cream]],
 prism:[['M16 3L29 16L16 29L3 16Z',blue],['M16 3L20 16L16 29L12 16Z',cream],['M3 16H29',null]],
 magnet:[['M5 7H13V18Q16 24 19 18V7H27V18Q27 28 16 28Q5 28 5 18Z',pink],['M5 7H13V13H5ZM19 7H27V13H19Z',cream]],
 furnace:[['M6 17H26L23 27H9Z',orange],['M14 19Q6 17 12 10Q14 14 16 4Q26 10 22 18Z',cream],['M11 23H21',null]],
 icicle:[['M8 5L22 4L27 10L17 28L12 19L8 21L5 8Z',blue],['M14 7L20 6L16 22Z',cream]],
 vault:[['M4 5H28V26H4Z'],['M8 9H24V22H8Z',orange],['M16 11V20M12 16H20',null]],
 echo:[['M16 4L27 10L24 23L16 29L8 23L5 10Z'],['M16 4L20 18L16 29L12 18Z',pink],['M5 10L12 18H20L27 10',null]],
 whirlwind:[['M4 7H28L25 12H7ZM8 14H24L21 18H10ZM12 20H21L17 28Z',cream]],
 egg:[['M16 4Q22 4 27 17Q30 27 16 28Q2 28 5 17Q10 4 16 4Z',cream],['M10 19L14 15L18 19L22 16',null]],
 chick:[['M9 15Q6 7 16 6Q24 6 24 13L29 16L23 19Q23 27 13 27Q1 27 4 20Z',cream],['M22 14L29 16L22 18Z',orange],['M18 11H20V13H18Z',ink]],
 meteor:[['M7 23Q2 15 18 6L16 12L27 4L24 15L30 11L23 25Q13 31 7 23Z',orange],['M14 16A5 5 0 1 0 14 26A5 5 0 1 0 14 16Z',cream]],
 lens:[['M18 18L28 28L25 31L15 21Z',orange],['M13 4A10 10 0 1 0 13 24A10 10 0 1 0 13 4Z',blue],['M7 13Q8 9 13 8',cream]],
 whirlpool:[['M27 13Q26 4 15 5Q2 6 4 20Q8 30 22 25Q31 19 24 13Q17 8 11 15Q9 23 17 22Q22 20 18 17',null],['M16 15L21 17L16 21Z',blue]],
 tea:[['M23 14H28V19L22 23',null],['M5 13H24L21 24H9Z',blue],['M6 27H25M13 10Q10 7 13 4M19 10Q16 7 19 4',null]],
 clover:[['M16 18Q4 22 4 14Q4 9 11 11Q7 3 14 3Q18 3 17 10Q23 3 27 9Q30 15 22 16Q28 22 23 25Q18 28 16 18Z',green],['M16 17Q16 25 9 28',null]],
 cracker:[['M6 16L19 8L27 19L14 27Z',pink],['M21 10L24 5L27 7M26 3H30',null],['M9 20L23 12L25 15L12 23Z',cream]],
 clock:[['M8 7L4 3L10 2L12 5M22 5L25 2L29 6L25 8M9 25L7 30M23 25L25 30',null],['M16 5A12 12 0 1 0 16 29A12 12 0 1 0 16 5Z',cream],['M16 10V17H21',null]],
 tesla:[['M18 2L6 18H14L12 30L27 13H19Z',cream]],
 crown:[['M4 8L11 14L16 5L21 14L28 8L25 25H7Z'],['M7 22H25',null],['M16 16L19 19L16 22L13 19Z',pink]],
 goblin:[['M6 10L5 3L12 8H20L27 3L26 10Q31 14 28 22Q23 29 16 29Q8 29 4 22Q1 14 6 10Z',orange],['M7 15L13 17M25 15L19 17',null],['M9 21H23L20 26L16 23L12 26Z',cream]],
 anvil:[['M3 9H29L24 16L19 18V23H25V27H7V23H13V18L7 16Z'],['M7 12H24',cream]],
 star:[['M16 3L20 11L29 12L22 19L24 28L16 24L8 28L10 19L3 12L12 11Z',cream],['M16 8V19M12 15H20',null]],
 'ui-menu':[['M9 3H24Q27 3 27 7V25Q23 23 20 28H8Q5 28 5 24V8Q5 3 9 3Z',pink],['M10 10H22M10 15H22M10 20H20',cream]],
 'ui-coin':[['M16 3A13 13 0 1 0 16 29A13 13 0 1 0 16 3Z','#ffc76f'],['M16 9L23 16L16 23L9 16Z','#ad704f'],['M16 13L19 16L16 19L13 16Z',cream]],
 'ui-ball':[['M16 4A12 12 0 1 0 16 28A12 12 0 1 0 16 4Z',blue],['M7 16Q16 11 24 17M9 22Q17 18 22 22',ink],['M10 11Q11 8 15 8',cream]],
 'ui-spring':[['M7 20L23 22L8 16L25 17L10 12L26 13L11 8L23 7',orange],['M8 25H23',ink]],
 'ui-sound':[['M5 13H10L17 7V25L10 19H5Z',blue],['M21 11Q26 16 21 21M25 8Q32 16 25 24',ink]],
 'ui-mute':[['M5 13H10L17 7V25L10 19H5Z',pink],['M21 12L28 20M28 12L21 20',ink]],
}

const faces={bell:[16,16],candle:[16,21],cat:[16,18],blossom:[16,16],balloon:[17,13],
 egg:[16,13],tea:[15,18],vault:[16,16],shrub:[16,15],star:[16,16]}
const sprites=new Map(),urls=new Map()
export function sprite(id){
 if(sprites.has(id))return sprites.get(id)
 const art=document.createElement('canvas')
 art.width=art.height=96
 const c=art.getContext('2d')
 const color=TAGS[GADGETS[id]?.tag]?.color??green
 c.scale(3,3)
 c.lineJoin=c.lineCap='round'
 for(const [data,fill=color] of shapes[id]){
  const path=new Path2D(data)
  if(fill){
   c.fillStyle=fill
   if(fill!==ink&&fill!==cream){
    const glaze=c.createLinearGradient(0,2,0,30)
    glaze.addColorStop(0,'#fff3cf');glaze.addColorStop(.31,fill);glaze.addColorStop(1,fill)
    c.fillStyle=glaze
   }
   c.fill(path)
  }
  c.lineWidth=fill?1.6:2.15
  c.strokeStyle=ink;c.stroke(path)
  if(!fill){c.lineWidth=.95;c.strokeStyle=color;c.stroke(path)}
 }
 const face=faces[id]
 if(face){
  const [x,y]=face
  c.fillStyle=ink
  for(const dx of [-2.4,2.4]){c.beginPath();c.ellipse(x+dx,y,1,1.2,0,0,Math.PI*2);c.fill()}
  c.strokeStyle=ink;c.lineWidth=.8
  c.beginPath();c.moveTo(x-1.3,y+2);c.quadraticCurveTo(x,y+3.5,x+1.3,y+2);c.stroke()
  c.fillStyle='#ed777eae'
  for(const dx of [-4.1,4.1]){c.beginPath();c.ellipse(x+dx,y+1.5,1.2,.6,0,0,Math.PI*2);c.fill()}
 }
 sprites.set(id,art)
 return art
}

export function icon(id){
 if(!urls.has(id))urls.set(id,sprite(id).toDataURL())
 return `<img class="ico" src="${urls.get(id)}" alt="" width="36" height="36">`
}
