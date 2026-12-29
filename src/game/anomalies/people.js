export function people({person,add}){
 const uncle=person(0xfaf0cf,true)
 uncle.position.set(-1.44,0,-34.46);uncle.rotation.y=Math.PI/2
 add(g=>{
  const c=0x942b21
  g.box(-1.42,.396,34.46,.51,.045,.57,c)
  for(let i=-3;i<=3;i++)g.box(-1.61,.7,34.46+i*.077,.044,.56,.045,c,'paint',0,0,.09)
  g.box(-1.64,.98,34.46,.05,.1,.56,c)
  for(let x of [-1.63,-1.2])for(let z of [34.24,34.68])g.rod([x,0,z],[x,.4,z],.031,c)
  g.sign(20.6,4.03,53.35,2.12,.62,0,(c,w,h)=>{
   c.fillStyle='#872d18';c.fillRect(0,0,w,h);c.fillStyle='#ffedb8';c.font='bold 106px Noto, Georgia';c.textAlign='center';c.fillText('चाय  •  CHAI',384,145)
  })
 })
 const paper=add(g=>g.sign(0,0,0,.56,.37,0,(c,w,h)=>{
  c.fillStyle='#d6ceba';c.fillRect(0,0,w,h);c.fillStyle='#922317';c.font='bold 76px Noto';c.fillText('आज की खबर',135,87)
  c.fillStyle='#28241e';c.fillRect(24,109,720,6)
  for(let j=0;j<5;j++)for(let i=0;i<32;i++)c.fillRect(28+j*145,134+i*11,106+(i*73%30),4)
  c.fillRect(313,134,138,129)
 }))
 paper.position.set(-1.063,.9,-34.46);paper.rotation.order='YXZ';paper.rotation.y=Math.PI/2;paper.rotation.x=.42
 const crowd=[]
 // Pairs face one another. Leave the centre clear for the walk to the tea stall.
 for(const [x,z,yaw,v,talk] of [
  [18.6,-1.17,2.2,2,true],[19.53,-.9,-.97,1,false],
  [20.2,1.32,3,0,false],[21.57,1.26,1.25,1,true],[22.42,1.53,-1.8,2,false],
  [23.5,-1.12,.14,0,false],[25.4,1.07,2.6,2,false],[26.1,1.69,-.7,0,true],
  [27.3,-1.52,1.8,1,false],[28.2,-1.24,-1,2,true],[30.2,1.51,3.1,0,false],
  [31.3,-1.36,.2,2,false],[33.2,.91,1.3,1,true],[34.1,.89,-1.6,0,false]
 ]){
  const i=crowd.length
  const m=person([0x81b8bd,0xfbe0ae,0xe9b576,0xb4b7be,0xf5c0ab,0x7f9199][i%6],false,v)
  m.position.set(x,1.92,-51-z)
  m.scale.setScalar(.93+i%4*.035);m.rotation.y=yaw
  crowd.push({m,talk})
 }
 let angle,last
 return {
  start(id){paper.rotation.z=id==='S7'?Math.PI:0;angle=0;last=-1;uncle.turn(0)},
  update(id,t,w,dt){
   if(id==='S6'){
    const goal=Math.max(-1.18,Math.min(1.18,Math.atan2(w.z-34.46,w.x+1.44)))
    angle+=(goal-angle)*(1-Math.exp(-dt*4))
    uncle.turn(angle)
   }
   if(w.run.number===6&&w.x>5&&t-last>.05){
    last=t
    crowd.forEach(({m,talk},i)=>m.move(t*(.59+i%5*.09)+i*2.38,talk))
   }
  }
 }
}
