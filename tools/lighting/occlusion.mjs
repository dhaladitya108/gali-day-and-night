// Local occlusion bake for the small mechanical parts missed by the GI grid.
// Work on one street at a time at 2.5 cm, with 48 Fibonacci directions.
import {city} from '../../src/scene/city.js'
import {writeFileSync} from 'node:fs'
const ctx=new Proxy({},{get:()=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const dirs=Array.from({length:48},(_,i)=>{
 let y=(i+.5)/24-1,t=i*2.39996323,r=Math.sqrt(1-y*y)
 return [r*Math.cos(t),y,r*Math.sin(t)]
})
let buffers=[]
for(let [lane,{p,i,n,c}] of city().batches.entries()){
 const W=340,H=150,S=W*H,grid=new Uint8Array(S*1160)
 const turn=lane>2,base=[-3,12,27,2.05,16.05][lane]
 const v=new Float32Array(p.length)
 for(let a=0;a<p.length;a+=3){
  v[a]=170+40*(turn?p[a+2]+51:p[a])
  v[a+1]=8+40*(p[a+1]-(lane===4?1.92:0))
  v[a+2]=64+40*((turn?p[a]:-p[a+2])-base)
 }
 for(let j=0;j<i.length;j+=3){
  let a=i[j]*3,b=i[j+1]*3,d=i[j+2]*3
  let x=v[a],y=v[a+1],z=v[a+2]
  if(Math.min(y,v[b+1],v[d+1])>=H)continue
  let u=v[b]-x,f=v[b+1]-y,w=v[b+2]-z,r=v[d]-x,s=v[d+1]-y,t=v[d+2]-z
  let N=Math.ceil(Math.max(Math.hypot(u,f,w),Math.hypot(r,s,t))*1.26)
  for(let l=0;l<=N;l++)for(let k=0;k<=N-l;k++){
   let X=x+(l*u+k*r)/N|0,Y=y+(l*f+k*s)/N|0,Z=z+(l*w+k*t)/N|0
   if(X>=0&&X<W&&Y>=0&&Y<H)grid[X+W*Y+S*Z]=1
  }
 }
 const result=Buffer.alloc(p.length/3,255)
 for(let a=0;a<v.length;a+=3){
  let x=v[a],y=v[a+1],z=v[a+2]
  let mat=c[a/3*4+3]
  if(y>H-12||mat<8&&mat!==6||mat===13||mat===15)continue
  let nx=n[a+(turn?2:0)],ny=n[a+1],nz=turn?n[a]:-n[a+2]
  let occ=0,total=0
  for(let j=0;j<dirs.length;j++){
   let D=dirs[j],u=D[0],f=D[1],w=D[2],weight=.25+.75*Math.abs(nx*u+ny*f+nz*w)
   total+=weight
   for(let q=1.65;q<19;q+=1.18){
    if(grid[(x+q*u|0)+W*(y+q*f|0)+S*(z+q*w|0)]){
     occ+=weight*(1-q/24);break
    }
   }
  }
  result[a/3]=255*Math.max(.15,1-Math.max(0,occ/total-.21)*1.36)
 }
 buffers.push(result)
}
writeFileSync(new URL('../../assets/lighting/occlusion.bin',import.meta.url),Buffer.concat(buffers))
