import {items} from '../game/anomalies/index.js'
const el=id=>document.getElementById(id)
export function screens(){
 let log={}
 try{log=JSON.parse(localStorage.getItem('gali6.calls'))||{}}catch{}
 function record(a,right){
  if(!a)return
  const stats=log[a.id]??={found:0,missed:0}
  stats[right?'found':'missed']++
  try{localStorage.setItem('gali6.calls',JSON.stringify(log))}catch{}
 }
 function show(page,won=false){
  el('screen').hidden=!page
  for(const child of el('screen').children)child.hidden=child.id!==page
  const badge=el('found-count')
  if(page==='title'&&badge)badge.textContent=items.filter(a=>log[a.id]?.found).length+' / '+items.length
  if(page!=='list')return
  el('again').hidden=el('errand').hidden=!won
  let count=0
  el('cards').replaceChildren(...items.map(a=>{
   const card=document.createElement('div')
   if(log[a.id]?.found){
    count++
    const zone=document.createElement('span')
    zone.textContent=a.zone
    card.append(zone,a.name)
   }else card.textContent='?'
   return card
  }))
  el('total').textContent=count+' / '+items.length+' found'
 }
 return {show,record}
}
