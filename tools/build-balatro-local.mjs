// Build a portable HTML entry point without a server or third-party bundler.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url))
const uri=(type,data)=>'data:'+type+';base64,'+Buffer.from(data).toString('base64')
const images=text=>text.replace(/balatro-[a-z0-9]+\.webp/g,file=>uri('image/webp',read(file)))
const modules=['data','progress','score','engine','fx','save','art','rng','pools'].map(k=>'balatro-'+k+'.mjs')
const inline=file=>read(file).toString().replace(/from '\.\/(balatro-[a-z]+\.mjs)(?:\?v=[\w-]+)?'/g,"from '$1'")
const imports=Object.fromEntries(modules.map(file=>[file,uri('text/javascript',inline(file))]))
const html=images(read('balatro.html').toString().replace(/<link rel="stylesheet" href="balatro\.css[^"]*">/,()=>'<style>'+read('balatro.css')+'</style>'))
 .replace(/<script src="wallet\.js[^"]*"><\/script>/,'')
 .replace(/<script src="account-sync\.js[^>]*><\/script>/,'')
 .replace(/<script type="module" src="balatro\.mjs[^"]*"><\/script>/,()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+inline('balatro.mjs')+'</script>')
writeFileSync(resolve(process.argv[2]||'balatro-local.html'),html)
