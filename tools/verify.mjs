import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {city} from '../src/scene/city.js'
import {Walker} from '../src/player/walk.js'
import {PerspectiveCamera} from '../vendor/three/three.module.min.js'
const context=new Proxy({}, {get:()=>()=>context})
globalThis.document={createElement:()=>({getContext:()=>context})}
const g=city()
for(let batch of g.batches){
 for(let values of [batch.p,batch.n,batch.c,batch.u])assert(values.every(Number.isFinite))
 assert(batch.i.every(index=>index>=0&&index<batch.p.length/3))
}
assert.equal(g.lights.length,6)
console.log(g.batches.reduce((sum,b)=>sum+b.i.length/3,0),'triangles')
for(const [file,bytes] of [['surface',1536*1536*4],['occlusion',g.batches.reduce((a,b)=>a+b.p.length/3,0)],['contacts',512*4096],['pavement',128*1024*4],['direction',120*40*160*4],['irradiance',120*40*160*4]]){
 assert.equal(statSync(new URL('../assets/lighting/'+file+'.bin',import.meta.url)).size,bytes)
}
let camera=new PerspectiveCamera()
for(const fps of [15,24,30,60,120]){
 for(let i=0;i<5;i++){
  let walker=new Walker(g.blocks)
  walker.jump(i)
  walker.auto=true
  for(let f=0;walker.auto&&f<100*fps;f++){
   walker.tick(1/fps,camera,f/fps)
   assert(walker.valid(walker.x,walker.z),'Unwalkable position at '+walker.distance)
   assert(camera.position.toArray().every(Number.isFinite))
  }
  assert(walker.distance>87.85,'Route stuck at '+walker.distance)
 }
 console.log('Five starting positions passed at',fps,'Hz')
}
let w=new Walker(g.blocks)
w.keys.KeyA=1
for(let f=0;f<200;f++)w.tick(.02,camera,f*.02)
assert(w.x<-.55&&w.x>-.63)
console.log('Wall collision passed')
// A parked camera must not cross subpixel depth boundaries on idle frames.
w.keys={}
w.jump(0)
w.tick(1/60,camera,0)
const pose=()=>[...camera.position.toArray(),...camera.quaternion.toArray()]
const idle=pose()
for(let t=1;t<=4;t++){w.tick(1/60,camera,t);assert.deepEqual(pose(),idle)}
console.log('Idle camera stability passed')
