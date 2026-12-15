import {charts} from './charts.js'
import {dust} from './dust.js'
import * as T from '../../vendor/three/three.module.min.js'
import * as S from './shaders.js'
import {city} from '../scene/city.js'
export async function renderer(canvas){
 const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
 const cam=new T.PerspectiveCamera(72,1,.038,72), reflected=cam.clone(),scene=new T.Scene()
 const mat=(vertexShader,fragmentShader,uniforms={})=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,glslVersion:T.GLSL3,side:T.DoubleSide})
 const rt=(w,h,opt={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,...opt})
 const depth=()=>new T.DepthTexture(1,1,T.UnsignedIntType)
 let sm=depth();sm.compareFunction=T.LessEqualCompare;sm.minFilter=sm.magFilter=T.LinearFilter
 const shadow=rt(4096,4096,{type:T.UnsignedByteType,depthTexture:sm})
 const frame=rt(1,1,{depthTexture:depth(),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const mirror=rt(1,1),eyes=[rt(1,1),rt(1,1)]
 let load=async f=>{let t=await new T.TextureLoader().loadAsync(f);t.flipY=false;t.anisotropy=4;return t}
 const [walls,street,bytes]=await Promise.all([load('assets/textures/wall.png'),load('assets/textures/ground.png'),fetch('assets/lighting/irradiance.bin').then(v=>v.arrayBuffer())])
 let volume=new T.Data3DTexture(new Uint8Array(bytes),120,40,160)
 volume.format=T.RGBAFormat;volume.minFilter=volume.magFilter=T.LinearFilter;volume.needsUpdate=true
 const detail=await load('assets/textures/detail.png')
 let direction=new T.Data3DTexture(new Uint8Array(await fetch('assets/lighting/direction.bin').then(r=>r.arrayBuffer())),120,40,160)
 direction.format=T.RGBAFormat;direction.minFilter=direction.magFilter=T.LinearFilter;direction.needsUpdate=true
 let seed=63678
 let grain=new T.DataTexture(Uint8Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24)),256,256,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.minFilter=grain.magFilter=T.LinearFilter;grain.needsUpdate=true
 let contacts=new T.DataTexture(new Uint8Array(await fetch('assets/lighting/contacts.bin').then(v=>v.arrayBuffer())),512,4096,T.RedFormat)
 contacts.minFilter=contacts.magFilter=T.LinearFilter;contacts.needsUpdate=true
 let pavement=new T.DataTexture(new Uint8Array(await fetch('assets/lighting/pavement.bin').then(v=>v.arrayBuffer())),128,1024,T.RGBAFormat)
 pavement.minFilter=pavement.magFilter=T.LinearFilter;pavement.needsUpdate=true
 let g=city()
 const atlas=new T.DataTexture(new Uint8Array(await fetch('assets/lighting/surface.bin').then(r=>r.arrayBuffer())),1536,1536,T.RGBAFormat)
 atlas.minFilter=atlas.magFilter=T.LinearFilter;atlas.needsUpdate=true
 for(let b of g.batches)b.chartUV=new Float32Array(b.p.length/3*2)
 for(let {lane,j,x,y,w,h} of charts(g.batches)){
  let arr=g.batches[lane].chartUV
  for(let t=0;t<4;t++){
   arr[(j+t)*2]=(x+((t===1||t===2)?w:0))/1536
   arr[(j+t)*2+1]=(y+(t>=2?h:0))/1536
  }
 }
 let shade=new Uint8Array(await fetch('assets/lighting/occlusion.bin').then(v=>v.arrayBuffer()))
 let offset=0
 if(shade.length!==g.batches.reduce((a,b)=>a+b.p.length/3,0))shade=null
 let signs=new T.CanvasTexture(g.atlas);signs.flipY=false;signs.anisotropy=4
 let U={},res=new T.Vector2(),invVP=new T.Matrix4(),previous=new T.Matrix4()
 // Positions of the suspended lamps, after the six built-in practicals.
 const pendants=[
  [[-.71,3.56,-19.6],[1.72,.53,.18]],
  [[1.12,3.17,-33.7],[.39,1.44,1.27]],
  [[-.77,2.98,-45.8],[1.9,.3,.09]],
  [[14,4.9,-51.5],[.28,.86,1.1]],
  [[30.2,5.1,-51.5],[2.1,.49,.16]]
 ]
 g.lights.push(...pendants)
 for(let [key,value] of Object.entries({night:true,res,invVP,previous,atlas,bounceScale:1,envLane:null,envMarket:null,capture:1,origin:cam.position,sm,volume,direction,detail,contacts,pavement,grain,signs,walls,street,reflection:null,mirror:0,clockTime:0,lights:g.lights.map(a=>new T.Vector3(...a[0])),flux:g.lights.map(a=>new T.Vector3(...a[1])),eye:null,colorTex:frame.texture,depthTex:frame.depthTexture,delta:0}))U[key]={value}
 let material=mat(S.vertex,S.surface,U)
 for(let b of g.batches){
 let geo=new T.BufferGeometry()
 for(let [key,arr,count] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['bakedUV',b.chartUV,2],['tint',b.c,4]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,count))
 let end=offset+b.p.length/3
 geo.setAttribute('access',new T.Uint8BufferAttribute(shade?shade.subarray(offset,end):new Uint8Array(end-offset).fill(255),1,true))
 offset=end
 geo.setIndex(b.i);geo.computeBoundingSphere()
 let mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;scene.add(mesh)
 }
 g.batches.length=0
 const blocks=g.blocks;g=null
 scene.overrideMaterial=mat(S.caster,'out vec4 frag;void main(){frag=vec4(1.);}',{region:{value:0}})
 // Render the three projections into disjoint parts of a single depth atlas.
 for(let [idx,x,y,w,h] of [[0,0,0,1024,4096],[1,1024,0,1536,4096],[2,2560,0,1536,4096]]){
  shadow.scissorTest=true;shadow.scissor.set(x,y,w,h)
  scene.overrideMaterial.uniforms.region.value=idx
  r.setRenderTarget(shadow);r.render(scene,cam)
 }
 shadow.scissorTest=false
 scene.overrideMaterial=null

 scene.children.forEach(o=>o.frustumCulled=true)
 r.setClearColor(new T.Color(.018,.044,.082))
 const fixtures=[]
 const cord=new T.MeshBasicMaterial({color:0x090909})
 for(const [[x,y,z],color] of pendants){
  const hang=(geo,material,h)=>{
   const mesh=new T.Mesh(geo,material)
   mesh.position.set(x,y+h,z);fixtures.push(mesh);scene.add(mesh)
  }
  hang(new T.CylinderGeometry(.009,.009,6,5),cord,3.07)
  hang(new T.CylinderGeometry(.052,.19,.108,18),cord,.099)
  hang(new T.SphereGeometry(.067,12,9),new T.MeshBasicMaterial({color:new T.Color(...color).multiplyScalar(3)}),0)
 }
 // Static street radiance, captured before drawing the floating particles.
 function probe(x,y,z,lane){
  let cube=new T.WebGLCubeRenderTarget(192,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  let camera=new T.PerspectiveCamera(90,1,.08,45)
  camera.position.set(x,y,z)
  scene.children.forEach((o,i)=>o.visible=i===lane)
  for(let [i,d] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].entries()){
   camera.up.set(0,d[1]?0:-1,d[1])
   camera.lookAt(x+d[0],y+d[1],z+d[2])
   r.setRenderTarget(cube,i);r.render(scene,camera)
  }
  scene.children.forEach(o=>o.visible=true)
  return cube.texture
 }
 // Keep both reflection sets. Only the first visit to a mode needs a capture.
 const reflections=new Map()
 let changed=true
 function setNight(night){
  U.night.value=night
  r.setClearColor(night?new T.Color(.018,.044,.082):new T.Color(2.5,2.8,3.2))
  if(!reflections.has(night)){
   U.capture.value=1
   reflections.set(night,[probe(.32,.89,-30.22,2),probe(20,2.87,-50.3,4)])
   U.capture.value=0
  }
  const [lane,market]=reflections.get(night)
  U.envLane.value=lane;U.envMarket.value=market
  fixtures.forEach(mesh=>mesh.visible=night)
  changed=true
 }
 setNight(true)
 scene.add(dust(U))
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),ortho=new T.Camera()
 quad.frustumCulled=false
 let post=mat(S.screen,S.post,U),adapt=mat(S.screen,S.adapt,U)
 function resize(w,h){
 r.setSize(w,h,false);frame.setSize(w,h);mirror.setSize(w>>1,h>>1);res.set(w,h)
 cam.aspect=w/h;cam.fov=cam.aspect<1?80:Math.max(60,82-12*cam.aspect);cam.updateProjectionMatrix()
 }
 let vp=new T.Matrix4(),flip=new T.Matrix4().makeScale(1,-1,1)
 function draw(time,dt,reset=false){
 reset=reset||changed;changed=false
 cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 invVP.copy(vp).invert();if(reset)previous.copy(vp)
 U.clockTime.value=time;U.delta.value=reset?10:dt
 U.reflection.value=null
 if(cam.position.z> -48||cam.position.z<-42&&cam.position.x<9){
 reflected.copy(cam);reflected.matrixAutoUpdate=false;reflected.matrix.multiplyMatrices(flip,cam.matrixWorld);reflected.matrixWorldNeedsUpdate=true
 U.mirror.value=1;r.setRenderTarget(mirror);r.render(scene,reflected)
 U.mirror.value=0;U.reflection.value=mirror.texture
 }
 r.setRenderTarget(frame);r.render(scene,cam)
 U.eye.value=eyes[0].texture;quad.material=adapt;r.setRenderTarget(eyes[1]);r.render(quad,ortho)
 eyes.reverse();U.eye.value=eyes[0].texture;quad.material=post;r.setRenderTarget(null);r.render(quad,ortho)
 previous.copy(vp)
 }
 return {setNight,cam,blocks,draw,resize,setBounce:value=>U.bounceScale.value=value}
}
