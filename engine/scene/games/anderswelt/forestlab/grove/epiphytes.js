// The original shinglers use the undisturbed grid. The veteran acquires
// flutes and a new mesh later. A stored row and column survive that warp.
import {add,along,cross,diff,dot,unit,point,S,seedRand} from '@forest/engine/forest/trees/surface.js'
const {cos,sin,abs,floor,min,max,PI,hypot}=Math
const vertical=[0,1,0]

// A small tangent chart in metres. Only built once, on the tree worker.
// Bound the projected triangles by the reach of this particular shoot.
export function patchChart(skin,at,large){
  const u=unit(cross(at.N,abs(at.N[1])<.98?vertical:[1,0,0])),v=cross(at.N,u)
  const toLocal=p=>{
    const d=diff(p,at.p)
    return [dot(d,u),dot(d,v),dot(d,at.N)]
  }
  const span=large?.62:.236
  const chart=[],side=large?15:6,rows=large?12:5
  const x=floor(at.col),y=floor(at.row)
  const insert=(p,q,r)=>{
    const a=diff(q,p),b=diff(r,p),det=a[0]*b[1]-a[1]*b[0]
    if(abs(det)<1e-8)return
    const l=min(p[0],q[0],r[0]),h=max(p[0],q[0],r[0])
    const low=min(p[1],q[1],r[1]),high=max(p[1],q[1],r[1])
    if(l>span||h< -span||low>span||high< -span)return
    chart.push([l,h,low,high,p[0],p[1],p[2],b[1]/det,-b[0]/det,-a[1]/det,a[0]/det,a[2],b[2]])
  }
  let prev
  for(let i=max(0,y-rows);i<=min(skin.fine.last,y+rows+1);i++){
    const row=[]
    for(let j=x-side;j<=x+side+1;j++){
      const n=row.length
      row.push(toLocal(skin.fine.at(i,j)))
      if(!prev||!n)continue
      insert(prev[n-1],prev[n],row[n-1])
      insert(row[n-1],prev[n],row[n])
    }
    prev=row
  }
  return p=>{
    const [x,y,z]=toLocal(p)
    let top=-Infinity
    for(const c of chart){
      if(x<c[0]||x>c[1]||y<c[2]||y>c[3])continue
      const dx=x-c[4],dy=y-c[5],a=c[7]*dx+c[8]*dy,b=c[9]*dx+c[10]*dy
      if(a< -1e-6||b< -1e-6||a+b>1.000001)continue
      const h=c[6]+a*c[11]+b*c[12]
      if(h>top&&h<.185)top=h
    }
    return z-top
  }
}

// Narrow, slightly sickle-shaped leaves pressed to the trunk by a short
// petiole. One row turns out together so the central rib stays folded.
function fitBlade(g,piece,at,clear,flower,broad){
  const [,first,n,sides,size]=piece,w=sides+1,mid=sides/2
  const start=point(g,first+mid),tip=point(g,first+n*w+mid)
  const N=at.N,p=at.p,axis=diff(tip,start)
  const forward=unit(add(axis,N,-dot(axis,N))),side=cross(N,forward)
  const rng=seedRand(first+382054)
  const L=broad?min(.313,hypot(...axis)*(.98+.14*rng())):min(.21,hypot(...axis)*(.62+.16*rng()))
  const width=broad?min(size*1.04,L*.443):min(size*.52,L*(.157+.084*rng()))
  const curl=.13*(rng()-.5),twist=rng()*1.04-.52
  const young=rng(),hue=flower?[1,1,1]:broad?[.126+.092*young,.304+.106*young,.099+.047*(1-young)]:
    [.142+.179*young,.326+.174*young,.079+.081*(1-young)]
  const pivot=flower?add(along(p,start,.07),N,-.005):p
  const blade=[]
  for(let j=0;j<=n;j++){
    const t=j/n,arc=sin(PI*t),r=first+j*w
    const points=[]
    // Each rosette retains the original leaf arcs and the red inner whorl.
    const rib=add(add(add(p,forward,L*t),side,curl*arc*L),N,
      -.004+.012*S(0,.19,t)+L*(.203*t+.137*arc))
    const breadth=broad?width*arc**.64*(1.5-1.19*t)+.001:
      width*arc**.76*(.92+.19*cos(2*t))*(.035+.965*S(.085,.35,t))+.001
    let lift=0
    for(let i=0;i<w;i++){
      const f=i/mid-1,k=i+r
      if(flower){
        const original=diff(point(g,k),start)
        const tilt=dot(N,original)
        points.push(add(add(pivot,original,.863),N,max(-tilt*.866,0)+.034*t))
      }else{
        const base=broad?add(rib,forward,-.76*f*f*breadth*(1-t)**3):rib
        const q=add(add(base,side,breadth*f*(1+.05*sin(17*t+f))),N,
          breadth*(.261*f*f+twist*f*t*(broad?.39:1)+.063*sin(12*t+f)))
        points.push(q)
        const light=(.63+.39*S(.08,.64,t)+.17*arc)*(1-.14*abs(f)+.043*f)
        for(let l=0;l<3;l++)g.c[k*3+l]=hue[l]*light
        g.f[k]=t*t*min(.048,L*.34)
      }
      if(j){
        const room=.006+.009*S(.03,.38,t)+min(.019,.084*g.f[k])
        lift=max(lift,room-clear(points[i]))
        // A broad leaf must clear the bark between samples too.
        if(i)lift=max(lift,room-clear(along(points[i-1],points[i],.5)))
        if(j>1){
          const gap=clear(along(blade[j-1].points[i],points[i],.5))
          const required=room-gap
          lift=max(lift,required);blade[j-1].lift=max(blade[j-1].lift,required)
        }
      }
    }
    blade.push({points,lift})
  }
  // An overhang can overlap a second lip in the local chart.
  // pockets shorten the whole shoot instead of pulling one row through it.
  for(let trial=0;trial<3&&!flower&&blade.some(({lift})=>lift>.041);trial++){
    for(let j=1;j<=n;j++){
      const row=blade[j]
      row.lift=0
      for(let i=0;i<w;i++){
        const d=diff(row.points[i],p),offset=dot(d,N)
        const q=add(add(p,d,.63),N,.37*offset+.011*j/n)
        row.points[i]=q
        row.lift=max(row.lift,.011-clear(q))
      }
    }
  }
  for(let j=n;j>1;j--)blade[j-1].lift=max(blade[j-1].lift,blade[j].lift*((j-1)/j)**1.43)
  for(let j=1;j<=n;j++)blade[j].lift=max(blade[j].lift,blade[j-1].lift*.84)
  for(let j=0;j<=n;j++){
    const {points,lift}=blade[j]
    for(let i=0;i<w;i++)g.p.set(add(points[i],N,lift),3*(first+j*w+i))
  }
}

export function fitNurseries(detail,host){
  const g=detail.garden?.a.lamina
  if(!g?.mounts?.length)return
  const skin=detail.skin
  g.c=g.c.slice();g.f=g.f.slice()
  g.mounts=g.mounts.slice()
  for(let j=0;j<g.mounts.length;j++){
    const [row,col,first,flower]=g.mounts[j],end=g.mounts[j+1]?.[2]??g.pieces.length
    let at=skin.anchor(row,col)
    if(at.p[1]>(host?host.y+6.2:9.6))continue
    // Continuous colonies per buttress. The broad, cordate vines occupy
    // the two path-facing shoulders. The narrow species has its own bays.
    const azimuth=((col/skin.n+(host?host.seed%113/113:0))%1+1)%1
    const broad=!flower&&(azimuth>.805||azimuth<.222||azimuth>.41&&azimuth<.586)
    let clear=patchChart(skin,at,flower||broad)
    // Select the exposed side when two folds lie on top of each other.
    if(clear(at.p)<-.008){
      for(const dc of [.31,-.31,.65,-.65,1.05,-1.05,1.58,-1.58]){
        const seat=skin.anchor(row,col+dc),face=patchChart(skin,seat,flower||broad)
        if(face(seat.p)>=-.004){
          at=seat;clear=face
          g.mounts[j]=[row,col+dc,first,flower]
          break
        }
      }
    }
    for(let i=first;i<end;i++)fitBlade(g,g.pieces[i],at,clear,flower,broad)
  }
}
