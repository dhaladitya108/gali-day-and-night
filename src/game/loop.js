// Positive z points down the passage. The upper landing runs along +x.
export function insideEnd(x,z,open,returning=false){
 if(z< -2.56){
  if(z>=-3.3)return Math.abs(x)<.59
  if(z<=-11.65||Math.abs(x)>=1.58)return false
  if(!returning&&x<0&&z<=-4.72&&z> -10.28)return false
  return z> -4.72||z< -10.28||Math.abs(x)>.42
 }
 if(x>10.78&&x<16.3)return Math.abs(z-51)<.58&&(open||x<15.95)
 return null
}
export function cross(w){
 if(w.run.market)return
 if(w.z>=-2.56)w.inBend=false
 if(w.z> -5||w.z< -10)w.fromGate=false
 if(w.z<=-10.28&&w.x<=0&&!w.inBend){
  w.inBend=true
  return 'entry'
 }
 if(w.x>=13.55&&!w.run.market){
  if(w.run.number===6)return 'market'
  const {dx,dz,x,z}=w
  Object.assign(w,{x:50-z,z:x-21.05,dx:-dz,dz:dx,y:w.y-1.92,
   yaw:w.yaw-Math.PI/2,reset:true,inBend:true,fromGate:true})
  return 'gate'
 }
}
