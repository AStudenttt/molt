let $=x=>document.getElementById(x),scene=$('scene'),face=$('face'),back=$('back'),lens,engine,kind,radius,width,height,X,Y,mod,obj,img,drag
function wallpaper(){
let d=Math.min(2,devicePixelRatio),w=innerWidth,h=innerHeight,k=Math.max(w/img.width,h/img.height)
back.width=w*d;back.height=h*d
back.getContext('2d').drawImage(img,(w-img.width*k)*d/2,(h-img.height*k)*d/2,img.width*k*d,img.height*k*d)
mod?.backdropChanged?.(back)
}
function time(){
let t=new Date()
$('date').textContent=t.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}).replaceAll(',','').toUpperCase()
face.lastChild.textContent=t.toTimeString().slice(0,5)
}
function place(x,y){
 X=x;Y=y
 let pad=innerHeight<290?30:0;let left=(innerWidth-width)*x+'px',top=pad+(innerHeight-height-pad)*y+'px'
 for(let el of [lens,face]){el.style.left=left;el.style.top=top}
 obj?.updateMetrics?.();mod?.refresh?.()
}
function configure(p,m,r,x,y){
 kind=m;radius=r
 width=Math.min(innerWidth*(innerWidth<240 ? .66 : .76),innerHeight*(m===1?.53:1.18),m===1?225:338)
 height=m===1?width:m===2?width*.32:width*.58
 let round=m===0?Math.round(height*r/200):Math.ceil(height/2)
 for(let el of [lens,face])Object.assign(el.style,{width:width+'px',height:height+'px',borderRadius:round+'px'})
 face.style.fontSize=width*.046+'px'
 face.lastChild.style.fontSize=width*.254+'px'
 face.lastChild.style.display=m===0?'block':'none'
 $('date').style.display=m===0?'block':'none'
 face.style.background=m===2?'radial-gradient(ellipse 18% 3% at center,#ffffffbe 97%,transparent 100%)':'none'
 if(engine===0||engine===1)for(let [key,v] of Object.entries({...p,radius:round}))lens.setAttribute(key,v)
 if(engine===2)lens.setAttribute('params',JSON.stringify(p))
 if(engine===3&&obj)Object.assign(obj.options,p)
 if(engine===4){lens.style.backdropFilter='blur('+p.blur+'px)';lens.style.webkitBackdropFilter=lens.style.backdropFilter}
 place(x,y)
}
function script(src){return new Promise((ok,no)=>{let s=document.createElement('script');s.onload=ok;s.onerror=no;s.src=src;document.body.append(s)})}
window.boot=async(id,src,p,m,r,x,y)=>{
 engine=id;img=new Image();img.src=src;await img.decode();wallpaper()
 if(id===0){
 mod=await import('./glassy.js')
 let wrap=document.createElement('glass-scene')
 wrap.id='scene';wrap.style.cssText='width:100%;height:100%;position:relative;display:block'
 scene.replaceWith(wrap);scene=wrap;scene.append(back,face)
 }else if(id===1)mod=await import('./simple.js')
 else if(id===2){
 let link=document.createElement('link');link.rel='stylesheet';link.href='amazing.css'
 await new Promise((ok,no)=>{link.onload=ok;link.onerror=no;document.head.append(link)})
 mod=await import('./amazing.js');mod.registerBackdrop(back)
 }else if(id===3){await script('capture.js');await script('liquid.js')}
 lens=document.createElement(['glass-surface','liquid-glass','ag-glass','div','div'][id])
 lens.id='glass'
 if(id===0)lens.setAttribute('material','clear')
 if(id===1){lens.setAttribute('backdrop-selector','#back');lens.setAttribute('renderer','webgl');lens.setAttribute('lens-profile','player')}
 if(id===2)lens.setAttribute('variant','clear')
 if(id===4)lens.className='css'
 configure(p,m,r,x,y);scene.insertBefore(lens,face)
 let note=''
 if(id===3){
 obj=window.liquidGL({target:'#glass',snapshot:'#back',resolution:1.25,bevelDepth:.1,bevelWidth:.17,shadow:true,specular:true,...p})
 if(!obj?.options){obj=null;note='降级显示'}
 }
 window.configure=configure;window.place=place
 time();setInterval(time,1000)
 window.onresize=()=>{wallpaper();configureSettings();lens.refreshBackdrop?.();obj?.renderer?.captureSnapshot?.()}
 function configureSettings(){parent.refreshLens?.()}
 return note
}
face.onpointerdown=e=>{face.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,X,Y];face.style.cursor='grabbing'}
face.onpointermove=e=>{if(!drag)return;let cap=v=>Math.min(1,Math.max(0,v));parent.dragLens(cap(drag[2]+(e.clientX-drag[0])/(innerWidth-width)),cap(drag[3]+(e.clientY-drag[1])/(innerHeight-height)))}
face.onlostpointercapture=face.onpointercancel=face.onpointerup=()=>{drag=null;face.style.cursor='grab'}
