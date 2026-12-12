const reduced=matchMedia('(prefers-reduced-motion: reduce)')
for(const box of document.querySelectorAll('main a')){
 const lens=box.querySelector('.caption'), glass=lens.firstElementChild, c=box.querySelector('canvas'), img=new Image()
 img.src=box.style.getPropertyValue('--art').slice(4,-1).replaceAll('"','')
 function draw(){
  const d=Math.min(devicePixelRatio,2),w=c.width=box.clientWidth*d,h=c.height=box.clientHeight*d
  const fraction=c.id==='wall2' ? .55 : c.id==='wall1' ? .724 : c.id==='wall3' ? .68 : 1
  const k=Math.max(w/img.width,h/(img.height*fraction))
  c.getContext('2d').drawImage(img,(w-img.width*k)/2,(h-img.height*k)*parseFloat(box.style.getPropertyValue('--y'))/100,img.width*k,img.height*k)
  glass.refreshBackdrop?.()
 }
 img.onload=()=>new ResizeObserver(draw).observe(box)
 if(!reduced.matches)box.onpointermove=e=>{
  const r=box.getBoundingClientRect()
  lens.style.setProperty('--light',100*(e.clientX-r.left)/r.width+'%')
 }
}
import('./glass/simple.js').catch(()=>{})
