// Standalone offline entry point. No random picker, progression or saved discoveries.
import {testViews} from './test-views.mjs'
import {renderer} from '../src/render/renderer.js'
import {Walker} from '../src/player/walk.js'
import {Sound} from '../src/player/audio.js'
import {Run} from '../src/game/run.js'
import {times} from '../src/game/time.js'
import {build,items} from '../src/game/anomalies/index.js'

const el=id=>document.getElementById(id)
const canvas=document.querySelector('canvas')
const sample=el('sample'),time=el('time')
const dogs=a=>a.zone==='Dog'
const cases=[null,...items.filter(dogs),...items.filter(a=>!dogs(a))]
cases.forEach(a=>sample.add(new Option(a?a.id+' · '+a.name:'Normal dog',a?.id??'')))
times.forEach((name,i)=>time.add(new Option(name,i)))

async function start(){
 await document.fonts.load('700 36px Noto')
 const {game,cam,blocks,resize,draw}=await renderer(canvas)
 const walker=new Walker(blocks),sound=new Sound(),world=build(game,sound)
 let audio=false
 function enable(value){
  audio=value
  if(audio)sound.start()
  sound.mute(!audio)
  el('audio').textContent=audio?'Sound on':'Sound off'
 }
 el('audio').onclick=()=>enable(!audio)
 const fast=el('fast')
 let boosted=false
 fast.onclick=()=>{
  boosted=!boosted
  fast.setAttribute('aria-pressed',String(boosted))
  fast.textContent=boosted?'✓ 5× speed':'5× speed'
 }
 const compare=el('compare')
 const comparisons={S4:['Show saffron','Show black'],S5:['Show normal','Show mirrored']}
 compare.onclick=()=>{
  const run=walker.run
  run.anomaly=run.anomaly?null:cases[sample.selectedIndex]
  world.start(run)
  compare.textContent=comparisons[sample.value][run.anomaly?0:1]
 }
 function restart(){
  const anomaly=cases[sample.selectedIndex],id=sample.value
  compare.hidden=!comparisons[id]
  if(!compare.hidden)compare.textContent=comparisons[id][0]
  for(const option of time.options)option.disabled=!!anomaly&&!anomaly.times.includes(+option.value)
  if(time.selectedOptions[0].disabled)time.value=anomaly.times[0]
  const run=new Run()
  run.anomaly=anomaly
  run.loop=+time.value+1
  walker.run=run
  walker.keys={}
  walker.jump(0)
  const [x,z,yaw,pitch,cue]=testViews[id]
  Object.assign(walker,{x,z,yaw,pitch})
  if(id==='S3')run.number=3
  world.start(run)
  const hint=cue??(anomaly?.threat?'Walk forward to trigger, then retreat.':'No progress saved')
  el('hint').textContent='WASD to walk · Drag to look · [ / ] to switch · R to restart · '+hint
 }
 function choose(index){
  sample.selectedIndex=(index+cases.length)%cases.length
  if(cases[sample.selectedIndex]?.sound||sample.value==='X3')enable(true)
  restart()
 }
 sample.onchange=()=>choose(sample.selectedIndex)
 time.onchange=restart
 el('reset').onclick=restart
 el('prev').onclick=()=>choose(sample.selectedIndex-1)
 el('next').onclick=()=>choose(sample.selectedIndex+1)
 walker.onEnd=restart
 window.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(e.code==='BracketLeft')el('prev').click()
  if(e.code==='BracketRight')el('next').click()
  if(e.code==='KeyR')restart()
  if(/^(Key[WASD]|Shift)/.test(e.code)){e.preventDefault();walker.keys[e.code]=1}
 }
 window.onkeyup=e=>walker.keys[e.code]=0
 window.onblur=()=>walker.keys={}
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId))walker.look(e.movementX*.003,e.movementY*.003)
 }
 window.onresize=()=>{
  const scale=Math.min(devicePixelRatio,Math.sqrt(2350000/(innerWidth*innerHeight)))
  resize(Math.round(innerWidth*scale),Math.round(innerHeight*scale))
  walker.reset=true
 }
 let last=0
 function frame(ms){
  const dt=Math.min(.09,Math.max(.001,(ms-last)/1000))
  last=ms
  // Keep collision steps small and advance only the walker, not the scene clock.
  const keys=walker.keys
  const steps=boosted&&(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)?5:1
  for(let i=0;i<steps&&walker.keys===keys;i++)walker.tick(dt,cam,ms/1000)
  game.entry(walker)
  world.update(walker,dt)
  if(walker.run.caught)el('hint').textContent='Caught · Restart to try again'
  sound.update(walker.distance,walker.speed,dt)
  draw(ms/1000,dt,walker.reset)
  walker.reset=false
  requestAnimationFrame(frame)
 }
 window.onresize()
 game.warm()
 game.play(true)
 restart()
 frame(0)
 el('loading').hidden=true
 el('lab').hidden=false
}
start().catch(error=>{el('loading').textContent=error.message;console.error(error)})
