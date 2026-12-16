// Validate standalone builds without relying on a running web server.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const entries=['gamblers','gambonanza','inscryption','landlord','passant','roguehanafuda']
if(process.argv.includes('--with-balatro'))entries.push('balatro')
for(const name of entries){
 const filename=name+'-local.html'
 const html=fs.readFileSync(path.resolve(__dirname,'..',filename),'utf8')
 assert.doesNotMatch(html,/<script[^>]+\bsrc=/i,filename+' requires an external script')
 assert(html.includes('customElements.define(\"rogue-lesson\"')||html.includes("customElements.define('rogue-lesson'"),filename+' missing lesson script')
 assert(html.includes('data-stage="'+name+'"')&&html.includes('window.RogueStage='),filename+' missing effects')
 assert(html.includes('data-game="'+name+'"'),filename+' missing lesson host')
 const map=html.match(/<script type="importmap">([\s\S]*?)<\/script>/)
 const entry=html.match(/<script type="module">([\s\S]*?)<\/script>/)
 assert(map&&entry,filename+' missing embedded modules')
 const {imports}=JSON.parse(map[1])
 const modules=new Map([['entry',entry[1]]])
 for(const [id,url] of Object.entries(imports)){
  assert.match(url,/^data:text\/javascript;base64,/,id)
  modules.set(id,Buffer.from(url.slice(url.indexOf(',')+1),'base64').toString())
 }
 for(const [id,source] of modules){
  // These builds use static imports for game modules. Online-only dynamic imports are excluded.
  for(const [,specifier] of source.matchAll(/(?:\bfrom\s*|^\s*import\s*)['"]([^'"\n]+)['"]/gm)){
   assert(Object.hasOwn(imports,specifier),filename+' / '+id+' missing '+specifier)
  }
 }
 console.log(filename,modules.size,'modules OK')
}
