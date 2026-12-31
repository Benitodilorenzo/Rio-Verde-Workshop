// The same three fitted, moving pads that report the ground contact
// support the flexible sheet. The leaf is compressed only under the
// tread, never by projecting a cylinder down from the actor's chest.
type Pad={x:number;y:number;z:number;r:number}
type Sole={points:number[];balls:Pad[]}
type Sheet={l:number;soilTop:number;stand:number;buffer:{array:Float32Array};
  press?:Float32Array;sole?:Sole}
const {min,max,sqrt}=Math
function ramp(x:number){
  const u=max(0,min(1,x))
  return u*u*(3-2*u)
}
// Ground sprays and their tiny support stalks share a draw buffer.
// Each spray can have several individual leaves welded at the soil.
// Keep every copy of a root fixed, including coincident UV borders.
export function soilPins(p:Float32Array,x:number,y:number,z:number){
  const anchors:number[]=[]
  for(let i=0;i<p.length;i+=3){
    const d=(p[i]-x)**2+(p[i+1]-y)**2+(p[i+2]-z)**2
    if(d<.012**2)anchors.push(i)
  }
  return anchors.length?new Uint32Array(anchors):undefined
}
export function attachRoots(p:Float32Array,q:Float32Array,pins:Uint32Array){
  for(let k=0;k<pins.length;k++){
    const j=pins[k]
    q[j]=p[j];q[j+1]=p[j+1];q[j+2]=p[j+2]
  }
}
export function footprint(){
  return {points:[] as number[],balls:[] as Pad[]}
}
export function loadSheet(s:Sheet,q:Float32Array,touched:boolean){
  const sole=s.sole
  if(!sole||sole.points.length!==6)return
  const p=s.buffer.array
  // A low sheet that already intersects a shoe may span the entire
  // tread with a single triangle. Distribute pressure over its supporting
  // vertices. A sheet contacted elsewhere only yields at the closest pad.
  const pad=touched ? .043 : .009,skirt=touched ? .147 : .065
  const height=touched ? .078 : .027,falloff=touched ? .078 : .038
  const {balls,points}=sole
  let press=s.press
  if(press)press.fill(0)
  for(let k=0;k<6;k++){
    const c=balls[points[k]]
    const floor=c.y-c.r
    if(floor>s.soilTop+.16)continue
    for(let i=0;i<q.length;i+=3){
      const h=q[i+1]-floor
      if(h<-.046||h>.174)continue
      const x=q[i]-c.x,z=q[i+2]-c.z
      const r=x*x+z*z
      if(r>(c.r+pad+skirt)**2)continue
      const distance=sqrt(r)
      const prev=p[i+s.l+1]-floor
      const weight=(1-ramp((distance-c.r-pad)/skirt))*(1-ramp((min(h,prev)-height)/falloff))*ramp((h+.046)/.038)
      if(weight<=0)continue
      if(!press)press=s.press=new Float32Array(q.length/3)
      press[i/3]=max(press[i/3],weight)
      if(h>-.004)q[i+1]-=(h+.004)*weight
    }
  }
}

