'use strict';
// One game speed for every table. It stretches the presentation (shuffles, deals, flips, moves)
// and the pause before an AI acts; the rules and anything you do yourself are untouched.
// The choice is kept in localStorage under game-options-v1, so the account (account-sync.js)
// carries it to every game and device like any other setting.
// 1 is the pace the tables were built with; the default is twice as slow.
const GameSpeed=(()=>{
  const KEY='game-options-v1';
  const choices=[[.5,'빠르게'],[1,'기존 속도'],[1.5,'1.5배 느리게'],[2,'2배 느리게 · 기본'],[3,'3배 느리게'],[4,'4배 느리게']];
  // Automated browsers (the QA suite) keep the built pace unless a test sets one.
  const fallback=typeof navigator!=='undefined'&&navigator.webdriver?1:2;
  const valid=v=>choices.some(([c])=>c===v);
  const selects=new Set(),listeners=new Set();
  let factor=fallback;
  function read(){
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(KEY))||{};}catch{}
    return valid(saved.speed)?saved.speed:fallback;
  }
  function apply(next){
    const changed=next!==factor;
    factor=next;
    if(typeof document!=='undefined')document.documentElement.style.setProperty('--game-speed',String(factor));
    for(const select of selects)select.value=String(factor);
    if(changed)for(const f of listeners)try{f(factor);}catch{}
  }
  function set(value){
    const next=Number(value);
    if(!valid(next))return;
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(KEY))||{};}catch{}
    try{localStorage.setItem(KEY,JSON.stringify({...saved,speed:next}));}catch{}
    apply(next);
  }
  // A labelled <select>, kept in step with every other copy on the page.
  function mount(parent,{label='게임 속도',note='카드 섞기·나눠주기·말 이동·AI 차례가 모든 게임에서 이 속도로 진행됩니다.',before=null}={}){
    if(!parent)return null;
    parent.classList.add('has-game-speed');
    if(!document.getElementById('gameSpeedStyle'))document.head.append(Object.assign(document.createElement('style'),{id:'gameSpeedStyle',
      textContent:'.game-speed-option{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px 10px}.game-speed-option select{min-height:44px;flex:1 1 150px;max-width:100%;font:inherit;font-size:15px;border-radius:8px;padding:4px 8px}.game-speed-option small{flex-basis:100%;font-size:12px;opacity:.82}'}));
    const box=document.createElement('label');
    box.className='game-speed-option';
    const select=document.createElement('select');
    select.name='gameSpeed';
    for(const [value,text] of choices)select.append(new Option(text,String(value)));
    select.value=String(factor);
    select.onchange=()=>set(select.value);
    selects.add(select);
    box.append(label+' ',select);
    if(note){const small=document.createElement('small');small.textContent=note;box.append(small);}
    if(before&&before.parentNode===parent)parent.insertBefore(box,before);else parent.append(box);
    return box;
  }
  // Every table's own settings carry the option too: the sound window of the card and world
  // tables, and the 옵션 box of blackjack and hold'em (that one is drawn when its dialog opens).
  function autoMount(){
    const sound=document.getElementById('cardAudioDialog');
    if(sound&&!sound.classList.contains('has-game-speed'))
      mount(sound,{before:sound.querySelector('.card-audio-actions')||sound.querySelector('p'),note:'모든 게임에 함께 적용되고 아이디에 저장됩니다.'});
    for(const box of document.querySelectorAll('fieldset.tableOptions:not(.has-game-speed)'))
      mount(box,{note:'섞기·나눠주기와 딜러·AI 차례 속도 · 모든 게임 공통'});
  }
  if(typeof document!=='undefined'&&typeof MutationObserver!=='undefined'){
    const start=()=>{
      autoMount();
      let queued=false;
      new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;autoMount();});})
        .observe(document.body,{childList:true,subtree:true});
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  }
  apply(read());
  if(typeof addEventListener==='function'){
    addEventListener('storage',e=>{if(e.key===KEY||e.key===null)apply(read());});
    // The account brought the setting down from another device.
    addEventListener('accountsync',()=>apply(read()));
  }
  return {
    key:KEY,choices,
    get factor(){return factor;},
    ms:n=>(Number(n)||0)*factor,
    set,mount,
    onChange:f=>listeners.add(f),
  };
})();
if(typeof window!=='undefined')window.GameSpeed=GameSpeed;
