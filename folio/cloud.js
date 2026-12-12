// A user-provided, private Enhanced-compatible service. No shared login or persistent credentials.
const cloud={
 origin:'',cookie:'',user:null,session:0,
 reset(){this.session++;this.cookie='';this.user=null;this.origin=''},
 async api(path,body={}){
  if(!this.origin)throw Error('请先配置私人服务')
  const token=this.session,url=this.origin+path+'?timestamp='+Date.now()
  const r=await fetch(url,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',body:new URLSearchParams({...body,...(this.cookie?{cookie:this.cookie}:{})}),signal:AbortSignal.timeout(16000)})
  if(!r.ok)throw Error('接口返回 '+r.status)
  const data=await r.json()
  if(token!==this.session)throw Error('会话已更换')
  return data
 },
 async login(addr){
  let url=new URL(addr)
  if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/')throw Error('请填写 HTTPS 服务根地址')
  this.reset();this.origin=url.origin
  let token=this.session
  const key=(await this.api('/login/qr/key')).data?.unikey
  if(!key)throw Error('未取得登录码')
  let q=(await this.api('/login/qr/create',{key,qrimg:'true'})).data?.qrimg
  if(!q?.startsWith('data:image/png;base64,'))throw Error('服务未返回二维码')
  if(!$('panel').open)return
  modal('扫码登录','<p id="qrstatus">用网易云音乐扫码，确认服务为本人部署。</p><img id="qr" alt="登录二维码">')
  $('qr').src=q
  for(let j=0;j<60;j++){
   await new Promise(r=>setTimeout(r,2200))
   if(!$('panel').open||!$('qr')||token!==this.session)return
   let d=await this.api('/login/qr/check',{key})
   if(!$('qrstatus')||!$('panel').open)return
   if(d.code===803){
    if(!d.cookie)throw Error('服务未返回会话')
    this.cookie=d.cookie
    this.user=(await this.api('/login/status')).data?.profile
    if(!this.user){this.reset();throw Error('未取得用户信息')}
    $('panel').close();return this.list()
   }
   if(d.code===800)break
   $('qrstatus').textContent=d.code===802?'请在手机上确认':'等待扫码…'
  }
  throw Error('登录码失效，请重新连接')
 },
 async list(){
  const d=await this.api('/user/playlist',{uid:this.user.userId,limit:100})
  if(!d.playlist)throw Error('歌单暂不可用')
  modal('网易云 · '+this.user.nickname,button('logout','log-out','退出本页会话')+d.playlist.map(l=>button('remote','list-music',esc(l.name),String(l.id))).join(''))
 },
 async load(id){
  let d=await this.api('/playlist/track/all',{id,limit:500})
  if(!d.songs?.length)throw Error('歌单为空或不可访问')
  let items=d.songs.map((s,i)=>({id:'n'+s.id,remote:true,title:s.name,album:s.al?.name||'',artist:s.ar?.map(a=>a.name).join(' / ')||'',duration:s.dt/1000,cover:s.al?.picUrl?.replace(/^http:/,'https:'),index:i%5}))
  library=library.filter(a=>!a.remote||!items.some(b=>b.id===a.id)).concat(items)
  $('panel').close();view='online';remoteIds=items.map(a=>a.id);render()
 },
 async stream(track){
  let d=(await this.api('/song/url/v1',{id:track.id.slice(1),level:'standard'})).data?.[0]
  if(!d?.url||d.freeTrialInfo)throw Error('当前账号未取得完整播放地址')
  const url=new URL(d.url)
  if(!/(^|\.)music\.126\.net$/.test(url.hostname))throw Error('未知的音频来源')
  url.protocol='https:';return url.href
 }
}
