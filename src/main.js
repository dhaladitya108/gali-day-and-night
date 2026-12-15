import {renderer} from './render/renderer.js'
import {Walker} from './player/walk.js'
import {Sound} from './player/audio.js'

const canvas=document.querySelector('canvas'),bar=document.querySelector('aside')
const id=x=>document.getElementById(x)
const sound=new Sound()
async function boot(){
 const {cam,blocks,resize,draw,setNight,setBounce}=await renderer(canvas)
 let night=true
 function mode(value){
  if(value===night)return
  night=value
  setNight(night)
  sound.setNight(night)
  id('night').setAttribute('aria-pressed',String(night))
  id('day').setAttribute('aria-pressed',String(!night))
  show()
 }
 id('day').onclick=()=>mode(false)
 id('night').onclick=()=>mode(true)
 const walker=new Walker(blocks)
 let bounced=true,audio=false,chosen=false,hide,touch={},scale=1
 function show(){
  bar.classList.remove('away')
  clearTimeout(hide)
  if(id('guide').hidden)hide=setTimeout(()=>bar.classList.add('away'),3400)
 }
 function audible(on){
  audio=on;if(on)sound.start()
  sound.mute(!on);id('sound').textContent=on?'Sound on':'Sound off'
 }
 function action(){
  if(!chosen){chosen=true;audible(true)}
  id('guide').hidden=true;show()
 }
 function guide(enabled){
  walker.auto=enabled
  id('tour').textContent=enabled?'Ⅱ　Pause walk':walker.distance>87.85?'▶　Walk again':'▶　Walk route'
 }
 id('tour').onclick=()=>{
  action()
  if(walker.distance>87.85)walker.jump(0)
  guide(!walker.auto)
 }
 id('help').onclick=()=>{id('guide').hidden=!id('guide').hidden;show()}
 id('sound').onclick=()=>{chosen=true;audible(!audio);show()}
 id('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
 function size(){
  let f=Math.min(devicePixelRatio,Math.sqrt(2350000/(innerWidth*innerHeight)))*scale
  resize(Math.max(2,Math.round(innerWidth*f)),Math.max(2,Math.round(innerHeight*f)))
  walker.reset=true
 }
 window.addEventListener('resize',size);size()
 window.addEventListener('pointermove',show)
 canvas.onpointerdown=e=>{
  action();guide(false);canvas.setPointerCapture(e.pointerId)
  touch[e.pointerId]={x:e.clientX,y:e.clientY,moving:e.pointerType==='touch'&&e.clientX<innerWidth*.4}
 }
 canvas.onpointermove=e=>{
  let t=touch[e.pointerId];if(!t)return
  let x=e.clientX-t.x,y=e.clientY-t.y
  if(t.moving){walker.stick=[x/60,-y/60];return}
  let f=1.88/Math.min(innerWidth,innerHeight)
  walker.look(x*f,y*f);t.x=e.clientX;t.y=e.clientY
 }
 canvas.onlostpointercapture=e=>{
  if(touch[e.pointerId]?.moving)walker.stick=[0,0]
  delete touch[e.pointerId]
 }
 window.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  let c=e.code
  if(c==='KeyT')mode(!night)
  if(c==='Space'){e.preventDefault();id('tour').click()}
  if(c==='KeyG'){bounced=!bounced;setBounce(bounced?1:0);id('gi').textContent=bounced?'G · On':'G · Off';show()}
  if(c==='KeyM')id('sound').click()
  if(c==='KeyF')id('full').click()
  if(c==='KeyH')id('help').click()
  if(c==='Escape'){guide(false);id('guide').hidden=true;show()}
  if(/^Digit[1-5]$/.test(c)){walker.jump(+e.key-1);guide(false);show()}
  if(/^(Key[WASDEC]|Arrow|Shift)/.test(c)){e.preventDefault();action();guide(false);walker.keys[c]=1}
 }
 window.onkeyup=e=>{walker.keys[e.code]=0}
 window.onblur=()=>{walker.keys={};walker.stick=[0,0]}
 document.onvisibilitychange=()=>sound.mute(!audio||document.hidden)
 let last=0,avg=.016,n=0
 function frame(ms){
  let dt=Math.max(.001,Math.min(.09,(ms-last)*.001||.016));last=ms
  let was=walker.auto
  walker.tick(dt,cam,ms*.001)
  if(was&&!walker.auto){guide(false);show()}
  sound.update(walker.distance,walker.speed,dt)
  draw(ms*.001,dt,walker.reset);walker.reset=false
  avg+=.062*(dt-avg)
  if(++n>80&&walker.speed>.15&&avg>.036&&scale>.56){scale*=.84;size();n=0}
  requestAnimationFrame(frame)
 }
 frame(0)
 id('loading').hidden=true;bar.hidden=false;id('mode').hidden=false;show()
}
boot().catch(e=>{console.error(e);id('loading').textContent='This walk needs WebGL 2 and floating-point render targets. '+e.message})
