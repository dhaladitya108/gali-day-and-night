export const blinkLead=3

export function threats(g,sound){
 const approached=new Set()
 let x,z,yaw,elapsed,finished,previous,blinkAt,started
 function reset(){
  x=0;z=53.2;yaw=0
  elapsed=0
  finished=false
  previous=blinkAt=null
  approached.clear()
  g.lamps()
 }
 function lights(d,t){
  // Trigger on approach, while the fixture is still in view. Rearm after
  // passing it or backing clear of the approach zone, with a jitter margin.
  g.lamps(p=>{
   const gap=Math.abs(p-d)
   if(previous!=null){
    const passed=(previous<p)!==(d<p)
    const closing=(p-previous)*(d-previous)>0
    if(closing&&gap<=blinkLead&&!approached.has(p)&&blinkAt!==p){
     blinkAt=p
     started=t
     approached.add(p)
    }
    if(passed||gap>blinkLead+.3)approached.delete(p)
   }
   if(p!==blinkAt)return 1
   const age=t-started
   if(age>=.54){blinkAt=null;return 1}
   return .01+.99*Math.max(0,(age-.28)/.26)
  },true)
  previous=d
 }
 return {
  start:reset,
  stop(id){if(id==='X1')reset();if(id==='X3')g.ghost()},
  update(id,t,w,dt){
   const d=w.distance
   if(id==='X1')return lights(d,t)
   if(w.run.time===2)g.lamps((p,i)=>i<6?1:Math.min(1,Math.max(0,t*1.4-i+6)))
   if(id!=='X3'||w.run.time<2||finished||w.run.caught||(!elapsed&&d<43))return
   elapsed+=dt
   if(d<39){
    finished=true
    g.ghost()
    sound.stopCues()
    return
   }
   // The front facade is at 27 + 25.35 m. Let its depth mask the
   // approaching hood, shoulders and trailing hem in that order.
   const reveal=Math.min(1,elapsed/2.2)
   if(elapsed<3.6)z=53.2-2.16*reveal*reveal*(3-2*reveal)
   const dx=w.x-x,dz=w.z-z,range=Math.hypot(dx,dz)
   if(elapsed>=2.3)sound.haunt(range)
   const pursuit=Math.max(0,elapsed-3.6)
   const speed=Math.min(3.55,pursuit*3.2)
   const step=Math.min(speed*dt,range)/Math.max(.001,range)
   if(reveal===1){
    const turn=Math.atan2(dx,-dz)-yaw
    yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*6))
   }
   x+=dx*step
   z+=dz*step
   if(pursuit>0&&(range-speed*dt<.90||d>=51)){
    w.run.caught=true;w.run.number=0
    g.ghost();sound.stopCues()
    sound.cue('clang',.35)
    return
   }
   g.ghost(elapsed,x,z,yaw,dt)
   return z
  }
 }
}
