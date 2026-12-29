import * as T from '../../vendor/three/three.module.min.js'

// Cross sections of the robe, sleeves and mantle. The hems trail the
// shoulders, leaving the hood and the recessed opening rigid.
export function ghost(group,lighting){
 const {sin,cos,PI,pow}=Math
 const root=new T.Group()
 group.add(root)
 root.visible=false
 const positions=[],indices=[],cloth=[]
 function wrap(rows,fn){
  const n=144,base=positions.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
   const a=i*2*PI/n
   const [x,y,z,loose,shade]=fn(a,j/rows,sin(a),cos(a))
   positions.push(x,y,z)
   cloth.push(loose,shade)
   if(j){
    const k=base+j*n+i,l=base+j*n+(i+1)%n
    indices.push(k-n,l-n,k,l-n,l,k)
   }
  }
 }
 function pleat(a,v){
  const w=a+.083*sin(3*a+v*3)+.076*sin(5*a-2*v)+.05*v
  return .57*sin(13*w+v)+.28*sin(23*w-2*v)+.15*sin(37*w+4*v)
 }
 const fray=a=>.08*sin(7*a)+.037*sin(19*a)+.055*sin(31*a)*sin(13*a)
 wrap(66,(a,v,s,c)=>{
  const f=pleat(a,v),r=.19+.22*v*v+.052*Math.exp(-((v-.16)**2)/.026)+(.021+.032*v)*f
  return [s*r,1.65-1.57*v+pow(v,8)*fray(a),c*r*.79-.18*v**3,v*v,.65+.35*f]
 })
 const sleeves=positions.length/3
 for(const side of [-1,1])wrap(35,(a,v,s,c)=>{
  const f=pleat(a+side,v),r=(.095+.024*f+.064*v**3)*Math.min(1,Math.sqrt(v*8))
  return [side*(.178+.23*v-.05*v*v)+s*r,1.595-(.95+.08*side)*v+v**5*(.16*c+fray(a)*.6),
   c*r+.085*v-.10*sin(v*PI),v*.62,.64+.33*f]
 })
 const mantle=positions.length/3
 wrap(44,(a,v,s,c)=>{
  const f=pleat(a,v),r=.125+.242*(1-Math.exp(-v*6))+.035*v*f
  const drop=.54+.13*s+.07*sin(3*a)+.12*c
  const y=1.73-v*drop+v**6*fray(a)*.42
  const fold=sin(v*25+2*s+3*c+f+1.2*sin(5*a+v))
  return [s*r,y,c*(.12+.16*v+.03*v*f+.015*fold)-.05*(1.-v),v*v*.22,.71+.21*f+.15*fold]
 })
 // Overlapping fabric falls in shallow arcs from one shoulder to the other.
 wrap(32,(a,v,s,c)=>{
  const f=pleat(a,v),r=.146+.202*(1-(1-v)**3)+.022*v*f
  const y=1.74-v*(.27+.055*s+.12*c*c)+.018*sin(4*a+v*3)
  const ripple=sin(19*v+1.8*s+f)
  return [s*r,y,c*(.135+.148*v+.011*ripple+.018*f),.06*v,.56+.18*ripple+.2*f]
 })
 // Hood rings run from the back of the skull over the brow and curl inward.
 const hoodStart=positions.length/3
 const rings=[[-.24,.001,.001,.12],[-.20,.105,.14,.12],[-.12,.161,.207,.12],
  [0,.181,.235,.11],[.105,.183,.245,.10],[.177,.168,.23,.102],
  [.20,.154,.216,.102],[.199,.143,.207,.102],[.18,.136,.202,.102],
  [.164,.133,.199,.10],[.156,.126,.188,.1],[.154,0,0,.1]]
 wrap(rings.length-1,(a,v,s,c)=>{
  const i=Math.round(v*(rings.length-1)),[z,w,h,y]=rings[i]
  const f=sin(9*a+.9*v)*.006+sin(15*a-v)*.003
  const flare=Math.max(0,-c)
  if(i===rings.length-1)return [0,y,z,0,0]
  return [.89*s*(w+f+.046*flare),y+.88*c*(h+f),z+.025*c+.009*sin(5*a),0,
   i>=10?0:i===9?.055:i===8?.28:.82+f*20]
 })
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('cloth',new T.Float32BufferAttribute(cloth,2))
 geo.computeVertexNormals()
 // Two damped stages let the hem lag behind the heavier upper folds.
 const drag=new T.Vector2(),hem=new T.Vector2(),velocity=new T.Vector2()
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{lights:lighting.lights,flux:lighting.flux,age:{value:0},drag:{value:drag},hem:{value:hem}},
  vertexShader:`
   attribute vec2 cloth;
   uniform float age;
   uniform vec2 drag,hem;
   varying vec3 N,P,fiber;
   varying float value;
   void main(){
    vec3 p=position;
    fiber=position;
    vec3 norm=normal;
    if(gl_VertexID>=${hoodStart}){
     float lift=smoothstep(2.3,2.63,age);
     float a=.58-.49*lift+.13*smoothstep(3.6,4.3,age);
     float b=-.10+.39*smoothstep(2.65,2.93,age)-.25*smoothstep(3.6,4.15,age);
     p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;
     p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;
     norm.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*norm.yz;
     norm.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*norm.xy;
     p+=vec3(0.,1.59,.14);
    }else{
     p.z-=.11*smoothstep(1.32,1.58,p.y)*(1.-smoothstep(.09,.24,abs(p.x)));
    }
    float rush=smoothstep(3.6,4.8,age);
    float release=1.-smoothstep(.7,2.1,age);
    float loose=cloth.x;
    vec2 lag=mix(drag,hem,loose);
    float phase=age*3.1+p.y*4.5+sin(p.x*6.)+p.z*3.;
    float flutter=sin(phase)+.36*sin(phase*2.31+p.x*9.);
    p.xz+=loose*lag;
    p.x+=loose*(.022+.027*rush)*flutter;
    p.z+=loose*(.038*flutter-.24*release);
    p.y+=loose*(.021*sin(phase+.8)+.24*dot(lag,lag));
    if(gl_VertexID>=${sleeves} && gl_VertexID<${mantle}){
     float reach=smoothstep(3.5,4.9,age+.24*sign(position.x));
     p.z+=loose*reach*(.86+.21*sign(position.x));
     p.y+=loose*loose*.72*reach;
     p.x+=loose*sign(position.x)*(.09+.10*sin(phase*.4));
    }
    float lean=smoothstep(.5,1.95,p.y);
    p.z+=(rush*.19+release*.23)*lean;
    p.y-=(rush*.18+release*.19)*lean;
    p.x+=lean*(.045*sin(1.84*age)+.09*release);
    value=cloth.y;
    N=mat3(modelMatrix)*norm;
    P=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:`
   varying vec3 N,P,fiber;
   varying float value;
   uniform vec3 lights[15],flux[15];
   void main(){
    vec3 n=normalize(N),v=normalize(cameraPosition-P);
    if(dot(n,v)<0.)n=-n;
    float rim=pow(1.-max(dot(n,v),0.),3.);
    vec3 col=vec3(.006,.008,.012)*(.17+max(0.,n.y)+rim*1.95);
    for(int i=0;i<15;i++){
     vec3 l=lights[i]-P;
     col+=.026*flux[i]*max(0.,dot(normalize(l),n))/(1.+dot(l,l));
    }
    // Cool light grazing the back of the coarse weave.
    float grazing=max(0.,dot(n,normalize(vec3(.75,.6,-.18))));
    col+=vec3(.009,.016,.022)*grazing*grazing;
    vec2 threads=vec2(fiber.x+.52*fiber.z,fiber.y)*1030.;
    vec2 weave=sin(threads)*exp(-fwidth(threads)*.4);
    gl_FragColor=vec4(col*value*(1.+.17*(weave.x+weave.y)),1.);
   }`
 })
 const robe=new T.Mesh(geo,material)
 root.add(robe)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.8,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 q;void main(){gl_FragColor=vec4(0.,0.,0.,.73*exp(-16.*dot(q,q)));}'
 }))
 shadow.rotation.x=-PI/2
 root.add(shadow)
 // A soft contact shadow stays on the facade as the robe pulls away.
 const contact=new T.Mesh(new T.PlaneGeometry(2.8,3.4),new T.ShaderMaterial({
  uniforms:{age:material.uniforms.age},transparent:true,depthWrite:false,
  vertexShader:'varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 q;
   uniform float age;
   void main(){
    float emerge=smoothstep(.0,.85,age);
    vec2 p=q*vec2(4.6,2.5);
    p.y+=.35*(1.-emerge);
    float r=length(p)+.04*sin(p.y*9.+age*3.);
    float shade=exp(-r*r*2.6);
    float edge=exp(-8.*pow(abs(r-.91),2.));
    float fade=emerge*(1.-smoothstep(1.4,3.3,age));
    gl_FragColor=vec4(vec3(.006,.012,.016)*edge,fade*(.86*shade+.22*edge));
   }`
 }))
 contact.position.set(0,1.17,-52.08)
 contact.visible=false
 group.add(contact)
 let lastX,lastZ
 return (age,x,z,yaw,dt)=>{
  contact.visible=age!=null&&age<3.3
  root.visible=age!=null
  if(!root.visible){
   lastX=lastZ=null
   drag.set(0,0);hem.set(0,0)
   return
  }
  if(lastX!=null&&dt>0){
   const dx=(lastX-x)/dt,dz=(z-lastZ)/dt
   velocity.set(dx*cos(yaw)-dz*sin(yaw),dx*sin(yaw)+dz*cos(yaw))
   velocity.multiplyScalar(.16).clampLength(0,.58)
   drag.lerp(velocity,1-Math.exp(-7*dt))
   hem.lerp(drag,1-Math.exp(-4*dt))
  }
  lastX=x;lastZ=z
  material.uniforms.age.value=age
  root.position.set(x,.012,-z)
  root.rotation.y=yaw
  robe.position.y=.115+.026*sin(age*2.1)+.045*sin(age*1.4)
 }
}
