export function build(g){
 const {lane,box,rod,ring,line,ball,random:R,floor,block}=g,T=2*Math.PI,iron=0x504940
 lane(1)
 box(0,-.11,4.5,2,.22,15,0xf5f0e8,'concrete')
 box(-.36,3.63,4.5,1.36,.18,15,0x998673,'concrete')
 box(.8,3.63,4.5,.62,.18,15,0x9e927e,'concrete')
 for(let z=-2;z<12;z+=4.95)box(0,3.48,z,1.8,.12,.1,iron,'rust')
 for(let i=0;i<3;i++)box(-.68-.064*i,.068+i*.134,3.83,.44-.128*i,.136,1.2-i*.06,0xeee2cc,'stone')
 block(-.68,3.83,.44,1.2)
 rod([.03,0,2.46],[.03,.009,2.46],.327,0xab9f91,'concrete',48)
 for(let r of [.334,.305])ring(.03,.007,2.46,r,.006,'y',0xab9675,'rust',48)
 for(let x of [-.166,.226])box(x,.01,2.46,.048,.006,.021,0x34302c)
 for(let i=0;i<8;i++){let t=i*T/8;ball(.03+.32*Math.cos(t),.012,2.46+.32*Math.sin(t),.014,.006,.014,iron,'rust',6)}
 lane(2);box(0,-.1,7.5,3.4,.2,15,0xeceae4,'paver')
 lane(3);box(0,-.1,12.675,4.1,.2,25.35,0xe6dfdb,'paver')
 lane(4);box(0,-.1,2,2.82,.2,4,0xb4afa9,'stone')
 for(let i=0;i<12;i++){
 let x=-1.37
 while(x<1.35){
 let w=Math.min(1.37-x,.56+R()*.72);if(1.37-x-w<.32)w=1.37-x
 let z=4+i*.4+R()*.014,y=.16*i
 box(x+w/2,y+.066,z+.203,w-.003,.18,.41,0xded8d3,'stone')
 box(x+w/2,y+.146,z+.018,w-.006,.025,.055,0xddd5cf,'stone',0,-.12)
 x+=w
 }}
 box(0,1.79,11.4,2.76,.26,5.2,0xd0d0cd,'stone')
 box(0,.002,1.45,1.95,.008,.59,0x171719)
 for(let i=0;i<10;i++)rod([-.97,.014,1.18+i*.06],[.97,.014,1.18+i*.06],.019,0x928e89,'metal',12)
 for(let x of [-.96,0,.96])box(x,.018,1.45,.044,.025,.62,iron,'rust')
 lane(5);box(0,-.12,11.5,6.4,.24,23,0xffefd6,'concrete')
 for(let i=1;i<=5;i++){
 lane(i)
 let W=[0,.88,1.62,2.05,1.35,3.1][i],L=[0,12,15,22.55,14,23][i],k=i===3?2:1
 for(let s of [-1,1]){
 let X=s*(W-.12)
 for(let station=.2;station<L;station+=2.7+R()*4){
 // Keep drains on the jambs beside the lettered shutter and open shop.
 let z=station
 if(i===3&&s===-1){
  if(station>4.3&&station<6.8)z=4.02
  if(station>18.66&&station<21.71)z=18.55
 }
 let h=floor(z),r=.032+.038*R(),c=R()<.65?0xbcb4a4:0x625a4f
 if(i===1&&s<0&&z>2&&z<5.5)continue
 line([[X,h,z],[X,h+3,z],[X-.13*s,h+3.27,z],[X-.13*s,h+6.9,z]],r,c,'rust',10)
 for(let j=0;j<5;j++)rod([X,h+.18+j*.66,z],[X,h+.23+j*.66,z],r+.012,iron,'rust')
 if(i===1||R()<.28)continue
 let y=h+2+R()*.66
 box(X,y,z+.21,.21,.44,.285,0xa5987d,'rust')
 box(X-s*.12,y,z+.21,.08,.32,.225,0x38352f)
 box(X-s*.165,y+.06,z+.21,.018,.11,.15,0x969387,'glass')
 for(let j=0;j<6;j++)line(Array.from({length:11},(_,a)=>[X-s*.13-s*.14*Math.sin(a*.35),y-.1+.2*a-.59*Math.sin(a*.5),z+.17+.32*Math.sin(a*.55+j*.5)*Math.sin(a*.27)]),.009,0x211e1a)
 }
 for(let j=0;j<5*k;j++){
 let y=(i===1?2.6:3.2)+R()*(i===1?.75:3),x=X-s*R()*.32
 line(Array.from({length:35},(_,a)=>[x+.07*Math.sin(a*.56+j),floor(L*a/34)+y+.15*Math.sin(a*.83+j),L*a/34]),R()*.018+.006,0x24211e)
 }
 for(let j=0;j<(i===1?4:L*.68*k);j++){
 let z=R()*L,d=R()*6-2,y=(i===1?2.97:3.35)+R()*(i===1?.4:5),f=R()*1.5-.6,sag=R()*.87+.06
 line(Array.from({length:16},(_,a)=>{let u=a/15;return [s*W*(1-2*u),floor(z)+y+f*u-sag*4*u*(1-u),z+u*d]}),.005+R()*.011,0x201d1b,'rubber',4)
 }
 if(i!==1)for(let j=0;j<k*3;j++){
 let z=i===2&&s===-1&&j===0?3.45:R()*L,y=floor(z)+(i===2&&j===0?3.85:3.2+R()*2.7),r=i===2&&j===0?.68:.12+.21*R()
 line(Array.from({length:161},(_,a)=>{let t=a*.31;return [X-s*(.28+.056*Math.cos(t*1.12)+.00065*a),y+r*Math.cos(t)*(1+.1*Math.sin(t*.79)),z+r*Math.sin(t)*(.87+.15*Math.sin(t*.72))]}),.013,0x191a18,'rubber')
 }
 if(i===3||i===5){
 for(let z=3;z<L;z+=7){
 let y=4+R()*1.7
 for(let q=0;q<4;q++){
 let c=[0xb39e8a,0x39898b,0x8e3032,0xdda344,0xe3dbbf][Math.floor(R()*5)],h=.45+R()*.7
 for(let a=0;a<10;a++){
 let p=(u,v)=>[X-s*(.48+.047*Math.sin(u*1.85)+v*.08),y-v*h+.051*Math.cos(u*.5),z+q*.51+u*.044]
 g.tri(p(a,0),p(a+1,0),p(a,1),c,'fabric');g.tri(p(a+1,1),p(a+1,0),p(a,1),c,'fabric')
 }}
 }}
 for(let j=0;j<L*9;j++){let z=R()*L,x=s*(W-.05-R()**3*.62),r=.006+R()**3*.034;box(x,floor(z)+.003,z,r,r*.59,r*1.36,R()<.63?0x8b7765:0xd7c8b5,'stone',R()*6,R()*.5)}
 }
 if(i>1){
 let z=L*.43,y=floor(z)+4.24
 line([[W,y-.7,z],[W-.33,y,z],[W-1.02,y+.24,z]],.029,iron,'metal')
 ball(W-1.12,y+.19,z,.33,.09,.143,0x514f47,'metal')
 ball(W-1.12,y+.14,z,.272,.065,.12,0xe1e0ca,'glass')
 }
 }
}
