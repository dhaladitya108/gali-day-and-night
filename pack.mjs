import {readFileSync as read,writeFileSync} from 'node:fs'
process.chdir(import.meta.dirname)
const files=['three.core.min','three.module.min','geometry','vehicles','architecture','street','props','detail','city','audio','views','walk','charts','shaders','dust','renderer','main']
const sources=files.map(n=>[n,read(n+'.js','utf8')])
const assets=Object.fromEntries(['surface.bin','direction.bin','detail.png','occlusion.bin','pavement.bin','contacts.bin','irradiance.bin','wall.png','ground.png'].map(n=>[n,'data:'+(n.endsWith('png')?'image/png':'application/octet-stream')+';base64,'+read(n).toString('base64')]))
let script=`<!-- ${read('THREE-LICENSE.txt','utf8')} -->
<script type="module">
const sources=${JSON.stringify(sources).replace(/<\//g,'<\\/')};
const assets=${JSON.stringify(assets)};
const map={};
for(let [name,src] of sources){
 for(let [key,url] of Object.entries(map))src=src.replaceAll('./'+key+'.js',url);
 if(name==='renderer')for(let [key,url] of Object.entries(assets))src=src.replaceAll(key,url);
 map[name]=URL.createObjectURL(new Blob([src],{type:"text/javascript"}))
}
await import(map.main)
</script>`
writeFileSync('../Gali.html',read('index.html','utf8').replace(/<script.*<\/script>/,()=>script))
