onmessage=({data:k})=>{
const {PI,sin,exp,random,floor,tanh}=Math,tau=2*PI,rate=24000,beat=60/[80,96,72,64,100][k],n=Math.round(32*beat*rate)
let buffer=new ArrayBuffer(44+2*n),view=new DataView(buffer),out=new Int16Array(buffer,44)
function write(i,s){for(let j=0;j<s.length;j++)view.setUint8(i+j,s.charCodeAt(j))}
write(0,'RIFF');write(8,'WAVEfmt ');write(36,'data')
for(let [i,v] of [[4,36+n*2],[16,16],[24,rate],[28,rate*2],[40,n*2]])view.setUint32(i,v,true)
for(let [i,v] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(i,v,true)
let signal=new Float32Array(n)
function play(b,note,len,gain,kind){
let hz=55*2**((note+[2,5,-2,0,7][k])/12)
for(let i=0;i<len*rate;i++){
let t=i/rate,q=t*hz*tau,v=0
if(kind===0)v=(sin(q)+.4*sin(q*2.004)+.1*sin(q*3))*Math.min(1,t*5)*exp(-t*1.1)
if(kind===1)v=(sin(q)+.3*sin(q*2)+.18*sin(q*3.01))*Math.min(1,t*63)*exp(-t*2.95)
if(kind===2)v=sin(tau*52*t+16*(1-exp(-t*39)))*exp(-10*t)
if(kind===3)v=(random()-.5)*exp(-49*t)
signal[(Math.round(b*beat*rate)+i)%n]+=v*gain*Math.min(1,(len-t)*12)
}}
let chords=[[0,7,12,15,19,22],[8,15,19,22,26,31],[3,10,15,19,22,26],[10,17,22,26,29,34]]
for(let j=0;j<8;j++){
let c=chords[(j+k)%4]
c.forEach((a,i)=>play(j*4+i*.025,a+(i?12:0),5,i?.10:.26,0))
for(let i=0;i<8;i++){
let b=j*4+i*.5,h=c[2+((i*3+j+k)%4)]+24
if((i+j+k)%3) {play(b,h,1.9,.102,1);play(b+.75,h,1.9,.038,1)}
if(k!==3){if(i===0||i===4||i===7&&j%2)play(b,0,.65,.35,2)
if(i%2)play(b,0,.15,.093,3)
if(i%4===2)play(b,0,.19,.21,3)}
}}
for(let j=0;j<n;j++)out[j]=tanh(signal[j]*1.45)*30000*Math.min(1,j/700,(n-j)/1800)
postMessage(buffer,[buffer])
}
