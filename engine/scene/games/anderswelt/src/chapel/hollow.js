// Survey in metres. The same horizontal sections are used by the mesh,
// walking clearance and camera. Positive Z faces the rose window.
export const mother=[75.35,77.24]
export const seat=[76.34,78.51]
const {sin,cos,abs,min,max,hypot}=Math
const pins=[
 // low root fan, fluted bole at breast-height above the hollow
 [-.03,-2.16,-.09,2.48],[-.65,-1.36,-.19,2.49],[-1.62,-.69,-.29,2.5],
 [-1.84,1.3,-.48,2.58],[-1.82,2.82,-.66,2.62],[-2.13,4.35,-.84,2.71],
 [-4.26,6.51,-1,2.7],[-6.85,7.36,-1.14,2.62],[-5.71,6.46,-1.29,2.44],
 [-4.07,4.29,-1.52,2.19],[-3.13,2.23,-1.63,2.04],[-5.68,2.14,-1.91,1.94],
 [-8.64,3.54,-2.14,1.73],[-5.85,1.35,-2.31,1.49],[-3.45,.2,-2.59,1.05],
 [-4.66,-1.51,-2.79,.45],[-7.24,-3.93,-2.69,-.09],[-4.82,-3.01,-2.67,-.51],
 [-2.32,-3.18,-2.48,-1.17],[-1.44,-6.29,-1.97,-1.91],[-.83,-4.28,-1.21,-2.26],
 [.59,-3.75,-.56,-2.66],[3.3,-6.19,.47,-2.76],[2.5,-3.54,1.18,-2.52],
 [5.56,-3.03,1.87,-2.21],[7.54,-2.26,2.21,-1.52],[4.54,-1.63,2.59,-.84],
 [3.97,.22,2.68,-.08],[6.79,1.79,2.54,.59],[8.49,4.31,2.31,1.14],
 [5.49,2.89,2.05,1.49],[3.2,2.54,1.82,1.94],[4.21,5.25,1.63,2.12],
 [4.42,7.02,1.47,2.33],[3.55,5.98,1.29,2.48],[1.83,4.68,1.13,2.52],
 [1.61,2.64,.89,2.45],[1.76,1.43,.68,2.41],[1.48,.06,.47,2.33],[.77,-1.21,.17,2.39]
]
const curve=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
function point(i,h){
 i=(i+pins.length)%pins.length
 const [x,z,u,v]=pins[i]
 const inside=i%pins.length<5||i>=35
 const height=max(0,h),a=max(0,1-height/(inside?10.3:10.7+1.6*cos(i*3.4)))
 const w=a**(inside?.6:2.35)
 const taper=1-.77*min(1,max(0,h-10)/29)
 return [u*taper+(x-u)*w,v*taper+(z-v)*w]
}
export function flank(k,h){
 const i=Math.floor(k),f=k-i,a=point(i-1,h),b=point(i,h),c=point(i+1,h),d=point(i+2,h)
 const ridge=1+.012*sin(k*7.9+.38*h+.65*sin(3*k+h*.7))+.005*sin(18.5*k-.49*h)+.028*sin(2.4*k+h*.24)
 const bend=sin(h*.61)*.27+sin(h*.32)*.27+min(1,max(0,h-10)/25)*1.78
 return [mother[0]+bend+ridge*curve(a[0],b[0],c[0],d[0],f),
  mother[1]+.27*sin(h*.45)+ridge*curve(a[1],b[1],c[1],d[1],f)]
}
export const sections=pins.length
const crossSections=[0,.6,1.55,3.3,5.3,7.3,9.3].map(h=>Array.from({length:sections*5},(_,i)=>flank(i/5,h)))
export function rootWood(x,z,r=.29,h=0){
 if(x<65||x>85||z<69||z>86||h>12)return false
 if(h<.54&&((x-seat[0])/(.55+r))**2+((z-seat[1])/(.93+r))**2<1)return true
 let inside=false
 const path=crossSections[h<.34?0:h<1?1:h<2.5?2:h<4?3:h<6?4:h<8?5:6]
 for(let j=0,k=path.length-1;j<path.length;k=j++){
  const [a,b]=path[k],[u,v]=path[j]
  if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
  if(x<min(a,u)-r||x>max(a,u)+r||z<min(b,v)-r||z>max(b,v)+r)continue
  const dx=u-a,dz=v-b,t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  if((x-a-dx*t)**2+(z-b-dz*t)**2<r*r)return true
 }
 return inside
}
export function rootFloor(x,z){
 if(z>=75.05&&z<80&&abs(x-75.44)<1.76)return true
 return z>87.84&&z<89&&x>75&&x<81||z>88&&z<94&&abs(x-80.8)<.55||z<87.85&&z>75&&abs(x-75.65)<1.02+max(0,z-80)*.14
}
export const rootPath=[[80.83,93],[80.69,89.35],[80.15,88.36],[77.43,88.23],[76.02,86.79],[76.02,85.24],[75.56,82.04],[75.39,80],[75.33,78.5],[75.32,77.38]]
