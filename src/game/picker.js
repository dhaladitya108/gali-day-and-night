export function pick(run,items,random=Math.random){
 if(run.loop===1||run.number===6||random()<.5)return null
 const eligible=items.filter(a=>a.times.includes(run.time)&&(!a.threat||run.loop>=3&&!run.threat))
 let pool=eligible.filter(a=>!run.seen.has(a.id))
 // Some times and further Threats can become permanently unavailable.
 if(!pool.length)pool=eligible
 const weight=a=>a.star&&run.loop<=4?5:1
 let roll=random()*pool.reduce((n,a)=>n+weight(a),0)
 return pool.find(a=>(roll-=weight(a))<0)??null
}
