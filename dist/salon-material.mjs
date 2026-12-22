import { newTables } from "./salon-new-data.mjs";
import { accessory, salonArt, salonPiece } from "./salon-component-art.mjs?v=atelier1";
import { furnish } from "./salon-components.mjs?v=atelier1";

const rooms = {
  azul: ["#256b7f", "ceramic"], lost: ["#775535", "cards"],
  stop: ["#385f4d", "mountain"], lucky: ["#52632b", "garden"],
  six: ["#78352f", "cards"], santorini: ["#356c88", "island"],
  sale: ["#4c6471", "cards"], thanks: ["#773735", "cards"],
  schotten: ["#6a5037", "cards"], coloretto: ["#35675c", "cards"],
  quarto: ["#67513a", "wood"], society: ["#6e3f58", "cards"],
  lama: ["#6c586c", "cards"], red: ["#593e68", "cards"],
  worms: ["#7a552d", "dice"], thegame: ["#5e5342", "cards"],
  quixo: ["#704831", "wood"], gobble: ["#4c6074", "wood"],
  inca: ["#735025", "ruin"], set: ["#645574", "cards"],
  go: ["#805c37", "wood"],
};

const originalMaterials = {
  tiles: ["#315e54", "ceramic"], routes: ["#393d59", "wood"],
  market: ["#674531", "cards"], dice: ["#315761", "dice"], contest: ["#653b4e", "cards"],
};
const originals = Object.fromEntries(newTables.map(([id,,,,,,format]) => [id, format]));
const roomFor = id => originals[id] ? originalMaterials[originals[id]] : rooms[id];

export function styleTable(id, image) {
  const [accent, material] = roomFor(id);
  if (originals[id]) document.body.dataset.originalFormat = originals[id];
  document.body.dataset.material = material;
  document.body.style.setProperty("--felt", accent);
  document.body.style.setProperty("--table-art", 'url("' + image + '")');
}

export function surface(id, label, columns) {
  if (columns) return "board";
  if (label === "주사위" || (id === "worms" && label.startsWith("확보"))) return "roll";
  if (id === "azul" && /^(공방|중앙)/.test(label)) return "factory";
  if (id === "stop" && label.includes("봉우리")) return "trail";
  if (id === "inca" && label === "사원 통로") return "path";
  if (id === "worms" && /그릴|쌓은 타일/.test(label)) return "domino";
  if (id === "six" && /^\d+열/.test(label)) return "rack";
  if (/점수|벌점|현금과 입찰|원정대|남은 덱|보석/.test(label)) return "score";
  return roomFor(id)[1] === "cards" ? "rack" : "tray";
}

export function stylePiece(node, id, area, label, tone, components) {
  if(['six','lost','sale','stop','santorini'].includes(id))node.dataset.printLabel=label;
  node.dataset.face = label === "·" || label === "—" ? "slot" : area;
  if (area === "roll" && /^[1-6]$/.test(label)) {
    node.dataset.pips = label;
    node.setAttribute("aria-label", "주사위 " + label);
    if (node.tagName !== "BUTTON") node.setAttribute("role", "img");
  }
  if (area === "rack" && /^\d{1,3}$/.test(label)) {
    const number = document.createElement("span");
    number.className = "card-rank";
    number.textContent = label;
    node.replaceChildren(number);
  }
  if (area === "trail") {
    const match = label.match(/(\d+)\/(\d+)$/);
    if (match) node.style.setProperty("--progress", (100 * Number(match[1]) / Number(match[2])) + "%");
  }
  if (area === "path") node.dataset.find = tone === 1 ? "gem" : "hazard";
  if (id === "gobble" && area === "board" && tone !== 7) {
    node.dataset.cup = { 소: "small", 중: "medium", 대: "large" }[label.at(-1)] ?? "medium";
  }
  furnish(node, id, area, label, tone, components);
  salonPiece(node,id,area,label,tone);
  return node;
}

const pips = [[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
export function printPart(node, part, id, tone) {
  if (!part) return node;
  const {kind,key,axis,owner,fare,face,mark,count,index,x,y,bonus,extra,need,points}=part;
  const picture=document.createElement("span");
  picture.className="model";
  picture.setAttribute("aria-hidden","true");
  node.dataset.part=kind;
  node.dataset.pieceKey=key;
  if(key.startsWith("reveal-"))picture.style.setProperty("--reveal-delay",Number(key.split("-")[1])*110+"ms");
  if (!node.hasAttribute("aria-label")) node.setAttribute("aria-label",node.textContent);
  if (x) {
    node.style.gridColumn=x;
    node.style.gridRow=y;
  }
  if (axis) {
    node.dataset.axis=axis;
    node.dataset.owner=owner;
    if (fare) picture.append(Object.assign(document.createElement("span"),{className:"rail-fare",textContent:fare}));
  } else if (kind==="die") {
    for (const position of pips[face]) {
      const pip=document.createElement("i");
      pip.style.gridArea=Math.ceil(position/3)+" / "+((position-1)%3+1);
      picture.append(pip);
    }
  } else if (kind==="goods") {
    const markLabel=document.createElement("span");
    markLabel.className="model-mark";markLabel.textContent=mark;picture.append(markLabel);
    if (count!=null) {
      const label=document.createElement("b");
      label.className="modelCount";label.textContent=count;
      picture.append(label);
    }
  } else if (kind==="station" || kind==="well") {
    picture.textContent=node.textContent;
  } else if (kind==="glaze") {
    picture.textContent=node.textContent.split(" ")[0];
  } else if (kind==="card-back") {
    picture.textContent="◆";
  } else if (kind==="card-face") {
    picture.textContent=count;
  } else {
    const label=document.createElement("b");
    label.textContent=node.textContent;
    picture.append(label);
    if (mark) picture.dataset.mark=mark;
    picture.style.setProperty("--crop",((index||0)*23)%100+"%");
  }
  node.replaceChildren(picture);
  if (axis) {
    salonArt(picture,'shared/rail-'+(owner>=0?'p'+owner:'empty'));
    if (fare>0 && id==='tidal-bridges') {
      for(let left=fare;left>0;left-=4) accessory(picture,id+'/toll-'+Math.min(4,left));
    }
  } else if (kind==='die' && face) {
    salonArt(picture,'shared/die-ivory-'+face);
  } else if (kind==='goods' && tone>=0 && tone<4) {
    salonArt(picture,id+'/goods-'+tone);
  } else if (kind==='station') {
    salonArt(picture,id+'/station'+(bonus?'-bonus':''));
  } else if (kind==='glaze' && tone>=0 && tone<4) {
    salonArt(picture,id+'/tile-'+tone);
  } else if (kind==='well') {
    salonArt(picture,key.startsWith('banked-die-')?id+'/bank-slot':'shared/slot-well-felt');
  } else if (kind==='card-back' || kind==='card-face') {
    salonArt(picture,'shared/bid-card-'+(kind==='card-back'?'back':'face'));
  } else if (kind==='contract') {
    salonArt(picture,id+'/'+(key==='lot'?'lot-face':'order-face'));
    if (Number.isInteger(need) && Number.isInteger(extra)) {
      const needs=document.createElement('span');
      needs.className='order-needs';
      for(const [type,amount] of [[index,need],[extra,1]]){
        const pile=document.createElement('span');
        pile.className='order-ingredient';
        accessory(pile,id+'/goods-'+type);
        pile.append(Object.assign(document.createElement('strong'),{textContent:amount}));
        needs.append(pile);
      }
      picture.append(needs,Object.assign(document.createElement('span'), {className:'order-points',textContent:points+'점'}));
    }
  }
  return node;
}
