import {handleAt} from '../../player/audio.js'

export function pump({add,parts}){
 const handle=parts.handle('position')
 const stream=add(g=>{
  g.rod([.53,.89,16.41],[.51,.24,16.41],.022,0x9ccbd2,'glass')
  for(let i=0;i<20;i++)g.ball(.51+g.random()*.1,.26+g.random()*.15,16.36+g.random()*.1,.012,.02,.012,0xcef3ff)
 })
 const shirts=[false,true].map(same=>add(g=>{
  g.rod([-1.55,3,19],[1.55,3,20],.009,0x241a13)
  for(let i=0;i<4;i++){
   const x=i*.67-1,z=19.5+x/3,c=same?0x9c3023:[0x9c3023,0x7893a2,0xf7daa1,0x316359][i]
   g.group(x,3,z,-.32,()=>{
    g.box(0,-.33,0,.41,.63,.025,c,'fabric')
    for(let s of [-1,1])g.box(.23*s,-.14,0,.16,.21,.025,c,'fabric',0,0,s*.32)
    g.box(0,-.14,-.016,.4,.035,.01,0xeee6cb,'fabric')
   })
  }
 }))
 const puddle=add(g=>g.ball(0,0,0,.39,.009,.3,0x24363b,'glass',24))
 puddle.position.set(-.33,.015,-19.39)
 const drop=add(g=>g.ball(-.33,0,19.39,.015,.055,.015,0xa7e8ff,'glow'))
 const pair=add(g=>{
  for(const side of [-1,1])g.group(side*.098,0,22,-side*.065,()=>chappal(g,side))
 })
 return {
  start(id){
   shirts[0].visible=id!=='U2';shirts[1].visible=id==='U2'
   stream.visible=id==='U1';pair.visible=id==='U4'
   drop.visible=puddle.visible=id==='U3'
  },
  update(id,t){
   if(id==='U1'){
    const a=.02+1.12*handleAt(t),c=Math.cos(a),s=Math.sin(a)
    handle(v=>{
     for(let i=0;i<v.length;i+=3){
      const x=v[i]-1.02,y=v[i+1]-1.37
      v[i]=1.02+x*c-y*s;v[i+1]=1.37+x*s+y*c
     }
    })
    stream.position.x=.009*Math.sin(t*21)
   }
   if(id==='U3'){
    drop.position.y=2.36*(1-(t*1.76%1)**2)
    puddle.scale.setScalar(Math.min(1,.15+t/26))
   }
  },
  stop(id){if(id==='U1')handle()}
 }
}

// A broad toe, narrower heel and mirrored instep. The toes point toward Entry.
function chappal(g,side){
 const rim=Array.from({length:40},(_,i)=>{
  const t=i*Math.PI/20,z=-Math.cos(t)
  const arch=Math.exp(-((z-.28)**2)/.09)
  const width=.069-.008*z-.008*arch
  const x=width*Math.sin(t)*(1+.42*z*z)+side*(.007*arch+.004*z)
  return [x,.149*z]
 })
 const edge=(scale,y)=>rim.map(([x,z])=>[x*scale,y,z*scale])
 let lower=edge(.94,.003)
 function layer(scale,y,color){
  const upper=edge(scale,y)
  for(let i=0;i<rim.length;i++){
   const j=(i+1)%rim.length
   g.tri(lower[i],upper[i],upper[j],color,'rubber')
   g.tri(lower[i],upper[j],lower[j],color,'rubber')
  }
  lower=upper
 }
 layer(1,.01,0x112b45)
 layer(1,.018,0x16416a)
 layer(1,.023,0xffdb83)
 layer(1,.032,0x1468a4)
 layer(.94,.037,0x57b6e0)
 for(let i=0;i<rim.length;i++)g.tri([0,.037,0],lower[(i+1)%rim.length],lower[i],0x137bb9,'rubber')

 // Raised, two-tone straps over a short toe post.
 const toe=-side*.012
 g.rod([toe,.037,-.09],[toe,.074,-.09],.006,0xb35413,'rubber')
 for(const s of [-1,1]){
  const strap=Array.from({length:13},(_,i)=>{
   const u=i/12
   return [toe*(1-u)+s*.057*u,.074-.037*u+.023*Math.sin(Math.PI*u),-.09+.134*u]
  })
  g.line(strap,.015,0xffad19,'rubber',12,true)
  g.line(strap.map(([x,y,z])=>[x,y+.014,z]),.003,0xffeb99,'rubber',6)
 }
 g.ball(toe,.075,-.09,.018,.016,.018,0xffc124,'rubber',14)
 // Small sunburst printed on each heel.
 for(let i=0;i<8;i++){
  const t=i*Math.PI/4
  g.ball(.018*Math.sin(t),.038,.091+.018*Math.cos(t),.006,.001,.006,0xffeba3,'paint',8)
 }
 g.ball(0,.038,.091,.01,.002,.01,0xffb422,'paint',10)
}
