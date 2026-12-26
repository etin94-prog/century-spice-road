(()=>{
  const page=document.documentElement,full=document.getElementById('full'),wide=document.getElementById('wide');
  let fallback=false,landscape=false,busy=false;
  const native=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  // An iPhone has no full screen for pages; there the controller offers only the sideways layout.
  page.classList.toggle('no-fullscreen',!(page.requestFullscreen||page.webkitRequestFullscreen));
  function paint(){
    page.classList.toggle('cept-full',fallback||native());
    page.classList.toggle('cept-wide',landscape);
    full.textContent=native()||fallback?'전체화면 종료':'전체화면';
    wide.textContent=landscape?'가로 모드 종료':'가로 모드';
    full.setAttribute('aria-pressed',String(native()||fallback));wide.setAttribute('aria-pressed',String(landscape));
  }
  function unlock(){try{screen.orientation?.unlock?.();}catch{}}
  async function enter(){
    try{const request=page.requestFullscreen||page.webkitRequestFullscreen;if(!request)throw Error();await request.call(page);}
    catch{fallback=true;}
  }
  async function leave(){
    fallback=false;landscape=false;unlock();
    if(native()){const exit=document.exitFullscreen||document.webkitExitFullscreen;try{await exit.call(document);}catch{}}
    paint();
  }
  full.onclick=async()=>{
    if(busy)return;busy=true;
    // Play in full screen is played across: entering it also turns the phone to landscape where the browser lets it.
    try{
      if(native()||fallback)await leave();
      else if(document.body.classList.contains('cept-pad'))await enter();// The controller is held either way up.
      else{await enter();landscape=true;try{await screen.orientation.lock('landscape');}catch{/* Portrait-only browsers use the rotated board layout. */}}
    }finally{busy=false;paint();}
  };
  wide.onclick=async()=>{
    if(busy)return;busy=true;
    try{
      landscape=!landscape;
      if(landscape){
        if(!native()&&!fallback)await enter();
        try{await screen.orientation.lock('landscape');}catch{/* Portrait-only browsers use the rotated board layout. */}
      }else unlock();
    }finally{busy=false;paint();}
  };
  function changed(){if(!native()&&!fallback){landscape=false;unlock();}paint();}
  document.addEventListener('fullscreenchange',changed);document.addEventListener('webkitfullscreenchange',changed);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)leave();});
  paint();
})();