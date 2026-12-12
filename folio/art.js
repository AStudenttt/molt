const $=id=>document.getElementById(id),{PI,sin,cos,exp,pow,abs,min,max,floor,random}=Math
const palettes=[['#08135e','#294bec','#f9bcb9','#071760'],['#42102d','#dc4022','#f8b953','#281425'],['#092844','#22a393','#f2efcf','#032839'],['#401573','#a075f1','#ffd9b3','#270a5b'],['#29231e','#b48352','#fffcc9','#220f0c']]
const demos=['Blue Hour','Afterglow','Glass Garden','Slow Orbit','Dune Radio'].map((title,i)=>({id:'d'+i,title,artist:['Folio Ensemble','Mira Vale','Nami Studio','Orbit Bureau','Folio Ensemble'][i],album:['Tidal Studies','Heat Index','Soft Focus','Celestial Bodies','Sand Patterns'][i],index:i,duration:1920/[80,96,72,64,100][i],demo:true}))
function cover(i,track=demos[i]){
let c=document.createElement('canvas'),g=c.getContext('2d'),seed=1251+i*523
c.width=c.height=860
let r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
let [a,b,d,e]=palettes[i%5]
function fill(x,y,w,h,v){g.fillStyle=v;g.fillRect(x,y,w,h)}
function grad(y,h,...cs){let l=g.createLinearGradient(0,y,0,y+h);cs.forEach((v,j)=>l.addColorStop(j/(cs.length-1),v));return l}
fill(0,0,860,860,grad(0,860,a,b,d,e))
let x=i%2?310:524,y=340
let glow=g.createRadialGradient(x,y,28,x,y,410);glow.addColorStop(0,'#fff3b487');glow.addColorStop(1,'#ffd3bc00');fill(0,0,860,860,glow)
g.fillStyle=grad(165,335,'#fffbe9','#ffddba')
g.beginPath();g.arc(x,y,156,0,PI*2);g.fill()
for(let j=0;j<1200;j++){let u=r()*860,v=r()*435;fill(u,v,2+r()**5*145,r()*2,'#ffffff21')}
for(let j=0;j<6;j++){
let h=0
g.fillStyle=grad(320,248,b+'77',e)
g.beginPath();g.moveTo(0,600)
for(let u=0;u<=860;u++){
h=h*.96+(r()-.5)*5
g.lineTo(u,408+j*25+47*cos(u*.006+j*.44+i)+14*sin(u*.018-j)+9*cos(u*.031)+h)
}
g.lineTo(860,600);g.fill()
}
fill(0,551,860,309,grad(551,310,b,e,a))
for(let j=0;j<18000;j++){let u=r()*860,v=r(),f=abs(u-x)<(35+v*123)*r()
fill(u,551+309*v,(2+v*69)*r(),1+2*v*r(),f?'#ffd8b49c':r()>.46?'#050c4a65':'#e0fcff29')}
for(let j=0;j<12;j++){
let u=90+r()*253,v=230+r()*146,h=r()*9+3
g.strokeStyle='#071135';g.lineWidth=1.6;g.beginPath();g.moveTo(u-h,v-h*.4);g.quadraticCurveTo(u-1,v-4,u,v);g.quadraticCurveTo(u+3,v-6,u+h,v-h*.8);g.stroke()
}
if(i>0){
 g.save()
 if(i===1){
 fill(0,0,860,860,'#ed4923')
 g.translate(430,400)
 for(let j=0;j<76;j++){
 g.rotate(.0827);g.fillStyle=j%3?'#511025':'#ffbf5e'
 g.beginPath();g.ellipse(138,20,209-j*.8,45,0,0,2*PI);g.fill()
 }
 g.beginPath();g.arc(0,0,119,0,PI*2);g.fillStyle='#fbe9c9';g.fill()
 g.beginPath();g.arc(0,0,88,0,PI*2);g.fillStyle='#1c1724';g.fill()
 }else if(i===2){
 fill(0,0,860,860,grad(0,860,'#072a2b','#357a6d','#0a302b'))
 for(let j=0;j<45;j++){
 let X=r()*980-60,Y=r()*1000
 g.save();g.translate(X,Y);g.rotate(r()*2-1)
 let h=65+r()*222
 g.fillStyle=grad(-h,h*2,'#e6ffc7cc','#75d599aa','#042d2f88')
 g.beginPath();g.moveTo(0,h);g.quadraticCurveTo(-h*.54,0,0,-h);g.quadraticCurveTo(h*.54,0,0,h);g.fill()
 for(let k=0;k<17;k++){g.beginPath();g.moveTo(0,h-k*h*.103);g.lineTo(h*.23*sin(PI*k/17),h-k*h*.103-h*.24);g.strokeStyle='#dfffff57';g.stroke()}
 g.restore()
 }
 }else if(i===3){
 fill(0,0,860,860,'#140d2d')
 for(let j=0;j<800;j++)fill(r()*860,r()*860,2,2,'#aa95f9')
 g.translate(427,411);g.rotate(-.49)
 for(let j=0;j<8;j++){
 g.strokeStyle='#aea2fccc';g.lineWidth=2;g.beginPath();g.ellipse(0,0,390+j*25,80+j*8,0,0,PI*2);g.stroke()
 }
 let sphere=g.createRadialGradient(-123,-154,0,31,73,321)
 ;['#ffe0c6','#d480f6','#6742be','#190e32','#866af1'].forEach((c,i)=>sphere.addColorStop(i*.25,c))
 g.beginPath();g.arc(0,0,274,0,PI*2);g.fillStyle=sphere;g.fill()
 for(let j=0;j<8;j++){g.beginPath();g.ellipse(0,0,390+j*25,80+j*8,0,0,PI);g.stroke()}
 }else{
 fill(0,0,860,860,'#e8c07f')
 for(let j=0;j<15;j++){
 g.fillStyle=j%2?'#c16532':'#422627'
 g.beginPath();g.moveTo(0,860)
 for(let x=0;x<=860;x++)g.lineTo(x,255+j*48+112*sin(x/220+j*.43)+38*cos(x/95+j*.25))
 g.lineTo(860,860);g.fill()
 }
 }
 g.restore()
}
let data=g.getImageData(0,0,860,860)
for(let j=0;j<data.data.length;j+=4){let f=(r()-.5)*42;for(let z=0;z<3;z++)data.data[j+z]+=f}
g.putImageData(data,0,0)
let bg=c.toDataURL('image/jpeg',.85)
g.fillStyle='white';g.font='17px monospace';g.fillText('F O L I O    /    S T U D I E S',42,60);g.fillText('VOL. 0'+(i+1),742,60)
g.font='italic 84px Georgia';g.fillText(track.title,37,776,765);g.font='18px monospace';g.fillText(track.artist.toUpperCase(),45,815)
return {cover:c.toDataURL('image/jpeg',.92),bg}
}
let covers=[]
function design(i){return covers[i]??=cover(i)}
let analyser,spectrum=new Uint8Array(512),visMode=0,lastDraw=0
const styles=['光织','星环','声浪']
function hook(){
if(!Howler.ctx||analyser)return
analyser=Howler.ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.78
Howler.masterGain.connect(analyser)
}
function paint(ms){
if($('immersive').hidden)return
requestAnimationFrame(paint)
if(ms-lastDraw<30)return
lastDraw=ms
let c=$('visual'),g=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,z=min(1.6,devicePixelRatio),m=min(w,h)
if(!w||!h)return
if(c.width!==floor(w*z)||c.height!==floor(h*z)){c.width=w*z;c.height=h*z}
g.setTransform(z,0,0,z,0,0)
if(analyser)analyser.getByteFrequencyData(spectrum)
let bass=spectrum.slice(1,7).reduce((a,b)=>a+b,0)/1530,t=ms*.0005
let [a,b,d]=palettes[current.index%5]
g.fillStyle='#060611';g.fillRect(0,0,w,h)
g.translate(w/2,h/2);g.globalCompositeOperation='lighter'
let glow=g.createRadialGradient(0,0,0,0,0,m*.8);glow.addColorStop(0,b+'62');glow.addColorStop(1,a+'00');g.fillStyle=glow;g.fillRect(-w/2,-h/2,w,h)
for(let j=0;j<70;j++){
let f=j/70,v=spectrum[floor(f*110)]/255
g.beginPath();g.strokeStyle=(j%4?b:d)+(visMode===1?'47':'36');g.lineWidth=.85
for(let i=0;i<=240;i++){
let q=i/240,r=q*PI*2,X,Y
if(visMode===0){
let u=r+t*.32+f*.89,R=m*(.32+.085*cos(3*r+t+f*3)+.04*cos(7*r-t)+bass*.064+v*.035)
X=cos(u)*R*1.36;Y=sin(u)*R*.74+.19*m*cos(2*r+f*4+t)
}else if(visMode===1){
let R=m*(.12+.33*f+.03*sin(5*r+t+f*12)+v*.085);X=cos(r)*R;Y=sin(r)*R
}else{X=(q-.5)*w;Y=m*(sin(r*2+t*2+f*2)*(.18+.07*bass)+.09*cos(r*5-t*3+f*6)+.27*(f-.5)+v*.09)*sin(q*PI)}
g.lineTo(X,Y)
}g.stroke()
}
g.globalCompositeOperation='source-over'
}
