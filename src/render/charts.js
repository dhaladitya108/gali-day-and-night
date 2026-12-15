// World-scale lightmap strips in decreasing height order. Keep the top row blank
// for uncharted vertices and one duplicate texel around each chart.
export function charts(batches){
 const atlas=1536
 for(let scale=13;scale>=5;scale--){
  let rects=[]
  batches.forEach(({charts,n,p},lane)=>{
   for(let [j,a,b] of charts){
    let k=j*3,up=n[k+1],x=(p[k]+p[k+6])*.5,y=(p[k+1]+p[k+7])*.5,z=(p[k+2]+p[k+8])*.5
    if(y<-.08 || (lane===4&&y<1.8) || (up>.95&&y>5))continue
    let side=lane<3?x:z+51, normal=lane<3?n[k]:n[k+2]
    if(side*normal>1.42)continue
    let density=scale*(y<4.6?1:.58)
    rects.push({lane,j,w:Math.max(2,Math.ceil(a*density)),h:Math.max(2,Math.ceil(b*density))})
   }
  })
  rects.sort((a,b)=>b.h-a.h)
  let x=1,y=2,row=0
  for(let item of rects){
   if(x+item.w>=atlas){x=1;y+=row+2;row=0}
   item.x=x;item.y=y
   x+=item.w+2;row=Math.max(row,item.h)
  }
  if(y+row<atlas)return rects
 }
 throw Error('Surface lightmap overflow')
}
