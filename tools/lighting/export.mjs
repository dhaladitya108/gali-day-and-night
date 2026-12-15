// Pipe this compact little-endian scene stream to trace.cpp
import {city} from '../../src/scene/city.js'
import {charts} from '../../src/render/charts.js'
const dummy=new Proxy({},{get:()=>()=>dummy})
globalThis.document={createElement:()=>({getContext:()=>dummy})}
const {batches}=city()
const items=charts(batches)
const buf=new Float32Array(batches.reduce((s,b)=>s+b.i.length/3,0)*12)
let k=0
for(let {i,p,c} of batches)for(let f=0;f<i.length;f+=3){
 let j=i[f]*4,m=c[j+3]
 if(m===15)continue
 for(let a=f;a<f+3;a++){
  let idx=i[a]*3
  for(let l=0;l<3;l++)buf[k++]=p[idx+l]
 }
 let gain=[.64,.31,.36,.27,.4,.45,.25,.4,.74,.79,.39,.14,.6,1,.13][m]??.5
 for(let l=0;l<3;l++)buf[k++]=gain*(c[j+l]/255)**1.85
}
let rect=[]
for(let {lane,j,x,y,w,h} of items){
 const {p,n}=batches[lane],a=j*3
 rect.push(x,y,w,h,...p.slice(a,a+3),...p.slice(a+3,a+6),...p.slice(a+9,a+12),...n.slice(a,a+3))
}
console.error(items.length,'charts with',items.reduce((s,r)=>s+r.w*r.h,0),'texels')
for(let v of [new Uint32Array([k/12,items.length]),buf.subarray(0,k),new Float32Array(rect)])process.stdout.write(Buffer.from(v.buffer,v.byteOffset,v.byteLength))
