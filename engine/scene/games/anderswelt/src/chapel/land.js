import {rootFloor} from './hollow.js'
import {piece} from '../vendor/geolojs/piece.js'

// One metre survey coordinates, +X east, +Z south. No path is painted into the map.
export const approach=[[128.39,153],[123.5,149.5],[119,144],[113.7,140.6],[112.15,133.78],[106,130.75],[102,126],[97.5,122.4],[96,120.4],[99.7,120.23],[100.75,118.4],[101.7,116.6],[102.38,114.3],[102.45,112],[102,109.5],[100.5,107.25],[98.6,106.3],[96.7,106.9],[92.4,106.4],[89,104.6],[85,103.25],[83,103.8],[79.4,104.35],[77,104.25],[76.05,103.2],[76.15,101.95],[76.65,99.65],[76.65,92.7]]

export const well=[77.8,102.6], altar=[76.6,91.1], oak=7857250
export const targets=[[73.9,89.65,5.5],[79.5,89.65,4.4],[76.5,89.65,3.8],[73.9,99.65,1],[79.5,99.65,.9],[76.6,91.1,1.1],[78.4,92.9,.8],[77.8,102.6,1],[85.4,95.3,3.5],[91,95.3,3.5],[91,99.2,2],[85.4,99.2,2],[76.65,89.65,6.45],[76.65,99.65,6.45]]

export const shelf=[
[47,113,12,10,8,.22,6],[54,115,13,9,10,.4,7],[61,117,12,9,8,.1],
[67,117,10,8,7.5,-.35],[74,117,10,8,9,.2],[80,118,11,7,10,-.1],[85.05,119.7,9.5,6.6,8,.23],
[90,111,12,8,10,.16],[96,113.1,9,8,12,.18],[97.3,114.2,6.6,8,9,.24],
[107.8,111,8,12,10,.16],[105.5,103.1,10.5,7.5,9,-.21],[104.2,99,10,9,10.5,.1],[105.2,93,9,10,9,-.1],[107,87,9,11,7,.2],[110,81.7,8,10,6,.34],[114.7,75.2,7,9,5.5,.48],
[88.1,114.3,7,5,6,.42],[82,119.7,6,7,6,.24],[63,119.5,11,6,4,.2],
[93,112,12,6,6,.6],[95,116.3,8.5,5,7,.31],[106.7,116,6.5,6,6,-.3],
[103.1,112.2,11,5.5,5.52,-.1,-3.04,'slab',922,-.16],
[94,102.6,7.6,5.2,6,.45]]

const {sin,cos,min,max,hypot,abs,floor,ceil}=Math
export const fade=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
export function edge(x,z,start=0,end=approach.length-1){
 let d=1e4
 for(let i=start;i<end;i++){
  const [a,b]=approach[i],[c,e]=approach[i+1],u=c-a,v=e-b,
   t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  d=min(d,(a+u*t-x)**2+(b+v*t-z)**2)
 }
 return Math.sqrt(d)
}
export function ridgeShape(H,lod='near'){
 return shelf.map(([x,z,w,d,top,ang=0,socket=4,type='field',seed,roll=0],id)=>{
  const ht=top+socket,c=cos(ang),s=sin(ang)
  const {positions:p,indices:i}=piece({id:'ledge',seed:seed??id+41,kind:type,rock:'granite',
   age:.82,weathering:.76,lod,segments:8,size:[w,ht,d]})
  const y=H(x,z)+(top-socket)/2
  for(let n=0;n<p.length;n+=3){
   const u=p[n],v=p[n+1],b=p[n+2],a=u*cos(roll)-v*sin(roll)
   p[n]=x+a*c-b*s
   p[n+1]=y+v*cos(roll)+u*sin(roll)
   p[n+2]=z+a*s+b*c
  }
  return {x,z,w,d,ang,type,p,i,id}
 })
}
// A solid column is computed separately for each closed block. Combining
// the min and max of *different* stones would seal the walk below the slab.
const hz=10
export function columnField(stones){
 const byTile=new Map()
 for(const {p,i} of stones){
  let x0=1e4,z0=1e4,x1=0,z1=0
  for(let j=0;j<p.length;j+=3){
   x0=min(x0,floor(p[j]*hz));z0=min(z0,floor(p[j+2]*hz))
   x1=max(x1,ceil(p[j]*hz));z1=max(z1,ceil(p[j+2]*hz))
  }
  const stride=x1-x0+1,len=stride*(z1-z0+1),lo=new Float32Array(len).fill(Infinity),hi=new Float32Array(len).fill(-Infinity)
  const block={x0,z0,x1,z1,stride,lo,hi}
  for(let u=floor(x0/40);u<=floor(x1/40);u++)for(let v=floor(z0/40);v<=floor(z1/40);v++){
   const k=u+128*v
   if(!byTile.has(k))byTile.set(k,[])
   byTile.get(k).push(block)
  }
  for(let j=0;j<i.length;j+=3){
   const a=3*i[j],b=3*i[j+1],c=3*i[j+2],x=p[a]*hz,z=p[a+2]*hz,
    dx=p[b]*hz-x,dz=p[b+2]*hz-z,du=p[c]*hz-x,dv=p[c+2]*hz-z,area=dx*dv-du*dz
   if(abs(area)<1e-8)continue
   for(let v=ceil(z+min(0,dz,dv));v<=z+max(0,dz,dv);v++)
    for(let u=ceil(x+min(0,dx,du));u<=x+max(0,dx,du);u++){
     const l=((u-x)*dv-(v-z)*du)/area,m=((v-z)*dx-(u-x)*dz)/area
     if(l<0||m<0||l+m>1)continue
     const y=p[a+1]*(1-l-m)+p[b+1]*l+p[c+1]*m,k=u-x0+(v-z0)*stride
     lo[k]=min(lo[k],y);hi[k]=max(hi[k],y)
    }
  }
 }
 return (x,z,base,top)=>{
  const a=Math.round(x*hz),b=Math.round(z*hz),list=byTile.get(floor(a/40)+128*floor(b/40))
  if(list)for(const {x0,z0,x1,z1,stride,lo,hi}of list){
   if(a<x0||a>x1||b<z0||b>z1)continue
   const k=a-x0+(b-z0)*stride
   if(lo[k]<=top&&hi[k]>=base)return true
  }
  return false
 }
}

// Heights of the pass and the five displaced risers up to the presbytery.
// The walking surface and the tessellated ledge use this same function.
export const flights=[
 {x:102.27,half:2.17,edges:[115.68,114.97,114.26,111.95,111.36,110.77,110.18,109.59,109],heights:[8.76,9.11,9.46,9.25,9.04,8.83,8.62,8.41,8.2]},
 {x:87.18,half:.94,edges:[101.65,101.19,100.73,100.27,99.81],heights:[7.09,7.23,7.37,7.51,7.65]}
]
export function treadEdge(f,k,x){return f.edges[k]+.066*sin(4*x+k)+.035*sin(6*x-.4*k)+.042*(x-f.x)*cos(k)}
export function shelfHeight(x,z){
 const f=x>99?flights[0]:flights[1]
 if(abs(x-f.x)>f.half||z>f.edges[0]+.25)return 0
 for(let j=0;j<f.edges.length;j++){
  const gap=z-treadEdge(f,j,x)
  if(gap<=0)continue
  if(f===flights[0]&&j<3&&gap<.24){
   const foot=j?f.heights[j-1]:8.46
   return foot+(f.heights[j]-foot-.178)*(1-gap/.24)
  }
  return j?f.heights[j-1]:0
 }
 return z>=f.edges.at(-1)-.84?f.heights[f.heights.length-1]:0
}
export function gradeSite(ground,n){
 for(let z=113;z<=118;z++)for(let x=100;x<=105;x++){
  const k=x+n*z,weight=1-fade(0,2.4,max(0,abs(x-102.25)-1.4,abs(z-115.6)-.4))
  ground[k]+=weight*(8.46-ground[k])
 }
 // Short raised earth bank behind the apse. Leave the cliff survey alone.
 for(let z=70;z<=88;z++)for(let x=66;x<=85;x++){
  const k=x+n*z,r=hypot((x-75.35)*.95,z-77.24)
  ground[k]+=(1-fade(3.2,9.78,r))*(5.78+.044*sin(x+z*.44)-ground[k])
 }
 for(let z=82;z<=104;z++)for(let x=65;x<=95;x++){
  const k=x+n*z,h=ground[k],hill=1-fade(0,1.8,max(0,abs(x-88)-3.4,abs(z-97)-2.4)),
   rise=1-fade(0,4.7,max(0,abs(x-76.6)-3.3,abs(z-94.4)-5.8))
  const bank=7.65+.048*sin(x*2+z)*cos(z*.7)
  const nave=5.91+.023*(z-90)+.052*sin(x*2.7+z)+.068*cos(x*.97-z*1.52)
  ground[k]=h+max(0,(bank-h)*hill,(nave-h)*rise)
 }
}
export const walls=[
 [73.9,89.65,79.5,89.65,.381,5.55,4.37],
 [73.9,89.65,73.9,94,.32,5.55,.47],
 [73.9,96.62,73.9,99.52,.328,.54,.27],
 [79.5,89.65,79.5,97,.36,4.37,.31],
 [79.5,98.1,79.5,99.57,.32,.45,.28],
 [73.9,99.65,75.21,99.65,.32,.35,.17],[78.22,99.65,79.5,99.65,.33,.15,.37],
 [85.4,97.3,85.4,95.3,.28,.46,1.23],[85.4,95.3,91,95.3,.32,1.23,.7],
 [91,95.3,91,96,.31,.8,.55],[91,97.75,91,99.2,.25,.29,.45],
 [91,99.2,88.3,99.2,.32,.54,.28],[88.3,99.2,88.3,95.3,.25,.38,.72],
 [86.35,99.2,86.05,99.2,.25,.24,.21]
]
for(const [x,z]of [[67.7,96.1],[87.6,88.65]])walls.push(
 [x,z,x,z-2.7,.26,.18,.55],[x,z-2.7,x+2.2,z-2.7,.25,.55,.18],
 [x+4.1,z-1.6,x+4.1,z,.25,.23,.37],[x+4.1,z,x+2.7,z,.26,.37,.11])
export const bounds=(x,z)=>x>=39&&x<=122&&z>=68&&z<=126
export const court=(x,z)=>x>66&&x<94&&z>84&&z<105
export const nave=(x,z)=>abs(x-76.65)<3.15&&z>89.15&&z<100
export const steps=(x,z)=>x>99&&x<105&&z>108&&z<116||x>86&&x<88.3&&z>98.6&&z<102
// The last step at either mouth is a passing place. Leave a margin
// for lateral formation offsets as a pair rounds the bend from the north.
export const inSlot=(x,z,margin=0)=>x>99.7&&x<105&&z>109-margin&&z<115.78+margin
export const ledges=[[100.72,115.61,.62,.58,9.81],[100.84,114.95,.62,.69,10.05],
 [100.56,116.15,.42,.49,9.44],[103.86,114.57,.52,.71,9.98]]
export function inStone(x,z,r){
 if(x>99&&x<105&&z>113&&z<117)
  return ledges.some(([a,b,w,d])=>((x-a)/(r+w))**2+((z-b)/(r+d))**2<1)
 if(!court(x,z))return false
 if((x-well[0])**2+(z-well[1])**2<(1.045+r)**2||
  abs(x-altar[0])<1.17+r&&abs(z-altar[1])<.51+r||
  Math.hypot((x-78.37)*1.6,z-92.99)<.74+r)return true
 for(const [a,b,c,d,w] of walls)
  if(x>min(a,c)-r-w&&x<max(a,c)+r+w&&z>min(b,d)-r-w&&z<max(b,d)+r+w)return true
 return false
}

// The well and the recumbent carving have visible horizontal surfaces.
// Keep their outlines clear even in the workers that add unregistered herbs.
export function protectedFloor(x,z){
 if(rootFloor(x,z))return true
 if(!court(x,z))return false
 return (x-well[0])**2+(z-well[1])**2<1.53**2||
  ((x-78.35)*1.15)**2+(z-92.99)**2<1.36**2||
  abs(x-altar[0])<1.35&&abs(z-altar[1])<.77
}
