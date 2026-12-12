const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=n=>'<i data-lucide="'+n+'"></i>',button=(a,n,s='',id='',cl='')=>'<button class="'+cl+'" data-act="'+a+'" data-id="'+esc(id)+'">'+(n?icon(n):'')+s+'</button>'
const fmt=n=>Number.isFinite(n)?floor(n/60)+':'+String(floor(n%60)).padStart(2,'0'):'–:–'
const state=JSON.parse(localStorage.getItem('folio:v1')||'{}')
let library=[...demos],current=demos[0],queue=[],likes=state.likes||[],lists=state.lists||[],lyrics=state.lyrics||{},volume=state.volume??.72,loop=state.loop??1,shuffle=state.shuffle||false,view='home',listIndex=0,remoteIds=[],sound=null,db,gen=0,want=false,resume=state.resume||0,historyIds=[],pending=false,toastTimer,lyricId='',order=0
const find=id=>library.find(a=>a.id===id),art=a=>a.cover||(a.demo?design(a.index).cover:(a.generated??=fallbackArt(a)))
function fallbackArt(a){
let c=document.createElement('canvas'),g=c.getContext('2d')
c.width=c.height=460
let [v,b,d]=palettes[a.index],l=g.createLinearGradient(0,0,460,460)
l.addColorStop(0,v);l.addColorStop(.6,b);l.addColorStop(1,d);g.fillStyle=l;g.fillRect(0,0,460,460)
g.strokeStyle='#fff7';for(let j=0;j<50;j++){g.beginPath();g.ellipse(260,175,155,38+j*1.9,j*.035+a.title.length,0,Math.PI*2);g.stroke()}
g.fillStyle='#fff';g.font='italic 48px Georgia';g.fillText(a.title,20,386,420);g.font='17px Arial';g.fillText(a.artist,23,423,418)
return c.toDataURL('image/jpeg',.9)
}
function save(){
try{localStorage.setItem('folio:v1',JSON.stringify({likes,lists,volume,loop,shuffle,id:current.id,resume,queue:queue.filter(id=>find(id)&&!find(id).remote),lyrics}))}catch{toast('浏览器存储空间不足')}
}
function toast(s){let t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.opacity=0,3200)}
function modal(title,body){$('panelTitle').textContent=title;$('inside').innerHTML=body;if(!$('panel').open)$('panel').showModal();$('inside').scrollTop=0;icons()}
function subset(){
let ids=view==='likes'?likes:view==='list'?lists[listIndex]?.ids:view==='online'?remoteIds:null
let arr=ids?ids.map(find).filter(Boolean):library
let q=$('query').value.trim().toLowerCase()
arr=arr.filter(a=>[a.title,a.artist,a.album].join(' ').toLowerCase().includes(q))
if(order)arr.sort((a,b)=>(order===1?a.title.localeCompare(b.title):a.artist.localeCompare(b.artist)))
return arr
}
function entry(a,action='choose'){
return button(action,null,'<img referrerpolicy="no-referrer" src="'+esc(art(a))+'" alt=""><span class="truncate"><b>'+esc(a.title)+'</b><small>'+esc(a.artist)+'</small></span>',a.id,'info')
}
function render(){
for(let b of $('nav').children)b.classList.toggle('active',b.dataset.act===(view==='list'?'lists':view==='online'?'cloud':view))
let tracks=subset()
$('title').innerHTML=esc(({home:'全部歌曲',likes:'我喜欢的',lists:'我的歌单',online:'网易云歌单',list:lists[listIndex]?.title})[view])+'<span>'+(view==='lists'?lists.length:tracks.length)+'</span>'
if(view==='lists'){
$('tools').innerHTML=button('new','plus','新建歌单')
$('content').innerHTML=lists.map((l,j)=>'<div class="row">'+button('list','list-music',esc(l.title)+' · '+l.ids.length,j,'entry')+button('deleteList','trash-2','',j)+'</div>').join('')||'<div class="empty">新建歌单后，从歌曲右侧的 ··· 添加曲目。</div>'
}else{
$('tools').innerHTML=button('sort','settings-2',['默认排序','按歌名','按歌手'][order])+button('all','play','播放全部')
$('content').innerHTML=tracks.length?'<div class="track head"><span>#</span><span>歌曲</span><span class="album">专辑</span><span></span><span class="length">时长</span></div>'+tracks.map((a,j)=>'<div class="track '+(a===current?'current':'')+'"><span>'+(a===current?icon('audio-lines'):String(j+1).padStart(2,0))+'</span>'+entry(a)+'<span class="album">'+esc(a.album)+'</span>'+button('heart','heart','',a.id,likes.includes(a.id)?'filled':'')+'<span class="length">'+fmt(a.duration)+'</span>'+button('more','more-horizontal','',a.id)+'</div>').join(''):'<div class="empty">这里还没有歌曲</div>'
}
icons()
}
function display(){
let a=current
$('sky').style.backgroundImage='url("'+(a.cover&&/^(blob:|https:)/.test(a.cover)?encodeURI(a.cover):design(a.index).bg)+'")'
$('sky').style.filter=a.cover?'blur(16px) brightness(.62)':''
$('artwork').src=art(a);$('thumb').innerHTML='<img alt="沉浸模式" src="'+esc(art(a))+'">'
$('sticker').style.backgroundImage='url("'+encodeURI(art(a))+'")'
$('big').textContent=$('song').textContent=a.title
$('big').style.fontSize=a.title.length>14?'clamp(25px,3.1vw,55px)':''
$('artist').textContent=$('by').textContent=a.artist
$('serial').textContent='／ '+String(queue.indexOf(a.id)+1).padStart(2,0)
$('caption').innerHTML=esc(a.title)+'<small>'+esc(a.artist)+'</small>'
document.title=a.title+' · FOLIO'
$('duration').textContent=fmt(a.duration)
if('MediaMetadata' in window&&'mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:a.title,artist:a.artist,album:a.album,artwork:[{src:art(a)}]})
controls();render();tick();window.nanoSync?.()
}
function controls(){
let on=sound?.playing(),name=on?'pause':'play'
document.body.classList.toggle('playing',!!on)
$('play').innerHTML=icon(name);$('hplay').innerHTML=icon(name)+(pending?'载入中':on?'暂停':'播放')
$('status').textContent=on?'NOW PLAYING':'ON THE DECK'
for(let id of ['like','love']){$(id).innerHTML=icon('heart');$(id).classList.toggle('filled',likes.includes(current.id))}
$('mix').innerHTML=icon('shuffle');$('mix').classList.toggle('on',shuffle)
$('loop').innerHTML=icon(loop===2?'repeat-1':'repeat');$('loop').classList.toggle('on',!!loop)
$('mute').innerHTML=icon(volume?'volume-2':'volume-x')
$('volume').value=volume*100;$('volume').style.setProperty('--v',volume*100+'%');Howler.volume(volume)
icons()
}
const urls={}
function demoUrl(a){
return new Promise((ok,no)=>{
let w=new Worker('synth.js')
w.onmessage=e=>{w.terminate();ok(urls[a.id]=URL.createObjectURL(new Blob([e.data],{type:'audio/wav'})))}
w.onerror=()=>{w.terminate();no(Error('试听合成失败'))};w.postMessage(a.index)
})
}
function resetAudio(){gen++;want=pending=false;sound?.unload();sound=null;resume=0}
async function start(a=current,at=0){
resetAudio();current=a;want=pending=true;let g=gen
if(!queue.includes(a.id))queue.push(a.id)
display()
try{
Howler.ctx?.resume()
let url=urls[a.id]||(a.demo?await demoUrl(a):a.remote?await cloud.stream(a):null)
if(g!==gen)return
if(!url)throw Error('曲目文件不可用')
let s=sound=new Howl({src:[url],format:[a.demo?'wav':a.format||'mp3'],html5:!!a.remote,
onload(){
if(gen!==g)return
hook();pending=false;a.duration=s.duration()
if(at>0&&at<a.duration)s.seek(at)
if(want)s.play()
display()
},
onplay(){if(gen===g){pending=false;controls();save()}},
onpause(){if(gen===g){controls();save()}},
onplayerror(){if(g===gen){want=pending=false;toast('请再次点击播放');controls()}},
onloaderror(){if(g===gen){resetAudio();controls();toast('无法播放，请检查音频格式或来源')}},
onend(){if(g!==gen)return;resume=0;if(loop===2)s.play();else advance(1,true)}
})
}catch(e){if(g===gen){pending=want=false;controls();toast(e.message)}}
}
function toggle(){
if(pending){resetAudio();controls();return}
if(!sound)return start(current,resume)
if(sound.playing()){want=false;sound.pause()}else{want=true;Howler.ctx?.resume();sound.play()}
}
function advance(dir,ended=false){
if(!queue.length)return
let i=queue.indexOf(current.id),j=i+dir
if(shuffle&&queue.length>1){
if(dir<0&&historyIds.length)j=queue.indexOf(historyIds.pop())
else{j=(i+1+floor(random()*(queue.length-1)))%queue.length;historyIds.push(current.id)}
}
if(ended&&!loop&&j===queue.length){resetAudio();controls();save();return}
start(find(queue[(j+queue.length)%queue.length])||library[0])
}
function tick(){
if(sound&&sound.state()==='loaded')resume=Number(sound.seek())||0
$('elapsed').textContent=fmt(resume)
$('seek').value=resume/(current.duration||1)*1000;$('seek').style.setProperty('--v',$('seek').value/10+'%')
let row=lyrics[current.id]?.filter(l=>l[0]<=resume).at(-1)
$('verse').textContent=row?.[1]||''
}
setInterval(tick,250);setInterval(()=>{if(sound?.playing())save()},5000);onpagehide=save
function tags(f){return new Promise(ok=>{try{jsmediatags.read(f,{onSuccess:d=>ok(d.tags),onError:()=>ok({})})}catch{ok({})}setTimeout(()=>ok({}),5000)})}
function restore(a){
urls[a.id]=URL.createObjectURL(a.file)
library.unshift({...a,cover:a.image?URL.createObjectURL(a.image):null})
}
async function add(files){
let first,count=0,temporary=false
for(let f of files){
let id='f'+f.name+f.size+f.lastModified
if(find(id)||!(/\.(wav|flac|ogg|mp3|m4a|aac|opus|webm|mp4)$/i.test(f.name)||f.type.startsWith('audio/')))continue
let t=await tags(f),pic=t.picture
let a={file:f,id,title:t.title||f.name.replace(/\.[^.]+$/,''),artist:t.artist||'未知歌手',album:t.album||'本地音乐',format:f.name.split('.').pop().toLowerCase(),index:library.length%5,image:pic&&/^image\/(jpeg|jpg|png|webp)$/i.test(pic.format)?new Blob([new Uint8Array(pic.data)],{type:pic.format}):null}
let el=new Audio(),url=URL.createObjectURL(f)
a.duration=await new Promise(ok=>{el.onloadedmetadata=()=>ok(el.duration);el.onerror=()=>ok(0);el.src=url;setTimeout(()=>ok(0),4500)})
URL.revokeObjectURL(url)
try{await db.put('tracks',a)}catch{temporary=true}
restore(a);queue.push(a.id);count++;first??=find(id)
}
if(first&&!sound?.playing()&&!pending){resetAudio();current=first}
view='home';hideSearch();display();save()
toast(temporary?'存储不足，部分歌曲仅临时可用':count?'已导入 '+count+' 首音乐':'没有新的音频文件')
}
function showQueue(){
modal('播放队列 · '+queue.length,'<div class="row">'+button('shuffle','shuffle',shuffle?'随机开启':'随机关闭')+button('loop','repeat',['顺序','列表循环','单曲循环'][loop])+button('lyrics','mic-2','歌词')+'</div>'+queue.map((id,j)=>'<div class="row '+(id===current.id?'current':'')+'">'+entry(find(id),'queued').replace('class="info"','class="entry"')+(j?button('up','arrow-up','',id):'')+(id===current.id?'':button('out','x','',id))+'</div>').join(''))
}
function more(a){
modal(a.title,button('soon','list-plus','下一首播放',a.id)+button('collect','folder-plus','加入歌单',a.id)+button('lyric','mic-2','导入 LRC 歌词',a.id)+(view==='list'?button('unlist','x','移出歌单',a.id):'')+(a.file?button('delete','trash-2','从本地曲库删除',a.id):''))
}
function showLyrics(){
let l=lyrics[current.id]
modal('歌词 · '+current.title,button('lyric','upload','导入 LRC 歌词',current.id)+'<div id="lyrics">'+(l?.map(([s,v])=>button('jump',null,fmt(s)+'　'+esc(v),s,'block')).join('')||'<p>这首歌还没有歌词。导入后在沉浸模式中同步显示。</p>')+'</div>')
}
function poster(){
let c=document.createElement('canvas'),g=c.getContext('2d');c.width=1600;c.height=2000;g.fillStyle='#f8f6ed';g.fillRect(0,0,1600,2000)
g.drawImage($('artwork'),90,90,1420,1420);g.fillStyle='#151619';g.font='122px Georgia';g.fillText(current.title,90,1695,1410);g.font='48px Arial';g.fillText(current.artist,96,1785,1400);g.font='bold 36px monospace';g.fillText('F O L I O      /      SOUND ARCHIVE',95,1910)
let a=document.createElement('a');a.download='FOLIO-'+current.title+'.png'
try{a.href=c.toDataURL();a.click()}catch{toast('此封面不允许跨域导出')}
}
function showArt(on){
$('immersive').hidden=!on;document.body.classList.toggle('art',on)
$('theme').innerHTML=icon('layers')+styles[visMode]
if(!document.fullscreenEnabled)$('fs').hidden=true
if(on){requestAnimationFrame(paint);if(current.remote)toast('在线音源使用环境动画，未接入频谱')}
else if(document.fullscreenElement)document.exitFullscreen()
icons()
}
function hideSearch(){$('query').value='';$('finder').hidden=true}
function manage(a,id){
let j=queue.indexOf(id),item=find(id)||current
switch(a){
case 'home':case 'likes':case 'lists':view=a;hideSearch();render();break
case 'list':listIndex=Number(id);view='list';render();break
case 'new':modal('新建歌单','<input id="newName" maxlength="44" placeholder="歌单名称">'+button('create','check','创建',id,'black'));$('newName').focus();break
case 'create':{
let title=$('newName').value.trim();if(!title)return
lists.push({title,ids:id?[id]:[]});$('panel').close();render();toast('已创建歌单');break}
case 'deleteList':if(confirm('移除该歌单？歌曲仍保留在音乐库。')){lists.splice(+id,1);render()}break
case 'collect':modal('加入歌单',button('new','plus','新建歌单',id)+lists.map((l,i)=>button('put','list-plus',esc(l.title),i+':'+id)).join(''));break
case 'put':{let k=id.indexOf(':'),l=lists[+id.slice(0,k)],uid=id.slice(k+1);if(!l.ids.includes(uid))l.ids.push(uid);$('panel').close();render();toast('已加入歌单');break}
case 'unlist':lists[listIndex].ids=lists[listIndex].ids.filter(k=>k!==id);$('panel').close();render();break
case 'search':if(view==='lists')view='home';$('finder').hidden=false;$('query').focus();render();$('finder').scrollIntoView({block:'center'});break
case 'closeSearch':hideSearch();render();break
case 'add':$('files').click();break
case 'play':toggle();break
case 'prev':advance(-1);break
case 'next':advance(1);break
case 'all':case 'choose':{let arr=subset();if(!arr.length)return;queue=arr.map(b=>b.id);historyIds=[];start(a==='all'?arr[0]:item);break}
case 'queued':$('panel').close();start(item);break
case 'heart':likes=likes.includes(item.id)?likes.filter(i=>i!==item.id):[item.id,...likes];controls();render();break
case 'sort':order=(order+1)%3;render();break
case 'shuffle':case 'loop':
if(a==='shuffle')shuffle=!shuffle;else loop=(loop+1)%3
controls();if($('panel').open)showQueue();else toast(a==='loop'?['顺序播放','列表循环','单曲循环'][loop]:shuffle?'随机播放':'关闭随机');break
case 'mute':volume=volume?0:.72;controls();break
case 'queue':showQueue();break
case 'up':if(j>0){queue.splice(j,1);queue.splice(j-1,0,id)}showQueue();break
case 'out':queue=queue.filter(k=>k!==id);showQueue();break
case 'soon':if(id!==current.id){queue=queue.filter(k=>k!==id);queue.splice(queue.indexOf(current.id)+1,0,id);shuffle=false;controls();toast('将在下一首播放')}$('panel').close();break
case 'more':more(item);break
case 'close':$('panel').close();break
case 'lyrics':showLyrics();break
case 'lyric':lyricId=id;$('panel').close();$('lrc').click();break
case 'jump':$('panel').close();if(sound)sound.seek(+id);else start(current,+id);break
case 'art':showArt($('immersive').hidden);break
case 'theme':visMode=(visMode+1)%styles.length;$('theme').innerHTML=icon('layers')+styles[visMode];icons();break
case 'poster':poster();break
case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen();break
case 'back':showArt(false);break
case 'delete':
if(!confirm('只删除浏览器内的副本，保留设备原文件？'))return
$('panel').close();db?.delete('tracks',id)
if(item===current){resetAudio();current=demos[0]}
URL.revokeObjectURL(urls[id]);if(item.cover)URL.revokeObjectURL(item.cover)
library=library.filter(a=>a.id!==id);queue=queue.filter(i=>i!==id);if(!queue.includes(current.id))queue.unshift(current.id)
likes=likes.filter(i=>i!==id);delete lyrics[id];lists.forEach(l=>l.ids=l.ids.filter(i=>i!==id));display();break
case 'cloud':
if(cloud.user)return cloud.list()
modal('网易云音乐 · 待联调','<p>连接自己部署的 Enhanced 兼容服务。登录及会员播放尚未实测。请勿填写陌生人提供的地址，服务端能接触你的登录会话。</p><input id="origin" type="url" placeholder="https://你的私人服务域名"><p id="err"></p>'+button('login','cloud','生成登录二维码','','black')+'<p>本站未配置公共接口。会话仅在当前页面内存中保留。</p>');break
case 'login':return cloud.login($('origin').value.trim())
case 'remote':return cloud.load(id)
case 'logout':cloud.reset();if(current.remote){resetAudio();current=demos[0]}library=library.filter(a=>!a.remote);queue=queue.filter(i=>find(i));if(!queue.includes(current.id))queue.unshift(current.id);$('panel').close();view='home';display();break
}
save()
}
document.addEventListener('click',async e=>{
let b=e.target.closest('button[data-act]');if(!b)return
try{await manage(b.dataset.act,b.dataset.id||'')}catch(err){
if($('panel').open)modal('操作未完成','<p>'+esc(err.message)+'</p>'+button('close','check','知道了'))
else toast(err.message)
}})
$('seek').oninput=e=>{let v=+e.target.value/1000*current.duration;if(sound&&!pending)sound.seek(v);resume=v;tick()}
$('volume').oninput=e=>{let prev=volume;volume=e.target.value/100;Howler.volume(volume);$('volume').style.setProperty('--v',volume*100+'%');if(!prev||!volume)controls();save()}
$('query').oninput=render
$('files').onchange=e=>{add([...e.target.files]);e.target.value=''}
$('lrc').onchange=async e=>{
let f=e.target.files[0];if(!f)return;e.target.value=''
let rows=[]
for(let line of (await f.text()).split(/\r?\n/))for(let m of line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g))rows.push([+m[1]*60+ +m[2],line.replace(/\[.*?\]/g,'').trim()])
if(!rows.length)return toast('没有读到 LRC 时间轴')
lyrics[lyricId]=rows.sort((a,b)=>a[0]-b[0]);save();toast('歌词已关联')
}
ondragover=e=>e.preventDefault()
ondrop=e=>{e.preventDefault();add([...e.dataTransfer.files])}
onkeydown=e=>{
if($('panel').open){if(e.key==='Enter'&&$('newName'))$('inside').querySelector('button').click();return}
if(e.key==='Escape'){if(!$('immersive').hidden)showArt(false);else{hideSearch();render()}return}
if(e.target.tagName==='INPUT')return
if(e.code==='Space'){e.preventDefault();toggle()}
if(e.key==='ArrowLeft'||e.key==='ArrowRight')advance(e.key==='ArrowRight'?1:-1)
}
if('mediaSession' in navigator)for(let [n,fn] of Object.entries({previoustrack:()=>advance(-1),nexttrack:()=>advance(1),play:()=>{if(!sound?.playing())toggle()},pause:()=>sound?.pause()}))try{navigator.mediaSession.setActionHandler(n,fn)}catch{}
async function init(){
try{db=await openDB('folio-v1',1,{upgrade(d){d.createObjectStore('tracks',{keyPath:'id'})}});for(let t of await db.getAll('tracks'))restore(t)}catch{toast('无法读取本地存储')}
current=find(state.id)||demos[0];queue=(state.queue||library.map(a=>a.id)).filter(id=>find(id))
if(!queue.includes(current.id))queue.unshift(current.id)
if(!find(state.id))resume=0
display()
}
init()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('离线缓存不可用'))
