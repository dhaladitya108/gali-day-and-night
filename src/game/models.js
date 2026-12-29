import * as T from '../../vendor/three/three.module.min.js'

function unpack(data){
 const [count,size,length]=new Uint32Array(data,0,3)
 const index=new T.BufferAttribute(new Uint16Array(data,12,count),1)
 const uv=new T.BufferAttribute(new Uint16Array(data,12+2*count,size/3*2),2,true)
 const offset=12+2*count+uv.array.byteLength
 const frames=Array.from({length},(_,i)=>{
  const src=new Int16Array(data,offset+2*i*size,size),dst=new Float32Array(size)
  for(let j=0;j<size;j++)dst[j]=src[j]/10000
  return dst
 })
 return {frames,index,uv}
}

// Animated meshes use tightly packed XYZ and indexed triangles. Accumulate
// area-weighted normals in the same order as Three, without per-face
// BufferAttribute reads/writes and Vector3 conversions on every pose.
function poseNormals(p,indices,out){
 out.fill(0)
 for(let k=0;k<indices.length;k+=3){
  const a=indices[k]*3,b=indices[k+1]*3,c=indices[k+2]*3
  const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2]
  const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2]
  const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
  out[a]+=nx;out[a+1]+=ny;out[a+2]+=nz
  out[b]+=nx;out[b+1]+=ny;out[b+2]+=nz
  out[c]+=nx;out[c+1]+=ny;out[c+2]+=nz
 }
 for(let k=0;k<out.length;k+=3){
  const x=out[k],y=out[k+1],z=out[k+2]
  const scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
  out[k]=x*scale;out[k+1]=y*scale;out[k+2]=z*scale
 }
}

export function models(group,material,dog,...people){
 const dogs=unpack(dog),crowd=people.map(unpack)
 const plane=new T.PlaneGeometry(1,1)
 const shade=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 q;
   void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;
   void main(){float r=dot(q,q);gl_FragColor=vec4(.001,.0007,.0004,.78*pow(max(0.,1.-r),2.));}`
 })
 function mesh({frames,index,uv},color,kind=16){
  const geo=new T.BufferGeometry(),p=frames[0].slice(),n=p.length/3
  const tint=new Uint8Array(n*4)
  for(let i=0;i<n;i++)tint.set([color>>16,color>>8&255,color&255,kind],i*4)
  geo.setIndex(index)
  geo.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage))
  const normals=new T.BufferAttribute(new Float32Array(p.length),3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('normal',normals)
  geo.setAttribute('tint',new T.BufferAttribute(tint,4))
  geo.setAttribute('uv',uv)
  geo.setAttribute('bakedUV',new T.BufferAttribute(new Float32Array(n*2),2))
  geo.setAttribute('access',new T.BufferAttribute(new Uint8Array(n).fill(255),1,true))
  const obj=new T.Mesh(geo,material)
  group.add(obj)
  const shadow=obj.shadow=new T.Mesh(plane,shade)
  shadow.rotation.x=-Math.PI/2
  shadow.scale.set(.95,.79,1);shadow.position.set(0,.02,.08)
  obj.add(shadow)
  obj.pose=(i,j=i,t=0,adjust)=>{
   const a=frames[i],b=frames[j]
   if(i===j)p.set(a)
   else for(let k=0;k<p.length;k++)p[k]=a[k]+(b[k]-a[k])*t
   adjust?.(p)
   geo.attributes.position.needsUpdate=true
   poseNormals(p,index.array,normals.array)
   normals.needsUpdate=true
  }
  return obj
 }
 function person(color,seated=false,variant=0){
  const o=mesh(crowd[variant],color)
  o.turn=angle=>o.pose(14,14,0,p=>{
   for(let k=0;k<p.length;k+=3){
    const a=angle*T.MathUtils.smoothstep(p[k+1],1.08,1.23)
    if(!a)continue
    const x=p[k],z=p[k+2],c=Math.cos(a),s=Math.sin(a)
    p[k]=x*c+z*s;p[k+2]=z*c-x*s
   }
  })
  o.move=(t,talk)=>{
   const f=3+3*Math.sin(t),i=Math.floor(f),base=talk?7:0
   o.pose(base+i,base+Math.min(6,i+1),f-i)
  }
  if(seated){
   o.shadow.position.z=.23
   o.shadow.scale.set(1.22,1.48,1)
  }
  o.pose(seated?14:0)
  return o
 }
 // One neutral mesh, weighted from the paws to the shoulders and hips.
 // Left and right legs are half a cycle apart. Each hind paw leads the
 // front paw on the same side by a quarter cycle.
 const smooth=T.MathUtils.smoothstep
 const neutral=dogs.frames[0]
 const weights=new Float32Array(neutral.length/3*5)
 for(let j=0,k=0;j<neutral.length;j+=3,k+=5){
  const x=neutral[j],y=neutral[j+1],z=neutral[j+2]
  const tail=(1-smooth(z,-.46,-.33))*smooth(y,.16,.25)
  weights[k]=(x>0?2:0)+(z>0?1:0)
  weights[k+1]=(1-smooth(y,.06,.385))*(1-tail)*smooth(Math.abs(z),.025,.115)
  weights[k+2]=smooth(z,.11,.33)*smooth(y,.3,.46)
  weights[k+3]=tail
  weights[k+4]=smooth(y,.08,.36)
 }
 function dogMesh(){
  const o=mesh(dogs,0xffffff,17)
  o.shadow.scale.set(.82,1.38,1)
  const reach=new Float32Array(4),lift=new Float32Array(4)
  o.walk=(phase,sit,time=0,rest=0,slope=0,bend=0,trot=0)=>{
   const moving=sit?0:1-rest
   for(let leg=0;leg<4;leg++){
    // As the Dog speeds up the diagonal feet land together.
    const delay=leg*.25+(leg%2)*.25*trot
    const u=(phase+1-delay)%1
    // Travel backwards at ground speed while planted, then swing through.
    const stance=.54-.17*trot
    const swing=Math.max(0,(u-stance)/(1-stance))
    reach[leg]=(.60+.26*trot)*(stance*.5-u+smooth(swing,0,1))*moving
    lift[leg]=.058*Math.sin(Math.PI*swing)**2*moving
   }
   const pitch=(sit?.62:.19)*rest+.023*Math.sin(time*2.1)
   const c=Math.cos(pitch),s=Math.sin(pitch)
   const bob=.011*Math.sin(phase*4*Math.PI)*moving+.003*Math.sin(time*3)
   const sway=.014*Math.sin(phase*2*Math.PI)*moving
   const wag=.054*Math.sin(time*4)
   o.pose(0,0,0,p=>{
    for(let j=0,k=0;j<p.length;j+=3,k+=5){
     const x=p[j],y=p[j+1],z=p[j+2]
     const leg=weights[k],foot=weights[k+1],neck=weights[k+2],tail=weights[k+3],body=weights[k+4]
     // Centre the paws under each shoulder in the source's staggered stance.
     const stride=reach[leg]-(leg===3?.107:0)
     const flex=lift[leg]*4*foot*(1-foot)*(leg%2?-.55:.65)
     const along=z+stride*foot+flex+neck*((z-.16)*(c-1)-(y-.43)*s)
     // Bend the spine along the path, with the nose looking into the turn.
     const arc=bend*along
     p[j]=x+arc*along+.072*bend*neck+sway*body+wag*tail
     p[j+1]=y+lift[leg]*foot+bob*body+neck*((z-.16)*s+(y-.43)*(c-1))+slope*along
     p[j+2]=along-2*arc*x
     if(sit){
      const rump=1-smooth(z,-.23,.2)
      p[j+1]-=.245*rump*smooth(y,0,.32)
      p[j+2]+=.19*rump*(1-smooth(y,.04,.32))
     }
    }
   })
  }
  o.walk(0,false,0,1)
  return o
 }
 return {person,dogMesh}
}
