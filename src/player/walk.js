import {insideEnd,cross} from '../game/loop.js'
import {floor} from '../scene/geometry.js'
import {views} from './views.js'

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const lerp=(a,b,w)=>a+(b-a)*w
const smooth=(x,a,b)=>{let f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f)}
const height=x=>floor(x-2.05)
function inside(x,z){
 if(z< -2.56||z>53.68||x>38.56)return false
 if(z<12.22)return Math.abs(x)<.63
 if(z<27.2)return Math.abs(x)<1.31
 if(x<1.77)return x> -1.76&&z<52.06
 return Math.abs(z-51)<(x>16.32?2.74:1.07)
}
export class Walker{
 constructor(blocks){
  this.blocks=blocks;this.keys={};this.stick=[0,0];this.jump(0)
 }
 jump(i){
  let [x,z,y,yaw,pitch]=views[i]
  Object.assign(this,{x,z,y,yaw,pitch,dx:0,dz:0,speed:0,phase:0,auto:false,inBend:false,fromGate:false,stance:y-height(x),reset:true})
 }
 get distance(){return this.x>1.5&&this.z>0?51+this.x:this.z}
 valid(x,z){
  if(!(this.run?insideEnd(x,z,this.run.number===6,this.inBend)??inside(x,z):inside(x,z)))return false
  if(this.run&&x<-.62&&Math.abs(z-34.46)<.48)return false
  for(let [cx,cz,w,d] of this.blocks)if(Math.abs(x-cx)<w+.185&&Math.abs(z-cz)<d+.185)return false
  return true
 }
 look(x,y){
  this.yaw+=x;this.pitch=clamp(this.pitch-y,-1.32,1.32)
 }
 tick(dt,cam,time){
  let {keys:k,x,z,yaw,stick}=this,p=this.distance
  let stairs=x>5.69&&x<11
  let speed=stairs?.81:1.39
  let dx=0,dz=0
  if(this.auto){
   if(x>36.95){this.auto=false;this.dx=this.dz=0}
   let turn=smooth(z,49.1,50.96)
   let goal=.29*Math.exp(-((z-13.1)**2)/1.71)-.14*Math.exp(-((z-10.3)**2)/3)-.118*Math.sin(z*.57)
   let off=-.19-.19*Math.sin(x*.55)
   if(x<1.4&&z<50.51){
    dx=clamp((goal-x)*2,-.76,.76)+turn*1.05;dz=1-.38*turn
   }else{
    dx=1;dz=clamp((51+off-z)*1.5,-.8,.8)
   }
   let facing=x>1.4?Math.PI/2:Math.PI/2*smooth(z,47.73,50.94)
   facing+=.12*Math.sin(p*.51)+.165*Math.exp(-((p-59)**2)/4)+.28*Math.exp(-((p-69)**2)/7)
   this.yaw+=Math.atan2(Math.sin(facing-yaw),Math.cos(facing-yaw))*(1-Math.exp(-dt*3.7))
   let pitch=-.36+.335*smooth(p,0,6)+.09*Math.sin(.37*p)+.14*Math.exp(-((p-55)**2)/12)
   this.pitch=lerp(this.pitch,pitch,1-Math.exp(-dt*2.4))
   speed*=.9
  }else{
   this.look(((k.ArrowRight||0)-(k.ArrowLeft||0))*dt*1.56,((k.KeyC||0)-(k.KeyE||0))*dt)
   let f=(k.KeyW||k.ArrowUp||0)-(k.KeyS||k.ArrowDown||0)+stick[1],r=(k.KeyD||0)-(k.KeyA||0)+stick[0]
   dx=f*Math.sin(yaw)+r*Math.cos(yaw);dz=f*Math.cos(yaw)-r*Math.sin(yaw)
   if(k.ShiftLeft||k.ShiftRight)speed*=1.46
  }
  let scale=speed/Math.max(1,Math.hypot(dx,dz)),ease=1-Math.exp(-dt*10.8)
  this.dx=lerp(this.dx,dx*scale,ease);this.dz=lerp(this.dz,dz*scale,ease)
  if(this.valid(x+this.dx*dt,z))this.x+=this.dx*dt
  if(this.valid(this.x,z+this.dz*dt))this.z+=this.dz*dt
  let distance=Math.hypot(x-this.x,z-this.z)
  this.speed=distance/dt
  if(this.speed>.02)this.stance=lerp(this.stance,1.575,1-Math.exp(-dt*1.85))
  this.y=lerp(this.y,height(this.x)+this.stance,1-Math.exp(-dt*13))
  this.phase+=Math.PI*distance/(stairs?.4:.652)
  if(this.run){
   const end=cross(this)
   if(end)this.onEnd(end)
  }
  let f=Math.min(1,this.speed/1.18),sway=.032*Math.sin(this.phase)*f
  let bob=-Math.cos(this.phase*2)*.026*f+.0023*f*Math.sin(time*1.88)
  cam.position.set(this.x+sway*Math.cos(this.yaw),this.y+bob,-this.z+sway*Math.sin(this.yaw))
  cam.rotation.set(this.pitch+.004*f*Math.sin(this.phase*2),-this.yaw+sway*.16,-sway*.31+.0015*f*Math.sin(time),'YXZ')
 }
}
