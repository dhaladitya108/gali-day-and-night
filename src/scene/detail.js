// Service connections, transformers and patched conduits, cut off at
// different heights as older buildings meet later additions.
export function build(g){
 const {lane,box,line,rod,ring,group,tri,random:R}=g
 const wire=0x211e1b,iron=0x43413a
 for(let i of [2,3,4,5]){
  lane(i)
  let w=[0,0,1.62,2.05,1.35,3.1][i]
  let length=[0,0,15,22,13,22][i]
  for(let s of [1,-1]){
   let sets=i===3?8:3
   for(let k=0;k<sets;k++){
    let start=R()*1.6,y=2.8+R()*1.4,depth=.28+R()*.49
    let dy=R()-.5
    for(let j=0;j<2+(k%3);j++){
     let amp=R()*.21
     line(Array.from({length:42},(_,q)=>{
       let t=q/41,z=start+t*length
       return [s*(w-depth+.15*Math.sin(z*1.48+k*3)+R()*.014),g.floor(z)+y+dy*t+.031*j-(.19+amp)*Math.abs(Math.sin(z*.76+.8*k)),z]
     }),.005+.007*R(),wire,'rubber',4)
    }
   }
   for(let z=i===3?3.68:3.1;z<length;z+=3.38+R()*.53){
    let h=g.floor(z)+.27*Math.cos(z*5.72+s*7.06)
    if(i===3||i===2&&s>0&&z>4||i===5&&z>6)group((w-.23)*s,2.37+h,z,s*1.5708,()=>{
     box(0,.02,0,.44,.63,.09,0x86694f,'rust')
     box(-.04,.046,-.1,.297,.416,.15,0xa3977b,'paint')
     box(-.04,.093,-.181,.192,.15,.026,iron,'metal')
     box(-.04,.084,-.2,.128,.055,.018,0x101414)
     for(let x of [-.122,.052])rod([x,-.143,-.08],[x,-.28,-.08],.019,iron)
     for(let j=0;j<7;j++){
      let dx=R()*.14,bend=R()*.31
      line(Array.from({length:19},(_,k)=>{let t=k/18
       return [-.12+dx+.56*t+.14*Math.sin(t*8+j*.38),1.43*t*t-.193-(.51+bend)*Math.sin(3.25*t),-.1-.18*Math.sin(t*4)-.019*j]
      }),.006+R()*.005,wire,'rubber',4)
     }
    })
    for(let k=0;k<4;k++){
     let y=3.+R()*3,d=R()*5-2,f=R()*2-.8
     line(Array.from({length:19},(_,j)=>{let t=j/18;return [s*(w-.32)*(1-2*t),y+h+f*t-(.15+.09*k)*4*t*(1-t),z+d*t]}),.005+.006*R(),wire,'rubber',4)
    }
   }
  }
 }
 lane(2)
 // Bundle draped over the projecting edge of the verandah
 for(let i=0;i<10;i++){
 let a=.49+R()*.12,b=.38+.12*R(),y=3.59+R()*.21
 line(Array.from({length:40},(_,j)=>{let t=j*.173;return [-.68+.09*Math.cos(t*2+i*.4)-i*.019,y+a*Math.cos(t),4.63+b*Math.sin(t)+i*.009]}),.012,0x141719,'rubber',6)
 }
 line([[-.9,3.67,4.56],[-.8,3.05,4.92],[-.84,2.64,4.86],[-.98,2.45,4.47],[-1.25,2.39,4.07],[-1.37,2.71,3.84]],.019,wire)
 lane(3)
 // Washed shirts and towels along a line that passes behind the meter bank.
 for(let s of [-1,1])for(let z of (s>0?[4.3,9.66,16.9]:[6.2,13.8])){
  let x=s*1.31
  line([[s*1.99,3.27,z-.46],[x,3.04,z],[x,2.94,z+.93],[x,3.03,z+1.84],[1.96*s,3.29,z+2.28]],.008,wire)
  for(let i=0;i<4;i++){
   let col=[0x97876d,0xadccb9,0x795644,0x23666e,0x998a84,0x294952][Math.floor(R()*6)],height=.33+R()*.52
   for(let a=0;a<16;a++){
    function p(t,v){return [x+.029*Math.sin(1.58*t+i+v)+v*.063,3-.04*Math.sin(i)-height*v+.044*Math.cos(.27*t+i),z+i*.466+t*.027+.061*v]}
    tri(p(a,0),p(a+1,0),p(a,1),col,'fabric')
    tri(p(a+1,1),p(a+1,0),p(a,1),col,'fabric')
   }
  }
 }
 lane(4)
 const rail=5.34,span=6.75
 rod([1.4,rail,span],[-1.4,rail,span],.028,iron)
 rod([.79,rail,span],[1.36,rail+.48,span],.02,iron)
 for(let j=0;j<3;j++){
 let x=-1.22+j*.073
 line([[x,.043,0],[x,.043,3.9],[x,.23,4.04],[x,2.03,8.68],[x,2.03,13.96]],.03,iron,'rust')
 }
 g.mark("banner",()=>{
 // Face the approach to the steps. Folds deepen below the fixed top hem.
 function cloth(i,j){
  const v=j/20,u=i/14
  return [(u-.5)*1.32-.08*v*v,
   rail-1.78*v-.06*v*Math.sin(Math.PI*u)+.03*v*Math.sin(i*1.6),
   span-v*(.19+.07*Math.sin(i*1.34+v)+.04*Math.cos(j*.43))]
 }
 for(let i=0;i<14;i++)for(let j=0;j<20;j++){
  const color=i===0||i===13||j===1||j===18?0xffb12b:0xf56309
  tri(cloth(i,j),cloth(i+1,j),cloth(i,j+1),color,'fabric')
  tri(cloth(i+1,j+1),cloth(i,j+1),cloth(i+1,j),color,'fabric')
 }

 })
 // Patched masonry returns and old fuse boxes beside the shutters
 lane(3)
 for(const [s,z,w,h] of [[1,2.42,.58,2.93],[-1,3.48,.54,3.63],[1,7.68,.46,3.31],[-1,10.42,.67,3.91]]){
  group(s*1.959,0,z,s*Math.PI/2,()=>{
   box(0,h/2,.02,w,h,.42,0xc4baa1,'plaster')
   box(0,.31,-.01,w+.03,.62,.49,0x7c7564,'concrete')
   box(.015,1.52,-.195,w*.94,.32,.018,0x2f5f4b)
   box(-.055,2.05,-.21,.37,.47,.155,0x9a8460,'rust')
   box(-.047,2.17,-.31,.21,.118,.076,0x453b31)
   box(-.047,2.17,-.353,.154,.075,.016,0x79918c,'glass')
   for(let j=0;j<4;j++)line([[-.146+.06*j,1.97,-.3],[-.165+.046*j,1.82,-.31],[-.26,1.69-.06*j,-.33],[-.28,1.99,-.31],[-.23,2.47,-.25],[.18,2.85,-.3]],.008,wire)
   rod([w*.42,.01,-.25],[w*.42,h,-.25],.036,0x927760,'rust')
   g.sign(0,1.24,-.208,w*.78,.59,0,(c,W,H)=>{
    c.fillStyle='#d1bf97';c.fillRect(0,0,W,H);c.fillStyle=s>0?'#914735':'#2c3232'
    c.textAlign='center';c.font='bold 201px serif';c.fillText('श्री',W/2,275,W*.89)
    c.font='bold 255px sans-serif';c.fillText(s>0?'६२':'A1',W/2,590,W*.96)
    for(let i=0;i<600;i++)c.clearRect(i*133.8%W,i*39.36%H,i%51,i%73)
   })
  })
 }
 // Crumpled plastic and split paper bags caught beside the pump
 lane(2)
 for(let j=0;j<73;j++){
  const x=j<40?.48+R()*.34:-1.4+R()*.36,z=j<40?5.18+R()*.78:5.62+R()*.51
  const size=.023+R()**3*.143,y=.006+R()*.035
  const col=[0xf2ead9,0xaca497,0xead3b6,0xa72819,0x175865,0xe8b234,0x343535][j%7]
  let prev=[x+size,y,z]
  for(let k=1;k<=7;k++){
   const next=[x+size*Math.cos(k*.9),y*R(),z+.7*size*Math.sin(k*.9)]
   tri(prev,next,[x,y+size*.57,z],col,'clean')
   prev=next
  }
 }
 lane(5)
 // Irregularly hung blouses and shopping bags between the packet strips.
 for(let i=0;i<8;i++){
  const z=4.06+i*.285,x=2.24-.12*Math.sin(i*2.14),h=2.32-R()*.36
  const col=[0x2d8384,0xffcd85,0x973c23,0xe1e4d5,0xe49336,0x6698b4,0xe5c38b,0x7e4131][i]
  rod([x,2.49,z],[x,h,z],.004,iron)
  let pt=(u,v)=>[x+(.11+.06*v)*Math.cos(u)+.018*Math.sin(7*u+v),h-v*(.42+.24*Math.cos(i*5))+.043*Math.sin(3*u),z+.084*Math.sin(u)+.12*v]
  for(let k=0;k<20;k++){
   let a=k*Math.PI/10,b=(k+1)*Math.PI/10
   tri(pt(a,0),pt(b,0),pt(a,1),col,'fabric')
   tri(pt(a,1),pt(b,0),pt(b,1),col,'fabric')
  }
 }
}
