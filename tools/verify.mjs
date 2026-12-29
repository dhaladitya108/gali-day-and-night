import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {city} from '../src/scene/city.js'
import {Walker} from '../src/player/walk.js'
import {PerspectiveCamera} from '../vendor/three/three.module.min.js'
const context=new Proxy({getImageData:(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})}, {get:(obj,key)=>obj[key]??(()=>context)})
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

import {Run} from '../src/game/run.js'
import {pick} from '../src/game/picker.js'
import {cross,insideEnd} from '../src/game/loop.js'
import {items,build} from '../src/game/anomalies/index.js'
import {ghost} from '../src/game/ghost.js'
import {threats,blinkLead} from '../src/game/anomalies/threats.js'
import {builder} from '../src/scene/geometry.js'
import {models} from '../src/game/models.js'
import {Group} from '../vendor/three/three.module.min.js'
import {readFileSync} from 'node:fs'

import {testViews} from './test-views.mjs'
assert.deepEqual(Object.keys(testViews).sort(),['',...items.map(a=>a.id)].sort())
for(const [id,[x,z,yaw,pitch]] of Object.entries(testViews)){
 const player=new Walker(g.blocks)
 player.run=new Run()
 assert([x,z,yaw,pitch].every(Number.isFinite)&&player.valid(x,z),'Invalid test view '+id)
 const trigger={A1:8,A3:56,X1:19.6-blinkLead,X3:43}[id]
 if(trigger){
  Object.assign(player,{x,z,yaw,pitch})
  assert(player.distance<trigger)
  player.keys.KeyW=1
  for(let i=0;i<60;i++)player.tick(1/60,camera,i/60)
  assert(player.distance>trigger,'Unreachable trigger '+id)
 }
}
console.log('All test views and walk-up triggers passed')
{
 const group=new Group(),show=ghost(group,{})
 const figure=group.children[0]
 assert.deepEqual(items.find(a=>a.id==='X3').times,[2,3])
 let audible=false
 const chase=threats({ghost:show,lamps(){}},{
  haunt(){audible=true},stopCues(){audible=false},cue(){}
 })
 for(const time of [0,1,2,3]){
  const player={run:{time,number:4},x:.55,z:43,distance:43}
  chase.start()
  const tick=()=>chase.update('X3',1,player,.05)
  tick()
  assert.equal(figure.visible,time>=2)
  assert(!audible)
  if(time<2)continue
  const start=figure.position.clone()
  for(let i=0;i<20;i++)tick()
  assert(start.z< -52.35&&figure.position.z>start.z&&!audible)
  for(let i=0;i<24;i++)tick()
  assert(figure.position.z> -52&&!audible)
  const emerged=figure.position.clone()
  for(let i=0;i<22;i++)tick()
  assert(audible&&figure.position.equals(emerged))
  for(let i=0;i<20;i++)tick()
  assert(figure.position.x>0&&figure.position.z>emerged.z)
  player.z=player.distance=38.9
  tick()
  assert(!figure.visible&&!audible&&!player.run.caught)
  assert.equal(player.run.number,4)
  chase.stop('X3')
 }
}
console.log('Veiled figure lighting restrictions, pursuit and escape passed')
assert.equal(new Set(items.map(a=>a.id)).size,29)
assert.deepEqual(items.filter(a=>a.zone==='Dog').map(a=>a.id),['D1','D2','D4'])
for(const [key,n] of [['star',8],['sound',4],['threat',1],['needs',5]])
 assert.equal(items.filter(a=>a[key]).length,n)
let seed=1501
function random(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
const run=new Run()
assert.equal(pick(run,items,()=>.8),null)
run.call(false,items,()=>0)
assert.equal(run.number,1)
assert.equal(run.time,1)
run.call(true,items,()=>0)
assert.equal(run.number,0)
assert.equal(run.time,2)
for(let i=0;i<6;i++)run.call(false,items,()=>0)
assert.equal(run.number,6)
assert.equal(run.time,3)
assert.equal(pick(run,items,()=>.8),null)
run.call(false,items)
assert(run.market)
for(let loop of [2,3,5]){
 const trial=new Run()
 trial.loop=loop
 let stars=0,total=0
 for(let i=0;i<10000;i++){
  const a=pick(trial,items,random)
  if(!a)continue
  total++;stars+=+a.star
  assert(a.times.includes(trial.time))
  assert(loop>=3||!a.threat)
 }
 assert(total>4700&&total<5300)
 assert(loop<=4?stars/total>.6:stars/total<.33)
}
const trial=new Run()
for(let i=0;i<100&&trial.seen.size<items.length;i++){
 const n=trial.seen.size,threat=trial.threat
 trial.call(!trial.anomaly,items,random)
 if(trial.anomaly){
  assert.equal(trial.seen.size,n+1)
  assert(!threat||!trial.anomaly.threat)
 }
}
assert.equal(trial.seen.size,items.length)
assert(pick(trial,items,()=>.75))
// A single local blink per crossing, with no blackout, chase or score change.
assert(!items.find(a=>a.id==='X1').threat)
for(const time of [2,3]){
 let levels,clock=0
 const danger=threats({
  lamps(level=()=>1){levels=[12,19.6,33.7,45.8].map(level)}
 },{cue:()=>assert.fail('Unexpected threat sound')})
 const player={run:{time,number:4,caught:false}}
 function walk(distance){
  player.distance=distance
  assert.equal(danger.update('X1',clock+=.05,player,.05),undefined)
  return levels
 }
 danger.start()
 const on=[1,1,1,1]
 assert.deepEqual(walk(8),on)
 for(const d of [9.1,14.9,9.1]){
  assert.deepEqual(walk(d),[.01,1,1,1])
  for(let i=0;i<30;i++){
   const before=levels[0]
   assert(walk(d)[0]>=before)
  }
  assert.deepEqual(levels,on)
  assert.deepEqual(walk(d<12?8.95:15.05),on)
  assert.deepEqual(walk(d),on)
  assert.deepEqual(walk(d<12?12.5:11.5),on)
  assert.deepEqual(walk(d<12?15.6:8),on)
 }
 assert.deepEqual(walk(16.8),[1,.01,1,1])
 assert(!player.run.caught)
 assert.equal(player.run.number,4)
 danger.stop('X1')
 assert.deepEqual(levels,on)
}
console.log('Run, picker, time and Threat restrictions passed')
for(const fps of [15,24,30,60,120]){
 const player=new Walker(g.blocks)
 player.run=new Run();player.auto=true
 let calls=[]
 player.onEnd=end=>{calls.push(end);player.auto=false}
 for(let i=0;i<80*fps&&player.auto;i++)player.tick(1/fps,camera,i/fps)
 assert.deepEqual(calls,['gate'])
 assert(player.valid(player.x,player.z))
 assert(Math.abs(player.y-1.575)<.01&&Math.abs(player.yaw)<.25)
 assert(player.dz>0&&player.z>=-7.5&&player.z< -7.39)
 assert.equal(cross(player),undefined)
 player.jump(0)
 player.tick(1/fps,camera,0)
 assert(!player.valid(-1,-5.2),'Exit shutter should block the shortcut')
 player.yaw=0
 function walkTo(x,z){
  for(let i=0;i<10*fps;i++){
   const dx=x-player.x,dz=z-player.z
   if(Math.hypot(dx,dz)<.12)return
   player.stick=[dx*3,dz*3]
   player.tick(1/fps,camera,i/fps)
   assert(player.valid(player.x,player.z))
  }
  assert.fail('Could not walk to '+[x,z])
 }
 walkTo(0,-4)
 walkTo(1,-4)
 walkTo(1,-11)
 assert.deepEqual(calls,['gate'])
 walkTo(-1,-11)
 assert.deepEqual(calls,['gate','entry'])
 assert(player.valid(-1,-5.2),'Shutter must open behind the pillar')
 walkTo(-1,-4)
 walkTo(0,-4)
 walkTo(0,-1)
 assert(!player.inBend&&!player.valid(-1,-5.2))
 assert.deepEqual(calls,['gate','entry'])
 assert.equal(insideEnd(0,-7,false),false)
 assert.equal(insideEnd(16,51,false),false)
 assert.equal(insideEnd(16,51,true),true)
 player.run.number=6
 Object.assign(player,{x:13.6,z:51})
 assert.equal(cross(player),'market')
 assert.equal(player.x,13.6)
}
console.log('Gate, Entry, pillar and Market passed')

// Use the real geometry, actors and animation hooks with a CPU stand-in for the GPU.
const api=builder(false,2048),group=new Group(),parts={},edits=new Set()
api.lane(1)
for(const b of g.batches)for(const {name,start,end} of b.parts??[]){
 parts[name]=key=>{
  const [source,width]={position:[b.p,3],uv:[b.u,2],tint:[b.c,4]}[key]
  const base=source.slice(start*width,end*width)
  return fn=>{
   if(!fn){edits.delete(name);return}
   const next=base.slice()
   fn(next,base)
   assert(next.every(Number.isFinite))
   edits.add(name)
  }
 }
}
const bytes=name=>Uint8Array.from(readFileSync(new URL('../assets/models/'+name+'.bin',import.meta.url))).buffer
const silent=new Proxy({},{get:()=>()=>{}})
assert.equal(g.plates.length,28)
const simulation=build({
 blocks:g.blocks,
 ...models(group,undefined,bytes('dog'),bytes('arjun'),bytes('carlos'),bytes('priya')),parts,
 kathaPoster(mirrored){
  g.kathaPoster(mirrored)
  if(mirrored)edits.add('kathaPoster')
  else edits.delete('kathaPoster')
 },
 setPlates(number){
  for(const repaint of g.plates)repaint(number)
  if(number==null)edits.delete('plates')
  else edits.add('plates')
 },
 time(){},lamps(){},ghost(){},
 add(fn){
  const mesh=new Group()
  const data=api.part(()=>fn(api))
  for(const key of ['p','c','n','u'])assert(data[key].every(Number.isFinite))
  group.add(mesh)
  return mesh
 }
},silent)
const actor={x:0,z:0,distance:0,speed:0,run:new Run()}
actor.run.loop=4
const visible=()=>group.children.map(m=>m.visible)
simulation.start(actor.run)
const baseline=visible()
// Verify gaze direction on both sides, then restore the normal sideways glance.
{
 const idle=group.children.map(m=>m.position.z)
 actor.run.anomaly=items.find(a=>a.id==='S2')
 simulation.start(actor.run)
 const i=group.children.findIndex((m,i)=>m.position.z!==idle[i])
 assert(i>=0)
 const pupils=group.children[i]
 for(const side of [-1,0,1]){
  actor.distance=actor.z=39.15+side
  simulation.update(actor,.08)
  const z=pupils.position.z
  assert(side===0?z===0:z*side<0)
  assert(Math.abs(z)<Math.abs(idle[i]))
 }
 actor.run.anomaly=null
 simulation.start(actor.run)
 assert.equal(pupils.position.z,idle[i])
}
for(const a of items){
 actor.run.anomaly=a;actor.run.caught=false;actor.run.number=3
 simulation.start(actor.run)
 assert.equal(edits.has('kathaPoster'),a.id==='P2')
 assert.equal(edits.has('plates'),a.id==='S3')
 for(const d of [4,10,16,26,35,44,52,60]){
  actor.distance=actor.z=d
  simulation.update(actor,.08)
 }
 if(a.id==='X2'){
  assert.equal(a.threat,false)
  assert.equal(a.zone,'Shops')
  for(let i=0;i<120;i++)simulation.update(actor,.1)
  assert.deepEqual([...edits],['shutter-1:5'])
  assert(!actor.run.caught)
  assert.equal(actor.run.number,3)
 }
 if(a.threat){
  for(let i=0;i<80;i++)simulation.update(actor,.1)
  assert(actor.run.caught)
  assert.equal(actor.run.number,0)
 }
 actor.run.anomaly=null;actor.run.number=0
 simulation.start(actor.run)
 assert.equal(edits.size,0,a.id)
 assert.deepEqual(visible(),baseline,a.id)
}
simulation.stop()
console.log('All 29 Anomalies built, started, updated and cleared')

// Catch corrupt pose offsets, UV counts and frame references.
const cast=new Group()
const actors=models(cast,undefined,bytes('dog'),bytes('arjun'),bytes('carlos'),bytes('priya'))
function checkNormals(mesh){
 const reference=mesh.geometry.clone()
 reference.computeVertexNormals()
 assert.deepEqual(mesh.geometry.attributes.normal.array,reference.attributes.normal.array)
 reference.dispose()
}
const pup=actors.dogMesh()
for(let variant=0;variant<3;variant++){
 const person=actors.person(0xffffff,false,variant)
 for(const talk of [true,false])for(const time of [0,Math.PI/2,4.5]){person.move(time,talk);checkNormals(person)}
}
const reader=actors.person(0xffffff,true)
reader.turn(1.1)
checkNormals(reader)
for(const m of cast.children){
 const {attributes,index}=m.geometry
 assert.equal(attributes.position.count,attributes.uv.count)
 assert(index.array.every(i=>i<attributes.position.count))
 assert(attributes.normal.array.every(Number.isFinite))
}
for(let phase=0;phase<24;phase++){
 pup.walk(phase/24,false,1,0,.4,.38)
 checkNormals(pup)
 assert(pup.geometry.attributes.position.array.every(Number.isFinite))
}
pup.walk(8,true,1,1)
checkNormals(pup)
pup.geometry.computeBoundingBox()
assert(pup.geometry.boundingBox.min.y>=-.01)
console.log('Character geometry, crowd poses and Dog animation passed')

// Sweep the animated Dog's footprint along the real route, including the
// reverse walk, the second Dog, the frozen Dog and the chai stall.
import {dog} from '../src/game/anomalies/dog.js'
const pack=[]
const route=dog({
 blocks:g.blocks,add:()=>new Group(),
 dogMesh(){
  const m=new Group()
  m.shadow=new Group();m.walk=()=>{}
  pack.push(m)
  return m
 }
})
const obstacles=[...g.blocks,
 [.514,16.41,.18,.18],[.585,3.43,.15,.2],[-1.3,34.46,.55,.36],
 [18.6,49.83,.32,.32],[19.53,50.1,.32,.32],[20.2,52.32,.32,.32],[21.57,52.26,.32,.32]
]
function checkDog(m){
 const dx=Math.sin(m.rotation.y),dz=-Math.cos(m.rotation.y)
 for(let j=-4;j<=4;j++){
  const x=m.position.x+dx*j*.1,z=-m.position.z+dz*j*.1
  for(const [cx,cz,w,d] of obstacles){
   if(Math.abs(x-cx)<w+.16&&Math.abs(z-cz)<d+.16)
    assert.fail('Dog hit obstacle at '+[cx,cz]+' from '+[x,z])
  }
 }
}
for(const id of [null,'D1','D2','X3']){
 route.start(id)
 const player={run:{}}
 for(let frame=0;frame<=1550;frame++){
  player.distance=Math.min(frame,1500-frame)*.09
  if(!id&&player.distance>64)player.run.market=true
  const front=id==='X3'&&frame>=480&&frame<600?62-(frame-480)*.17:null
  route.update(id,frame*.04,player,.04,front)
  for(const m of pack)if(m.visible)checkDog(m)
 }
 if(!id)assert(pack[0].position.x>20&&pack[0].position.z< -52)
 else assert(pack[0].position.z>=-2.01)
}
console.log('Dog cleared the lane obstacles and reached the chai stall')

// A collision-free path can still look like a sideways shove. Measure the
// velocity perpendicular to the Dog's heading on the approach to each prop.
for(const hz of [15,60,120]){
 route.start(null)
 const m=pack[0]
 let last
 for(let frame=0;frame<33*hz;frame++){
  const t=frame/hz
  route.update(null,t,{distance:t*1.39,run:{}},1/hz)
  if(last){
   const velocity=m.position.clone().sub(last).multiplyScalar(hz)
   const yaw=m.rotation.y
   const sideways=velocity.x*Math.cos(yaw)-velocity.z*Math.sin(yaw)
   assert(Math.abs(sideways)<.08,'Dog sliding sideways at '+m.position.z)
  }
  last=m.position.clone()
 }
}
for(const at of [3.5,10.7,13.2,16.4,32.6,44.2,55]){
 route.start('D1')
 for(let i=0;i<900;i++){
  const distance=Math.min(i*.08,at-1.65)-Math.max(0,i-750)*.05
  route.update('D1',i*.04,{distance,run:{}},.04)
  checkDog(pack[0]);checkDog(pack[1])
 }
}
console.log('Dog steering and close-quarters reversals passed')
