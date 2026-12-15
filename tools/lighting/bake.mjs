// Offline diffuse path tracer. Voxelize static triangles, then sample incident
// radiance throughout the streets, including two diffuse surface interactions.
import {city} from '../../src/scene/city.js'
import {writeFileSync} from 'node:fs'
let g=city(true)
const X=240,Y=80,Z=320,S=X*Y,count=S*Z
const albedo=new Uint32Array(count),sun=new Uint8Array(count)
for(let {p,c,i} of g.batches){
 for(let j=0;j<i.length;j+=3){
 let a=i[j]*3,b=i[j+1]*3,d=i[j+2]*3,k=i[j]*4
 let ax=5*p[a]+24,ay=5*p[a+1]+4,az=20-5*p[a+2]
 let bx=5*(p[b]-p[a]),by=5*(p[b+1]-p[a+1]),bz=5*(p[a+2]-p[b+2])
 let dx=5*(p[d]-p[a]),dy=5*(p[d+1]-p[a+1]),dz=5*(p[a+2]-p[d+2])
 let n=Math.ceil(Math.max(Math.hypot(bx,by,bz),Math.hypot(dx,dy,dz))*1.65)
 let f=[.77,.31,.43,.27,.48,.43,.23,.4][c[k+3]]??.72
 let rgb=(c[k]*f|0)+(c[k+1]*f<<8)+(c[k+2]*f<<16)+1
 for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){
 let x=ax+(bx*u+dx*v)/n|0,y=ay+(by*u+dy*v)/n|0,z=az+(bz*u+dz*v)/n|0
 if(x>=0&&x<X&&y>=0&&y<Y&&z>=0&&z<Z)albedo[x+X*y+S*z]=rgb
 }
 }
}
let seed=395704
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
// Keep the diffuse bake and the direct shadow projection in the same frame.
function blend(z){
 let t=Math.min(1,Math.max(0,(z-80)/40))
 return t*t*(3-2*t)
}
function sunny(x,y,z){
 let sx=z<80?.075:x<34.25?.18:1.26,sz=z<80?.34:x<34.25?1.42:.154
 for(let h=1;y+h<Y&&z+.5+sz*h<Z&&x+.5+sx*h<X;h++)if(albedo[Math.floor(x+.5+sx*h)+X*(y+h)+S*Math.floor(z+.5+sz*h)])return 0
 return 1
}
let out=new Uint8Array(count/2),it=+process.argv[2]||96
let moment=new Float32Array(out.length)
function trace(x,y,z,q,out,ground){
 let r=0,g=0,b=0,valid=0,mx=0,my=0,mz=0
 for(let l=0;l<(ground?Math.ceil(it*.5):it);l++){
 let ox=x-1+rand()*2,oy=y-1+rand()*2,oz=z-1+rand()*2
 if(ground){ox=x+.68*(rand()-.5);oz=z+.68*(rand()-.5);oy=y+.19*rand()}
 if(albedo[(ox|0)+X*(oy|0)+S*(oz|0)])continue
 valid++
 let intensity=.25*r+.65*g+.10*b,ix,iy,iz
 let R=1,G=1,B=1,nx=0,ny=ground?1:0,nz=0
 for(let bounce=0;bounce<3;bounce++){
 let h=rand()*2-1,t=rand()*6.283185,s=Math.sqrt(1-h*h)
 let vx=s*Math.cos(t)*.86,vy=h*.86,vz=s*Math.sin(t)*.86,hit=false
 if(!bounce){ix=vx;iy=vy;iz=-vz}
 // Adding a unit normal to an isotropic unit vector and normalizing
 // gives a cosine-weighted diffuse direction.
 if(bounce||ground){
  vx+=nx*.86;vy+=ny*.86;vz+=nz*.86
  let f=.86/Math.max(.001,Math.sqrt(vx*vx+vy*vy+vz*vz))
  vx*=f;vy*=f;vz*=f
 }
 for(let step=0;step<156;step++){
 let a=ox|0,c=oy|0,d=oz|0
 ox+=vx;oy+=vy;oz+=vz
 if(oy>=Y||oz<0||oz>=Z||ox<0||ox>=X||oy<0)break
 let color=albedo[(ox|0)+X*(oy|0)+S*(oz|0)]
 if(!color)continue
 hit=true
 R*=(color&255)/255;G*=(color>>8&255)/255;B*=(color>>16&255)/255
 let id=a+X*c+S*d
 if(!sun[id])sun[id]=1+sunny(a,c,d)
 nx=a-(ox|0);ny=c-(oy|0);nz=d-(oz|0)
 let length=Math.sqrt(nx*nx+ny*ny+nz*nz)||1
 nx/=length;ny/=length;nz/=length
 let sx=d<80?.075:a<34.25?.18:1.26,sz=d<80?.34:a<34.25?1.42:.154,nl=Math.max(0,ny+sx*nx+sz*nz)/Math.sqrt(1+sx*sx+sz*sz)
 if(sun[id]===2){r+=R*8*nl;g+=G*6.32*nl;b+=B*4.45*nl}
 ox=a+.5;oy=c+.5;oz=d+.5
 break
 }
 if(!hit){if(vy>0){r+=R*.82;g+=G*1.02;b+=B*1.35}break}
 }
 let gain=.25*r+.65*g+.10*b-intensity
 mx+=gain*ix;my+=gain*iy;mz+=gain*iz
 }
 if(valid&&!ground){
  moment[q]=mx/valid;moment[q+1]=my/valid;moment[q+2]=mz/valid
  moment[q+3]=(.25*r+.65*g+.1*b)/valid
 }
 if(valid){out[q]=Math.min(255,185*Math.sqrt(r/valid));out[q+1]=Math.min(255,185*Math.sqrt(g/valid));out[q+2]=Math.min(255,185*Math.sqrt(b/valid));out[q+3]=255}
}
for(let z=1;z<Z;z+=2)for(let y=1;y<Y;y+=2)for(let x=1;x<X;x+=2){
 if(z<244&&x>39||z>298||x>226)continue
 let q=4*((x>>1)+(X>>1)*((y>>1)+(Y>>1)*(z>>1)))
 trace(x,y,z,q,out,false)
}
// Confidence-weighted reconstruction also fills probes touching walls.
for(let pass=0;pass<3;pass++){
 let a=out.slice()
 for(let i=0;i<a.length;i+=4){
 let r=0,g=0,b=0,n=0
 for(let j of [i,i-4,i+4,i-480,i+480,i-19200,i+19200]){
 let w=a[j+3]*(i===j?3:1)||0
 if(w){r+=a[j]*w;g+=a[j+1]*w;b+=a[j+2]*w;n+=w}
 }
 if(n){out[i]=r/n;out[i+1]=g/n;out[i+2]=b/n;out[i+3]=Math.max(a[i+3],120)}
 }
}
writeFileSync(new URL('../../assets/lighting/irradiance.bin',import.meta.url),out)
// Smooth radiance-weighted directions before normalizing to suppress low-light noise.
for(let pass=0;pass<4;pass++){
 const old=moment.slice()
 for(let i=0;i<old.length;i++)moment[i]=(old[i]*3+(old[i+4]||0)+(old[i-4]||0)+(old[i+480]||0)+(old[i-480]||0)+(old[i+19200]||0)+(old[i-19200]||0))/9
}
const direction=new Uint8Array(out.length)
for(let i=0;i<out.length;i+=4){
 for(let j=0;j<3;j++)direction[i+j]=128+Math.round(127*moment[i+j]/(.006+moment[i+3]))
 direction[i+3]=255
}
writeFileSync(new URL('../../assets/lighting/direction.bin',import.meta.url),direction)

// Upward-facing diffuse receiver atlas. Two strips share the UV layout
// of contacts.mjs so the lightmap and near-field occlusion align.
let pavement=new Uint8Array(128*1024*4)
for(let v=0;v<1024;v++)for(let u=0;u<128;u++){
 const turn=u>=64, across=(u+.5-(turn?96:32))/9, along=(v+.5)/16-4
 if(turn?along<1.8||along>39.5:along>52.6||Math.abs(across)>2.25)continue
 let x=turn?along:across,z=turn?51-across:along
 let y=Math.min(12,Math.max(0,Math.floor((x-6.05)*2.5+1)))*.16
 trace(24+5*x,5.15+5*y,20+5*z,4*(v*128+u),pavement,true)
}
for(let pass=0;pass<5;pass++){
 let a=pavement.slice()
 for(let i=0;i<a.length;i+=4)for(let c=0;c<3;c++)
 pavement[i+c]=(a[i+c]*2+(a[i+c+4]||0)+(a[i+c-4]||0)+(a[i+c+512]||0)+(a[i+c-512]||0))/6
}
writeFileSync(new URL('../../assets/lighting/pavement.bin',import.meta.url),pavement)
