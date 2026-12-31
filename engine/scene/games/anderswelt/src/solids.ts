// The navigation surface is cut from the same triangles that are sent to the
// renderer, before packing and decimation. Small, sparse half metre patches
// keep empty forest, paths and open water free. Nothing streams in and out
// with the camera. One entry stores a height and a vertical coverage mask.
type Shape={p:ArrayLike<number>,i:ArrayLike<number>,treadSpan?:[number,number]}
type Bed=(x:number,z:number)=>number
const {ceil,floor,abs,max,min,sqrt}=Math
const n=10, hz=n*2, stride=1024, head=1.955
// Nine bits of sole support, one bit of immovable torso, and six tiers
// above the head. Low timber and stone accept a supported two-hand step.
// Posts and furniture stay put, even when shorter than a natural ridge.
export const climbLimit=1.10
const unit=.0022, soles=0x1ff, trunk=0x200, roof=0x400, ceilingStep=.242
const ceiling=(h:number)=>roof<<min(5,floor(max(0,h-head)/ceilingStep))
// The page table is coarse (0.5 m). Reuse blocks instead of leaving
// thousands of small typed array buffers for the garbage collector.
const pointer=new Int32Array(1024*1024)
// Workers return the original, unquantized-in-space collision raster, in
// the same 5 cm pages as the main world. Sparse keys avoid copying the map.
let captureKeys:number[]|null=null
const pages:Uint16Array[]=[]
const pageShift=10,blocks=1<<pageShift,mask=blocks-1,pitch=n*n+n
function offset(k:number){
  let base=pointer[k]
  if(!base){
    base=++data.patches
    captureKeys?.push(k)
    pointer[k]=base
    if(!pages[base>>pageShift]){
      const page=new Uint16Array(blocks*pitch)
      pages.push(page)
      data.bytes+=page.byteLength
    }
  }
  return base
}
export const data={tested:0,raster:0,patches:0,bytes:0,ms:0}
export function clearSolids(){
  pierced.clear()
  pointer.fill(0);pages.length=0
  data.tested=data.raster=data.patches=data.ms=data.bytes=0
}
export function beginTreeSurvey(){
  clearSolids()
  captureKeys=[]
}
export function finishTreeSurvey(){
  if(!captureKeys)throw Error('Missing tree survey')
  const keys=Int32Array.from(captureKeys)
  captureKeys=null
  return {keys,pages:pages.slice(),tested:data.tested,raster:data.raster,ms:data.ms}
}
export function absorbTreeSurvey(part:ReturnType<typeof finishTreeSurvey>){
  const {keys}=part
  for(let i=0;i<keys.length;i++){
    const src=i+1,dst=offset(keys[i])
    const a=part.pages[src>>pageShift],b=pages[dst>>pageShift]
    let m=(src&mask)*pitch,k=(dst&mask)*pitch
    for(let j=0;j<n*n;j++,m++,k++){
      const x=a[m],y=b[k]
      b[k]=((x|y)&~soles)|max(x&soles,y&soles)
    }
    for(let j=0;j<n;j++,m++,k++)b[k]|=a[m]
  }
  data.tested+=part.tested;data.raster+=part.raster;data.ms+=part.ms
}

// Preserve each interval under an arched root. Most occupied cells contain a
// single filled base and use only their packed height. Only pierced cells pay
// for extra storage. The uppermost support still goes to the ordinary sole map.
type Bands={base:number,layers:{id:number,lo:number,hi:number}[]}
const pierced=new Map<number,Bands>()
export function rootBands(x:number,z:number){
  return pierced.get(floor(x*hz)+floor(z*hz)*stride*n)
}
export function admitRib(g:Shape,ground:Bed,id:number) {
  castSolids(g,ground,0,g.i.length,true,false,(u,v,y,prior)=>{
    const key=u+v*stride*n
    let spans=pierced.get(key)
    if(!spans){
      const base=ground((u+.5)/hz,(v+.5)/hz)+unit*(prior&soles)
      spans={base,layers:[]}
      pierced.set(key,spans)
    }
    const last=spans.layers.at(-1)
    if(!last||last.id!==id)spans.layers.push({id,lo:y,hi:y})
    else{last.lo=min(last.lo,y);last.hi=max(last.hi,y)}
  })
}

// Columns touched by a tall stem in the whole range of a falling crown.
// Work on occupied pages only. A 5 cm clearance sample needs no second
// terrain lookup or mesh reference, even if a visual sector was released.
export function stemFaces(x:number,z:number,radius:number) {
  const list:{u:number,v:number,d:number}[]=[]
  const l=max(0,floor((x-radius)*hz)),a=max(0,floor((z-radius)*hz))
  const r=min(stride*n-1,floor((x+radius)*hz)),b=min(1024*n-1,floor((z+radius)*hz))
  for(let tz=floor(a/n);tz<=floor(b/n);tz++)for(let tx=floor(l/n);tx<=floor(r/n);tx++){
    const ref=pointer[tx+stride*tz]
    if(!ref)continue
    const tile=pages[ref>>pageShift]
    const first=(ref&mask)*pitch-tx*n-tz*n*n
    for(let i=max(l,tx*n);i<=min(r,tx*n+n-1);i++){
      const u=(i+.5)/hz,dx=x-u
      for(let j=max(a,tz*n);j<=min(b,tz*n+n-1);j++){
        if(!(tile[first+i+j*n]&trunk))continue
        const v=(j+.5)/hz,dz=z-v,d=dx*dx+dz*dz
        if(d>0.08**2&&d<radius*radius)list.push({u,v,d})
      }
    }
  }
  return list.sort((a,b)=>a.d-b.d||a.u-b.u||a.v-b.v)
}

export function surfaceHeight(x:number,z:number){
  const u=floor(x*2),v=floor(z*2)
  if(u<0||u>=stride||v<0||v>=1024)return 0
  const b=pointer[u+v*stride]
  return b?(pages[b>>pageShift][(b&mask)*pitch+floor(x*hz)-n*u+n*(floor(z*hz)-n*v)]&soles)*unit:0
}
// Vegetation may touch dirt and grass. A cut through bark, stone or a
// roof is different. Query the same 5 cm cover as the two shoe soles,
// ignoring a shallow floor relief. Extra free space is reserved at sowing.
export function stemCover(x:number,z:number,bed:Bed){
  const u=floor(x*2),v=floor(z*2)
  if(u<0||u>=stride||v<0||v>=1024)return -Infinity
  const b=pointer[u+v*stride]
  if(!b)return -Infinity
  const i=floor(x*hz),j=floor(z*hz)
  const code=pages[b>>pageShift][(b&mask)*pitch+i-n*u+n*(j-n*v)]
  const low=(code&soles)*unit
  if(low<.067&&!(code&trunk))return -Infinity
  return bed((i+.5)/hz,(j+.5)/hz)+(code&trunk?head:low)
}
export function hasCover(x0:number,z0:number,x1:number,z1:number){
  if(!data.patches)return false
  for(let z=max(0,floor(z0*2));z<=min(1023,floor(z1*2));z++)
    for(let x=max(0,floor(x0*2));x<=min(1023,floor(x1*2));x++)
      if(pointer[x+z*stride])return true
  return false
}
// A picked surface is stored relative to the centre of its 5 cm cell.
// Convert back at that same point or the wood inherits the changing
// steepness of the soil and becomes a moving step beneath a turning foot.
export function treadY(x:number,z:number,bed:Bed,offset:number){
  return bed((floor(x*hz)+.5)/hz,(floor(z*hz)+.5)/hz)+offset
}
// Highest support under a rotated contact patch. The fall-off predicts
// a vertical lip just beyond the sandal. A raised corner cannot vanish
// into a cell between two sparse heel / toe probes.
export function clearanceY(x:number,z:number,c:number,s:number,length:number,width:number,
  bed:Bed,slope=0,tilt=0,margin=.084,falloff=2.95){
  if(!data.patches||x>500)return -Infinity
  const across=width+.036,along=length+.036
  const ex=abs(c)*across+abs(s)*along+margin,ez=abs(s)*across+abs(c)*along+margin
  const l=ceil((x-ex)*hz-.5),r=floor((x+ex)*hz-.5)
  const down=ceil((z-ez)*hz-.5),up=floor((z+ez)*hz-.5)
  let high=-Infinity,base=NaN
  for(let tz=floor(down/n);tz<=floor(up/n);tz++)for(let tx=floor(l/n);tx<=floor(r/n);tx++){
    const b=pointer[tx+tz*stride]
    if(!b)continue
    const tile=pages[b>>pageShift]
    const start=(b&mask)*pitch-tx*n-tz*n*n
    const a=max(l,tx*n),e=min(r,tx*n+n-1),h=min(up,tz*n+n-1)
    for(let i=max(down,tz*n);i<=h;i++)for(let j=a;j<=e;j++){
      const code=tile[start+i*n+j]&soles
      if(!code)continue
      const u=(j+.5)/hz,v=(i+.5)/hz,dx=u-x,dz=v-z
      const lateral=dx*c+dz*s,forward=dx*s-dz*c
      const gap=max(abs(lateral)-across,abs(forward)-along,0)
      if(gap>margin)continue
      // Fade the last high cell out before leaving the search window.
      // A sharp cutoff produced a visible pop next to steep root faces.
      const rise=code*unit
      const rim=gap>margin*.33&&margin>0?(gap/margin-.33)/.67:0
      // Only extrapolate the sole plane as far as the actual shoe.
      // Beyond its extremities fade the entire correction, including
      // heel roll and the local gradient, back to unraised earth.
      const support=bed(u,v)+rise-
        max(-across,min(across,lateral))*tilt-max(-along,min(along,forward))*slope
      if(rim&&base!==base)base=bed(x,z)
      const y=support-gap*falloff-(rim?rim*rim*max(0,support-base+.092-margin*falloff):0)
      if(y>high)high=y
    }
  }
  return high
}
// A conservative cover is needed even for a plumb, paper thin edge
// or a tube with no cap. Points on the sloping top use interpolated Y.
export function castSolids(g:Shape,ground:Bed,from=0,to=g.i.length,climb=true,toeOnly=false,observe?:(u:number,v:number,h:number,prior:number)=>void) {
  const stepHeight=climb?climbLimit:.327
  const tic=performance.now()
  const {p,i}=g
  let key=-1,at=0,ox=0,oz=0,base=0
  let tile:Uint16Array
  const mark=(a:number,b:number,y:number,estimate:number)=>{
    if(a<0||a>=stride*n||b<0||b>=stride*n)return
    if(toeOnly&&estimate>.465)return
    let h=estimate
    // Fine roots and the top and bottom of the clearance interval must
    // use the actual buried surface, including asymmetric erosion.
    if(h<stepHeight+.306||h>head-.336){
      if(a!==ox||b!==oz||key<0){
        base=ground((a+.5)/hz,(b+.5)/hz)
        ox=a;oz=b
      }
      h=y-base
    }
    if((h<.005&&!observe)||h>=4.2||(toeOnly&&h>.319))return
    const u=floor(a/n),v=floor(b/n),k=u+v*stride
    if(key!==k){
      key=k
      const ref=offset(k)
      at=(ref&mask)*pitch
      tile=pages[ref>>pageShift]
    }
    const x=a-u*n,z=b-v*n,id=at+x+n*z,prev=tile[id]
    if(observe){
      observe(a,b,y,prev)
      if(h<.005)return
    }
    // Never erase a low tread when a higher branch shares the column.
    if(h<=stepHeight){
      tile[id]=(prev&~soles)|max(prev&soles,ceil(h/unit))
    }else if(h<=head){
      tile[id]=prev|trunk
      tile[at+n*n+z]|=1<<x
    }else{
      const tier=ceiling(h)
      tile[id]=prev|tier
      tile[at+n*n+z]|=tier
    }
  }
  // Rasterize the three boundary lines as well as the interior. Clipping is
  // done in bed-relative height, so step triangles crossing eye level are
  // still represented even when none of the vertices is inside the body.
  const edge=(x:number,y:number,z:number,X:number,Y:number,Z:number,h:number,H:number,single:boolean)=>{
    if(min(h,H)>4.4)return
    const dx=X-x,dz=Z-z,dy=Y-y
    const steps=max(1,ceil(max(abs(dx),abs(dz),abs(dy)*5)*1.17))
    // Adjacent faces cross a shared edge in opposite directions.
    // Always retain vertices including seams. Visit interiors once.
    const limit=single&&steps>2?steps:1
    for(let i=0;i<limit;i++){
      const t=i/steps
      mark(floor(x+dx*t),floor(z+dz*t),y+dy*t,h+(H-h)*t)
    }
  }
  // Compute local heights once per vertex for adjacent rings.
  const level=new Float32Array(p.length/3).fill(NaN)
  function above(j:number){
    const l=level[j]
    if(l===l)return l
    return level[j]=p[j*3+1]-ground(p[j*3],p[j*3+2])
  }
  data.tested+=(to-from)/3
  for(let f=from;f<to;f+=3){
    const ia=i[f],ib=i[f+1],ic=i[f+2]
    const ha=above(ia),hb=above(ib),hc=above(ic)
    if((ha>4.44&&hb>4.44&&hc>4.44)||(ha<-.16&&hb<-.16&&hc<-.16))continue
    data.raster++
    const a=ia*3,b=ib*3,c=ic*3
    const x=p[a]*hz,y=p[a+1],z=p[a+2]*hz,
      X=p[b]*hz,Y=p[b+1],Z=p[b+2]*hz,
      U=p[c]*hz,V=p[c+1],W=p[c+2]*hz
    edge(x,y,z,X,Y,Z,ha,hb,ia<ib)
    edge(X,Y,Z,U,V,W,hb,hc,ib<ic)
    edge(U,V,W,x,y,z,hc,ha,ic<ia)
    const dx=X-x,dz=Z-z,du=U-x,dw=W-z,area=dx*dw-du*dz
    if(abs(area)<.00001)continue
    const x1=ceil(min(x,X,U)-.5),x2=floor(max(x,X,U)-.5)
    const z1=ceil(min(z,Z,W)-.5),z2=floor(max(z,Z,W)-.5)
    for(let j=z1;j<=z2;j++)for(let k=x1;k<=x2;k++){
      const s=k+.5-x,t=j+.5-z
      const w=(dw*s-du*t)/area
      if(w<0||w>1)continue
      const v=(dx*t-dz*s)/area
      if(v<0||w+v>1)continue
      mark(k,j,y+w*(Y-y)+v*(V-y),ha+w*(hb-ha)+v*(hc-ha))
    }
  }
  data.ms+=performance.now()-tic
}
export function scanBatch(b:{a:Record<string,Shape>},bed:Bed,names:string[]){
  for(const name of names){
    const g=b.a[name]
    if(!g)continue
    const natural=!['beam','flat'].includes(name)
    if(!g.treadSpan){castSolids(g,bed,0,g.i.length,natural);continue}
    const [from,to]=g.treadSpan
    if(from)castSolids(g,bed,0,from,natural)
    castSolids(g,bed,from,to,true)
    if(to<g.i.length)castSolids(g,bed,to,g.i.length,natural)
  }
}
// Circle vs row bitsets. Only nonempty rows in the body's immediate
// vicinity are touched. This query is used for each substep, also at 9 Hz.
// A raised sole needs space for the standing head. Check the narrowest
// tier conservatively, including real tread heights beside the centre.
function clearance(x:number,z:number){
  const high=max(surfaceHeight(x,z),
    surfaceHeight(x-.125,z),surfaceHeight(x+.125,z),
    surfaceHeight(x,z-.125),surfaceHeight(x,z+.125))
  return high>.084?(ceiling(head+high-.084)*2-roof):0
}
export function touches(x:number,z:number,r=.316){
  if(!data.patches||x>500)return false
  const a=x*hz-.5,b=z*hz-.5,R=(r+.036)*hz
  const lo=ceil(b-R),hi=floor(b+R)
  let tiers=-1
  const u0=ceil((a-R-(n-1))/n),u1=floor((a+R)/n)
  for(let v=floor(lo/n);v<=floor(hi/n);v++)for(let u=u0;u<=u1;u++){
    const q=pointer[u+v*stride]
    if(!q)continue
    const chunk=pages[q>>pageShift],k=(q&mask)*pitch+n*n
    const l=max(lo-v*n,0),h=min(hi-v*n,n-1)
    for(let j=l;j<=h;j++){
      const line=chunk[k+j]
      if(!line)continue
      const dz=b-(j+v*n)
      const reach=sqrt(max(0,R*R-dz*dz)),i=a-u*n
      const first=max(0,ceil(i-reach)),last=min(n-1,floor(i+reach))
      if(first>last)continue
      if(line & (((2<<last)-1)&(-1<<first)))return true
      if(line>=roof){
        if(tiers<0)tiers=clearance(x,z)
        if(line&tiers)for(let kx=first;kx<=last;kx++)
          if(chunk[k-n*n+j*n+kx]&tiers)return true
      }
    }
  }
  return false
}
// Test a camera probe at its actual elevation. A low fin of wood or
// small rock should not force a third-person view into first person.
export function obscures(x:number,y:number,z:number,bed:Bed,r=.105){
  if(x>500)return false
  const h=y-bed(x,z)
  if(h<r)return true
  if(h>4.2+r)return false
  const bits=(h-r<=head?trunk:0)|(h+r>=head?(ceiling(h+r)*2-ceiling(h-r)):0)
  const low=(h-r)/unit
  const a=x*hz-.5,b=z*hz-.5,R=(r+.036)*hz
  const x0=ceil(a-R),x1=floor(a+R),z0=ceil(b-R),z1=floor(b+R)
  let old=-1,ref=0
  for(let v=z0;v<=z1;v++)for(let u=x0;u<=x1;u++){
    if((u-a)**2+(v-b)**2>R*R)continue
    const p=floor(u/n),q=floor(v/n),k=p+q*stride
    if(k!==old){ref=pointer[k];old=k}
    if(!ref)continue
    const code=pages[ref>>pageShift][(ref&mask)*pitch+u-p*n+n*(v-q*n)]
    if(code&bits)return true
    if((code&soles)>low){
      const bands=pierced.size?pierced.get(u+v*stride*n):undefined
      if(!bands||y-r<=bands.base||bands.layers.some(b=>y-r<=b.hi&&y+r>=b.lo))return true
    }
  }
  return false
}
