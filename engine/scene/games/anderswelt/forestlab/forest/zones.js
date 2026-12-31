// The outer channel and the freshwater basins share the game's 'shore'
// field. Keep a separate distance to the *outer* bank so forest on islands
// and beside the inland lake can be treated all the way to its roots.
import {plan,N,ix,sample,clamp,smooth,ritualGap,ground,shore,creek,hill} from '../../src/terrain.ts'
import {underPorch} from '../../src/settlement/plan.ts'
const {min,max,sqrt,sin,cos,floor,ceil}=Math
let limits
function boundaries(){
  const bank=new Float32Array(N*N).fill(22*22)
  const loop=plan.coastXZ
  for(let i=0;i<loop.length;i++){
    const [x,z]=loop[i],[X,Z]=loop[(i+1)%loop.length],u=X-x,v=Z-z
    const scale=1/max(.0001,u*u+v*v)
    for(let b=max(0,floor(min(z,Z)-22));b<=min(500,ceil(max(z,Z)+22));b++)
      for(let a=max(0,floor(min(x,X)-22));a<=min(500,ceil(max(x,X)+22));a++){
        const d=clamp(((a-x)*u+(b-z)*v)*scale),k=ix(a,b)
        bank[k]=min(bank[k],(a-x-d*u)**2+(b-z-d*v)**2)
      }
  }
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    const k=ix(x,z)
    const deck=smooth(7.8,11.65,sqrt((x-210)**2+(z-304)**2))
    const turn=smooth(3.2,7.3,ritualGap(x,z))
    const slope=smooth(0,7.6,max(x-95,Math.abs(z-305)-25))
    // Fades start outside the reserved sites. Their interiors always
    // evaluate to the original material, also for the reflected camera.
    bank[k]=min(deck,turn,slope,smooth(10.1,16.9,sqrt(bank[k])))
  }
  return bank
}
export function reach(x,z){
  if(x<=0||z<=0||x>=500||z>=500)return 0
  return sample(limits??=boundaries(),x,z)
}
export function outOfGrove(x,z){
  return smooth(13.45,19.65,sqrt((x-177)**2+(z-345)**2))
}
export function growth(x,z){
  if(underPorch(x,z,.58))return 0
  return reach(x,z)*outOfGrove(x,z)*smooth(.28,2.1,sample(shore,x,z))
}
export function moisture(x,z){
  const level=sample(ground,x,z)
  const channel=1-smooth(1.7,9.3,sample(creek,x,z))
  const low=1-smooth(.4,8.73,level)
  const edge=1-smooth(1.6,13.2,sample(shore,x,z))
  const wave=.146*sin(.126*x+.151*z)+.127*cos(.16*z-.112*x)+.091*cos(.29*x+.064*z)
  return clamp(.063+wave+.442*low+.397*channel+.339*edge)
}
// Half-metre samples pack into one extra layer of the existing texture
// array. No extra sampler, draw, or per-frame updates. The original 6 cm
// field still handles the sculpted footings and brickwork in the grove.
export function bankSheet(out,start){
  for(let j=0;j<=1000;j++)for(let i=0;i<=1000;i++){
    const x=i*.5,z=j*.5,k=start+4*(i+1024*j)
    const h=clamp(Math.round((hill(x,z)+8)*2048),0,65535)
    out[k]=h>>>8
    out[k+1]=h&255
    out[k+2]=Math.round(255*moisture(x,z))
    out[k+3]=Math.round(255*reach(x,z))
  }
}
