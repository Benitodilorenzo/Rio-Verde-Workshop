import {cambium,continuation} from './callus.js'
import { CatmullRomCurve3, Vector3 } from 'three/webgpu'
import { clamp,dice,smooth,tau,mix,hill } from './terrain.ts'
import { drift,off,times,axis,mid,cross } from './mesh.js'
import { vsub,along,relief } from './crevice.js'
import { budLeaf } from './arbor.js'
const {cos,sin,PI,min,max,abs,pow,round,floor,sqrt,hypot}=Math

export function spine(poly,n) {
  const spline=new CatmullRomCurve3(poly.map(v=>new Vector3(...v)))
  return spline.getPoints(n).map(p=>p.toArray())
}
const ring=(o,up,across,x,y)=>along(along(o,up,x),across,y)
export function bent(g,path,width,sides,col,phase,ref,attach=null) {
  const rows=path.length-1, begin=g.f.length, r=width[0], k=width.length-1
  const repeats=max(1,round(tau*r/ref))
  let crosswise=axis(cross(vsub(path[1],path[0]),[0,1,0])), L=0
  const bedding=[]
  g.reduce(rows,sides,r,'branch')
  for(let i=0;i<=rows;i++){
    const u=i/rows,step=min(k-1,floor(k*u)),f=k*u-step
    const radius=mix(width[step],width[step+1],f)
    const p=path[i],a=path[max(0,i-1)],c=path[min(rows,i+1)]
    const main=axis(vsub(c,a)), up=axis(cross(crosswise,main))
    crosswise=axis(cross(main,up))
    if(i)L+=hypot(...vsub(p,a))
    const bony=1+.048*sin(u*8.46+phase)+.028*sin(u*17.27+.342*phase)
    for(let j=0;j<=sides;j++){
      const angle=tau*j/sides
      const t=angle+.077*sin(4*angle+L*.73)+.08*cos(phase+2*angle+L*.46)
      const muscle=cos(angle*4+phase+sin(L*.681+phase))*.095+
        sin(angle*6+phase*2+L)*.057+.057*cos(t*9-L*1.35)+.022*cos(t*15+L*1.72)
      const R=radius*bony*(1+muscle)
      const above=cos(t)*R*(1.12-.13*u),side=sin(t)*R
      let pos=ring(p,up,crosswise,above,side)
      const grip=attach&&i<6?1-smooth(0,6,i):0
      if(grip){
        const point=attach(angle,i,muscle)
        bedding.push(point)
        pos=mid(pos,point.p,grip)
      }
      const shade=.844+.082*cos(t)+.91*muscle-.197*grip+.078*sin(14*t+phase+L*2.15)
      const id=g.v(pos,times(col,shade),j/sides*repeats+.074*sin(t*3+L),L/ref+cos(t)*grip*.3)
      if(j<sides&&i<rows)g.grid(id,sides+1)
      if(!j)g.seams.push([id,id+sides])
    }
  }
  if(attach)continuation(g,begin,sides,bedding,6,true)
  const skin=relief(g,begin,sides,rows+1)
  return (i,j,d)=>skin(i,j,-d)
}

// The first rings describe the swollen seam of bark on the actual trunk.
// Along the young branch the same rings narrow, turn and flatten. A
// parallel-transported cross-section avoids arbitrary twists on bends.
export function bough(b,v,j,span,sides,n,at,az,bed) {
  const {seed,r}=v
  const g=b.get('bark'),rand=dice(seed+503*j+3621)
  const colour=times([1.13,1.076,.95],.78+.29*rand())
  const row=54+((j*2.29+rand()*2.6)%7.65)
  const idx=span+sides*(rand()-.5)*.51
  const [elbow,normal]=at(row,idx,0,true)
  const deg=Math.atan2(normal[2],normal[0])
  const a=az+sin(deg-az)*.41+.327*(rand()-.5)
  const sweep=(rand()-.5)*1.3, profile=rand()
  const w=r*(.215+.127*rand()),turn=rand()-.47
  const reach=4.09+3.16*rand()
  const rise=2.36+3.64*profile
  const hand=drift(elbow,a+sweep*.14,.762*w,.594*w)
  const out=drift(elbow,a+sweep*.395,reach*.258,rise*.23+.57*w)
  const joint=drift(elbow,a+sweep*.34+turn*.35,reach*.454,rise*.356+.09)
  const split=drift(elbow,a+sweep*.128,reach*.617,rise*.646)
  const tip=drift(elbow,a+sweep*.088+turn*.41,reach,rise)
  const end=drift(tip,a+sweep,1.43,.93+rand()*1.25)
  const path=spine([elbow,hand,out,joint,split,tip,end],42)
  const phase=rand()*tau
  const trunk=b.get('bole')
  const attach=cambium(trunk,trunk.pieces[0][1],n,trunk.ancient.rows)
  const skin=bent(b.get('collar'),path,[w,w*.93,w*.84,w*.713,w*.456,w*.249,.022],26,colour,phase,1.41,(theta,i,ridge)=>{
    const y=cos(theta),x=sin(theta)
    const f=i/6
    const swell=(1+ridge*.47+.05*sin(3*theta+phase))*w
    // At the underside the collar follows a long sagging teardrop.
    const deltaY=(y*(y<0?2.36:1.55)*(1-.38*f)-.266*(1-f))*swell
    const chord=x*swell*(1.55-.654*f)*(.81+.22*y)
    const aim=idx+chord*n/(tau*r*.89)
    const height=elbow[1]+deltaY+.091*sin(theta*4+phase)
    let low=47,high=68
    for(let k=0;k<8;k++){
      const m=(low+high)*.5
      if(at(m,aim)[1]>height)high=m
      else low=m
    }
    const cuff=-.027+swell*(.738*f*f+.28*f+.029*sin(3.1*PI*f))
    return attach((low+high)*.5,aim,cuff)
  })
  const forks=[]
  for(let i=0;i<4;i++) {
    const k=14+6*i+floor(rand()*4)
    const side=(i+j)%2?1:-1
    const direction=a+side*(.81+.552*rand())
    const pt=path[k],L=1.38+rand()*2.5
    const fork=drift(pt,direction,L,-.26+2.32*rand())
    const p1=drift(pt,direction-.376*side,L*.3,.422)
    const p2=drift(mid(p1,fork,.473),direction+side*1.37,L*turn*.67,-.263)
    const p3=drift(fork,direction+.412,L*.38,1.15)
    const unit=w*(.456-.067*i)
    const stem=spine([pt,p1,p2,fork,p3],16)
    bent(g,stem,[unit,unit*.792,unit*.533,unit*.361,.012],9,colour,rand()*tau,1.53)
    if(i%2===0) {
      const tw=drift(p2,direction+1.156*side,.933,.691)
      g.branch([p2,mid(p2,tw,.56),tw,drift(tw,direction-.86,.548,.59)],
        [unit*.58,unit*.396,.039,.017],colour,8,6,.953)
    }
    forks.push(fork)
  }
  const shade=rand()
  for(let i=0;i<(shade<.21?4:2);i++){
    const u=7+rand()*14,side=(j+i)%2?-1:1
    const start=skin(u,side*(3.28+rand()*3.66),-.024)
    const f={start,a:a+side*1.55,seed:round(rand()*1e8),size:.46+rand()*.45}
    bed.epiphytes.push(f)
  }
  if(j%2===0||rand()>.42) {
    // A creeping vine follows the actual rib and then falls freely.
    const side=j%2?1:-1,base=7+rand()*7,turns=1.26+rand()*2.49
    const stem=[],radius=[]
    for(let i=0;i<=32;i++) {
      const t=i/32, width=.046-.024*t
      stem.push(skin(base+16*t,(-.29+t*turns+.022*sin(11*t))*side*26,width*.49))
      radius.push(width)
    }
    g.branch(stem,radius,[.686,.681,.314],48,6,1.05)
    bed.trails.push(stem)
    const anchor=stem[32]
    const length=min(anchor[1]-hill(anchor[0],anchor[2])-1.86,1.51+rand()*3.946)
    for(let l=0;l<3;l++){
      const hang=[anchor],w=[.016],h=length*(1.-l*.2)
      const drift=rand()*4
      for(let i=1;i<=16;i++) {
        const d=i/16
        hang.push(off(anchor,(.15*cos(6*d+drift)+l*.073)*sin(2*d),-h*d,.188*sin(8*d+drift)*sin(2.4*d)))
        w.push((.017-.011*d)*(1-.167*l))
      }
      g.branch(hang,w,[.616,.592,.32],29,4,.722)
      if(l!==1)bed.trails.push(hang)
    }
  }
  return {bow:joint,tip,forks}
}

export function treeGarden(b,r,bed) {
  const leaves=b.get('lamina')
  for(const ep of bed.epiphytes) {
    const {start,a,size:S}=ep,rd=dice(ep.seed)
    const pale=rd()<.3, length=rd()<.36?.82:1
    const tint=pale?[.247,.392,.161]:[.187,.338,.076]
    for(let i=0;i<18;i++) {
      const u=i/18,y=(.851-u*1.36),dir=a+(i*2.4%4.23)-2.11
      const w=rd()*.051+.069,L=(.43+.75*rd())*S
      budLeaf(leaves,start,dir,L*(.51+.422*u),L*w*length,L*y,
        (.156+.22*rd())*S,(rd()-.5)*1.32,times(tint,.742+.353*rd()),rd()*tau,.21,7)
    }
  }
  for(const tendril of bed.trails) {
    const c=times([.187,.313,.088],.71+.49*r())
    for(let i=1;i<tendril.length;i++){
      if(r()<.26)continue
      const p=tendril[i]
      const a=i*2.33+r()*.376
      const sz=.088+.16*r()
      for(let j=0;j<(r()<.18?2:1);j++){
        budLeaf(leaves,p,a+j*1.41,sz,sz*.32,sz*(.316-r()*.85),sz*.28,.84*r()-.37,times(c,.77+.38*r()),r()*tau,.12,4)
      }
    }
  }
}
