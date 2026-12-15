const zoom=document.querySelector('dialog')
const photo=zoom.querySelector('img')
for(const button of document.querySelectorAll('main button')){
 const img=button.querySelector('img')
 button.setAttribute('aria-label','Enlarge '+img.alt)
 button.onclick=()=>{
  photo.alt=img.alt
  photo.src=img.src
  zoom.showModal()
 }
}
zoom.onclick=()=>zoom.close()
