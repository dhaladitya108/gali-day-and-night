// Assemble the static production site without the offline or test builds.
import {cpSync,mkdirSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'

process.chdir(dirname(import.meta.dirname))
const out='dist/web'
mkdirSync(out,{recursive:true})
for(const file of ['assets','src','vendor','making-of','favicon.ico','favicon.svg']){
 cpSync(file,out+'/'+file,{recursive:true})
}
let raw=0,packed=0
for(const dir of ['assets/lighting','assets/models']){
 for(const file of readdirSync(dir).filter(f=>f.endsWith('.bin'))){
  const url=dir+'/'+file
  const data=readFileSync(url),compressed=gzipSync(data,{level:9})
  assert(gunzipSync(compressed).equals(data),url)
  writeFileSync(out+'/'+url+'.gz',compressed)
  raw+=data.length
  packed+=compressed.length
 }
}
// Only preload a format the browser can consume. Leave the source HTML
// and the offline builds independent of generated gzip files.
const source=readFileSync('index.html','utf8')
const pattern=/<link rel="preload" href="([^"]+\.bin)" as="fetch" crossorigin>\n/g
const urls=Array.from(source.matchAll(pattern),match=>match[1])
const preload=`<script>
for(const url of ${JSON.stringify(urls)}){
 const link=document.createElement('link')
 link.rel='preload';link.as='fetch';link.crossOrigin='anonymous'
 link.href=typeof DecompressionStream==='function'?url+'.gz':url
 document.head.append(link)
}
</script>`
const html=source.replace(pattern,'')
 .replace('<html lang="en">','<html lang="en" data-gzip>')
 .replace('</title>','</title>\n'+preload)
writeFileSync(out+'/index.html',html)
console.log('Verified binary assets:',raw,'bytes ->',packed,'bytes')
