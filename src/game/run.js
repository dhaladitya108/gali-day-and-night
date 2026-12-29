import {pick} from './picker.js'
export class Run{
 number=0
 loop=1
 seen=new Set()
 anomaly=null
 threat=false
 market=false
 caught=false
 get time(){return Math.min(3,this.loop-1)}
 call(back,items,random){
  if(this.market)return
  if(this.number===6&&!back){this.market=true;return}
  const right=!this.caught&&back===!!this.anomaly
  this.number=right?this.number+1:0
  this.loop++
  this.caught=false
  this.anomaly=pick(this,items,random)
  if(this.anomaly){
   this.seen.add(this.anomaly.id)
   this.threat ||= this.anomaly.threat
  }
  return right
 }
}
