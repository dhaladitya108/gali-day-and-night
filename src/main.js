import {homeScene} from './ui/home.js'
import {Run} from './game/run.js'
import {build,items} from './game/anomalies/index.js'
import {screens} from './ui/screens.js'
import {renderer} from './render/renderer.js'
import {Walker} from './player/walk.js'
import {Sound} from './player/audio.js'

const canvas=document.querySelector('canvas'),bar=document.querySelector('aside')
const id=x=>document.getElementById(x)
const sound=new Sound()
async function boot(){
 await Promise.all([
  document.fonts.load('700 36px Noto'),
  document.fonts.load('400 72px Fraunces'),
  document.fonts.load('italic 300 48px Fraunces')
 ])
 const {game,cam,blocks,resize,draw,setNight,setBounce}=await renderer(canvas)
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
 const backdrop=homeScene(walker,setNight)
 let bounced=true,audio=false,chosen=false,hide,touch={},scale=1
 const ui=screens(),world=build(game,sound)
 let state='title',run,ending=0
 const dev=location.hostname==='localhost'&&new URLSearchParams(location.search).has('dev')
 function screen(next){
  state=next;walker.keys={};walker.stick=[0,0];touch={}
  guide(false)
  bar.hidden=id('mode').hidden=next!=='explore'
  ui.show(['play','explore'].includes(next)?null:next,!!run?.market)
  if(next!=='play')document.exitPointerLock?.()
  sound.mute(!audio||!['play','explore'].includes(next))
 }
 function home(){
  world.stop();game.play(false);run=walker.run=null
  sound.market=false;sound.time=null;night=true;setNight(true);sound.setNight(true)
  id('night').setAttribute('aria-pressed','true');id('day').setAttribute('aria-pressed','false')
  setBounce(1);bounced=true;id('gi').textContent='G · On'
  backdrop.show();screen('title')
 }
 function resume(){
  screen('play')
  canvas.requestPointerLock?.()?.catch(()=>{})
 }
 function begin(){
  action();walker.jump(0)
  Object.assign(walker,{z:-2.64,x:.35,yaw:-.77,pitch:-.04,inBend:false})
  walker.run=run=new Run()
  ending=0
  game.play(true);world.start(run);resume()
 }
 walker.onEnd=end=>{
  const previous=run.anomaly
  const right=run.call(end==='entry',items)
  if(run.market){sound.market=true;return}
  ui.record(previous,right)
  world.start(run)
 }
 id('play').onclick=id('again').onclick=begin
 id('explore').onclick=()=>{action();setNight(night);walker.jump(0);screen('explore');show()}
 id('found').onclick=()=>screen('list')
 id('back').onclick=id('quit').onclick=home
 id('resume').onclick=resume
 id('volume').onclick=()=>{
  audible(!audio);sound.mute(true)
 }
 document.onpointerlockchange=()=>{
  if(!document.pointerLockElement&&state==='play')screen('pause')
 }
 document.onmousemove=e=>{
  if(document.pointerLockElement===canvas&&state==='play'){
   const f=+id('speed').value*.000021
   walker.look(e.movementX*f,e.movementY*f)
  }
 }
 id('return').onclick=home
 function show(){
  bar.classList.remove('away')
  clearTimeout(hide)
  if(id('guide').hidden)hide=setTimeout(()=>bar.classList.add('away'),3400)
 }
 function audible(on){
  audio=on;if(on)sound.start()
  sound.mute(!on);id('volume').textContent=id('sound').textContent=on?'Sound on':'Sound off'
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
  if(state==='play'){
   if(document.pointerLockElement)return
   canvas.requestPointerLock?.()?.catch(()=>{})
  }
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
  if(state==='play'){
   if(c==='Escape')screen('pause')
   if(dev&&c==='KeyP'){
    const code=prompt('Anomaly ID')
    run.anomaly=items.find(a=>a.id===code?.toUpperCase())??null
    world.start(run)
   }
   if(/^(Key[WASD]|Shift)/.test(c)){e.preventDefault();walker.keys[c]=1}
   return
  }
  if(state!=='explore'){
   if(state==='list'&&c==='Escape')home()
   return
  }
  if(c==='Escape'&&!walker.auto&&id('guide').hidden){home();return}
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
 window.onblur=()=>{if(state==='play')screen('pause');walker.keys={};walker.stick=[0,0]}
 document.onvisibilitychange=()=>sound.mute(!audio||document.hidden||!['play','explore'].includes(state))
 let last=0,avg=.016,n=0
 function frame(ms){
  let dt=Math.max(.001,Math.min(.09,(ms-last)*.001||.016));last=ms
  if(state==='pause'||state==='list'){requestAnimationFrame(frame);return}
  if(state==='title')backdrop.drift(ms)
  let was=walker.auto
  walker.tick(dt,cam,ms*.001)
  if(was&&!walker.auto){guide(false);show()}
  if(state==='play'){
   game.entry(walker)
   world.update(walker,dt)
   if(run.market&&walker.x>20.2){
    ending+=dt
    if(ending>2.5)screen('list')
   }
  }
  if(state!=='title')sound.update(walker.distance,walker.speed,dt)
  draw(ms*.001,dt,walker.reset);walker.reset=false
  avg+=.062*(dt-avg)
  if(++n>80&&walker.speed>.15&&avg>.036&&scale>.56){scale*=.84;size();n=0}
  requestAnimationFrame(frame)
 }
 game.warm();home();frame(0)
 id('loading').hidden=true
}
boot().catch(e=>{console.error(e);id('loading').textContent='This walk needs WebGL 2 and floating-point render targets. '+e.message})
