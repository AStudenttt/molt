;(()=>{
const key=(n,txt,title,cls='')=>'<button data-n="'+n+'" class="'+cls+'" title="'+title+'" aria-label="'+title+'">'+txt+'</button>'
const pair='<svg viewBox="0 0 24 24"><path d="M1 5L11 12 1 19Z M14 5H16V19H14Z M20 5H22V19H20Z"/></svg>'
const motionOK=!matchMedia('(prefers-reduced-motion: reduce)').matches
const tween=(el,from,to={})=>{if(motionOK&&el)gsap.fromTo(el,from,{duration:.45,ease:'power3.out',overwrite:'auto',...to})}
let shade=0,sleepAt=0,timer,theme=localStorage.getItem('nano:theme')||'aurora'
const sleepSteps=[0,10,20,30,60]
const colors=[['银白',210,5,80],['石墨',220,7,32],['海蓝',201,75,53],['青柠',82,67,52],['橙色',24,92,54],['莓红',336,77,54],['紫罗兰',267,51,59]]
const unit=document.createElement('div')
unit.id='unit'
unit.innerHTML=`
<canvas id="skyNano" aria-hidden="true"></canvas><div id="ntop"><div class="word"><a href="../" aria-label="返回首页" title="返回首页" style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:36px;pointer-events:auto;color:inherit;vertical-align:middle"><svg style="width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.8" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg></a>FOLIO <em>nano</em></div>
<div id="switch"><div id="slide"></div>${key('device','整机','整机','picked')}${key('bare','纯屏','纯屏')}</div>
<div class="row">${key('homeMenu','菜单','菜单')}${key('import','导入','导入音乐')}</div></div>
<div id="device"><div id="glass"><div id="lcd">
<div id="topline">${key('menu','‹ 菜单','返回菜单')}<div id="lcdTitle">Cover Flow</div><div id="battery"></div></div>
<div id="flow"></div><div id="screenPage" hidden></div></div></div>
<div id="dial" aria-label="触控轮">
${key('menu','MENU','返回菜单')}${key('left',icon('skip-back'),'上一首')}${key('right',icon('skip-forward'),'下一首')}${key('toggle',pair,'播放或暂停')}
<button id="hub" data-n="select" aria-label="确认" title="确认"></button></div></div>
<div id="nbase"><div id="variants">${colors.map(([name,h,s,l],i)=>'<button aria-label="'+name+'" data-n="color'+i+'" title="'+name+'" style="--chip:hsl('+h+' '+s+'% '+l+'%)"></button>').join('')}</div>
<div id="guide">沿圆环滑动翻阅专辑　·　按中心键查看曲目</div></div>

<div id="nkeys">${key('favorites',icon('heart'),'喜欢当前播放')}${key('left',icon('skip-back'),'上一首')}${key('toggle',icon('play'),'播放或暂停','start')}${key('right',icon('skip-forward'),'下一首')}${key('now',icon('audio-lines'),'正在播放')}</div>`
document.body.append(unit)
const grain=document.createElement('canvas');grain.width=grain.height=120
const g=grain.getContext('2d')
for(let i=0;i<14400;i++){g.fillStyle=random()<.5?'#fff':'#000';g.fillRect(i%120,floor(i/120),1,1)}
$('device').style.setProperty('--grain','url('+grain.toDataURL()+')')
let groups=[],flow,page='flow',rows=[],cursor=0,prev='flow',lastId='',stamp='',seeking=false,volTime=0,wasPlaying=null,chosenId=''
const active=()=>document.body.classList.contains('nano')
const group=()=>groups[flow?.state.selectedIndex]||groups[0]
const bound=(x,n)=>Math.max(0,Math.min(n-1,x))
const indexOf=a=>groups.findIndex(gr=>gr.tracks.includes(a))
const sky=$('skyNano')
let realtime=(localStorage.getItem('nano:realtime')??(navigator.maxTouchPoints?'off':'on'))==='on'
function applyGlass(){
 unit.classList.toggle('lightGlass',!realtime)
 unit.querySelectorAll('liquid-glass').forEach(el=>el.remove())
 if(!realtime)return
 import('../glass/simple.js').then(()=>{
 if(!realtime||unit.querySelector('liquid-glass'))return
 const glass=document.createElement('liquid-glass')
 for(const [k,v] of Object.entries({'backdrop-selector':'#skyNano',renderer:'webgl','lens-profile':'player',strength:.24,blur:1,radius:30}))glass.setAttribute(k,v)
 $('slide').append(glass)
 }).catch(()=>{})
}
function paint(){
 sky.dataset.drawn=1
 const w=sky.width=Math.round(innerWidth*(realtime?1:.5)),h=sky.height=Math.round(innerHeight*(realtime?1:.5)),ctx=sky.getContext('2d')
 const night=unit.classList.contains('bare')||theme==='night'
 unit.classList.toggle('night',night)
 const hue=[214,248,204,95,24,331,271][shade]
 ctx.fillStyle=night?'#10131e':'#eef2fa';ctx.fillRect(0,0,w,h)
 for(const [x,y,r,t] of [[.12,.21,.66,hue],[.87,.9,.75,hue+38],[.62,-.16,.36,hue-30]]){
 const k=ctx.createRadialGradient(w*x,h*y,0,w*x,h*y,Math.max(w,h)*r)
 k.addColorStop(0,'hsla('+t+',90%,'+(night?49:68)+'%,.52)');k.addColorStop(1,'hsla('+t+',90%,65%,0)')
 ctx.fillStyle=k;ctx.fillRect(0,0,w,h)
 }
 for(const glass of unit.querySelectorAll('liquid-glass'))glass.refreshBackdrop?.()
}
function color(i){
 shade=i;if(sky.dataset.drawn)paint()
 const [,h,s,l]=colors[i]
 for(let [k,v] of Object.entries({h,s:s+'%',l:l+'%'}))$('device').style.setProperty('--'+k,v)
 ;[...$('variants').querySelectorAll('button')].forEach((b,j)=>b.classList.toggle('picked',j===i))
 localStorage.setItem('folio:color',i)
}
color(+localStorage.getItem('folio:color')||0)
function sync(){
 if(!active()||!queue.length)return
 let next=library.map(t=>t.id).join('|')
 if(stamp!==next){
 stamp=next
 let map=new Map()
 for(let a of library){
 let id=a.album&&a.album!=='本地音乐'&&a.album.trim()?a.album:a.id
 if(!map.has(id))map.set(id,{id,title:id===a.id?a.title:a.album,subtitle:a.artist,artwork:art(a),tracks:[]})
 map.get(id).tracks.push(a)
 }
 groups=[...map.values()].sort((a,b)=>a.subtitle.localeCompare(b.subtitle)||a.title.localeCompare(b.title))
 let first=groups.findIndex(a=>a.tracks.includes(demos[0]))
 if(first>=0&&groups.length===5)groups.splice(2,0,...groups.splice(first,1))
 if(!flow)flow=new FlowLib.Coverflow($('flow'),{items:groups,selectedId:groups[indexOf(current)]?.id,maxCardSize:720,label:'专辑封面',onAction:()=>album(),onSelect:()=>{chosenId=group()?.id}})
 else flow.setItems(groups)
 }
 if(lastId!==current.id){
 lastId=current.id
 if(indexOf(current)>=0)flow.select(groups[indexOf(current)].id)
 if(page==='now')now();else if(page==='album')album()
 }
 flow.setPlayback({id:groups[indexOf(current)]?.id||null,isPlaying:!!sound?.playing()})
 refresh()
}
window.nanoSync=sync
function refresh(){
 if(!active())return
 let on=!!sound?.playing()
 if(on!==wasPlaying){
 wasPlaying=on
 $('nkeys').querySelector('.start').innerHTML=icon(on?'pause':'play')
 $('nkeys').querySelector('.start').setAttribute('aria-label',on?'暂停':'播放')
 $('nkeys').querySelector('.start').title=on?'暂停':'播放'
 flow?.setPlayback({id:groups[indexOf(current)]?.id||null,isPlaying:on})
 icons()
 }
 $('nkeys').firstChild.classList.toggle('filled',likes.includes(current.id))
 if(page==='now'&&$('nrange')){
 $('lcdTitle').textContent=pending?'正在载入…':seeking?'调整进度':on?'正在播放':'已暂停'
 let volumeShown=Date.now()<volTime
 $('nrange').value=volumeShown?volume*1000:resume/(current.duration||1)*1000
 $('nrange').style.setProperty('--v',$('nrange').value/10+'%')
 $('nt').textContent=volumeShown?'音量':fmt(resume)
 $('nd').textContent=volumeShown?Math.round(volume*100)+'%':fmt(current.duration)
 }
}
function show(name,title){
 if(name!==page&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const target=$(name==='flow'?'flow':'screenPage')
 tween(target,{opacity:.15,xPercent:name==='flow'?-6:6},{opacity:1,xPercent:0,duration:.34})
 }
 page=name;seeking=false;volTime=0
 $('screenPage').hidden=name==='flow'
 $('flow').hidden=name!=='flow'
 $('lcdTitle').textContent=title
 $('topline').querySelector('button').textContent=name==='flow'?'‹ 菜单':'‹ 返回'
 $('guide').textContent=name==='flow'?'沿圆环滑动翻阅专辑　·　按中心键查看曲目':name==='now'?'转轮调音量　·　中心键切换进度　·　MENU 返回':'转轮选择　·　中心键确认　·　MENU 返回'
}
function browse(){show('flow','Cover Flow');sync()}
function options(name,title,items,at=0){
 show(name,title);$('screenPage').dataset.page=name;rows=items;cursor=bound(at,rows.length)
 $('screenPage').innerHTML=items.map(([s,fn,detail],i)=>'<button class="nrow" data-n="choose'+i+'"><span>'+esc(s)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':icon('chevron-right'))+'</button>').join('')||'<div class="empty">暂无歌曲</div>'
 highlight();icons()
 if(motionOK)gsap.from(Array.from($('screenPage').children).slice(0,10),{opacity:0,x:10,stagger:.022,duration:.27,ease:'power2.out',clearProps:'opacity,transform'})
}
function highlight(){
 let p=$('screenPage')
 Array.from(p.children).forEach((el,i)=>el.classList.toggle('selected',cursor===i))
 let row=p.children[cursor]
 if(row){tween(row.firstElementChild,{x:0},{x:4,duration:.23});if(row.offsetTop<p.scrollTop)p.scrollTop=row.offsetTop
 if(row.offsetTop+row.offsetHeight>p.scrollTop+p.clientHeight)p.scrollTop=row.offsetTop+row.offsetHeight-p.clientHeight}
}
function tracks(name,title,list){
 options(name,title,list.map(a=>[a.title,()=>{queue=(name==="album"?groups.flatMap(gr=>gr.tracks):list).map(b=>b.id);historyIds=[];prev=name;start(a);now()},fmt(a.duration)]),max(0,list.indexOf(current)))
}
function album(){let a=group();if(a)tracks('album',a.title,a.tracks)}
function liked(){tracks('liked','我喜欢的',likes.map(find).filter(Boolean))}
function songs(){tracks('songs','所有歌曲',library)}
function menu(at=0){
 options('menu','FOLIO nano',[
 ['Cover Flow',browse],['正在播放',()=>{prev='menu';now()}],['所有歌曲',songs,String(library.length)],['我喜欢的',liked,String(likes.filter(find).length)],
 ['手气不错',surprise],['导入音乐',()=>$('files').click()],['设置',()=>settings()],['关于本机',about],['开源许可',credits]],at)
}
function surprise(){
 const pick=library.filter(a=>a!==current)
 const a=pick[Math.floor(Math.random()*pick.length)]||current
 queue=library.map(t=>t.id);historyIds=[];prev='menu';start(a);now()
 tween($('nplayer').firstChild,{scale:.6,rotation:-14},{scale:1,rotation:0,ease:'back.out(1.6)',duration:.65})
}
function settings(at=0){
 options('settings','设置',[
 ['随机播放',()=>{shuffle=!shuffle;save();settings(0)},shuffle?'开':'关'],
 ['循环模式',()=>{loop=(loop+1)%3;save();settings(1)},['顺序','列表循环','单曲循环'][loop]],
 ['睡眠定时',()=>sleepMenu(),sleepAt?Math.ceil((sleepAt-Date.now())/60000)+' 分钟':'关闭'],
 ['机身颜色',palette,colors[shade][0]],
 ['背景',()=>{theme=theme==='night'?'aurora':'night';localStorage.setItem('nano:theme',theme);paint();settings(4)},theme==='night'?'夜色':'晨光'],
 ['玻璃效果',()=>{realtime=!realtime;localStorage.setItem('nano:realtime',realtime?'on':'off');paint();applyGlass();settings(5)},realtime?'实时折射':'轻量'],
 ['操作指南',guide]],at)
}
function sleepMenu(){
 options('sleep','睡眠定时',sleepSteps.map(n=>[n?n+' 分钟后暂停':'关闭定时',()=>{
 clearTimeout(timer);sleepAt=n?Date.now()+n*60000:0
 if(n)timer=setTimeout(()=>{sleepAt=0;if(sound?.playing())sound.pause();toast('睡眠定时结束');if(page==='settings')settings(2)},n*60000)
 settings(2)
 }]))
}
function palette(){options('palette','机身颜色',colors.map(([name],i)=>[name,()=>{act('color'+i);settings(3)},i===shade?'已选':'']),shade)}
function guide(){modal('操作指南','<p>转动圆环翻阅，按中心键确认，按 MENU 返回。纯屏模式下直接轻点曲目。</p><p>正在播放时转动圆环调节音量，按中心键切换到进度调节。键盘方向键浏览，空格播放，F 切换显示。</p><p>导入的音频保存在本机浏览器内。睡眠定时只在此页面有效，后台挂起可能延迟暂停。</p>')}
function about(){
 const local=library.filter(t=>!t.demo).length
 options('about','关于本机',[
 ['FOLIO nano',()=>{tween($('screenPage'),{scale:.92},{scale:1,ease:'elastic.out(1,.45)',duration:.8});toast('Designed for your ears ♪')},'2.0'],
 ['本地音乐',songs,local+' 首'],['内置音乐',browse,demos.length+' 首'],['专辑',browse,String(groups.length)],['机身颜色',palette,colors[shade][0]],['开源许可',credits]])
}
function credits(){
 modal('开源许可','<div class="notices"><p>FOLIO nano · 2.0</p><a href="LICENSES.txt" target="_blank" rel="noopener">音频、图标与存储组件</a><a href="FLOW-NOTICES.txt" target="_blank" rel="noopener">Cover Flow</a><a href="../glass/licenses.txt" target="_blank" rel="noopener">Simple Liquid Glass</a><a href="https://gsap.com/standard-license/" target="_blank" rel="noopener">GSAP · GreenSock</a></div>')
}
window.nanoImported=()=>{browse();sync()}
function back(){
 if(page==='sleep'||page==='palette')settings(page==='sleep'?2:3)
 else if(page==='settings'||page==='about')menu(page==='settings'?6:7)
 else if(page==='flow')menu()
 else if(page==='album'||page==='menu')browse()
 else if(page==='now')({menu,album,liked,songs}[prev]||browse)()
 else menu()
}
function now(){
 show('now','正在播放');$('screenPage').dataset.page='now'
 $('screenPage').innerHTML='<div id="nplayer"><img src="'+esc(art(current))+'" alt=""><div><b>'+esc(current.title)+'</b><span>'+esc(current.artist)+'</span><span>'+esc(current.album)+'</span></div></div><div id="nscrub"><span id="nt"></span><input type="range" id="nrange" aria-label="进度或音量" max="1000"><span id="nd"></span></div>'
 $('nrange').oninput=e=>{if(Date.now()<volTime)setVolume(e.target.value/1000);else seekTo(current.duration*e.target.value/1000)}
 refresh()
}
function seekTo(v){resume=min(current.duration||0,max(0,v));if(sound&&!pending)sound.seek(resume);refresh()}
function setVolume(v){volume=Math.round(clamp(v)*100)/100;volTime=Date.now()+1300;controls();refresh();save()}
function turn(dir){
 if(page==='flow'){if(dir>0)flow?.next();else flow?.previous()}
 else if(page==='now'){if(seeking)seekTo((resume||0)+dir*max(1,current.duration/80));else setVolume(volume+dir*.04)}
 else{cursor=bound(cursor+dir,rows.length);highlight()}
}
function select(){
 if(page==='flow')album()
 else if(page==='now'){seeking=!seeking;volTime=0;refresh()}
 else rows[cursor]?.[1]()
}
function changeView(fn){
 if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(fn)
 else fn()
}
function selectMode(bare){
 unit.classList.toggle('bare',bare)
 for(const b of $('switch').querySelectorAll('button')){
 const chosen=b.dataset.n===(bare?'bare':'device')
 b.classList.toggle('picked',chosen);b.setAttribute('aria-pressed',String(chosen))
 }
 gsap.to($('slide'),{xPercent:bare?100:0,duration:motionOK ? .48 : 0,ease:'back.out(1.35)',overwrite:true})
 paint();sync()
 tween($(bare?'nkeys':'variants'),{y:12,opacity:0},{y:0,opacity:1,delay:.1})
}
function act(n){
 if(n.startsWith('color')){
 color(+n.slice(5));tween($('device'),{scale:.985},{scale:1,ease:'back.out(2)'})
 return
 }
 if(n.startsWith('choose')){cursor=+n.slice(6);return select()}
 switch(n){
 case 'device':case 'bare':
 if(unit.classList.contains('bare')!==(n==='bare'))changeView(()=>selectMode(n==='bare'))
 break
 case 'homeMenu':if(page==='menu')browse();else menu();break
 case 'import':$('files').click();break
 case 'menu':back();break
 case 'select':select();break
 case 'now':prev='flow';now();break
 case 'favorites':manage('heart','');refresh();break
 case 'left':case 'right':advance(n==='left'?-1:1);if(page==='album')browse();break
 case 'toggle':
 if(sound?.playing()||pending)toggle()
 else if(page==='album'||page==='songs'||page==='liked')select()
 else if(page==='flow'&&group()&&!group().tracks.includes(current)&&!sound?.playing()){
 let a=group().tracks[0];queue=groups.flatMap(g=>g.tracks.map(t=>t.id));start(a)
 }else toggle()
 }
}
let drag=null,ignore=0
const dial=$('dial')
dial.onpointerdown=e=>{
 if(e.target.closest('#hub')||drag)return
 let r=dial.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
 drag={x,y,id:e.pointerId,last:Math.atan2(e.clientY-y,e.clientX-x),delta:0,moved:false}
}
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 let a=Math.atan2(e.clientY-drag.y,e.clientX-drag.x),d=a-drag.last;drag.last=a
 drag.delta+=Math.atan2(sin(d),cos(d))
 let step=page==='flow'?.51:.35
 while(abs(drag.delta)>step){
 let dir=Math.sign(drag.delta);drag.delta-=step*dir
 if(!drag.moved)dial.setPointerCapture(e.pointerId)
 drag.moved=true;turn(dir)
 }
})
function release(e){if(drag&&e.pointerId===drag.id){if(drag.moved)ignore=Date.now()+230;drag=null}}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
let lastWheel=0
dial.addEventListener('wheel',e=>{e.preventDefault();if(Date.now()-lastWheel>85){turn(Math.sign(e.deltaY||e.deltaX));lastWheel=Date.now()}},{passive:false})
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-n]')
 if(b&&!(dial.contains(b)&&Date.now()<ignore))act(b.dataset.n)
})
document.addEventListener('keydown',e=>{
 if(!active()||$('panel').open||e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey)return
 let actions={ArrowRight:()=>turn(1),ArrowDown:()=>turn(1),ArrowUp:()=>turn(-1),ArrowLeft:()=>turn(-1),Enter:select,' ':()=>act('toggle'),Escape:back,Backspace:back,f:()=>act(unit.classList.contains('bare')?'device':'bare')}
 if(e.key==='Enter'&&e.target.matches(':focus-visible[data-n]')&&e.target!==$('hub'))return
 if(actions[e.key]){e.preventDefault();e.stopPropagation();actions[e.key]()}
},true)
selectMode(false)
let redraw;window.addEventListener('resize',()=>{clearTimeout(redraw);redraw=setTimeout(paint,120)})
unit.addEventListener('pointerdown',e=>{
 const button=e.target.closest('button')
 if(button&&motionOK)gsap.fromTo(button,{scale:.9},{scale:1,duration:.46,ease:'elastic.out(1,.52)',overwrite:'auto',clearProps:'scale'})
})
if(motionOK)gsap.timeline().from('#device',{opacity:0,y:25,scale:.965,duration:.72,ease:'power3.out',clearProps:'transform,opacity'}).from('#ntop,#nbase',{opacity:0,y:9,duration:.4,stagger:.08,clearProps:'transform,opacity'},.12)
applyGlass()
window.nanoRefresh=refresh
icons();sync()
})()
