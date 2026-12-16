import {mkdirSync,readFileSync as read,writeFileSync} from 'node:fs'
import {dirname, posix} from 'node:path'

process.chdir(dirname(import.meta.dirname))

// List dependencies before the modules that import them.
const files = [
  'vendor/three/three.core.min.js',
  'vendor/three/three.module.min.js',
  'src/scene/geometry.js',
  'src/scene/vehicles.js',
  'src/scene/architecture.js',
  'src/scene/street.js',
  'src/scene/props.js',
  'src/scene/detail.js',
  'src/scene/city.js',
  'src/player/audio.js',
  'src/player/views.js',
  'src/player/walk.js',
  'src/render/charts.js',
  'src/render/shaders.js',
  'src/render/dust.js',
  'src/render/renderer.js',
  'src/main.js',
]
const sources = files.map(file => {
  const source = read(file, 'utf8').replace(/\bfrom(\s*)(['"])(\.\.?\/[^'"]+)\2/g,
    (_, spacing, quote, specifier) => {
      const dependency = posix.join(posix.dirname(file), specifier)
      return `from${spacing}${quote}${dependency}${quote}`
    })
  return [file, source]
})
const assetFiles = [
  'assets/lighting/surface.bin',
  'assets/lighting/direction.bin',
  'assets/lighting/occlusion.bin',
  'assets/lighting/pavement.bin',
  'assets/lighting/contacts.bin',
  'assets/lighting/irradiance.bin',
  'assets/textures/detail.png',
  'assets/textures/wall.png',
  'assets/textures/ground.png',
]
const assets = Object.fromEntries(assetFiles.map(file => {
  const mimeType = file.endsWith('.png') ? 'image/png' : 'application/octet-stream'
  return [file, `data:${mimeType};base64,${read(file).toString('base64')}`]
}))
let script=`<!-- ${read('vendor/three/THREE-LICENSE.txt','utf8')} -->
<script type="module">
const sources=${JSON.stringify(sources).replace(/<\//g,'<\\/')};
const assets=${JSON.stringify(assets)};
const map={};
for(let [name,src] of sources){
 for(let [key,url] of Object.entries(map))src=src.replaceAll(key,url);
 if(name==='src/render/renderer.js')for(let [key,url] of Object.entries(assets))src=src.replaceAll(key,url);
 map[name]=URL.createObjectURL(new Blob([src],{type:"text/javascript"}))
}
await import(map['src/main.js'])
</script>`
mkdirSync('dist', {recursive:true})
writeFileSync('dist/Gali.html',read('index.html','utf8').replace(/<link rel="preload"[^>]*>\n/g,'').replace(/<script.*<\/script>/,()=>script))

// Keep the comparison usable offline with the same one-way route as the site.
const story=read('making-of/index.html','utf8')
 .replace('href="../"', 'href="Gali.html"')
 .replace('<link rel="stylesheet" href="story.css">',()=>'<style>'+read('making-of/story.css','utf8')+'</style>')
 .replace('<script src="story.js"></script>',()=>'<script>'+read('making-of/story.js','utf8')+'</script>')
 .replace(/src="([a-z-]+\.webp)"/g,(_,file)=>'src="data:image/webp;base64,'+read('making-of/'+file).toString('base64')+'"')
writeFileSync('dist/Making of Gali.html',story)
