const fs=require('node:fs'),path=require('node:path')
module.exports=function inlineStage(id){
 const read=file=>fs.readFileSync(path.join(__dirname,'../dist',file))
 const hasRivals=['gamblers','gambonanza'].includes(id)
 return String(read('rogue-stage.js')).replace(/'(guardian-|vista-|folio-|rivals-)'\+id\+'\.webp'/g,(_,prefix)=>
  prefix==='rivals-'&&!hasRivals?"''":JSON.stringify('data:image/webp;base64,'+read(prefix+id+'.webp').toString('base64')))
}
