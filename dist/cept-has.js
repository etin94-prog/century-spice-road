// The style sheets ask "does this element hold that one?" (:has) in about a hundred places. A phone browser
// answers that again for every change anywhere on the table, which made each redraw's layout several times dearer.
// Here each such question becomes a plain class, kept true by one pass over the questions after the page changes,
// so the sheets read the same and the browser only checks classes.
(function(){
  const conditions=[],byKey=new Map(),root=document.documentElement;
  // The text of the group that starts at `open` (an opening parenthesis), and where it ends.
  const group=(text,open)=>{let depth=0;for(let k=open;k<text.length;k++){if(text[k]==='(')depth++;else if(text[k]===')'&&--depth===0)return k;}return -1;};
  const splitTop=text=>{const parts=[];let depth=0,from=0;for(let k=0;k<text.length;k++){const c=text[k];if(c==='('||c==='[')depth++;else if(c===')'||c===']')depth--;else if(c===','&&!depth){parts.push(text.slice(from,k));from=k+1;}}parts.push(text.slice(from));return parts.map(p=>p.trim());};
  // The outermost compound selector the :has at `at` sits in (so a :has inside :not( or :is( belongs to the compound
  // that holds that :not or :is): only combinators and commas outside every parenthesis divide compounds.
  const compoundAround=(sel,at)=>{
    let start=0,depth=0,end=sel.length;
    for(let k=0;k<sel.length;k++){const c=sel[k];
      if(c==='('||c==='[')depth++;else if(c===')'||c===']')depth--;
      else if(!depth&&/[\s>+~,]/.test(c)){if(k<at)start=k+1;else{end=k;break;}}}
    return sel.slice(start,end);
  };
  // The elements that could be the one asked about: the compound's tag, id, classes and attributes, without its
  // pseudo-classes (the rule itself still checks those).
  const candidate=compound=>{let out='',depth=0;for(let k=0;k<compound.length;k++){const c=compound[k];if(c==='['){const e=compound.indexOf(']',k);out+=compound.slice(k,e+1);k=e;continue;}if(c===':'&&!depth)break;out+=c;}return out||'*';};
  const flagFor=(cand,arg)=>{
    const key=cand+'\u0000'+arg;let found=byKey.get(key);
    if(!found){
      const relative=/^[>+~]/.test(arg);if(/^[+~]/.test(arg))return null;
      found={cls:'hz'+conditions.length,cand,query:relative?splitTop(arg).map(a=>':scope'+a).join(','):arg};
      try{document.createDocumentFragment().querySelector(found.query);document.querySelector(cand);}catch{return null;}
      byKey.set(key,found);conditions.push(found);
    }
    return found;
  };
  // A rule's selector with each :has(x) in it replaced by :is(.flag, x:not(*)): the flag decides, and x (which can
  // never match there) keeps the rule as specific as it was.
  const rewrite=sel=>{
    let out=sel,guard=0;
    for(let at=out.indexOf(':has(');at>=0&&guard++<40;at=out.indexOf(':has(')){
      const close=group(out,at+4);if(close<0)return null;
      const arg=out.slice(at+5,close).trim(),flag=flagFor(candidate(compoundAround(out,at)),arg);if(!flag)return null;
      const keep=splitTop(arg).map(a=>a.replace(/^[>+~]\s*/,'')+':not(*)').join(',');
      out=out.slice(0,at)+':is(.'+flag.cls+','+keep+')'+out.slice(close+1);
    }
    return out;
  };
  let changed=0;
  const walk=rules=>{for(const rule of rules){
    if(rule.cssRules&&!rule.selectorText){walk(rule.cssRules);continue;}
    const sel=rule.selectorText;if(!sel||!sel.includes(':has('))continue;
    const next=rewrite(sel);if(!next)continue;
    rule.selectorText=next;if(!rule.selectorText.includes(':has('))changed++;
  }};
  for(const sheet of document.styleSheets){let rules;try{rules=sheet.cssRules;}catch{continue;}walk(rules);}
  if(!conditions.length)return;
  // What each question mentions (classes, ids, attributes, tags): a change that touches none of these cannot change
  // its answer, so it is not asked again.
  for(const c of conditions){
    const text=c.cand+' '+c.query;c.tokens=new Set();
    for(const m of text.matchAll(/\.([\w-]+)|#([\w-]+)|\[([\w-]+)/g))c.tokens.add(m[1]?'.'+m[1]:m[2]?'#'+m[2]:'['+m[3]);
    for(const m of text.matchAll(/(?:^|[\s>+~,(])([a-z][\w-]*)/g))c.tokens.add(m[1]);
  }
  const update=only=>{
    const found=new Map();
    for(const c of conditions){
      if(only){let touched=false;for(const t of c.tokens)if(only.has(t)){touched=true;break;}if(!touched)continue;}
      const held=new Set();
      if(!found.has(c.cand))found.set(c.cand,document.querySelectorAll(c.cand));
      for(const el of found.get(c.cand)){let yes=false;try{yes=!!el.querySelector(c.query);}catch{}if(yes)held.add(el);if(el.classList.contains(c.cls)!==yes)el.classList.toggle(c.cls,yes);}
      // Only the elements flagged last time can have lost the flag: asking the page for every bearer of each class
      // would walk the whole page once a question. (A stray flag on an element that is no candidate matches no rule.)
      for(const el of c.held||[])if(!held.has(el))el.classList.remove(c.cls);
      c.held=held;
    }
  };
  // The classes, ids, attributes and tags a batch of changes touched; the flags' own classes do not count.
  let touched=new Set(),everything=false;
  const ours=/^hz\d+$/;
  const note=el=>{if(el.id)touched.add('#'+el.id);for(const c of el.classList)if(!ours.test(c))touched.add('.'+c);touched.add(el.localName);};
  const collect=records=>{
    const before=touched.size||everything;
    for(const r of records){
      if(r.type==='attributes'){
        if(r.attributeName!=='class'){touched.add('['+r.attributeName);note(r.target);continue;}
        const old=new Set((r.oldValue||'').split(/\s+/).filter(c=>c&&!ours.test(c))),now=new Set([...r.target.classList].filter(c=>!ours.test(c)));
        for(const c of old)if(!now.has(c))touched.add('.'+c);
        for(const c of now)if(!old.has(c))touched.add('.'+c);
        continue;
      }
      note(r.target);
      for(const n of [...r.addedNodes,...r.removedNodes]){
        if(n.nodeType!==1)continue;note(n);
        const inside=n.getElementsByTagName('*');if(inside.length>600){everything=true;continue;}
        for(const el of inside)note(el);
      }
    }
    return (touched.size||everything)&&!before;
  };
  const flush=()=>{const only=everything?null:touched;touched=new Set();everything=false;if(only&&!only.size)return;update(only);};
  // Changes are only noted; the flags are brought up to date once before the next frame is drawn, however many
  // changes a redraw makes.
  let frame=0;
  const watch=new MutationObserver(records=>{collect(records);if((touched.size||everything)&&!frame)frame=requestAnimationFrame(()=>{frame=0;flush();});});
  watch.observe(root,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','hidden','open','aria-expanded','data-edition-board']});
  update();
  // Code that measures right after changing the page brings the flags up to date first.
  window.syncHasFlags=()=>{collect(watch.takeRecords());if(touched.size||everything)flush();};
  window.hasFlags={conditions,rewritten:changed,update:()=>update()};
})();
