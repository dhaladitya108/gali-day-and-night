const half=Math.PI/2
function board(c,w,h){
 c.fillStyle='#e9d6a3';c.fillRect(0,0,w,h)
 c.strokeStyle='#72311d';c.lineWidth=12;c.strokeRect(15,15,w-30,h-30)
 c.textAlign='center';c.fillStyle='#552114'
}
export function passage({add,kathaPoster}){
 const numbers=Array.from({length:10},(_,value)=>add(g=>g.sign(-.818,1.59,1.2,1.4,.66,-half,(c,w,h)=>{
    board(c,w,h)
    c.font='bold 112px Noto';c.fillText('गली नं. '+String.fromCharCode(2406+value),w/2,155)
    c.font='bold 116px Georgia';c.fillText('Gali No. '+value,w/2,298)
 })))
 add(g=>g.sign(-.817,1.53,-1.21,2.22,1.35,-half,(c,w,h)=>{
    board(c,w,h)
    c.font='bold 43px Noto'
    ;['कुछ गड़बड़ है तो लौट जाएँ','सब ठीक है तो आगे बढ़ें','बाज़ार के लिए गली नं. ६ पहुँचें'].forEach((line,i)=>c.fillText(line,w/2,78+i*62,690))
    c.fillStyle='#193c38';c.font='bold 39px Georgia'
    ;['Something is wrong? Turn back.','Everything normal? Keep walking.','Reach Gali No. 6 for the Market.'].forEach((line,i)=>c.fillText(line,w/2,275+i*65,700))
 }))
 add(g=>{
  for(let z of [5.14,5.51,5.88]){
   g.box(.78,1.58,z,.15,.47,.34,0x786958,'rust')
   g.rod([.697,1.64,z],[.704,1.64,z],.114,0xddd2ab,'clean',24)
  }
 })
 const dials=[5.14,5.51,5.88].map(z=>{
  const m=add(g=>g.box(0,0,0,.014,.18,.016,0x191719))
  m.position.set(.69,1.64,-z);return m
 })
 const red=add(g=>{for(const z of [5.14,5.51,5.88])g.ball(.69,1.45,z,.02,.025,.025,0xff1700,'glow')})
 const door=add(g=>g.group(-.83,0,8.1,-half,()=>{
  g.box(0,1,0,1.04,2,.04,0x120c09)
  g.box(.38,1,.0,.035,2,.08,0xffa133,'glow')
  g.box(-.22,1,-.095,.63,2,.06,0x734228,'wood',.17)
  for(let x of [.15,.26])g.ball(x,1.53,-.045,.022,.011,.01,0xffe6bf,'glow')
 }))
 return {
  start(id,n){
   numbers.forEach((m,i)=>m.visible=i===(id==='P1'?n+3:n))
   if(id==='P2')kathaPoster(true)
   door.visible=id==='P3'
   red.visible=false
   dials.forEach(m=>m.rotation.x=.5)
  },
  stop(id){if(id==='P2')kathaPoster(false)},
  update(id,t){
   if(id==='P4'){
    red.visible=Math.sin(10*t)>0
    dials.forEach((m,i)=>m.rotation.x=t*(10+i))
   }
  }
 }
}
