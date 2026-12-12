const reduced=matchMedia('(prefers-reduced-motion: reduce)')
for(const box of document.querySelectorAll('figure')){
 const lens=box.querySelector('.lens'), glass=lens.firstElementChild, c=box.querySelector('canvas'), img=new Image()
 img.src=box.style.getPropertyValue('--art').slice(4,-1).replaceAll('"','')
 function draw(){
  const d=Math.min(devicePixelRatio,2),w=c.width=box.clientWidth*d,h=c.height=box.clientHeight*d
  const fraction=c.id==='wall2' ? .55 : c.id==='wall1' ? .724 : c.id==='wall3' ? .68 : 1
  const k=Math.max(w/img.width,h/(img.height*fraction))
  c.getContext('2d').drawImage(img,(w-img.width*k)/2,(h-img.height*k)*parseFloat(box.style.getPropertyValue('--y'))/100,img.width*k,img.height*k)
  glass.refreshBackdrop?.()
 }
 img.onload=()=>new ResizeObserver(draw).observe(box)
 let x=0,y=0,vx=0,vy=0,tx=0,ty=0,start,raf,drag=false
 function frame(){
  vx=(vx+(tx-x)*.19)*.72;vy=(vy+(ty-y)*.19)*.72;x+=vx;y+=vy
  const s=start ? .94 : 1
  lens.style.transform='translate('+x+'px,'+y+'px) scale('+(s+Math.min(.16,Math.abs(vx)*.009))+','+(s+Math.min(.12,Math.abs(vy)*.009))+')'
  raf=Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(vx)+Math.abs(vy)>.06?requestAnimationFrame(frame):0
 }
 function aim(a,b){tx=a;ty=b;if(!raf&&!reduced.matches)raf=requestAnimationFrame(frame)}
 box.parentElement.onpointerdown=()=>{drag=false}
 lens.onpointerdown=e=>{start=[e.clientX,e.clientY];lens.setPointerCapture(e.pointerId);aim(0,0)}
 box.onpointermove=e=>{
  const r=box.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
  lens.style.setProperty('--x',100*u+'%');lens.style.setProperty('--y1',100*v+'%')
  if(!start){if(e.pointerType==='mouse')aim((u-.7)*28,(v-.7)*18);return}
  let a=e.clientX-start[0],b=e.clientY-start[1]
  if(Math.hypot(a,b)>6)drag=true
  aim(Math.max(-r.width*.62,Math.min(a,r.width*.03)),Math.max(-r.height*.48,Math.min(b,r.height*.06)))
 }
 lens.onlostpointercapture=lens.onpointerup=lens.onpointercancel=()=>{start=null;aim(0,0)}
 box.onpointerleave=()=>{if(!start)aim(0,0)}
 box.parentElement.onclick=e=>{if(drag&&e.detail)e.preventDefault();drag=false}
}
import('./glass/simple.js').catch(()=>{})
