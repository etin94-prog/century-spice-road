const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const out=process.env.MEDIA_REPORT?path.resolve(process.env.MEDIA_REPORT):path.resolve(__dirname,'../../reports/quality');
const games=require(path.join(out,'catalog.json')),data={};
for(const [key] of games){
 if(process.env.ONLY && !new RegExp(process.env.ONLY).test(key))continue;
 const staged=path.join(out,key+'.mp4');
 const file=process.env.STAGED_CLIPS && fs.existsSync(staged)?staged:path.resolve(__dirname,'../dist/art/tutorial-'+key+'.mp4');
 const pixels=execFileSync('ffmpeg',['-v','error','-threads','1','-i',file,'-filter_threads','1','-vf','fps=4,scale=96:208,format=gray','-f','rawvideo','-'],{windowsHide:true,maxBuffer:1200000});
 const stride=96*208;
 if(pixels.length!==stride*32)throw Error(key);
 let still=0,longest=0,changes=0;
 for(let f=1;f<32;f++){
   let n=0;
   for(let i=96*35;i<96*195;i++){
     if(Math.abs(pixels[f*stride+i]-pixels[(f-1)*stride+i])>22)n++;
   }
   if(n>76){changes++;still=0}else longest=Math.max(longest,++still);
 }
 data[key]={changes,still:longest/4};
}
fs.writeFileSync(path.join(out,process.env.ONLY?'motion-subset.json':'motion.json'),JSON.stringify(data));
console.log('Decoded',Object.keys(data).length);
