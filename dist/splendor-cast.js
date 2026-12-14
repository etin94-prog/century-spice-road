"use strict";

const SplendorCast=(()=>{
  const cast={
    woodland:[
      ["치이카와",[300,301,0]],["하치와레",[302,303,1]],["우사기",[304,305,2]],
      ["모몽가",[306,307,3]],["랏코",[308,309,4]],["쿠리만쥬",[310,311,6]],["시사",[312,313,5]],
      ["고서점",[314,315,221]],["시마지로",[316,317,222]],["아노코",[318,319]],
      ["데카츠요",[320,321]],["세이렌",[322,323]],
    ],
    ember:[
      ["탄지로",[100,116,164],"히노카미 카구라"],["기유",[101,125,149],"물의 호흡"],
      ["시노부",[102,126,150],"벌레의 호흡"],["렌고쿠",[103,119,143],"화염의 호흡"],
      ["젠이츠",[104,128,152],"번개의 호흡"],["카나에",[105,129,153],"꽃의 호흡"],
      ["이노스케",[106,130,154],"짐승의 호흡"],["무이치로",[107,131,155],"안개의 호흡"],
      ["네즈코",[108,132,156]],["오바나이",[109,133,157],"뱀의 호흡"],
      ["미츠리",[110,134,158],"사랑의 호흡"],["텐겐",[111,135,159],"소리의 호흡"],
      ["교메이",[112,136,160],"바위의 호흡"],["겐야",[113,137,161]],
      ["사비토",[114,138,162]],["사네미",[115,139,187],"바람의 호흡"],
    ],
    occult:[
      ["이타도리 유지",[111,133,177],"흑섬"],["고죠 사토루",[112,134,178],"허식 「자」"],
      ["쿠기사키 노바라",[113,135,157],"추령주법"],["후시구로 메구미",[114,136,158],"십종영법술"],
      ["젠인 마키",[115,137,181]],["옷코츠 유타",[116,138,182]],
      ["나나미 켄토",[0],"십획주법"],["판다",[118,140,184]],
      ["쵸소",[119,141,163],"적혈조술"],["토도 아오이",[120,142,186],"불의유희"],
      ["이누마키 토게",[121,143,165],"주언"],["요시노 준페이",[3,223]],
    ],
  };

  // Some still poses have no clean animation. Every listed motion has one character per frame.
  const motions={
    woodland:new Set(Array.from({length:24},(_,i)=>300+i)),
    ember:new Set([100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,119,126,130,143,149,150,152,153,154,155,156,157,158,159,160,161,162,164,187,340,341]),
    occult:new Set([111,112,113,114,115,116,118,119,120,121,133,134,135,136,137,138,140,141,142,143,157,158,163,165,177,178,181,182,184,186,340,341]),
  };
  const wardrobe={
    300:"번개 장난",301:"분홍 삼지창",302:"기타 연주",303:"너구리 의상",304:"선글라스",305:"불꽃 지팡이",
    306:"전기톱",307:"노란 사탕",308:"검술",309:"디저트 도약",310:"밤 꼬치",311:"술잔",312:"꽃무늬 춤",
    313:"요리",314:"두루마리",315:"집게 의상",316:"씨름",317:"숟가락",318:"꼬리 공격",319:"앞발 공격",
    320:"불꽃",321:"혀 공격",322:"정면 공격",323:"노래와 덩굴",
  };
  const aura={
    "히노카미 카구라":"#fb5930","물의 호흡":"#60caff","번개의 호흡":"#ffcf6a","화염의 호흡":"#ff883d",
    "흑섬":"#f35265","허식 「자」":"#b387ff","적혈조술":"#e14d79","추령주법":"#86dcf0",
  };
  const finishingCuts={"히노카미 카구라":340,"번개의 호흡":341,"흑섬":340,"허식 「자」":341};
  function hash(input){
    let value=2166136261;
    for(const char of input)value=Math.imul(value^char.charCodeAt(0),16777619);
    return value>>>0;
  }

  function create(theme){
    const groups=cast[theme];
    if(!groups)return null;
    const slots=new Map(),assigned=new Map();
    let seed="splendor";
    groups.forEach(([name,looks,move],actor)=>looks.forEach(slot=>{
      const motion=finishingCuts[move]??(motions[theme].has(slot)?slot:looks.find(look=>motions[theme].has(look)));
      slots.set(slot,{actor,name,move,slot,motion,
        caption:theme==="woodland"?[name,wardrobe[slot]].filter(Boolean).join(" · "):name,
        aura:aura[move]});
    }));

    const rank=(key,option)=>hash(seed+"|"+key+"|"+option);
    const pick=(key,actor,seen=new Set())=>groups[actor][1].slice().sort((a,b)=>
      Number(seen.has(a))-Number(seen.has(b))||rank(key,a)-rank(key,b))[0];
    function look(key){
      const actor=rank(key,"fallback")%groups.length;
      return slots.get(assigned.get(key)??pick(key,actor));
    }
    function plan(keys){
      const visible=new Set(keys);
      const loads=groups.map(()=>0),used=new Set(),unseated=[];
      const cap=Math.ceil(visible.size/groups.length);
      let unrepresented=Math.min(visible.size,groups.length);
      let kept=0,changed=false;
      for(const key of visible){
        const previous=slots.get(assigned.get(key));
        if(!previous||used.has(previous.slot)||loads[previous.actor]>=cap||
          (loads[previous.actor]&&kept+unrepresented>=visible.size)){
          unseated.push(key);
          continue;
        }
        if(!loads[previous.actor])unrepresented--;
        loads[previous.actor]++;kept++;used.add(previous.slot);
      }
      for(const key of unseated){
        // When the roster is smaller than the market, spread repeats across rows.
        const row=keys.slice(Math.floor(keys.indexOf(key)/4)*4,Math.floor(keys.indexOf(key)/4)*4+4);
        const nearby=new Set(row.filter(k=>k!==key&&used.has(assigned.get(k))).map(k=>slots.get(assigned.get(k)).actor));
        const free=actor=>groups[actor][1].some(slot=>!used.has(slot));
        const actors=groups.map((_,actor)=>actor).sort((a,b)=>
          Number(free(b))-Number(free(a))||loads[a]-loads[b]||Number(nearby.has(a))-Number(nearby.has(b))||rank(key,a)-rank(key,b));
        const actor=actors[0],slot=pick(key,actor,used);
        if(assigned.get(key)!==slot)changed=true;
        assigned.set(key,slot);loads[actor]++;used.add(slot);
      }
      return changed;
    }
    function reset(salt,entries=[]){
      seed=String(salt);assigned.clear();
      for(const [key,slot] of entries)if(typeof key==="string"&&slots.has(slot))assigned.set(key,slot);
    }
    return {plan,look,reset,snapshot:()=>Array.from(assigned),
      hasActor:actor=>Number.isInteger(actor)&&actor>=0&&actor<groups.length};
  }
  function hasMotion(theme,slot){return motions[theme]?.has(slot)===true;}
  // Change container timing without decoding or recompressing the artwork.
  function slowClip(buffer){
    const bytes=new DataView(buffer);
    if(bytes.byteLength<12||bytes.getUint32(0)!==0x52494646||bytes.getUint32(8)!==0x57454250)return null;
    const frames=[];
    let loop,total=0;
    for(let offset=12;offset+8<=bytes.byteLength;){
      const type=bytes.getUint32(offset),size=bytes.getUint32(offset+4,true),data=offset+8;
      if(data+size>bytes.byteLength)return null;
      if(type===0x414e494d&&size>=6)loop=data+4; // ANIM
      if(type===0x414e4d46&&size>=16){ // ANMF
        const time=data+12;
        const ms=Math.max(1,bytes.getUint16(time,true)+bytes.getUint8(time+2)*65536);
        frames.push({time,ms});total+=ms;
      }
      offset=data+size+(size%2);
    }
    if(loop===undefined||frames.length<2)return null;
    bytes.setUint16(loop,1,true);
    const stretch=Math.max(1.25,2000/total);
    let duration=0;
    for(const {time,ms} of frames){
      const held=Math.min(0xffffff,Math.max(105,Math.round(ms*stretch)));
      bytes.setUint16(time,held&0xffff,true);
      bytes.setUint8(time+2,held>>>16);
      duration+=held;
    }
    return {duration,clip:new Blob([buffer],{type:"image/webp"})};
  }
  return {create,hasMotion,slowClip};
})();
if(typeof module!=="undefined")module.exports=SplendorCast;
