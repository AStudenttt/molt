const $=s=>document.getElementById(s),names=['Glassy Liquid','Simple Liquid Glass','Amazing Glass','liquidGL','CSS · 毛玻璃'],links=['9und30/glassy-liquid','lucaperullo/simple-liquid-glass','tomacco/amazing-glass','retr0spective0/liquidgl']
$('links').innerHTML=links.map((v,i)=>'<p><a target="_blank" rel="noopener" href="https://github.com/'+v+'">'+names[i]+' ↗</a></p>').join('')
let all=true,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,phase=0,lastTick=0,pair=false,frames=[],busy=false,runId=0,mode=0,xy=[.5,.5],image,background=0,rev=0
const settings=[['折射强度',0,100,60,'%'],['磨砂',0,22,0,' px'],['圆角',0,100,84,'%']]
for(let el of [$('a'),$('b')])el.innerHTML=names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')
$('a').value=1;$('b').value=3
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
let bg=[0,1,2].map(draw)
function swatch(i){
background=i;image=bg[i];rev++
Array.from($('swatches').children).forEach((el,j)=>{el.classList.toggle('chosen',j===i);if(bg[j])el.style.backgroundImage='url('+bg[j]+')'})
$('bgname').textContent=['绸缎','光谱网格','活字海报','本地图片'][i]
}
function setshape(i){mode=i;Array.from($('shapes').children).forEach((b,k)=>b.classList.toggle('chosen',i===k));$('p2').disabled=i!==0;$('p2').parentElement.style.opacity=i!==0?.4:1}
const get=i=>+$('p'+i).value
function params(id){
 let s=get(0),blur=get(1)
 return [{refraction:+(s*.36).toFixed(1),blur},{strength:+(s*.004).toFixed(3),blur},{depth:+(s*.03).toFixed(2),blur},{refraction:+(s*.0008).toFixed(4),frost:blur}, {blur}][id]
}
function update(){
for(let i=0;i<3;i++){
 let v=get(i);$('p'+i).style.setProperty('--p',v/settings[i][2]*100+'%');$('v'+i).textContent=v+settings[i][4]
}
$('details').innerHTML=frames.map((p,i)=>(frames.length===5?names[p.id]+' · ':frames.length>1?'AB'[i]+' · ':'')+Object.entries(params(p.id)).map(([k,v])=>k+' '+v).join(' · ')).join('<br>')
for(let f of frames)f.win?.configure?.(params(f.id),mode,get(2),...xy)
}
function move(x,y){xy=[x,y];for(let f of frames)f.win?.place?.(x,y)}
function toggleMotion(value){
 playing=value
 $('play').textContent=$('tips').textContent=playing?'暂停动效':'继续动效'
}
toggleMotion(playing)
$('play').onclick=$('tips').onclick=()=>toggleMotion(!playing)
window.dragLens=(x,y)=>{if(!busy){toggleMotion(false);move(x,y)}}
function animateLab(t){
 if(playing&&!busy&&!document.hidden&&t-lastTick>=30){
 phase+=Math.min(65,t-lastTick)*.00082;lastTick=t
 const path=$('path').selectedIndex
 move(.5+(path===2?0:.42*Math.sin(phase)),.5+(path===1?0:.36*Math.cos(phase)))
 }
 requestAnimationFrame(animateLab)
}
requestAnimationFrame(animateLab)
function mount(ids){
document.querySelectorAll('article').forEach(a=>a.remove())
let stage=$('stage');stage.classList.toggle('pair',ids.length===2);stage.classList.toggle('all',ids.length===5)
frames=ids.map((id,i)=>{
 let a=document.createElement('article'),f=document.createElement('iframe'),l=document.createElement('label')
 l.textContent=(ids.length===2?'AB'[i]+'　':'')+names[id]
 if(ids.length===5){
 l.tabIndex=0;l.setAttribute('role','button');l.title='单独预览'
 l.onclick=()=>{$('a').value=id;$('single').click()}
 l.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')l.click()}
 }
 f.title=names[id];a.append(f,l);stage.append(a)
 let p={id,ready:false,label:l};l.textContent+=' · 加载中'
 f.onload=async()=>{
 if(!a.isConnected)return
 try{
 p.win=f.contentWindow
 let info=await p.win.boot(id,image,params(id),mode,get(2),...xy)
  l.textContent=l.textContent.replace(' · 加载中','');if(info)l.textContent+=' · '+info
 if(!a.isConnected)return
 a.classList.add('loaded');p.ready=true;update()
 }catch(e){l.textContent=l.textContent.replace(' · 加载中',' · 初始化失败');console.error(e);p.failed=true}
 }
 f.src='pane.html';return p
})
stage.append(stage.querySelector('.motion'))
update()
}
function resetTest(){runId++;busy=false;$('run').textContent=(all||pair)?'逐项测试 · 每项 5 秒':'开始 5 秒动效测试';$('result').textContent='';$('run').disabled=false}
function render(){
resetTest()
$('all').classList.toggle('chosen',all);$('sources').hidden=all
$('both').classList.toggle('chosen',pair);$('single').classList.toggle('chosen',!pair&&!all)
$('b').hidden=!pair
mount(all?[1,3,0,2,4]:pair?[+$('a').value,+$('b').value]:[+$('a').value])
}
$('params').innerHTML=settings.map(([n,a,b,v],i)=>'<div><label class="param" for="p'+i+'">'+n+'<output id="v'+i+'"></output></label><input type="range" id="p'+i+'" min="'+a+'" max="'+b+'" value="'+v+'"></div>').join('')
$('params').oninput=()=>{if(busy)render();else resetTest();update()}
Array.from($('swatches').children).forEach((b,i)=>b.onclick=()=>{if(i===3)return $('file').click();swatch(i);render()})
$('file').onchange=async e=>{
let file=e.target.files[0];if(!file)return
let im=new Image(),url=URL.createObjectURL(file)
try{im.src=url;await im.decode();let c=canvas(),ratio=Math.min(1,2000/Math.max(im.width,im.height));c.width=im.width*ratio;c.height=im.height*ratio;c.getContext('2d').drawImage(im,0,0,c.width,c.height);bg[3]=c.toDataURL('image/jpeg',.93);swatch(3);render()}catch{$('result').textContent='图片读取失败，请换一张图片'}finally{URL.revokeObjectURL(url);e.target.value=''}
}
Array.from($('shapes').children).forEach((b,i)=>b.onclick=()=>{setshape(i);if(busy)render();else resetTest();update()})
$('all').onclick=()=>{all=true;pair=false;document.body.classList.remove('focus');render()}
$('single').onclick=()=>{all=false;pair=false;render()};$('both').onclick=()=>{all=false;pair=true;render()}
$('a').onchange=$('b').onchange=render
$('reset').onclick=()=>{settings.forEach((s,i)=>$('p'+i).value=s[3]);xy=[.5,.5];phase=0;$('path').selectedIndex=0;setshape(0);swatch(0);render()}
$('info').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close()
$('expand').onclick=()=>{document.body.classList.toggle('focus');render()}
onkeydown=e=>{if(e.key==='Escape'&&document.body.classList.contains('focus'))$('expand').click()}
let prev=0,n=0
function monitor(t){
 n++;if(t-prev>=900){$('fps').textContent=Math.round(n*1000/(t-prev))+' FPS';n=0;prev=t}requestAnimationFrame(monitor)
}
requestAnimationFrame(monitor)
const wait=()=>new Promise(ok=>requestAnimationFrame(ok))
$('run').onclick=async()=>{
 if(busy){render();return}
 busy=true;let token=++runId,old=xy,out=[]
 const ids=frames.map(f=>f.id)
 for(let id of ids){
 $('run').textContent='准备中 · 点击停止';mount([id])
 let start=performance.now()
 while(!frames[0].ready&&performance.now()-start<7000&&!frames[0].failed){await wait();if(token!==runId)return}
 if(!frames[0].ready){out.push(names[id]+' · 无法测试');continue}
 let last=await wait(),t0=last+700,samples=[]
 while(last<t0+5000){
 let t=await wait();if(token!==runId)return
 if(document.hidden){render();return}
 let q=(t-t0)/5000*2*Math.PI
 move(.5+.44*Math.sin(q),.5+.38*Math.sin(2*q))
 if(last>=t0)samples.push(t-last)
 if(Math.floor(t/250)!==Math.floor(last/250))$('run').textContent='停止测试 · '+Math.ceil((t0+5000-t)/1000)+' s'
 last=t
 }
 samples.sort((a,b)=>a-b)
 if(samples.length)out.push(names[id]+'　'+Math.round(1000*samples.length/samples.reduce((a,b)=>a+b))+' FPS · P95 '+samples[Math.floor(samples.length*.95)].toFixed(1)+' ms')
 }
 xy=old;render();$('result').innerHTML=out.join('<br>')
}
document.onvisibilitychange=()=>{if(busy&&document.hidden)render()}
window.addEventListener('resize',()=>{if(busy)render()})
setshape(0);swatch(0);render()
window.refreshLens=update
