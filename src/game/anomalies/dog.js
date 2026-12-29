const corner=51,stallTurn=corner+20.88
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const smooth=(a,b,x)=>{
 const k=clamp((x-a)/(b-a),0,1)
 return k*k*(3-2*k)
}

// Sample every 10 cm once. Spread each avoidance manoeuvre over several
// strides, keeping the body inside the free space around parked vehicles.
function dogRoute(blocks,side){
 const obstacles=[
  ...blocks,
  [.514,16.41,.18,.18], [.585,3.43,.15,.2], [-1.3,34.46,.55,.36]
 ]
 const bounds=obstacles.map(([x,z,w,d])=>x>2?[corner-z,corner+x,d,w]:[x,z,w,d])
 const samples=Array.from({length:751},(_,i)=>{
  const p=i/10
  let left=-.55,right=.55
  for(const [offset,along,width,depth] of bounds){
   if(Math.abs(p-along)>depth+.58)continue
   const edge=Math.abs(offset)-width-.29
   if(offset<0)left=Math.max(left,-edge)
   else right=Math.min(right,edge)
  }
  const shops=smooth(24,28,p)-smooth(47,50,p)
  const sandals=smooth(19,21,p)-smooth(23,25,p)
  const preferred=side===null?.22-.28*shops+.19*sandals:side*(.62+.38*smooth(11,14,p))
  return {left,right,preferred,value:clamp(preferred,left,right)}
 })
 // Relax towards neighbouring samples while retaining a weak preference
 // for the usual walking line. A final filter softens the constraint edges.
 for(let k=0;k<120;k++){
  const prev=samples.map(s=>s.value)
  for(let i=1;i<samples.length-1;i++){
   const s=samples[i]
   s.value=clamp((prev[i-1]+prev[i+1]+.007*s.preferred)/2.007,s.left,s.right)
  }
 }
 const path=samples.map(({value},i)=>{
  let total=0
  for(let j=-5;j<=5;j++)total+=(samples[i+j]?.value??value)*(6-Math.abs(j))
  const offset=total/36,p=i/10
  // Round both right angles with tangent-continuous quadratic arcs.
  const bend=(d,r)=>d<=-r?0:d>=r?d:(d+r)**2/(4*r)
  const turn=bend(p-corner,1.15),stall=bend(p-stallTurn,.45)
  const lateral=offset*smooth(corner-1.15,corner+1.15,p)
  const x=turn-stall+offset-lateral,z=p-turn+stall-lateral
  // Wait for enough space to turn the whole body. In a pinch the Dog
  // takes backward steps until both its nose and tail can swing clear.
  const clear=obstacles.every(([cx,cz,w,d])=>
   Math.hypot(Math.max(0,Math.abs(x-cx)-w),Math.max(0,Math.abs(z-cz)-d))>.62)
  return {x,z,clear}
 })
 return p=>{
  const i=Math.floor(p*10),f=p*10-i,a=path[i],b=path[i+1]
  return {clear:a.clear&&b.clear,x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}
 }
}

function motion(m,route){
 let previous,phase,rest,facing,turning
 function reset(back){
  previous=null;phase=0;rest=1;facing=back;turning=false
 }
 function move(p,back,dt,t,watch,frozen){
  const point=route(p),{x,z}=point
  const heading=u=>{
   const a=route(u-.28),b=route(u+.28)
   return Math.atan2(b.x-a.x,a.z-b.z)
  }
  const tangent=heading(p)
  if(!previous)facing=back
  if(back!==facing&&!turning&&point.clear){
   facing=back
   turning=true
  }
  const target=watch?Math.atan2(watch.x-x,z-watch.z):tangent+(facing?Math.PI:0)
  const delta=angle(target-m.rotation.y)
  const rotation=previous?clamp(delta,-dt*5.4,dt*5.4):delta
  m.rotation.y+=rotation
  if(Math.abs(delta-rotation)<.04)turning=false
  const height=clamp((x-5.85)*.4,0,1.92)
  m.position.set(x,height+.006,-z)
  const slope=x>5.85&&x<10.65?.4*Math.sin(m.rotation.y):0
  m.shadow.rotation.x=-Math.PI/2-Math.atan(slope)
  const travel=previous?Math.hypot(x-previous.x,z-previous.z,height-previous.height):0
  const stride=travel+(turning?.18*Math.abs(rotation):0)
  const trot=smooth(1.6,2.8,travel/dt)
  const cycle=.60+.26*trot
  phase=(phase+1+(back===facing?1:-1)*stride/cycle)%1
  const stopped=watch||frozen||stride<.001
  rest+=((stopped?1:0)-rest)*(1-Math.exp(-dt*(stopped?6:17)))
  const lead=angle(heading(p+(facing?-.42:.42))-tangent)
  const bend=clamp(lead+delta-rotation,-.55,.55)
  m.walk(phase,!!watch,t,rest,slope,bend,trot)
  previous={x,z,height}
 }
 return {move,reset,busy:()=>turning}
}
export function dog({dogMesh,blocks}){
 const dogs=Array.from({length:2},dogMesh)
 const motions=dogs.map((m,i)=>motion(m,dogRoute(blocks,[null,-.32][i])))
 let p,speed,reverse
 return {
  start(id){
   p=2;speed=0;reverse=false
   dogs.forEach((m,i)=>{
    m.visible=i===0||i===1&&id==='D1'
    motions[i].reset(id==='D2')
   })
  },
  update(id,t,w,dt,front){
   const d=w.distance,market=w.run.market
   const target=market?stallTurn+1.57:Math.min(61,Math.max(2,d+1.65))
   const frozen=id==='D4'||front!=null
   const gap=target-p
   // Slow down before the tight turn between the customers at the stall.
   const topSpeed=market?3.05-1.65*smooth(stallTurn-1.65,stallTurn-.5,p):2.6
   const desired=clamp(gap*4,-2.6,topSpeed)
   if(frozen||motions[0].busy()||(dogs[1].visible&&motions[1].busy()))speed=0
   else speed+=clamp(desired-speed,-dt*6,dt*6)
   if(Math.abs(speed)>.025&&Math.abs(gap)>.12)reverse=speed<0
   p=clamp(p+speed*dt,2,stallTurn+1.57)
   for(let i=0;i<2;i++)if(dogs[i].visible){
    motions[i].move(p+i*1.45,reverse!==(id==='D2'),dt,t,id==='D4'?w:null,frozen)
   }
  }
 }
}
