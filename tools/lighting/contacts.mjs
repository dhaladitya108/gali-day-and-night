// Project the lower two metres of geometry into a height field, then
// integrate occlusion at increasing radii. In the atlas, the two streets
// run parallel so the bake uses only 512 x 4096 single-channel texels.
import {city} from '../../src/scene/city.js'
import {writeFileSync} from 'node:fs'
const fake=new Proxy({}, {get(){return ()=>fake}})
global.document={createElement:()=>({getContext:()=>fake})}
const g=city()
const W=512,H=4096,N=W*H
let field=new Float32Array(N).fill(10)
const min=Math.min,max=Math.max
for(let [lane,b] of g.batches.entries()){
 const turn=lane>=3,p=b.p
 for(let i=0;i<b.i.length;i+=3){
 let a=b.i[i]*3,d=b.i[i+1]*3,e=b.i[i+2]*3
 let rise=turn?max(0,min(1.92,Math.floor((p[a]-6.05)*2.5+1.0001)*.16)):0
 let h=p[a+1]-rise,j=p[d+1]-rise,k=p[e+1]-rise
 if(max(h,j,k)<.019||min(h,j,k)>2)continue
 let x=turn?384+36*(p[a+2]+51):128+36*p[a]
 let z=turn?64*(p[a]+4):64*(4-p[a+2])
 let u=(turn?p[d+2]-p[a+2]:p[d]-p[a])*36,v=(turn?p[d]-p[a]:p[a+2]-p[d+2])*64
 let r=(turn?p[e+2]-p[a+2]:p[e]-p[a])*36,s=(turn?p[e]-p[a]:p[a+2]-p[e+2])*64
 let n=1+Math.ceil(max(Math.hypot(u,v),Math.hypot(r,s))*1.53)
 for(let t=0;t<=n;t++)for(let f=0;f<=n-t;f++){
 let ix=x+(u*t+r*f)/n|0,iz=z+(v*t+s*f)/n|0
 if(ix<0||ix>=W||iz<0||iz>=H)continue
 let height=h+((j-h)*t+(k-h)*f)/n
 if(height>.012)field[ix+W*iz]=min(field[ix+W*iz],height)
 }
 }
}
let a=new Float32Array(N),b=new Float32Array(N),out=new Float32Array(N)
function blur(step,r){
 for(let s=0;s<step;s++) {
 let acc=0
 for(let i=s-r*step;i<N;i+=step){
 acc+=(a[i+r*step]||0)-(a[i-(r+1)*step]||0)
 if(i>=0)b[i]=acc/(2*r+1)
 }}
 ;[a,b]=[b,a]
}
for(let [size,strength] of [[.037,.9],[.12,1.05],[.39,1.72],[.89,1.68]]){
 for(let i=0;i<N;i++)a[i]=Math.exp(-field[i]/(size*1.72))
 for(let t=0;t<2;t++){blur(1,Math.round(size*20));blur(W,Math.round(size*36))}
 for(let i=0;i<N;i++)out[i]+=a[i]*strength
}
writeFileSync(new URL('../../assets/lighting/contacts.bin',import.meta.url),Uint8Array.from(out,v=>Math.round(Math.exp(-v)*255)))
