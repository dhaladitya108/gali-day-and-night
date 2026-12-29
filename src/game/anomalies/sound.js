export function sounds(sound){
 let once,next,moved,began
 return {
  start(){once=false;next=0;moved=false;began=null},
  update(id,t,w){
   const d=w.distance
   if(id==='A1'){
    if(d>8&&!once){sound.call(w);once=true}
    sound.hearCall(w)
   }
   if(id==='A3'&&d>56&&!once){
    sound.cue('bell')
    sound.cue('bell',.46,1.1)
    once=true
   }
   if(id==='U1')sound.pour(t,w)
   if(id==='A4'){
    // The bucket starts empty as you come close.
    if(Math.abs(d-16.4)>6.5)began=null
    else sound.pour(t-(began??=t),w)
   }
   if(id==='A2'){
    if(w.speed>.2){moved=t;next=t+.65}
    else if(moved&&t>next){sound.cue('step',Math.min(.54,.1+.065*(t-moved)));next=t+.55}
   }
  },
  stop(){sound.stopCues()}
 }
}
