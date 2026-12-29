export const shared=`
int regionAt(vec3 p){return p.z> -12.?0:p.x<2.05?1:2;}
vec2 slope(int i){return i==0?vec2(.075,.34):i==1?vec2(.18,1.42):vec2(1.26,.154);}
vec3 solar(vec3 p,int i){
 vec2 q=vec2(p.x,-p.z)-slope(i)*p.y;
 if(i==0)q=(q+vec2(2.,4.))/vec2(4.,18.)*vec2(.25,1.);
 if(i==1)q=(q+vec2(6.,15.))/vec2(10.,70.)*vec2(.375,1.)+vec2(.25,0.);
 if(i==2)q=(q.yx+vec2(-44.,20.))/vec2(12.,62.)*vec2(.375,1.)+vec2(.625,0.);
 return vec3(q,(20.-p.y)/24.);
}
vec3 solar(vec3 p){return solar(p,regionAt(p));}
`
export const caster=shared+`
uniform int region;
void main(){gl_Position=vec4(solar(position,region)*2.-1.,1.);}`
export const vertex=`
in vec2 bakedUV;out vec2 chart;in vec4 tint;in float access;out float openness;
out vec4 data;
out vec3 pos,N;
out vec2 tex;
void main(){
 chart=bakedUV;openness=access;pos=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;data=tint;tex=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const shadow=shared+`
uniform bool night,playing,closedGate,fromGate;
uniform vec3 grade;
uniform float evening;
uniform vec3 lights[15],flux[15];
float current(int i,float t){
 float phase=t+float(i)*11.7;
 float dip=pow(max(0.,sin(phase*1.41)*cos(phase*.79)),8.);
 if(i==5)return .9+.12*sin(t*9.)+.06*sin(t*17.);
 return 1.-dip*(.63+.23*sin(phase*19.));
}
vec3 lamp(int i,float t){
 vec3 c=flux[i];
 if(i==4)c*=vec3(1.,.48,.19);
 if(i==0)c*=vec3(.12,.78,.83);
 if(i>0&&i<4)c*=vec3(.16,.45,.32);
 return c*current(i,t);
}

uniform highp sampler2DShadow sm;
float visibility(vec3 p,vec3 n){
 vec3 q=solar(p+n*.013,regionAt(p));q.z-=.0006;
 if(p.z> -11.9&&p.y<.04){
  float penumbra=0.;
  for(int j=0;j<16;j++){
   float a=2.4*float(j),r=1.12*sqrt(float(j));
   penumbra+=texture(sm,q+vec3(vec2(cos(a),sin(a))*r/4096.,0.));
  }
  return penumbra/16.;
 }
 vec2 d=vec2(1.35,-1.05)/4096.;
 return .25*(texture(sm,q+vec3(d.xx,0.))+texture(sm,q+vec3(d.xy,0.))+texture(sm,q+vec3(d.yx,0.))+texture(sm,q+vec3(d.yy,0.)));
}
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
`
export const surface=shadow+`
in vec2 chart;uniform sampler2D atlas;uniform float bounceScale;in vec4 data;in float openness;uniform samplerCube envLane,envMarket;uniform float capture;
in vec3 pos,N;
in vec2 tex;
uniform highp sampler3D volume,direction;
uniform sampler2D walls,detail,street,signs,reflection,grain,contacts,pavement;

uniform vec2 res;
uniform float mirror,clockTime;
out vec4 pixel;
float noise(vec2 p){return texture(grain,p/256.).r;}
vec3 sampleMat(sampler2D atlas,vec2 uv,int id){
 vec2 cell=vec2(float(id%2),float(id/2));
 vec2 f=fract(uv);
 return textureGrad(atlas,.5*(cell+.004+.992*f),dFdx(uv)*.5,dFdy(uv)*.5).rgb;
}
void main(){
 vec3 p=pos;
 if(mirror>.5&&p.y<.035)discard;
 vec3 v=normalize(cameraPosition-p),n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 a=abs(n);
 vec2 uv=a.y>max(a.x,a.z)?p.xz:vec2(a.x>a.z?p.z:p.x,-p.y);
 float mott=noise(uv*3.)*.52+noise(uv*11.)*.24+noise(uv*32.)*.15+noise(uv*117.)*.09;
 float fine=noise(uv*196.);
 int k=int(data.w+.5);
 vec3 base=data.rgb/255.;
 float ht=mott,rough=.77;
 float mineral=noise(uv*.87)*.52+noise(uv*4.81)*.31+mott*.17;
 float speck=noise(uv*74.2)*.51+fine*.49;
 float relief=0.,dustCoat=0.;
 float track=abs(p.x>2.05?p.z+51.:p.x);
 float rise=clamp((p.x-5.98)*.4,0.,1.92);
 float y=p.y-rise;
 if(k<8){
 vec2 size=vec2(2.97);
 if(k==1)size=vec2(2.26,1.18);
 if(k==2)size=vec2(2.62,1.42);
 if(k==3)size=vec2(1.3,2.4);
 if(k==5)size=vec2(1.77);
 if(k==6)size=vec2(1.35);
 vec2 st=uv/size;
 if(k==0||k==4||k==6||k==7)st=abs(mod(st+.56,2.)-1.);
 vec3 al=k<4?sampleMat(walls,st,k):sampleMat(street,st,k-4);
 if(k==0){
 // Stable wall-scale breakup, with erosion following water streaks down the facade.
 vec3 lime=sampleMat(detail,abs(mod(uv/vec2(3.7,3.17)+vec2(.173,.129),2.)-1.),0);
 vec3 under=sampleMat(walls,uv/vec2(2.65,1.43),2);
 float streak=noise(uv*vec2(25.,.78))*.4+noise(uv*vec2(5.7,.38))*.6;
 float rising=exp(-max(y,0.)*1.95);
 float damp=smoothstep(.5,.83,streak*.44+mott*.32+mineral*.24+.29*rising);
 float peel=smoothstep(.65,.708,mineral*.68+mott*.22+.10*speck+.084*rising);
 al=mix(lime,al,smoothstep(.31,.72,mineral)*.64+.09);
 al*=vec3(1.13,1.15,1.19)*mix(vec3(1.),vec3(.41,.44,.40),damp);
 al=mix(al,under*.94,peel);
 relief=-peel*.78;
 rough=.89-.21*damp;
 }
 if(k==1){
  al=mix(al,vec3(.65,.61,.55),.20);
  rough=.32+.25*mott;
 }
 if(k==4){
  vec3 slab=sampleMat(detail,abs(mod(uv/3.62+.76,2.)-1.),2);
  al=mix(slab,al,.14+.33*smoothstep(.37,.68,mineral));
  float burnish=exp(-track*track*.89);
  rough=.76-.32*burnish+.11*(mott-.5);
  al=mix(al,vec3(.64,.59,.51),.19*burnish);
 }
 if(k==5){
  vec3 flag=sampleMat(detail,uv/vec2(2.34,2.2),1);
  float irregular=1.-smoothstep(24.,26.,-p.z);
  // Let the dark joints survive exposure compensation in the open lanes.
  float joint=1.-smoothstep(.265,.44,al.g+.026*speck);
  al*=1.-.36*joint;
  al=mix(al,flag,irregular);
  float grit=smoothstep(.26,.6,mott)*smoothstep(.07,.76,track);
  al*=vec3(1.12,1.12,1.13);
  al=mix(al,vec3(.73,.68,.59),.22*grit);
  rough=.55+.3*grit;
  relief=.41*smoothstep(.32,.58,al.g);
 }
 if(k==6){
  float corrosion=smoothstep(.51,.75,.46*mineral+.34*mott+.20*speck);
  al=mix(al,vec3(.51,.305,.186),.57*corrosion);
  rough=.36+.46*corrosion;
  relief=corrosion*.13;
 }
 if(k==7){
  if(a.y>.7&&p.x>2.05&&p.x<16.){
   vec3 flag=sampleMat(detail,uv/2.7,1);
   al=mix(al,flag,p.x<6.04||p.x>10.8?.88:.28);
   rough=.38+.25*min(1.,track);
  }
  al*=1.08;
 }
 if(k==0||k==4||k==5||k==7){
  float stain=smoothstep(.695,.799,mineral+.096*speck)*exp(-abs(y)*2.);
  al*=mix(vec3(1.),vec3(.67,.44,.34),stain*.42);
  al*=.84+.35*mineral;
 }
 base*=al*(.77+.47*mott);
 ht=dot(al,vec3(.28,.55,.17))+.068*fine+relief;
 }else if(k==19){
  base*=.94+.12*fine;
  rough=.96;
 }else if(k==18){
  base*=.96+.08*fine;
  rough=.9;
 }else if(k==17){
  vec3 fur=texture(signs,tex).rgb;
  // The side projection includes white background along the dorsal seam.
  float seam=smoothstep(.28,.82,fur.b)*smoothstep(.12,.72,n.y);
  base=mix(fur,vec3(.76,.48,.24),seam)*(.86+.18*fine);
  rough=.95;
 }else if(k==16){
  vec4 skin=texture(signs,tex);
  if(skin.a<.43)discard;
  // Preserve skin and hair tones while varying the fabric across the crowd.
  float cloth=1.-smoothstep(.06,.23,skin.r-skin.g);
  base=skin.rgb*mix(vec3(.89,.76,.67),base,cloth);
  rough=.86;
 }else if(k==15){
 vec4 signTex=texture(signs,tex);if(signTex.a<.45)discard;
 base=signTex.rgb*(.67+.57*mott);
 }else{
 if(k==8||k==10)base=mix(base,vec3(.35,.2,.11),.67*smoothstep(.71,.79,mott+.07*fine));
 if(k==10||k==14)rough=k==10?.25:.14;
 if(k==9||k==11)rough=.56;
 base*=.81+.36*mott;
 if(k==12){
 vec3 cloth=sampleMat(detail,abs(mod(uv/1.26+.42,2.)-1.),3);
 base*=mix(vec3(.91),cloth*1.65,.75);
 ht=cloth.r+.09*fine;
 rough=.94;
 }
 if(k==8||k==10||k==11){
 vec3 abrasion=sampleMat(street,uv/.74,2);
 float chipped=smoothstep(.66,.8,.47*mott+.28*mineral+.25*speck);
 base*=mix(vec3(1.),abrasion*1.82,.22+.42*chipped);
 rough=clamp(rough+.24*chipped-.12*(speck-.5),.14,.96);
 ht=.55*mott+.45*abrasion.r;
 // Dry road spray on lower panels and dust settling on upward-facing trim.
 float road=1.-smoothstep(.02,.83,y);
 float grit=.33*speck+.34*noise(uv*26.)+.33*abrasion.r;
 float spray=smoothstep(.43,.73,grit+.1*road);
 dustCoat=clamp((.09+.82*road+.38*max(n.y,0.))*(.18+.96*spray),0.,1.);
 if(k==11){
   base=mix(base,vec3(.61,.559,.475),dustCoat*.81);
   rough=.77+.17*spray;
 }else{
   base=mix(base,vec3(.62,.554,.45),dustCoat*.45);
   rough=clamp((k==8?.47:rough)+dustCoat*.38+.16*(grit-.5),.19,.9);
 }
 ht+=.12*grit+.15*spray*road;
 }
 if(k==8||k==11||k==10)base*=.67+.38*mott+.19*fine;
 }
 // The covered Entry has its own warm lanterns, independent of street lamps.
 bool gateStone=closedGate&&p.x>11.04&&p.x<16.06&&abs(p.z+51.)<1.01&&p.y<4.73;
 if(playing&&(gateStone||(p.z>2.89&&p.y<2.81))){
  if(k==13){pixel=vec4(3.8,1.65,.37,1.);return;}
  vec3 lampPos=vec3(p.x<0.?-1.:1.,2.2,clamp(round((p.z-7.5)/3.41),-1.,1.)*3.41+7.5);
  if(gateStone)lampPos=vec3(p.x>14.34?15.13:13.55,4.12,-51.);
  else if(p.x<0.&&p.z>5.01&&p.z<6.71)lampPos.z=5.92;
  vec3 offset=lampPos-p;
  float pool=(.34+.66*max(0.,dot(n,normalize(offset))))/(.75+dot(offset,offset));
  vec3 glow=vec3(1.,.54,.19)*pool+vec3(.056,.046,.045);
  pixel=vec4(pow(base,vec3(1.65))*glow*(night?2.4:1.25),1.);
  return;
 }
 if(playing&&k==15&&p.z> -2.5){pixel=vec4(pow(base,vec3(2.2))*(night?.24:.087),1.);return;}

 if(k==13&&!night){pixel=vec4(base*4.6*(.98+.02*sin(clockTime*13.)),1.);return;}
 if(k==13){pixel=vec4(base*(p.x>16.?vec3(.55,1.58,1.18):vec3(5.,1.9,.61))*current(p.x>16.?2:p.x>4.?5:4,clockTime),1.);return;}
 float puddle=0.,film=0.;
 if(abs(p.y)<.021&&a.y>.85){
 float edge=min(length((p.xz-vec2(.49,-16.42))*vec2(1.55,1.)),length((p.xz-vec2(3.36,-51.))*vec2(1.6,.85)));
 puddle=1.-smoothstep(.68,.75,edge+.41*(mott-.52));
 // Moisture collects in low joints and the shallow channels beside the lane.
 float seam=1.-smoothstep(.22,.56,dot(base,vec3(.24,.6,.16)));
 float run=exp(-pow(abs(track-.53-.14*sin(p.z*1.8))/.48,2.));
 float basin=max(exp(-abs(p.z+15.95)*.56),exp(-abs(p.x-3.32)*1.6)*step(-52.4,p.z)*step(p.z,-49.6));
 float wetLane=smoothstep(2.3,5.,-p.z)*(1.-smoothstep(9.,12.,-p.z));
 float rain=basin*.57+.28*wetLane+.39*exp(-abs(p.z+32.8)*.51);
 float pooling=.45*mineral+.32*mott+.17*seam+.13*run+rain+.08*fine;
 film=smoothstep(.74,1.,pooling)*smoothstep(.04,.24,rain);
 puddle=max(puddle,smoothstep(.915,.965,pooling)*smoothstep(.12,.25,rain));
 base*=1.-.24*film-.28*puddle;
 rough=mix(rough,.14,film);
 float holi=length((p.xz-vec2(.29,-29.8))*vec2(1.,.63));
 base=mix(base,vec3(.045,.54,.37),.67*(1.-smoothstep(.08,.20,holi+(mott-.455)*1.23+fine*.175)));
 }
 // Screen derivatives of height in the world-surface tangent frame.
 vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);
 float det=dot(dx,r1);
 float strength=(k==5?.0065:k==0?.006:k==4?.004:k<8?.0035:k==12?.002:.00062)*(1.-puddle*.92);
 vec3 bn=normalize(n-sign(det)*strength*(dFdx(ht)*r1+dFdy(ht)*r2)/max(abs(det),1.e-8));
 bn=normalize(mix(n,bn,.68));
 vec3 coord=(p+n*.25)*vec3(1.,1.,-1.)+vec3(4.8,.8,4.);
 vec3 gi=texture(volume,coord/vec3(48.,16.,64.)).rgb*1.378;
 gi=gi*gi;
 vec3 incoming=(texture(direction,coord/vec3(48.,16.,64.)).rgb*255.-128.)/127.;
 float projected=clamp(1.+1.48*dot(incoming,bn),.21,2.24);
 gi*=projected;
 vec2 groundUV=p.x>2.05?vec2(384.+36.*(p.z+51.),64.*(p.x+4.)):vec2(128.+36.*p.x,64.*(4.-p.z));
 vec3 bounce=texture(pavement,groundUV/vec2(512.,4096.)).rgb*1.378;
 gi=mix(gi,bounce*bounce,.55*max(n.y,0.)*(1.-smoothstep(.12,.28,abs(y))));
 vec2 sl=slope(regionAt(p));
 vec3 l=normalize(vec3(sl.x,1.,-sl.y)),halfway=normalize(l+v);
 float nl=max(0.,dot(l,bn)),nv=max(.01,dot(v,bn)),nh=max(0.,dot(halfway,bn));
 float vis=visibility(p,n);
 float interior=1.-smoothstep(8.,13.,-p.z);
 float bazaar=smoothstep(13.,19.,p.x);
 float soft=smoothstep(22.,29.,-p.z)*(1.-smoothstep(48.,53.,-p.z));
 vec3 sun=mix(vec3(5.55,4.15,2.75),vec3(1.18,1.11,1.01),soft);
 sun=mix(sun,vec3(.32,.30,.26),interior);
 // Common light response across surfaces. Ground irradiance already includes
 // its projected solid angle. The remaining sky term accounts for fine openings.
 float stairs=smoothstep(1.9,3.,p.x)*(1.-smoothstep(13.,16.,p.x));
 float courtyard=smoothstep(11.8,14.,-p.z)*(1.-smoothstep(24.,28.,-p.z));
 float width=p.x>16.05?3.1:p.x>2.05?1.35:p.z< -27.?2.05:p.z< -12.?1.62:.88;
 float edge=width-track;
 float accessSky=.39+.61*smoothstep(-.18,1.12,edge+.46*max(0.,y));
 float high=smoothstep(1.,7.,y);
 float skyLevel=mix(1.,.113,interior)*(.81+.75*high+.38*bazaar);
 vec3 sky=vec3(.145,.178,.233)*skyLevel*accessSky*(.7+.54*bn.y);
 vec3 ambient=gi*.61+sky;
 ambient*=1.+.58*bazaar+.81*high+.37*courtyard;
 ambient*=mix(vec3(1.),vec3(.83,.85,1.065),stairs);
 ambient*=mix(vec3(1.),vec3(.86,1.,.944),soft);
 ambient*=mix(1.,.76+.34*smoothstep(0.,1.6,edge),soft);
 ambient*=mix(1.,.79+.34*smoothstep(.22,2.8,y),stairs);
 // Warm bounce from the shaft on the glazed wall and paving.
 ambient+=interior*vec3(.092,.088,.064)*(1.-smoothstep(-.69,.53,p.x))*(.83+.17*bn.y);
 sun*=(1.-stairs*.68)*(1.-courtyard*.44);
 if(k==5)base*=vec3(1.095,1.044,1.037);
 // Rainwashed lower masonry collects dirt where walls meet the lane.
 if(k==0||k==2||k==7){
  float tide=exp(-max(y,0.)*2.8)*smoothstep(.2,.67,mott*.6+mineral*.4);
  base*=mix(vec3(1.),vec3(.53,.57,.51),tide*(1.-abs(n.y)));
 }
 if(k==1)base*=vec3(1.055,1.134,1.22);
 if(k==6)base*=1.11;
 // Fine receiver charts preserve contact shadows and bounced colour where the
 // probe volume loses detail. Keep the directional response to small normals.
 vec4 radiance=texture(atlas,chart);
 vec3 surfaceGI=pow(radiance.rgb*1.7,vec3(2.));
 float chartWeight=radiance.a*step(.00001,chart.x)*.84;
 vec3 directional=surfaceGI*(1.+.9*dot(incoming,bn-n));
 ambient=mix(ambient*.72,directional*.89+sky*.21,chartWeight);
 ambient+=vec3(.012,.016,.025)*accessSky;
 ambient=mix(sky*.48+vec3(.004,.005,.007),ambient,bounceScale);
 if(night)ambient=dot(ambient,vec3(.28,.57,.15))*mix(vec3(.055,.127,.207),vec3(.65,.36,.32),evening);
 if(night)sun=dot(sun,vec3(.3,.6,.1))*mix(vec3(.042,.122,.209),vec3(1.2,.52,.25),evening);
 vec3 albedo=pow(max(base,vec3(.001)),vec3(2.15));
 // Soft fill under the shop awning keeps bare skin legible at night.
 if(k==15&&n.y>.95&&night)ambient+=vec3(.085,.076,.063);
 if(k==18)ambient+=night?vec3(.053,.061,.073):vec3(.085,.079,.07);
 // Thin petals transmit some light through their back faces.
 if(k==19){
  nl=max(nl,-.48*dot(l,bn));
  ambient+=night?vec3(.095,.061,.026):vec3(.17,.12,.055);
 }
 vec3 lit=albedo*(ambient+vis*sun*nl);
 float m=rough*rough,m2=m*m;
 float D=m2/max(.0001,pow(nh*nh*(m2-1.)+1.,2.));
 float K=(rough+1.)*(rough+1.)*.125;
 vec3 F=mix(vec3(k==10?.46:.038),vec3(1.),pow(1.-max(dot(halfway,v),0.),5.));
 lit+=vis*sun*F*D*nl*.25/(mix(nv,1.,K)*mix(nl,1.,K));
 vec3 refl=reflect(-v,bn);
 lit+=ambient*(.018+pow(1.-nv,4.)*.12)*(.65+refl.y*.34);
 if(capture<.5&&(k==10||k==14||k==8||k==9||k==11||k==1||k==4||k==5||k==6||k==7)){
 float grime=clamp(.23+.9*mott-.14*bn.y,.08,1.);
 float mip=clamp(rough*5.4+grime*.77,.85,5.);
 vec3 env=p.x>15.?textureLod(envMarket,refl,mip).rgb:textureLod(envLane,refl,mip).rgb;
 env*=1.-.93*interior;
 float rim=pow(1.-nv,3.);
 if(k==10){
  lit=lit*(.56+.57*dustCoat)+env*(.54+.65*rim)*(1.22-grime)*(.36+.72*base)*(1.-.61*dustCoat);
  lit*=mix(vec3(.66,.47,.34),vec3(1.),smoothstep(.17,.44,mott));
 }else if(k==14)lit=lit*.43+env*(.28+.56*rim);
 else if(k<8){
 float reflectance=mix(.023,.32,rim)*(1.-rough)*(.6+.4*bn.y);
 lit+=min(env,vec3(1.5))*reflectance*mix(.64,1.,openness);
 }else if(k==8){
   lit+=env*(.034+.16*rim)*(1.-.83*dustCoat);
 }else lit+=env*(k==11?.008:.032)*(.55+2.6*rim);
 }
 // Very thin shutter slats have solid backing and share a continuous surface.
 if(k==6)lit*=.87+.13*openness;
 else lit*=mix(k==10?.46:.22,1.,pow(openness,1.28));
 for(int i=0;i<15;i++){
 vec3 d=lights[i]-p;float rr=dot(d,d);
 if(!night){
  if(i>=6)break;
  float fall=max(0.,1.-rr*.135);
  lit+=albedo*flux[i]*(.16+.84*max(0.,dot(normalize(d),bn)))*fall*fall/(rr+.07)*.65;
  continue;
 }
 float fall=max(0.,1.-rr*(i==5?.105:.027));
 if(fall<=0.)continue;
 vec3 incident=lamp(i,clockTime);
 float gloss=pow(max(0.,dot(reflect(-v,bn),normalize(d))),mix(115.,6.,rough));
 lit+=incident*gloss*(.012+.33*pow(1.-rough,2.))*fall*fall/(rr+.21);
 lit+=albedo*incident*(.16+.84*max(0.,dot(normalize(d),bn)))*fall*fall/(rr+.12)*1.22;
 }
 if(capture<.5&&mirror<.5&&film+puddle>.0){
 vec2 q=gl_FragCoord.xy/res;
 vec2 offset=(vec2(fine-.5,mott-.5)*.018+bn.xz*.073)*(1.-puddle*.89);
 vec3 rr=texture(reflection,q+offset).rgb;
 float fresnel=.065+.93*pow(1.-max(0.,v.y),3.);
 lit=mix(lit,min(rr,vec3(3.)),fresnel*mix(.46*film,1.,puddle));
 }
 float occ=texture(contacts,groundUV/vec2(512.,4096.)).r;
 occ=pow(occ,1.28);
 float contact=1.-smoothstep(.014,.36,max(y,0.));
 if(p.x>5.9&&p.x<10.9)contact*=.34;
 lit*=mix(1.,.095+.905*occ,contact*(1.-.54*vis));
 pixel=vec4(lit,1.);
}`
export const screen=`out vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`
export const post=shadow+`
in vec2 st;
uniform highp sampler2D colorTex,depthTex,eye;
uniform mat4 invVP,previous;
uniform vec3 origin;
uniform vec2 blink;
uniform vec2 res;
uniform float clockTime;
out vec4 pixel;
vec3 world(vec2 q){
 // Reconstruct on the depth texel centre, including under lens distortion.
 q=(floor(q*res)+.5)/res;
 vec4 p=invVP*vec4(q*2.-1.,texture(depthTex,q).r*2.-1.,1.);
 return p.xyz/p.w;
}
// In both covered passages, nearby stone stays visible while distant
// openings disappear in the dark. Use local coordinates at the seam.
vec3 finishLane(vec3 rgb,vec3 p,float d){
 if(!playing)return rgb;
 rgb*=grade;
 // Dim the baked spill only in the pool around the blinking fixture.
 if(blink.y>0.){
  float along=p.x>2.05?51.+p.x:-p.z;
  rgb*=1.-.69*blink.y*(1.-smoothstep(1.1,4.2,abs(along-blink.x)));
 }
 // Only mask the mismatched distant openings during the Gate transfer.
 bool gate=origin.x>10.8;
 float cover=gate?(closedGate?smoothstep(11.45,13.45,origin.x):0.):
  (fromGate?smoothstep(5.,7.4,origin.z)*(1.-smoothstep(7.65,10.,origin.z)):0.);
 if(cover<=0.)return rgb;
 // Keep the masonry visible. Warm haze hides just the far end, with
 // a brighter opening at eye level to lead the player through the arch.
 vec3 ray=normalize(p-origin);
 if(gate)ray=ray.zyx;
 float beam=exp(-8.*ray.x*ray.x-4.*(ray.y-.12)*(ray.y-.12));
 vec3 haze=vec3(.26,.155,.082)+beam*vec3(.31,.23,.125);
 return mix(rgb,haze,cover*smoothstep(1.78,2.38,d));
}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 center=st-.5;vec2 uv=.5+center*(.981+.037*dot(center,center));
 vec3 p=world(uv),ray=p-origin;
 float d=length(ray);ray/=d;
 // Keep the sampling pattern fixed across frames. Temporal jitter without
 // history filtering makes contact shadows boil in deep recesses.
 float g=hash(gl_FragCoord.xy);
 vec3 rgb=texture(colorTex,uv).rgb;
 // Resolve thin high-contrast edges in linear space.
 vec2 texel=1./res;
 vec3 up=texture(colorTex,uv+vec2(0.,texel.y)).rgb,down=texture(colorTex,uv-vec2(0.,texel.y)).rgb;
 vec3 left=texture(colorTex,uv-vec2(texel.x,0.)).rgb,right=texture(colorTex,uv+vec2(texel.x,0.)).rgb;
 vec3 avg=(up+down+left+right)*.25;
 float contrast=length(rgb-avg)/(.035+length(rgb+avg));
 rgb=mix(rgb,avg,.27+.39*smoothstep(.15,.79,contrast));
 vec2 chroma=center*texel*.92;
 rgb.r=mix(rgb.r,texture(colorTex,uv+chroma).r,.31);
 rgb.b=mix(rgb.b,texture(colorTex,uv-chroma).b,.31);
 vec2 snapped=(floor(uv*res)+.5)*texel;
 vec3 xa=world(snapped+vec2(texel.x,0.))-p,xb=p-world(snapped-vec2(texel.x,0.));
 vec3 ya=world(snapped+vec2(0.,texel.y))-p,yb=p-world(snapped-vec2(0.,texel.y));
 vec3 norm=normalize(cross(dot(xa,xa)<dot(xb,xb)?xa:xb,dot(ya,ya)<dot(yb,yb)?ya:yb));
 if(d<67.){
 float ao=0.;
 vec2 dir=vec2(cos(g*.38),sin(g*.38));
 for(int i=0;i<12;i++){
 float t=(float(i)+.5)/12.;
 vec2 duv=dir*res.y/res*min(.15,.42/d)*t*t;
 vec3 diff=world(snapped+duv)-p;
 float l=length(diff);
 ao+=max(0.,(dot(norm,diff)-.0014)/max(.0001,l)-.09)*(1.-smoothstep(.018,.52,l));
 dir=mat2(-.737,.675,-.675,-.737)*dir;
 }
 rgb*=exp(-.385*ao);
 vec4 prev=previous*vec4(p,1.);
 vec2 blur=clamp(prev.xy/prev.w*.5+.5-uv,vec2(-.021),vec2(.021))*.23;
 rgb=mix(rgb,(texture(colorTex,uv+blur*.4).rgb+texture(colorTex,uv+blur*.8).rgb)*.5,.28);
 }
 if(!night){
 if(d>=67.)rgb=vec3(2.72,3.07,3.45);
 float dark=1.-smoothstep(7.,13.,-origin.z);
 float mist=1.-exp(-d*(.00112+.005*dark+.018*max(0.,grade.b-1.))*smoothstep(.2,11.,d));
 vec3 haze=mix(vec3(.43,.47,.53),vec3(.085,.107,.191),dark);
 rgb=mix(rgb,haze,mist);
 float scatter=0.,len=min(d,20.);
 for(int i=0;i<32;i++){
 float t=(float(i)+g)*len/32.;
 vec3 q=origin+ray*t;
 scatter+=texture(sm,solar(q))*exp(-.105*t);
 }
 rgb+=vec3(1.,.78,.53)*scatter*len*.00026*(1.-.51*smoothstep(20.,29.,-origin.z)*(1.-smoothstep(1.,5.,origin.x)));
 vec3 bloom=textureLod(colorTex,uv,3.).rgb*.45+textureLod(colorTex,uv,5.).rgb*.55;
 vec3 veiling=textureLod(colorTex,uv,6.).rgb;
 rgb+=max(vec3(0.),bloom-.24)*.084+max(vec3(0.),veiling-.47)*.035;
 // Flare from a bright opening scattered through the lens.
 rgb+=vec3(.83,.91,1.12)*min(1.,bloom.b)*.019*dark;
 float ev=texture(eye,vec2(.5)).r;
 rgb*=ev*(1.-.91*dot(st-.5,st-.5));
 rgb=pow(aces(rgb),vec3(.4545));
 rgb=mix(vec3(dot(rgb,vec3(.27,.63,.10))),rgb,.897);
 float alley=smoothstep(22.,28.,-origin.z)*(1.-smoothstep(49.,52.,-origin.z));
 rgb=mix(rgb,rgb*vec3(.95,.932,.937)+vec3(.018,.049,.043),alley);
 rgb*=mix(vec3(1.),vec3(1.054,1.092,.97),smoothstep(12.,18.,origin.x));
 rgb=rgb*vec3(.98,.975,.94)+vec3(.018,.019,.025)+(g-.5)*.022;
 pixel=vec4(finishLane(rgb,p,d),1.);return;
 }
 if(d>=67.)rgb=mix(vec3(.019,.043,.085),vec3(1.18,.48,.32),evening)*(.8+.21*sin(ray.x*14.+ray.z*6.+clockTime*.028));
 // Layered cold ground mist and scattering around each actual light source.
 float scatter=0.,len=min(d,24.),fog=0.;
 for(int i=0;i<24;i++){
  float t=(float(i)+g)*len/24.;
  vec3 q=origin+ray*t;
  float ground=clamp((q.x-6.)*.4,0.,1.92);
  float curl=.24*sin(q.z*1.8+q.x*2.+clockTime*.39)+.16*cos(q.x*3.3+q.z*1.1-clockTime*.31);
  fog+=exp(-max(0.,q.y-ground+curl)*2.);
  scatter+=texture(sm,solar(q))*exp(-.14*t);
 }
 rgb=mix(rgb,vec3(.015,.042,.056),1.-exp(-len*(.019+.004*fog)));
 rgb+=vec3(.23,.56,1.)*scatter*len*.0001;
 for(int i=0;i<15;i++){
  vec3 toLight=lights[i]-origin;
  float t=clamp(dot(toLight,ray),0.,d);
  vec3 offset=toLight-t*ray;
  float dist2=dot(offset,offset);
  rgb+=lamp(i,clockTime)*(.019*exp(-dist2*1.65)+.082*exp(-dist2*24.))*exp(-.061*t)*smoothstep(0.,.5,t);
 }
 vec3 bloom=textureLod(colorTex,uv,3.).rgb*.45+textureLod(colorTex,uv,5.).rgb*.55;
 vec3 veiling=textureLod(colorTex,uv,6.).rgb;
 rgb+=max(vec3(0.),bloom-.08)*.16+max(vec3(0.),veiling-.065)*.095;
 float ev=texture(eye,vec2(.5)).r;
 rgb*=ev*(1.-1.32*dot(st-.5,st-.5));
 rgb=pow(aces(rgb),vec3(.4545));
 rgb=mix(vec3(dot(rgb,vec3(.27,.63,.10))),rgb,.83);
 rgb+=vec3(.006,.009,.015)+(g-.5)*.027;
 pixel=vec4(finishLane(rgb,p,d),1.);
}`
export const adapt=`
in vec2 st;
uniform sampler2D colorTex,eye;
uniform bool night;uniform float delta,bounceScale;
out vec4 pixel;
void main(){
 float lum=0.;
 for(int i=0;i<5;i++)for(int j=0;j<5;j++){
 vec3 c=textureLod(colorTex,vec2(.14)+vec2(i,j)*.18,5.).rgb;
 lum+=log(.008+dot(c,vec3(.27,.62,.11)))*.04;
 }
 float target=night?clamp(.033/exp(lum),.72,2.15):clamp(.136/exp(lum),.36,6.1);
 float old=texture(eye,vec2(.5)).r;
 if(bounceScale<.5&&delta<1.)target=old;
 pixel=vec4(mix(old,target,1.-exp(-delta*(old>target?2.6:1.45))),0.,0.,1.);
}`
