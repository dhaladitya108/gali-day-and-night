// All authors work in metres, with positive depth down the street.
export const sections=[[0,0,0,0],[0,0,12,0],[0,0,27,0],[2.05,0,51,Math.PI/2],[16.05,1.92,51,Math.PI/2]]
export const floor=z=>.16*Math.min(12,Math.max(0,Math.floor((z-4)*2.5+1.00001)))
const kinds='plaster tile brick wood concrete paver rust stone paint clean metal rubber fabric glow glass sign person dog skin petal'.split(' ')
const sub=(a,b)=>a.map((v,i)=>v-b[i]), cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],unit=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const tau=Math.PI*2
export function builder(bake=false,size=4096){
 let seed=371697,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let batches=[],blocks=[],lights=[],m,idx,b,atlas,ctx,sx=0,sy=0,rh=0
 if(!bake){atlas=document.createElement('canvas');atlas.width=atlas.height=size;ctx=atlas.getContext('2d')}
 function lane(i){idx=i;let [x,y,z,t]=sections[i-1];m=[x,y,z,Math.cos(t),Math.sin(t)];b=batches[i-1]??={p:[],n:[],c:[],u:[],i:[],charts:[]}}
 function point([x,y,z]){return [m[0]+x*m[3]+z*m[4],m[1]+y,-m[2]-z*m[3]+x*m[4]]}
 function dir([x,y,z]){return [x*m[3]+z*m[4],y,x*m[4]-z*m[3]]}
 function group(x,y,z,t,fn){let old=m,p=point([x,y,z]),c=Math.cos(t),s=Math.sin(t);m=[p[0],p[1],-p[2],m[3]*c-m[4]*s,m[4]*c+m[3]*s];fn();m=old}
 function block(x,z,w,d){let [a,,h]=point([x,0,z]);let c=Math.abs(m[3]),s=Math.abs(m[4]);blocks.push([a,-h,(w*c+d*s)/2,(d*c+w*s)/2])}
 function light(x,y,z,color,power){lights.push([point([x,y,z]),col(color).slice(0,3).map(q=>q/255*power)])}
 function col(c,k){if(typeof c==='string'){if(c.length===4)c=c.replace(/[^#]/g,v=>v+v);c=parseInt(c.slice(1),16)}return [c>>16&255,c>>8&255,c&255,kinds.indexOf(k)]}
 function vertex(p,n,c,u=0,v=0){b.p.push(...point(p));b.n.push(...dir(n));b.c.push(...c);b.u.push(u,v)}
 function face(pts,c,n,uv){let j=b.p.length/3;n??=unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])))
 if(pts.length===4&&c[3]!==15){
  let w=Math.hypot(...sub(pts[1],pts[0])),h=Math.hypot(...sub(pts[3],pts[0]))
  if(w*h>.055)b.charts.push([j,w,h])
 }
 for(let i=0;i<pts.length;i++)vertex(pts[i],n,c,uv?.[i][0],uv?.[i][1])
 b.i.push(j,j+1,j+2);if(pts.length===4)b.i.push(j,j+2,j+3)}
 function tri(a,d,e,c,k='paint'){face([a,d,e],col(c,k))}
 function box(x,y,z,w,h,d,c,k='paint',ry=0,rx=0,rz=0){
 if(bake&&[w,h,d].filter(a=>a<.09).length>=2)return
 let pts=[],cr=Math.cos(rz),sr=Math.sin(rz),cp=Math.cos(rx),sp=Math.sin(rx),ct=Math.cos(ry),st=Math.sin(ry)
 for(let i=0;i<8;i++){let a=i&1?w/2:-w/2,v=i&2?h/2:-h/2,q=i&4?d/2:-d/2
 let X=a*cr-v*sr,Y=a*sr+v*cr,Z=Y*sp+q*cp
 pts.push([x+X*ct+Z*st,y+Y*cp-q*sp,z+Z*ct-X*st])}
 let C=col(c,k);for(let ids of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])face(ids.map(i=>pts[i]),C)
 }
 function sweep(pairs,n,c,cap=false,aspect=[1,1,1]){
 let last,j=b.p.length/3
 for(let [p,a,v,r,normal] of pairs){
 let start=b.p.length/3
 for(let i=0;i<n;i++){
 let t=i*tau/n,N=a.map((q,l)=>q*Math.cos(t)+v[l]*Math.sin(t))
 let pt=p.map((q,l)=>q+r*N[l]*aspect[l])
 vertex(pt,normal?normal(N):N,c)
 if(last!==undefined){let k=(i+1)%n;b.i.push(last+i,start+i,start+k,last+i,start+k,last+k)}
 }
 last=start
 }
 if(cap)for(let t of [j,last]){let N=unit(sub(pairs[1][0],pairs[0][0]));if(t===j)N=N.map(v=>-v)
 let s=b.p.length/3
 for(let i=0;i<n;i++){let k=(t+i)*3;b.p.push(b.p[k],b.p[k+1],b.p[k+2]);b.n.push(...dir(N));b.u.push(0,0);b.c.push(...c)}
 for(let i=2;i<n;i++)b.i.push(s,s+i-1,s+i)}
 }
 function line(pts,r,c,k='paint',n=5,cap=false,r2=r){
 if(bake&&Math.max(r,r2)<.09)return
 let a
 let pairs=pts.map((p,i)=>{let D=unit(sub(pts[i+1]||p,pts[i-1]||p));a??=Math.abs(D[1])>.85?[1,0,0]:[0,1,0]
 let v=unit(cross(D,a));a=cross(v,D)
 return [p,a,v,i?r2:r]})
 sweep(pairs,n,col(c,k),cap)
 }
 function rod(a,d,r,c,k='paint',n=8,r2=r){line([a,d],r,c,k,n,true,r2)}
 function ball(x,y,z,w,h,d,c,k='paint',n=10){
 if(bake&&Math.max(w,h,d)<.09)return
 let pairs=[],m=Math.max(4,Math.ceil(n/2))
 for(let i=0;i<=m;i++){let t=i*Math.PI/m,s=Math.sin(t),v=Math.cos(t)
 pairs.push([[x,y+h*v,z],[1,0,0],[0,0,1],s,N=>unit([N[0]*s/w,v/h,N[2]*s/d])])}
 sweep(pairs,n,col(c,k),false,[w,h,d])
 }
 function ring(x,y,z,r,t,axis,c,k='paint',n=24,s=6){
 if(bake&&t<.09)return
 let pairs=[]
 for(let i=0;i<=n;i++){let a=i*tau/n,A=Math.cos(a),B=Math.sin(a),N=axis==='x'?[0,A,B]:axis==='y'?[A,0,B]:[A,B,0]
 pairs.push([[x+r*N[0],y+r*N[1],z+r*N[2]],N,['x','y','z'].map(q=>+(axis===q)),t])}
 sweep(pairs,s,col(c,k))}
 // Weld normals within one curved shell, without smoothing across mechanical joins.
 function smooth(fn){
  let start=b.p.length
  fn()
  if(bake)return
  let bins=new Map()
  for(let j=start;j<b.p.length;j+=3){
   let key=Math.round(b.p[j]*1e4)+','+Math.round(b.p[j+1]*1e4)+','+Math.round(b.p[j+2]*1e4)
   let group=bins.get(key)
   if(!group)bins.set(key,group=[])
   group.push(j)
  }
  for(let indices of bins.values()){
   let avg=[0,0,0]
   for(let j of indices)for(let k=0;k<3;k++)avg[k]+=b.n[j+k]
   avg=unit(avg)
   for(let j of indices)for(let k=0;k<3;k++)b.n[j+k]=b.n[j+k]*.17+avg[k]*.83
  }
 }
 function mark(name,fn){
  const start=b.p.length/3
  fn()
  ;(b.parts??=[]).push({name,start,end:b.p.length/3})
 }
 function part(fn){
  const old=b
  b={p:[],n:[],c:[],u:[],i:[],charts:[]}
  fn()
  const result=b
  b=old
  return result
 }
 function sign(x,y,z,w,h,t,draw){
 if(bake)return
 let cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(32,Math.min(1024,Math.round(h/w*768)));let oldSeed=seed;draw(cv.getContext('2d'),768,cv.height);seed=oldSeed
 let W=w<.35?144:w<1?256:512,H=Math.round(cv.height*W/768)
 if(sx+W+4>size){sy+=rh+4;sx=rh=0}
 if(sy+H>size)throw Error('graphics atlas full')
 ctx.drawImage(cv,sx,sy,W,H)
 let l=sx/size,r=(sx+W)/size,u=sy/size,v=(sy+H)/size
 group(x,y,z,t,()=>face([[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0],[-w/2,-h/2,0]],col(0xffffff,'sign'),[0,0,-1],[[l,u],[r,u],[r,v],[l,v]]))
 const a=sx,h0=sy
 sx+=W+4;rh=Math.max(H,rh)
 return paint=>{
  cv.width=768
  paint(cv.getContext('2d'),768,cv.height)
  ctx.clearRect(a,h0,W,H)
  ctx.drawImage(cv,a,h0,W,H)
 }
 }
 return {bake,mark,part,smooth,lane,group,rod,ring,tri,line,box,ball,block,light,sign,random,floor:z=>idx===4?floor(z):0,batches,blocks,lights,atlas}
}
