import {catalog,groups} from './second-catalog.js?v=ladder-1';
const section=document.querySelector('#second'), shelf=section.querySelector('nav');
const input=section.querySelector('input'), filter=section.querySelector('select');
for(const g of ['전체',...groups])filter.add(new Option(g,g));
for(const game of catalog){
  const link=document.createElement('a'), cover=document.createElement('img');
  link.href='second.html?game='+game.id;
  link.dataset.group=game.group;
  link.dataset.search=String(game.id).padStart(2,'0')+' '+game.name;
  cover.src='art/second/game-'+game.id+'.webp';
  cover.alt='';cover.loading='lazy';cover.decoding='async';cover.width=256;cover.height=192;
  const info=document.createElement('div'), genre=document.createElement('small'), title=document.createElement('h2'), mode=document.createElement('span');
  title.textContent=String(game.id).padStart(2,'0')+' · '+game.name;
  genre.textContent=game.group;mode.textContent=game.id>=33?'솔로':'AI 대전';
  mode.className='play-kind';info.append(genre,title,mode);link.append(cover,info);shelf.append(link);
}
function apply(){
  let count=0;
  for(const link of shelf.children){
    link.hidden=!link.dataset.search.includes(input.value.trim())||(filter.value!=='전체'&&link.dataset.group!==filter.value);
    if(!link.hidden)count++;
  }
  section.querySelector('output').textContent=count+'종';
}
input.oninput=filter.onchange=apply;apply();