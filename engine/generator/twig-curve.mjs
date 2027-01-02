// The wood kernel stops at the last scaffold fork. Its smaller lateral
// branches keep a separate centre line and share its samples across LODs.
const {sqrt, max, min, hypot, cos, PI} = Math
const mix = (a,b,t) => a.map((v,k) => v+(b[k]-v)*t)
const delta = (a,b) => a.map((v,k) => v-b[k])
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const distance = (a,b) => hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])

// Keep both sockets, including the final bud. Smooth only where the two
// tangents disagree. The length weighting also handles a short last span.
export function fairTwig(points,limit=20) {
  const end=points.length-1
  if(end<2)return
  const threshold=cos(limit*PI/180)
  const chord=delta(points[end],points[0]),length=dot(chord,chord)
  if(length<1e-10)return
  // A socket projected onto a coarser parent can move past its own first
  // ring. Always advance along the chord before rounding a hairpin.
  let prev=0
  for(let i=1;i<end;i++){
    const t=dot(delta(points[i],points[0]),chord)/length
    const low=prev+.20/end, high=1-.20*(end-i)/end
    prev=max(low,min(high,t))
    if(prev!==t)points[i]=points[i].map((x,j)=>x+(prev-t)*chord[j])
  }
  for(let k=0;k<32;k++){
    let done=true
    for(let j=1;j<end;j++){
      const i=k%2?end-j:j,a=points[i-1],b=points[i],c=points[i+1]
      const u=delta(b,a),v=delta(c,b)
      const s=sqrt(dot(u,u)),t=sqrt(dot(v,v))
      if(dot(u,v)>=threshold*s*t)continue
      // Dampen the turn over neighbouring spans, retaining the curve on
      // the long side of the bend. Do not collapse short rings into points.
      const x=.5+(s/(s+t)-.5)*.72
      points[i]=mix(b,mix(a,c,x),.38)
      done=false
    }
    if(done)break
  }
}

export function twigProfile(path,radii){
  const curve=path.map((p,i)=>!i||i===path.length-1?p:
    mix(p,mix(path[i-1],path[i+1],.5),.44))
  fairTwig(curve,22)
  const s=[0]
  for(let i=1;i<curve.length;i++)s.push(s[i-1]+distance(curve[i-1],curve[i]))
  const root=radii[0], tip=min(root*.48,radii.at(-1)*.52)
  const r=[root]
  // Blend the branch load with a continuous taper in arc length. Small
  // terminal shoots must not end in a square-cut rod or a swollen joint.
  for(let i=1;i<curve.length;i++){
    const t=s[i]/(s.at(-1)||1)
    const local=(radii[i-1]+2*radii[i]+(radii[i+1]??radii[i]))*.25
    const trend=root+(tip-root)*t
    const wanted=trend+(local-trend)*.43*(1-t*t)
    r.push(min(r[i-1]*.997,max(trend*.76,wanted)))
  }
  return {curve,r}
}
