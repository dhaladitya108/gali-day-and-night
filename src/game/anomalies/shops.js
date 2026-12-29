export function shops({add,parts,setPlates}){
 const banner=parts.banner('tint'),letters=parts['lettering-1:1']('uv')
 const footShutter=parts['shutter-1:2']('position')
 const openShutter=parts['shutter-1:5']('position')
 const shop=add(g=>g.group(-2,0,47.19,-Math.PI/2,()=>{
  // A dark, empty shop behind the fully raised shutter.
  g.box(0,1.08,0,2.96,2.16,.02,0x080708,'rubber')
  for(const side of [-1,1])g.box(side*1.45,1.08,-.09,.075,2.16,.19,0x685446,'rust')
  g.box(0,.055,-.105,2.89,.11,.21,0x796958,'stone')
  for(const y of [.97,1.41,1.85]){
   g.box(0,y,-.055,2.81,.038,.084,0x432e21,'wood')
  }
  g.box(0,.46,-.085,2.81,.73,.14,0x30201a,'wood')
  g.box(0,.84,-.109,2.84,.06,.2,0x765039,'wood')
 }))
 const feet=add(g=>{
  // Recess the figure behind the raised slats, with toes over the sill.
  g.box(-2.044,.54,36.03,.014,1.08,2.94,0x090707)
  g.box(-1.86,.031,36.03,.36,.062,2.94,0x635449,'stone')
  for(const side of [-1,1]){
   g.box(-1.972,1.32,36.03+side*1.43,.21,2.64,.08,0x64594c,'rust')
   g.group(-1.966+side*.01,.062,36.03+side*.14,-side*.12,()=>bareFoot(g,side))
  }
 })
 const posterX=-1.72,posterZ=39.15,unit=.63/768
 add(g=>g.sign(posterX,1.67,posterZ,.63,.78,-Math.PI/2,(c,w,h)=>{
  c.fillStyle='#d9b778';c.fillRect(0,0,w,h)
  c.fillStyle='#772518';c.font='bold 126px Noto';c.textAlign='center';c.fillText('रामलीला',384,160)
  function oval(x,y,a,b,col){c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=col;c.fill()}
  oval(384,512,264,326,'#522618');oval(384,550,213,292,'#dc8043')
  for(let x of [294,474]){
   oval(x,468,67,38,'#ffe7ae')
   oval(x,404,76,13,'#341607');oval(x,668,102,32,'#381a11')
  }
  for(let i=0;i<220;i++)c.clearRect(i*37%768,i*117%h,21,5)
  for(let i=0;i<32;i++)c.clearRect(i*24,h-32-i%5*14,24,98)
 }))
 // Slide one transparent layer over the print without repainting the atlas.
 // The eye centres are 180 artwork pixels apart, just above the midpoint.
 const pupils=add(g=>g.sign(posterX+.001,1.676,posterZ,248*unit,70*unit,-Math.PI/2,(c,w,h)=>{
  for(const side of [-1,1]){
   const x=w*(.5+side*90/248)
   c.fillStyle='#24120b'
   c.beginPath();c.ellipse(x,h/2,w*26/248,h*29/70,0,0,Math.PI*2);c.fill()
  }
 }))
 const glance=35*unit
 function lift(shutter,h,offset=0){
  shutter(v=>{
   for(let i=0;i<v.length;i+=3){
    v[i]+=offset
    v[i+1]+=h*Math.max(0,1-v[i+1]/2.2)
   }
  })
 }
 return {
  start(id,n){
   pupils.position.z=id==='S2'?0:-glance
   feet.visible=id==='S1'
   // The original shutter sits flush with the wall. Bring it onto the
   // outer tracks so its solid backing occludes the tops of both legs.
   if(feet.visible)lift(footShutter,1,.16)
   shop.visible=id==='X2'
   if(shop.visible)lift(openShutter,2.08)
   if(id==='S3')setPlates(n)
   if(id==='S4')banner(v=>{for(let i=0;i<v.length;i+=4)v.fill(12,i,i+3)})
   if(id==='S5')letters((v,o)=>{for(let i=0;i<8;i+=2)v[i]=o[0]+o[2]-o[i]})
  },
  update(id,t,walker){
   if(id!=='S2')return
   // The poster faces +X. Its right edge points down the lane (-Z in Three).
   const along=walker.z-posterZ
   const depth=Math.max(.25,walker.x-posterX)
   pupils.position.z=-glance*along/Math.hypot(along,depth*.65)
  },
  stop(id){
   if(id==='S1')footShutter()
   if(id==='X2')openShutter()
   if(id==='S2')pupils.position.z=-glance
   if(id==='S3')setPlates()
   if(id==='S4')banner()
   if(id==='S5')letters()
  }
 }
}

// Horizontal sections from heel to calf. Local +x points out into the lane.
function bareFoot(g,side){
 const skin=0xb87854
 function loft(rows,material,folds=0){
  const n=24
  let previous
  g.smooth(()=>{
   for(const [y,x,length,width,color] of rows){
    const ring=Array.from({length:n},(_,i)=>{
     const a=i*2*Math.PI/n
     const r=1+folds*(Math.sin(6*a+y*5)+.4*Math.cos(9*a-y*8))
     const arch=material==='skin'&&y<.05?Math.max(0,-side*Math.sin(a))**4:0
     return [x+length*r*Math.cos(a),y+arch*.015,width*r*Math.sin(a)]
    })
    if(previous)for(let i=0;i<n;i++){
     const j=(i+1)%n
     g.tri(previous[i],ring[i],ring[j],color,material)
     g.tri(previous[i],ring[j],previous[j],color,material)
    }
    previous=ring
   }
  })
 }
 g.ball(.075,.001,0,.147,.003,.062,0x382720,'rubber',20)
 loft([
  [0,.067,.112,.046,skin],[.013,.067,.119,.056,0x925439],
  [.032,.066,.119,.058,skin],[.051,.055,.108,.052,0xc98c67],
  [.076,.025,.078,.045,skin],[.112,0,.047,.039,skin],
  [.15,-.007,.044,.036,skin],[.24,-.02,.052,.046,0xa4684b],
  [.34,-.027,.065,.057,0x774733]
 ],'skin')
 for(const s of [-1,1])g.ball(-.012,.104,s*.034,.018,.021,.01,skin,'skin',12)
 // Big toes face inward. Each toe has its own length and nail.
 for(const [offset,tip,r] of [[-.041,.232,.016],[-.012,.23,.012],[.011,.22,.011],[.032,.208,.01],[.05,.19,.009]]){
  const z=side*offset
  g.ball((tip+.143)/2,r+.003,z,(tip-.143)/2,r,r,0xc38561,'skin',16)
  g.ball(tip-r,.003+1.78*r,z,r*.56,.002,r*.63,0xe2ae8e,'skin',10)
 }
 loft([
  [.245,-.02,.05,.047,0x151319],[.245,-.02,.076,.076,0x151319],
  [.253,-.02,.078,.077,0x39343c],[.27,-.02,.075,.073,0x302c36],
  [.285,-.02,.077,.075,0x493f44],[.31,-.02,.071,.07,0x302c36],
  [.43,-.025,.082,.083,0x332f39],[.54,-.018,.077,.077,0x282630],
  [.58,-.016,.087,.081,0x39333a],[.64,-.02,.081,.079,0x312e37],
  [.89,-.046,.062,.095,0x27242c],[1.12,-.046,.062,.104,0x211e26]
 ],'fabric',.052)
}
