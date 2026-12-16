// Run on the final Pages tree so hashes include last-minute build stamps.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||'dist'),map={};
function walk(rel){
 for(const ent of fs.readdirSync(path.join(root,rel),{withFileTypes:true})){
   const f=rel?rel+'/'+ent.name:ent.name;
   if(ent.isDirectory()){if(rel)walk(f);continue}
   if(!ent.isFile()||!(/^(?:salon|table-|ww-|world-table|second|vegas|card-|lesson|game-|editions|chamber-)[\w.-]*\.(?:css|m?js)$/.test(f)||/^art\/.+\.(?:woff2|webp|png|svg|jpg)$/.test(f)))continue;
   if(f==='table-cache.js')continue;
   map[f]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
 }
}
function stamp(html,hashes){
 return html.replace(/((?:src|href)=")([\w.-]+\.(?:m?js|css))(?:\?([^"]*))?"/g,(full,start,file,q='')=>{
   if(!hashes[file])return full;
   const params=new URLSearchParams(q);
   params.set('tv',hashes[file].slice(0,16));
   return start+file+'?'+params+'"'
 })
}
module.exports={stamp};
if(require.main===module){
for(const dir of ['','art/table-mill','art/components/salon','art/salon','art/table-themes','art/editions','art/worldwide']){
 if(fs.existsSync(path.join(root,dir)))walk(dir);
}
fs.writeFileSync(path.join(root,'table-assets.json'),JSON.stringify(map));
console.log('Table assets',Object.keys(map).length);
if(process.argv.includes('--stamp')){
 for(const name of ['world-table','second','second-piano','salon','vegas']){
  const f=path.join(root,name+'.html');
  fs.writeFileSync(f,stamp(fs.readFileSync(f,'utf8'),map))
 }
}
}
