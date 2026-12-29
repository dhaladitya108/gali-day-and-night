export function steps({add}){
 const petals=add(marigoldTrail)
 const chalk=add(g=>{
  for(let j=0;j<12;j++)g.sign(6.025+.4*j,.078+j*.16,51,.24,.12,Math.PI/2,(c,w,h)=>{
   c.font='bold 370px Georgia';c.textAlign='center';c.fillStyle='#fffde9';c.fillText(12-j,384,324)
  })
 })
 const figure=add(g=>{
  for(const [x,y,w,h] of [[.896,1.625,1.27,1.31],[7.825,2.7,1.18,.94]]){
   for(let i=0;i<8;i++)g.box(x+(i-3.5)*w/8,y,52.21,w/8-.006,h,.055,0x315364,'wood')
   for(let s of [-1,1])g.box(x,y+s*.29,52.16,w,.076,.044,0x202c2f,'wood')
  }
  g.box(3.3,2.255,52.19,1.13,.84,.035,0x9d5b23,'glow')
  g.ball(3.3,2.43,52.12,.123,.156,.093,0x100e0d)
  g.ball(3.3,2.06,52.12,.25,.31,.104,0x12100f)
  for(let x of [2.74,3.86])g.box(x,2.255,52.12,.06,.93,.08,0x4c3621,'wood')
 })
 const rangoli=add(g=>g.sign(0,0,0,1.66,2.2,0,(c,w,h)=>drawRangoli(c,w,h,g.random)))
 rangoli.rotation.x=-Math.PI/2
 rangoli.position.set(2.39,.006,-51.2)
 return {start(id){[petals,chalk,figure,rangoli].forEach((m,i)=>m.visible=id==='T'+(i+1))}}
}

// A torn garland leaves alternating clusters of blooms and scattered florets.
function marigoldTrail(g){
 const rand=g.random,tau=Math.PI*2
 const orange=[0xbc4006,0xe76105,0xff8010,0xffa221]
 const gold=[0xd67700,0xf89302,0xffba09,0xffd539]

 // Narrow base, cupped blade, and a split, ruffled outer rim.
 function petal(x,y,z,angle,length,width,rise,colors){
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(u,v,h)=>[x+c*u*length-s*v*width,y+h,z+s*u*length+c*v*width]
  const base=point(0,0,0),mid=point(.61,0,.47*rise)
  const tip=point(.94,0,rise),edge=colors[2+Math.floor(rand()*2)]
  for(const side of [1,-1]){
   const fold=point(.59,.78*side,.58*rise+.26*width)
   const rim=point(.91,side,rise+.2*width)
   const lobe=point(1+rand()*.09,.48*side,rise+.34*width)
   const face=(a,b,c,color)=>side>0?g.tri(a,b,c,color,'petal'):g.tri(a,c,b,color,'petal')
   face(base,mid,fold,colors[1])
   face(mid,rim,fold,colors[2])
   face(mid,lobe,rim,edge)
   face(mid,tip,lobe,edge)
  }
 }

 function bloom(x,y,z,r,colors){
  g.ball(x,y+r*.12,z,r*.78,r*.13,r*.78,0x623908,'petal',10)
  g.ball(x,y+r*.56,z,r*.82,r*.56,r*.82,colors[0],'petal',12)
  // Successive rings stand more upright towards the centre.
  const heights=[.64,.91,1.08,1.15,1.17]
  const tilt=(rand()-.5)*.27
  for(let ring=0;ring<heights.length;ring++){
   const count=18-ring*3,offset=rand()*tau
   for(let i=0;i<count;i++){
    const a=offset+tau*(i+.22*rand())/count
    const radius=r*(.53-.125*ring)
    const base=.14+.154*ring
    const height=heights[ring]+.16*rand()+tilt*Math.cos(a)
    petal(x+Math.cos(a)*radius,y+r*base,z+Math.sin(a)*radius,
     a+.3*rand(),r*(.49-.092*ring),r*(.24-.019*ring),r*(height-base),colors)
   }
  }
 }

 for(let j=0;j<12;j++){
  const x=6.05+j*.4,y=.157+j*.16
  // Keep the fifth cluster clear of the cylinder on the stair.
  const center=j===4?50.88:51+.32*Math.sin(.69*j-.7)+.14*(rand()-.5)
  const count=[3,1,0,4,2,0,1,3,1,0,2,4][j]
  for(let i=0;i<count;i++){
   const z=center+(i-(count-1)/2)*.135+.025*rand()
   bloom(x+.08+.135*(i%2)+.093*rand(),y,z,.052+.016*rand(),rand()<.65?orange:gold)
  }
  for(let i=0;i<22+count*5;i++){
   const spread=i%4===0?1.1:.48
   petal(x+.073+.255*rand(),y+.002+.003*rand(),center+spread*(rand()-.5),
    tau*rand(),.024+.027*rand(),.009+.009*rand(),.003+.011*rand(),rand()<.65?orange:gold)
  }
 }
}

// Draw the powder once into the play atlas, including the marks left by feet.
function drawRangoli(c,w,h,random){
 const white='#fff6da',tau=Math.PI*2
 function dot(x,y,r,color){
  c.fillStyle=color
  c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function border(width=7){
  c.lineWidth=width;c.strokeStyle=white;c.stroke()
 }
 function repeat(count,offset,draw){
  for(let i=0;i<count;i++){
   c.save()
   c.rotate(tau*(i+offset)/count+.013*(random()-.5))
   const size=.985+.03*random()
   c.scale(size,size)
   draw(i)
   c.restore()
  }
 }
 function petal(start,end,width,from,to){
  const mid=(start+end)/2
  const fill=c.createLinearGradient(0,-start,0,-end)
  fill.addColorStop(0,from);fill.addColorStop(1,to)
  c.beginPath();c.moveTo(0,-start)
  c.bezierCurveTo(-width,-mid+20,-width*.56,-mid-35,0,-end)
  c.bezierCurveTo(width*.64,-mid-36,width,-mid+18,0,-start)
  c.fillStyle=fill;c.fill();border()
 }
 c.save()
 c.translate(w/2,h-380)
 c.lineCap='round'
 dot(0,0,266,'#134451');border(9)
 repeat(24,0,()=>{
  c.beginPath()
  for(let i=0;i<=40;i++){
   const a=i*.245,r=39-i*.89
   c.lineTo(Math.sin(a)*r,-304+Math.cos(a)*r)
  }
  border(7)
  dot(0,-353,5+random()*3,white)
 })
 repeat(12,.5,()=>{
  petal(106,247,54,'#00646d','#61d78a')
  dot(0,-211,7,white)
 })
 repeat(12,0,()=>{
  petal(61,254,84,'#8e1347','#ff497a')
  petal(80,206,44,'#ed4114','#ffcd27')
  dot(0,-161,8,white)
 })
 dot(0,0,99,'#621641');border()
 repeat(24,0,()=>dot(0,-83,5,white))
 repeat(8,.5,()=>petal(4,68,30,'#ef5d0b','#ffe041'))
 dot(0,0,27,'#b32330');border(5)
 dot(0,0,12,'#ffbf18')
 c.restore()

 // Alternating arches, toe pads and broken heels point toward the wall.
 for(let i=0;i<5;i++){
  const side=i%2?1:-1
  c.save()
  c.translate(w/2+94+side*39+i*8,h-305-i*132)
  c.rotate(side*.13+.045);c.scale(side*1.12,1.06)
  c.beginPath()
  c.moveTo(-20,-26)
  c.bezierCurveTo(-23,-48,21,-45,23,-24)
  c.bezierCurveTo(27,-4,13,16,15,33)
  c.bezierCurveTo(14,57,-19,56,-15,30)
  c.bezierCurveTo(-8,4,-16,-3,-20,-26)
  c.strokeStyle='#583127';c.lineWidth=9;c.stroke()
  c.fillStyle=i<3?'#fff4da':white;c.fill()
  for(let j=0;j<5;j++){
   const x=-16+10*j,y=-54+j*j*.85,r=7.6-j
   dot(x,y,r+2,'#683824');dot(x,y,r,white)
  }
  for(let j=0;j<170;j++){
   const x=(random()-.5)*52,y=random()*95-44
   if(j%3)c.clearRect(x,y,random()*5,random()*4)
   else dot(x*1.4,y,random()*2,white)
  }
  c.restore()
 }

 // Disturb the edges and vary powder density without changing the layout on restart.
 const image=c.getImageData(0,0,w,h),pixels=image.data,source=pixels.slice()
 for(let i=0;i<pixels.length;i+=4){
  const radius=random()<.12?9:3
  const dx=Math.round((random()-.5)*radius),dy=Math.round((random()-.5)*radius)
  const j=i+4*(dx+w*dy)
  if(j<0||j>=pixels.length)continue
  const grain=.65+random()*.56
  for(let k=0;k<3;k++)pixels[i+k]=source[j+k]*grain
  pixels[i+3]=random()<.084?0:source[j+3]
 }
 c.putImageData(image,0,0)
}
