export function homeScene(walker,setNight){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const yaw=.015
 return {
  show(){
   document.querySelector('#title details').open=false
   document.getElementById('screen').scrollTop=0
   walker.jump(1)
   walker.yaw=yaw
   setNight(true)
  },
  drift(ms){
   walker.yaw=yaw+(reduced.matches?0:.065*Math.sin(ms*.00021))
  }
 }
}
