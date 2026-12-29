// Keep the Play masonry last in each batch so Explore can omit it.
export function ends(g){
 const {lane,box,group,batches}=g
 function stone(x,y,z,w,h,d){
  box(x,y,z,w,h,d,0x75665a,'stone')
 }
 function tunnel(){
  for(const side of [-1,1])stone(side*.9,1.4,0,.2,2.8,5)
  stone(0,2.8,0,2,.2,5)
  for(const z of [-2.4,-1.2,0,1.2,2.4]){
   stone(0,2.57,z,1.64,.27,.15)
   for(const side of [-1,1])box(side*.69,2.32,z,.46,.2,.15,0x66574b,'stone',0,0,side*.79)
  }
 }
 lane(1)
 batches[0].baseCount=batches[0].i.length
 stone(0,-.11,-7.5,4,.22,9)
 stone(0,2.8,-7.5,4,.2,9)
 for(const s of [-1,1]){
  stone(1.9*s,1.4,-7.5,.2,2.8,9)
  stone(1.4*s,1.4,-3,1.2,2.8,.2)
  group(s,0,-7.5,0,tunnel)
 }
 stone(0,1.4,-12,4,2.8,.2)
 stone(0,1.4,-7.5,.4,2.8,5)
 lane(4)
 batches[3].baseCount=batches[3].i.length
 group(0,1.92,11.5,0,()=>{
  tunnel()
  for(const s of [-1,1])stone(s*1.1,1.4,0,.42,2.8,5)
  stone(0,3.5,0,2.75,1.4,5)
 })
}

// Play-only fixtures. The shutter covers the outgoing side of the bend until
// the player is behind the pillar, out of sight of both passage entrances.
export function entryFixtures(add){
 function lantern(g,x,z){
  const brass=0x694327
  g.rod([x,2.69,z],[x,2.37,z],.018,brass,'metal')
  g.rod([x,2.39,z],[x,2.33,z],.065,brass,'metal',16,.155)
  g.rod([x,2.33,z],[x,2.1,z],.093,0xffb453,'glow',16)
  for(const dx of [-.076,.076])for(const dz of [-.076,.076])
   g.box(x+dx,2.21,z+dz,.013,.24,.013,brass)
  for(const h of [2.11,2.31])g.ring(x,h,z,.098,.012,'y',brass)
  g.rod([x,2.11,z],[x,2.07,z],.116,brass,'metal',16,.055)
 }
 function arrow(g,x,z,dir){
  g.box(x,1.39,z,.61,.077,.012,0xffd27c)
  for(const s of [-1,1])g.box(x+dir*.21,1.39+s*.102,z,.32,.078,.014,0xffd27c,'paint',0,0,-dir*s*.76)
 }
 add(g=>{
  for(const x of [-1,1])for(const z of [-4.1,-7.5,-10.92])lantern(g,x,z)
  lantern(g,-1,-5.92)
  g.group(13.55,1.92,51,Math.PI/2,()=>{
   lantern(g,0,0)
   lantern(g,0,1.58)
  })
  arrow(g,1,-11.88,-1)
  g.group(-1.78,0,-10.99,-Math.PI/2,()=>arrow(g,0,0,1))
  arrow(g,-1.31,-3.25,1)
  // Painted chevrons lead around the blind end of the pillar.
  for(const [x,z,yaw] of [[.9,-5.9,Math.PI],[1,-9,Math.PI],[0,-11,-Math.PI/2],[-1,-9,0],[-1,-5.9,0]]){
   g.group(x,.007,z,yaw,()=>{
    for(const s of [-1,1])g.box(s*.117,0,0,.34,.008,.07,0xffca70,'paint',s*.73)
   })
  }
 })
 return add(g=>{
  g.box(-1,1.36,-5.06,1.6,2.72,.1,0x273a39,'rust')
  for(let j=0;j<32;j++)g.box(-1,.055+j*.084,-4.99,1.56,.018,.052,0x3d514c,'rust')
  g.box(-1,1.39,-4.95,.95,.56,.04,0x203937)
  arrow(g,-1,-4.921,1)
 })
}
