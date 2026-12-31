// The galactic bulge is the only directional night source here. The same
// world-to-catalogue basis is used for the sky, stars and water. The light
// travels along the inverse transform, independently of camera position.
const {hypot,cos,sin,atan2,PI,min,max}=Math
const theta=atan2(.406,.845)
export const latitude=atan2(.347,hypot(.406,.845))
const x=sin(theta),z=-cos(theta)
export const nucleus=[x*cos(latitude),sin(latitude),z*cos(latitude)]
const smooth=(a,b,t)=>{
  const u=min(1,max(0,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
export function orient(basis,axis,yaw,elevation){
  const c=cos(elevation-latitude),s=sin(elevation-latitude)
  const a=cos(yaw),b=sin(yaw)
  const h=x*a-z*b,k=z*a+x*b
  // Rotate the observed ray around the zenith, then tip it towards
  // the chart's original declination along the bulge meridian.
  basis.set(a+x*(c-1)*h,x*s,b+x*(c-1)*k,
            -s*h,c,-s*k,
            -b+z*(c-1)*h,z*s,a+z*(c-1)*k)
  axis.set(h*cos(elevation),sin(elevation),k*cos(elevation))
}
export function nightTrack(t,matrix,axis,high=40,yaw=.47*(smooth(1050,1980,t)-.48)){
  const arc=smooth(1030,1510,t)*(1-smooth(1510,2020,t))
  const fn=latitude+(high*PI/180-latitude)*arc
  orient(matrix,axis,yaw,fn)
}
// Keep the island's day path. Change lamp only in the short dark interval
// after sunset or before sunrise. The sky stays fixed to the chosen walk across transitions.
// Of the surveyed directions, this opening lights the path, the well
// AND the root bank in fragments. Steeper paths bleach the entire rim.
export const meridian=-150*PI/180
// The directional budget is specified relative to the 75% reference.
// Factor out the change of ambient once. Otherwise the sky would be
// reduced twice, and with it the lit edge on the well and leaves.
export const nightSetting=Object.freeze({ambient:.65,starlight:.75,first:10,last:60,fade:.967,shoulder:.16,woodNear:5.4,woodFar:12.9})
export function directGain(ambient=nightSetting.ambient,ratio=nightSetting.starlight){
  return .75*ratio/ambient
}
export function reachProfile(depth,weight,stretch){
  depth.x+=weight*stretch*(nightSetting.first-8.5)
  depth.y+=weight*(-7+(nightSetting.last-47)*stretch)
  depth.z+=weight*(nightSetting.fade-depth.z)
}
export function setSky(U,t,west,high=56,exposure=nightSetting.ambient){
  U.hainStudy=west
  U.groveNight?.value.set(west?directGain(exposure):1,west?1:0,west?1:0,west?nightSetting.starlight:1)
  const ordinary=U.nightAmbient.value
  U.nightBudget=ordinary
  const chart=U.starChart.value
  if(!west){
    orient(chart,U.starlight.value,U.sidereal.value,latitude)
    return
  }
  nightTrack(t,chart,U.starlight.value,high,U.sidereal.value+meridian)
  if(t<=1030||t>=2020)return
  const transition=smooth(1080,1117,t)*(1-smooth(1874,1910,t))
  U.sun.value.lerp(U.starlight.value,transition).normalize()
  const gate=1-smooth(1064,1080,t)+smooth(1117,1177,t)-smooth(1817,1874,t)+smooth(1910,1944,t)
  U.keyHeight.value*=min(1,max(0,gate))
  U.nightAmbient.value=ordinary+(1-ordinary)*(exposure-.5)*2
}
