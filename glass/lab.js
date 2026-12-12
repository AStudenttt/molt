const $=s=>document.getElementById(s),names=['Glassy Liquid','Simple Liquid Glass','Amazing Glass','liquidGL','CSS · 毛玻璃'],links=['9und30/glassy-liquid','lucaperullo/simple-liquid-glass','tomacco/amazing-glass','retr0spective0/liquidgl']
function canvas(){
let c=document.createElement('canvas');c.width=1600;c.height=1400;return c
}
function draw(type){
let c=canvas(),g=c.getContext('2d'),{sin,cos,pow,PI,abs}=Math
if(!type){
let stops=[[10,11,45],[27,31,136],[48,86,253],[134,184,255],[248,229,250],[255,172,112],[251,64,34],[163,19,73],[46,9,90],[15,16,73],[42,73,245],[139,205,255],[236,237,255]]
let data=g.createImageData(1600,1400),k=0
for(let j=0;j<1400;j++)for(let i=0;i<1600;i++){
 let x=i/1600-.5,y=j/1400-.5,d=Math.hypot(x-.4,y+.25)
 let q=5.3+6.3*x+6.7*y+2.3*sin(6.8*x-3.2*y+.3)+1.15*cos(9*y+2*x+.7)+.54*sin(16*d-1.5)
 let t=Math.min(11.999,Math.max(0,q+.11*cos(11*q+3*x))),u=Math.floor(t),f=t-u
 let s=5*sin(53*q)+4*cos(119*q)+8*(Math.random()-.5)+13*sin(4*t)
 for(let a=0;a<3;a++)data.data[k++]=stops[u][a]*(1-f)+stops[u+1][a]*f+s
 data.data[k++]=255
}
g.putImageData(data,0,0)
}else if(type===1){
g.fillStyle='#102644';g.fillRect(0,0,1600,1400)
for(let j=0;j<41;j++){
 g.fillStyle=j%5?'#91dafa92':'#dcff98';g.fillRect(j*40,0,j%5?2:4,1400);g.fillRect(0,j*40+20,1600,j%5?2:4)
}
for(let r=80;r<=720;r+=100){g.beginPath();g.arc(800,700,r,0,2*PI);g.strokeStyle='#ff6f4c';g.lineWidth=6;g.stroke()}
}else{
g.fillStyle='#fa552c';g.fillRect(0,0,1600,1400);g.font='900 234px Arial';g.textAlign='center'
for(let i=0;i<8;i++){g.fillStyle=i===3?'#fff5e4':'#17151a';g.fillText(i%2?'LIQUID':'GLASS',800,170+i*187)}
}
return c.toDataURL('image/jpeg',.95)
}
function params(id){
 let s=get(0),blur=get(1)
 return [{refraction:+(s*.36).toFixed(1),blur},{strength:+(s*.004).toFixed(3),blur},{depth:+(s*.03).toFixed(2),blur},{refraction:+(s*.0008).toFixed(4),frost:blur}, {blur}][id]
}
gsap.registerPlugin(Flip)
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const inputs=[...document.querySelectorAll('input')],get=i=>+inputs[i].value
const stage=$('stage'),items=[],pos={x:.5,y:.5},walls=[],order=[1,3,0,2,4]
let active=null,path=0,wall=0,playing=!reduced,loop
function move(){
 for(const item of items)if(!active||active===item)item.win?.place?.(pos.x,pos.y)
}
function configure(){
 inputs.forEach((input,i)=>input.nextElementSibling.value=input.value+(i===1?'px':'%'))
 for(const item of items)item.win?.configure?.(params(item.id),$('shape').selectedIndex,get(2),pos.x,pos.y)
}
function play(value){
 playing=value;loop.paused(!value);$('play').textContent=value?'暂停':'播放'
}
function motion(i){
 path=i;loop?.kill()
 loop=gsap.timeline({repeat:-1,onUpdate:move,paused:true})
 const point=(x,y,duration,ease)=>loop.to(pos,{x,y,duration,ease})
 if(!i){
 loop.set(pos,{x:.5,y:.14})
 for(const [x,y,ex,ey] of [[.91,.5,'out','in'],[.5,.86,'in','out'],[.09,.5,'out','in'],[.5,.14,'in','out']]){
 loop.to(pos,{x,duration:1.75,ease:'sine.'+ex}).to(pos,{y,duration:1.75,ease:'sine.'+ey},'<')
 }
 }else if(i===1){loop.set(pos,{x:.04,y:.5});point(.96,.5,2.3,'power2.inOut');point(.04,.5,2.3,'power2.inOut')}
 else{loop.set(pos,{x:.5,y:.08});point(.5,.95,1.6,'bounce.out');point(.5,.08,1.15,'power2.inOut')}
 play(playing)
}
window.dragLens=(x,y)=>{play(false);pos.x=x;pos.y=y;move()}
window.refreshLens=configure
function focusCard(item){
 const current=active||item
 if(!current){motion((path+1)%3);mark('paths',path);play(true);return}
 Flip.killFlipsOf(current.el)
 const state=Flip.getState(current.el)
 active=active?null:item
 current.el.classList.toggle('full',!!active)
 current.btn.querySelector('span').textContent=(active?'收起 · ':'')+names[current.id]
 $('all').textContent=active?'返回总览':'切换动效'
 $('hint').textContent=active?'拖动玻璃可暂停':'轻点任一画面展开'
 for(const it of items)it.el.inert=!!active&&it!==active
 stage.querySelector('section').inert=!!active
 configure()
 if(!reduced)Flip.from(state,{duration:.54,scale:true,ease:'power3.inOut',zIndex:5,onComplete:configure})
}
function load(it){
 const f=document.createElement('iframe')
 f.tabIndex=-1;f.title=names[it.id];it.win=null
 f.onload=async()=>{
 if(!f.isConnected)return
 try{
 const w=f.contentWindow
 await w.boot(it.id,walls[wall],params(it.id),$('shape').selectedIndex,get(2),pos.x,pos.y)
 if(!f.isConnected)return
 it.win=w;configure()
 if(!reduced)gsap.fromTo(f,{opacity:0},{opacity:1,duration:.38})
 }catch(e){it.btn.firstChild.textContent=names[it.id]+' · 加载失败';console.error(e)}
 }
 f.src='pane.html';it.el.querySelector('iframe')?.remove();it.el.prepend(f)
}
function mark(id,i){[...$(id).children].forEach((b,j)=>b.classList.toggle('on',i===j))}
function wallpaper(i){
 wall=i;walls[i]??=draw(i);items.forEach(load)
}
for(const id of order){
 const el=document.createElement('article'),btn=document.createElement('button'),it={id,el,btn}
 btn.className='open';btn.innerHTML='<span>'+names[id]+'</span>';btn.onclick=()=>focusCard(it)
 el.append(btn);stage.insertBefore(el,stage.querySelector('section'));items.push(it)
}
$('all').textContent='切换动效'
$('all').onclick=()=>focusCard(null)
$('play').onclick=()=>play(!playing)
document.onkeydown=e=>{if(e.key==='Escape'&&active)focusCard(null)}
for(const id of ['paths','wall']){
 mark(id,0);[...$(id).children].forEach((b,i)=>b.onclick=()=>{mark(id,i);if(id==='paths'){motion(i);play(true)}else wallpaper(i)})
}
$('tools').oninput=configure
configure();motion(0);wallpaper(0)
if(!reduced)gsap.from('article,section',{y:14,opacity:0,duration:.42,stagger:.05,ease:'power2.out'})
