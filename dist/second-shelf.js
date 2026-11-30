import {catalog,groups} from './second-catalog.js';
import {newGame,faces,isCard,cardScene} from './second-engine.js';
const section=document.querySelector('#second'), container=section.querySelector('nav'), input=section.querySelector('input'), filter=section.querySelector('select');
['전체',...groups].forEach(g=>filter.add(new Option(g,g)));
function miniature(game){
 const s=newGame(game.id), preview=document.createElement('div');preview.className='second-preview genre'+groups.indexOf(game.group);
 const cards=isCard(s.id),values=cards?cardScene(s).map(x=>({text:x.value})):faces(s);
 if(!values.length){const icons={15:'● ● ●',16:'◆ ◆ ◆',17:'● ◆ ●',38:'3L　5L',39:'♟　⇄　♟',44:'2　4　1'};preview.textContent=icons[s.id]||'◆　◇';return preview;}
 const plate=document.createElement('div');plate.className=cards?'folio':'model';plate.style.setProperty('--n',cards?values.length:s.n||3);
 values.forEach((v,i)=>{const cell=document.createElement('i');cell.textContent=v.text||'';cell.className=v.cls||'';if(!cell.textContent&&!cards&&game.id>=21&&game.id<=29&&i%5===0)cell.textContent=i%2?'●':'◆';plate.append(cell);});preview.append(plate);return preview;
}
for(const g of catalog){const a=document.createElement('a');a.href='second.html?game='+g.id;a.dataset.group=g.group;a.dataset.search=g.id+' '+g.name;a.append(miniature(g));const box=document.createElement('div'),name=document.createElement('h2'),group=document.createElement('small');name.textContent=String(g.id).padStart(2,'0')+' · '+g.name;group.textContent=g.group;box.append(group,name);a.append(box);container.append(a);}
function apply(){let count=0;for(const a of container.children){a.hidden=!a.dataset.search.includes(input.value.trim())||filter.value!=='전체'&&a.dataset.group!==filter.value;if(!a.hidden)count++;}section.querySelector('output').textContent=count+'종';}
input.oninput=filter.onchange=apply;apply();