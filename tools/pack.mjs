import {mkdirSync,readFileSync as read,writeFileSync} from 'node:fs'
import {dirname, posix} from 'node:path'

process.chdir(dirname(import.meta.dirname))

const testing=process.argv.includes('--test')
const entry=testing?'tools/test-lane.mjs':'src/main.js'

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
  'src/scene/ends.js',
  'src/scene/city.js',
  'src/player/audio.js',
  'src/game/loop.js',
  'src/game/picker.js',
  'src/game/run.js',
  'src/game/time.js',
  'src/game/models.js',
  'src/game/ghost.js',
  'src/game/anomalies/dog.js',
  'src/game/anomalies/passage.js',
  'src/game/anomalies/people.js',
  'src/game/anomalies/pump.js',
  'src/game/anomalies/shops.js',
  'src/game/anomalies/sound.js',
  'src/game/anomalies/steps.js',
  'src/game/anomalies/threats.js',
  'src/game/anomalies/index.js',
  'src/ui/screens.js',
  'src/player/views.js',
  'src/player/walk.js',
  'src/render/charts.js',
  'src/render/shaders.js',
  'src/render/dust.js',
  'src/render/renderer.js',
  'src/ui/home.js',
  ...(testing?['tools/test-views.mjs']:[]),
  entry,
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
  'assets/audio/bucket.mp3',
  'assets/audio/mum.mp3',
  'assets/audio/apparition.mp3',
  'assets/models/dog.bin',
  'assets/models/arjun.bin',
  'assets/models/carlos.bin',
  'assets/models/priya.bin',
  'assets/models/actors.webp',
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
  const mimeType = file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : file.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream'
  return [file, `data:${mimeType};base64,${read(file).toString('base64')}`]
}))
let script=`<!-- ${read('assets/models/README.md','utf8')} -->
<!-- ${read('assets/audio/README.md','utf8')} -->
<!-- ${read('assets/fonts/OFL.txt','utf8')} -->
<!-- ${read('assets/fonts/FRAUNCES-OFL.txt','utf8')} -->
<!-- ${read('vendor/three/THREE-LICENSE.txt','utf8')} -->
<script type="module">
const sources=${JSON.stringify(sources).replace(/<\//g,'<\\/')};
const assets=${JSON.stringify(assets)};
const map={};
for(let [name,src] of sources){
 for(let [key,url] of Object.entries(map))src=src.replaceAll(key,url);
 if(name==='src/render/renderer.js'||name==='src/player/audio.js')for(let [key,url] of Object.entries(assets))src=src.replaceAll(key,url);
 map[name]=URL.createObjectURL(new Blob([src],{type:"text/javascript"}))
}
await import(map['${entry}'])
</script>`
mkdirSync('dist', {recursive:true})
function page(file){
 return read(file,'utf8')
  .replace(/<link rel="icon" href="[^"]+\.ico".*\n/,'')
  .replace(/href="(?:\.\.\/)?favicon\.svg"/,'href="data:image/svg+xml;base64,'+read('favicon.svg').toString('base64')+'"')
}
const template=page('index.html')
const html=(testing?template.replace(/<main id="screen"[\s\S]*?<script type="module"/,()=>read('tools/test-lane.html','utf8')+'<script type="module"').replace('<title>Gali No. 6','<title>Gali No. 6 · Test lane'):template)
 .replace('<link rel="stylesheet" href="src/ui/home.css">',()=>'<style>'+read('src/ui/home.css','utf8')+'</style>')
 .replace('assets/fonts/noto.ttf','data:font/ttf;base64,'+read('assets/fonts/noto.ttf').toString('base64'))
 .replace('assets/fonts/fraunces.woff2','data:font/woff2;base64,'+read('assets/fonts/fraunces.woff2').toString('base64'))
 .replace('assets/fonts/fraunces-italic.woff2','data:font/woff2;base64,'+read('assets/fonts/fraunces-italic.woff2').toString('base64'))
 .replace(/<link rel="preload"[^>]*>\n/g,'')
 .replace(/<script.*<\/script>/,()=>script)
if(testing){
 writeFileSync('dist/Gali-Test.html',html)
 process.exit(0)
}
writeFileSync('dist/Gali.html',html)

// Keep the comparison usable offline with the same one-way route as the site.
const story=page('making-of/index.html')
 .replace('href="../"', 'href="Gali.html"')
 .replace('<link rel="stylesheet" href="story.css">',()=>'<style>'+read('making-of/story.css','utf8')+'</style>')
 .replace('<script src="story.js"></script>',()=>'<script>'+read('making-of/story.js','utf8')+'</script>')
 .replace(/src="([a-z-]+\.webp)"/g,(_,file)=>'src="data:image/webp;base64,'+read('making-of/'+file).toString('base64')+'"')
writeFileSync('dist/Making of Gali.html',story)
