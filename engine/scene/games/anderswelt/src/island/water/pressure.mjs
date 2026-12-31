// Additional height on the existing metre grid. One moving window, anchored
// to whole world metres. Outside its zero rim the old lake is unmodified.
const {hypot,abs,max,min,floor,sin,cos}=Math
export const width=33
const radius=(width-1)/2
function ramp(a,b,x){
 const u=min(1,max(0,(x-a)/(b-a)))
 return u*u*(3-2*u)
}
export function bankWave(x,z,d,t){
 if(d<=-12||d>=1.3)return 0
 // Signed distance grows landwards. Also break up the front along the bank.
 // A slow group travels landward as well. Neighbouring crests vary in
 // height and interval, with an occasional longer run up the wet sand.
 const delay=t-d*.72
 const set=.5+.31*sin(.337*delay+.031*x+.018*z)+.19*sin(.551*delay-.028*x+.012*z)
 const push=ramp(.57,.94,set)
 const envelope=ramp(-12,-5,d)*(1-ramp(.06+.31*push,1.3,d))
 const phase=d*1.36-1.62*t+.52*sin(.14*x+.072*z)+.27*sin(.33*x-.25*z)
   +.62*sin(.426*delay+.045*z)+.31*cos(.671*delay-.071*x)
 const swell=(.035+.023*set+.022*push)*cos(phase)
 const lip=(.005+.009*push)*cos(2*phase-.36)
 return envelope*(swell+lip+.008*push*ramp(-4,-.12,d))
}
export function pressureGrid(){
 const data=new Float32Array(4*width*width),prev=new Float32Array(width*width)
 let X=-1000,Z=-1000,lastX=X,lastZ=Z,time=-Infinity,previous=-Infinity,live=false
 const impulses=[]
 function vertex(x,z,t){
  const u=t<time&&time>previous&&Number.isFinite(previous)?max(0,(t-previous)/(time-previous)):1
  const i=x-X,j=z-Z,ii=x-lastX,jj=z-lastZ
  const h=i>0&&i<width-1&&j>0&&j<width-1?data[4*(i+j*width)]:0
  if(u===1)return h
  const k=ii>0&&ii<width-1&&jj>0&&jj<width-1?prev[ii+jj*width]:0
  return k+(h-k)*u
 }
 function update(x,z,t,entries,axis,bank,coast){
  if(!entries?.length)impulses.length=0
  else{
   const p=entries[0].value
   if(p.z!==impulses[0]?.stamp){
    if(t<time||p.z<(impulses[0]?.stamp??-Infinity))impulses.length=0
    impulses.unshift({x:p.x,z:p.y,stamp:p.z,w:p.w,dx:axis.x,dz:axis.y})
    if(impulses.length>entries.length)impulses.pop()
   }
  }
  if(!live&&!bank&&!impulses.length){previous=time=-Infinity;return false}
  lastX=X;lastZ=Z;previous=time;time=t
  for(let k=0;k<prev.length;k++)prev[k]=data[4*k]
  data.fill(0)
  X=floor(x)-radius;Z=floor(z)-radius
  live=!!(bank||impulses.length)
  if(!live)return true
  if(bank){
   for(let j=1;j<width-1;j++)for(let i=1;i<width-1;i++){
    const a=X+i,b=Z+j,d=coast(a,b)
    if(d<=-12||d>=1.3)continue
    const h=bankWave(a,b,d,t)*bank*(1-ramp(9,15,hypot(a-x,b-z)))
    const k=4*(i+width*j)
    data[k]=h
    data[k+3]=ramp(.019,.084,h)*ramp(-2.2,-.18,d)
   }
  }
  // Stroke axes freeze on emission, even if the swimmer turns. The low
  // broad wave carries the finer capillary crests from the existing shader.
  for(const p of impulses){
   const age=t-p.stamp,gain=.032*p.w*ramp(0,.18,age)*(1-ramp(.49,1.53,age))
   if(gain<=0)continue
   const front=.36+age*1.26
   for(let j=max(1,floor(p.z-Z)-4);j<=min(width-2,floor(p.z-Z)+4);j++)
    for(let i=max(1,floor(p.x-X)-4);i<=min(width-2,floor(p.x-X)+4);i++){
     const a=X+i-p.x,b=Z+j-p.z,r=hypot(a,b),q=r-front
     if(abs(q)>=1.37)continue
     const side=abs(a*p.dz-b*p.dx)/max(.15,r)
     data[4*(i+width*j)]+=gain*(.25+.75*side*side)*cos(q*3.23)*(1-ramp(.18,1.37,abs(q)))
    }
  }
  for(let k=0;k<data.length;k+=4)data[k]=max(-.084,min(.103,data[k]))
  for(let j=1;j<width-1;j++)for(let i=1;i<width-1;i++){
   const k=4*(i+width*j)
   data[k+1]=(data[k-4]-data[k+4])*.5
   data[k+2]=(data[k-width*4]-data[k+width*4])*.5
  }
  return true
 }
 return {data,update,vertex,get x(){return X},get z(){return Z},get active(){return live}}
}
export const pressure=pressureGrid()
