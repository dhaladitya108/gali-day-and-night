import {shared} from './shaders.js'
import * as T from '../../vendor/three/three.module.min.js'
// Billow in local eddies. Particles are denser under the skylight and over the stairs.
export function dust(U){
 let pts=[],seed=761
 let r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<3800;i++){
  if(i<1700)pts.push(1.6*r()-.8,r()*3.36,-r()*12)
  else if(i<2500)pts.push(3*r()-1.5,r()*5,-12-r()*39)
  else pts.push(2+r()*35,2+r()*4,r()*2-52)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 let mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,glslVersion:T.GLSL3,
 vertexShader:shared+`
 uniform bool night;uniform float clockTime;
 uniform vec2 res;
 uniform highp sampler2DShadow sm;
 out float power;
 void main(){
 vec3 p=position;
 float a=p.x*13.+p.z*9.3,b=clockTime*.43+a;
 p+=vec3(.11*sin(b),.09*sin(b*.8),.14*cos(b*.77));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 float sun=texture(sm,solar(p));
 float d=distance(cameraPosition,p);
 gl_PointSize=clamp(res.y*.003/(.38+d),1.1,4.);
 power=(night?.0007+.024*sun:.0018+.175*sun)*(.55+.45*sin(a*11.))*smoothstep(.11,.74,d)*(1.-smoothstep(1.2,5.,d));
 }`,fragmentShader:`
 uniform bool night;in float power;
 out vec4 mote;
 void main(){
 float a=1.-smoothstep(.04,.5,length(gl_PointCoord-.5));
 mote=vec4(night?vec3(.53,.87,1.):vec3(1.,.83,.55),a*power);
 }`})
 return new T.Points(geo,mat)
}
