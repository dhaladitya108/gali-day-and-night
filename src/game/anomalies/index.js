import {passage} from './passage.js'
import {pump} from './pump.js'
import {shops} from './shops.js'
import {steps} from './steps.js'
import {dog} from './dog.js'
import {sounds} from './sound.js'
import {threats} from './threats.js'
import {people} from './people.js'
const zones={
 P:['Passage','Wrong Gali Number','Mirrored Shri Ram Katha poster','Eyes behind the door','Spinning meters'],
 U:['Hand pump','The working pump','Identical shirts','Dripping shirt','Little chappals'],
 S:['Shops','Feet under the shutter','Watching poster','Matching number plates','Black banner','Backwards lettering','Uncle watches','Upside-down paper'],
 T:['Shrine steps','Marigold trail','Countdown','Figure at the window','Footprints in rangoli'],
 // Retired slots stay null so saved discovery IDs never shift.
 D:['Dog','Two Dogs','Walking backwards',null,'The Dog sits'],
 A:['Sound','Mum calls','Following footsteps','Two bell strikes','Filling bucket'],
 X:['Threat','Blinking lamps','Open shutter','The veiled figure']
}
export const items=Object.entries(zones).flatMap(([prefix,[zone,...names]])=>names.map((name,i)=>{
 if(name===null)return null
 const id=prefix+(i+1)
 // Keep saved discovery IDs stable when reclassifying anomalies.
 const area=id==='X1'?'Lane':id==='X2'?'Shops':zone
 return {id,name,zone:area,star:'P3 U1 U4 S1 S6 T3 D1 A1'.split(' ').includes(id),
  sound:prefix==='A',threat:area==='Threat',needs:/^(D|S[67])/.test(id)?'models':null,
  times:id==='X1'||id==='X3'?[2,3]:[0,1,2,3]}
})).filter(Boolean)
export function build(g,sound){
 const shop=shops(g),danger=threats(g,sound),stray=dog(g)
 const areas=[passage(g),pump(g),shop,steps(g),people(g),sounds(sound),danger,stray]
 let id,t
 function stop(){
  for(const a of areas)a.stop?.(id)
  id=null
 }
 function start(run){
  stop()
  id=run.anomaly?.id;t=0
  g.time(run.time,run.number!==6)
  sound.setTime(run.time)
  for(const a of areas)a.start(id,run.number)
 }
 function update(w,dt){
  t+=dt
  const front=danger.update(id,t,w,dt)
  for(const a of areas)if(a!==danger)a.update?.(id,t,w,dt,front)
 }
 return {start,update,stop}
}
