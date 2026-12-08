const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.join(__dirname,'../dist');
const host=process.env.QA_HTTP_HOST||'127.0.0.1';
const accessKey=process.env.BOARD_PREVIEW_KEY;
if(host!=='127.0.0.1'&&!/^[0-9a-f]{32}$/.test(accessKey||'')){
  throw new Error('A private preview key is required for LAN access.');
}
const types={wasm:'application/wasm',mjs:'text/javascript',js:'text/javascript',css:'text/css',html:'text/html; charset=utf-8',json:'application/json',txt:'text/plain; charset=utf-8',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',mp3:'audio/mpeg',mp4:'video/mp4'};
http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(accessKey){
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    if(url.pathname==='/'&&url.searchParams.get('access')===accessKey){
      res.writeHead(303,{'Set-Cookie':'board_preview='+accessKey+'; Path=/; HttpOnly; SameSite=Strict',Location:'/'});
      res.end();return;
    }
    if(!req.headers.cookie?.split(/;\s*/).includes('board_preview='+accessKey)){
      res.writeHead(403,{'Content-Type':'text/plain; charset=utf-8'}).end('개인용 초대 링크로 접속하세요.');
      return;
    }
  }
  const file=url.pathname.slice(1)||'index.html';
  if(!/^rh-hwatu-korean[/][0-9]{1,2}[.]webp$/.test(file) && !/^(?:(?:(?:art\/(?:[\w-]+\/)*|audio\/(?:private-themes\/)?))?[\w-][\w.-]*|vendor\/gnugo\/gnugo\.(?:mjs|wasm)|vendor\/stockfish\/stockfish-19-lite-single\.(?:js|wasm)|battle-scripts\/cept-(?:edition-battle-router|battle-script-(?:saturn|ps1|dc|ps2|saga|2012|revolt|begins))\.js)$/.test(file)){res.writeHead(404).end();return;}
  fs.readFile(path.join(root,file),(err,data)=>{
    if(err){res.writeHead(404).end();return;}
    const type=types[file.split('.').at(-1)]||'application/octet-stream';
    const headers={'Content-Type':type,'Content-Length':data.length};
    if(type==='audio/mpeg'){
      headers['Accept-Ranges']='bytes';
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if(range){
        const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;
        if(start>end){res.writeHead(416,{'Content-Range':`bytes */${data.length}`}).end();return;}
        headers['Content-Range']=`bytes ${start}-${end}/${data.length}`;
        headers['Content-Length']=end-start+1;
        res.writeHead(206,headers).end(data.subarray(start,end+1));
        return;
      }
    }
    res.writeHead(200,headers).end(data);
  });
}).listen(Number(process.env.QA_HTTP_PORT||8088),host);
