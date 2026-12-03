// Adds the published version to every local script and style of the Culdcept pages, so a page that was just fetched
// never runs with scripts kept from the version before. Run on the folder about to be published:
//   node qa/stamp-cept.cjs dist <version>
const fs=require('node:fs'),path=require('node:path');
function stamp(html,version){
  const v='?v='+version;
  return html.replace(/((?:src|href)=\\?")(?!https?:|\/\/|data:)([^"'?#]+\.(?:js|css))(\\?")/g,(_,a,file,b)=>a+file+v+b)
    // The battle script is named by the edition: its name ends in a quoted ".js".
    .replace(/'\.js"/g,"'.js"+v+'"');
}
module.exports=stamp;
if(require.main===module){
  const [dir,version]=process.argv.slice(2);
  if(!dir||!/^[\w.-]{4,64}$/.test(version||''))throw Error('usage: stamp-cept.cjs <dir> <version>');
  for(const name of ['cept.html','cept-new.html']){
    const file=path.join(dir,name),before=fs.readFileSync(file,'utf8'),after=stamp(before,version.slice(0,12));
    fs.writeFileSync(file,after);console.log(name+' · '+(after.split('?v='+version.slice(0,12)).length-1)+' stamped');
  }
}
