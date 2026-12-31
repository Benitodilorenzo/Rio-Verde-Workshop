import {hingeRun} from './parting.js'
import {tipSprig} from './rimLeaves.js'
import {tau,dice,clamp,smooth,hill} from './terrain.ts'
import {times,mid,drift,off} from './mesh.js'
const {cos,sin,PI}=Math

// Growth sites of the closest twigs. The detailed geometry is built only
// when that part of the forest approaches (in the nursery worker).
export const trestles=new Map()

// Half widths of the four broadleaf prints, including a mip gutter.
// Crop texture coordinates and the corresponding surface together. Both
// the full grid and its distant corners must use the same interval.
const printEdge=[.854,.925,.921,.975]

// Each lateral has a downward camber across the leaf axis, a bend in plan,
// twisted outer tips and a curved rising or weeping habit. All shoot bases
// are fixed to an actual branch. The texture descriptions a single shoot,
// never the silhouette of a whole tree.
export function fan(g,p,a,L,H,span,hump,style,color,r,age=1) {
  const x0=style%2*.5,y0=style>1?0:.5
  const strength=(.68+r()*.67)*age, swing=L*(r()-.5)*.51
  const twist=span*(r()-.5)*.72
  const n=3
  const fold=(.116+r()*.13)*span
  if(!g)return // consume exactly the same parameters for a sprig in the nursery
  const edge=printEdge[style]??1
  g.reduce(n,2,L,'spray')
  for(let j=0;j<=n;j++){
    const u=j/n
    const bend=sin(u*PI)
    const spine=drift(drift(p,a,L*u,H*u+hump*bend),a+PI/2,swing*u*u)
    const w=span*(.88+.12*bend)
    const turn=a+PI/2+swing/Math.max(.413,L)*u*.65
    for(let k=-1;k<=1;k++){
      const side=k*edge
      // The leading and trailing edges cross different depths. The first
      // node on the central rib stays at the actual tip of the branch.
      const drop=fold*(.38+.69*u+.33*bend)
      const v=drift(spine,turn,side*w*.5,side*twist*(.29+u*.83)-Math.abs(side)*drop)
      const c=times(color,(.68+.415*u)*(.99+.085*side-.105*Math.abs(side)))
      const idx=g.v(v,c,(x0+.25+side*.248)*.5,y0+.003+.493*u,strength*u)
      if(j<n&&k<1)g.grid(idx,3)
    }
  }
}

// A large crown shoot splits into two bent laterals at the wood. Their
// leading edges change height independently, even in the final, four-triangle
// mesh. Short shoots spend the same eight near triangles on a rounded spine.
// Consume exactly the four draws of fan(), including in the nursery.
function crownShoot(g,p,a,L,H,span,hump,style,color,r){
  const flex=.68+r()*.67, sweep=r()-.5, roll=r()-.5, bow=r()
  if(!g)return
  const fork=L>=1.8
  const width=Math.min(span,1.43*L+.37*Math.abs(H))
  const sign=roll<0?-1:1
  const sides=fork?1:2
  const mirror=sweep<0?-1:1
  for(let i=0;i<(fork?2:1);i++){
    const side=fork?(i?-sign:sign):0
    const yaw=a+side*(i?.33+.14*bow:.18+.18*bow)
    const reach=L*(i?.68+.23*bow:1)
    const lift=i?H*.72-reach*(.19+.23*Math.abs(sweep)):H+(fork?.084*L:0)
    const radius=width*(fork?(i?.303:.353):.526)
    const arc=hump*(i?.48:1.04)+reach*(.027+.072*bow)
    const skin=i&&bow<.37?(style+1)%4:style
    const hand=i?-mirror:mirror
    const u0=.8125+.125*(skin%2),v0=skin>1?0:.5
    g.reduce(2,sides,reach,'spray')
    for(let j=0;j<=2;j++){
      const t=j*.5, arch=j===1?1:0
      const axis=yaw+t*(sweep*.45-side*.117)
      const midrib=drift(p,axis,reach*t,lift*t+arc*arch)
      // Roll in opposite directions between petiole and tip. Even the
      // coachest quad is twisted, so glancing views contain some depth.
      const turn=axis+PI/2+t*sweep*.34
      const bank=roll*(.56+.86*t)+side*(.31-.78*t)+sweep*(1.71*t-.89)
      const wide=radius*(.75+.28*arch+.09*t)
      const depth=fork?0:radius*(.35+.24*bow)*(arch+.46*t)
      const value=(i?.85:1)*(.68+.39*t+.055*arch)
      for(let k=0;k<=sides;k++){
        const margin=k*2/sides-1
        const shift=wide*margin
        const pt=drift(midrib,turn,shift,shift*bank-Math.abs(margin)*depth)
        const tint=times(color,value*(1+margin*(.086*sign-.074*side)-.08*Math.abs(margin)))
        const idx=g.v(pt,tint,u0+.0618*margin*hand,v0+.002+.496*t,flex*t*(i?.81:1))
        if(j<2&&k<sides)g.grid(idx,sides+1)
      }
    }
  }
}

export function plume(g,p,radius,height,rand,count,col,style,branch=-1) {
  const start=branch===-1?rand()*tau:branch
  const tone=style===1?[.173,.278,.092]:style===2?[.237,.327,.122]:style===3?[.265,.302,.093]:[.202,.302,.104]
  const profile=col.map((v,i)=>v*tone[i])
  for(let j=0;j<count;j++){
    const u=(j+rand())/count
    const a=branch===-1?start+j*2.39+rand()*.45:start+(j%2?1:-1)*(.51+rand()*.93)+(j===0?-.41:0)
    const upper=1-u
    const len=radius*(.47+rand()*.47+.18*u)
    const rise=height*(upper*(branch===-1?.89:.68)+rand()*.39-(style===2?.57:.467))
    const width=radius*(.76+rand()*.47)
    const sag=(.108+.173*rand())*len
    const leaf=rndChoice(style,rand())
    crownShoot(g,p,a,len,rise,width,sag,leaf,times(profile,.72+.47*rand()+.172*upper),rand)
  }
}
function rndChoice(k,f){return f<.82?k:(k+1)%4}

// Branched, asymmetric crown outline. Outboard twigs grow above the
// neighbours on the slope, and the same bifurcations carry the small leaves.
export function ramify(b,v,p,end,branch,j,size,col,tint,rng,old,crown=null) {
  const wood=b.get('bark'),g=b.get('spray')
  const {h,r,seed}=v, style=(seed*17+Math.floor(seed/1021))%4
  const phase=seed*.0157
  const crook=drift(mid(p,end,.39+rng()*.18),branch+(j%2?1:-.76),(.28+1.01*rng())*r,-.197-rng()*.46)
  const third=drift(mid(crook,end,.65),branch+.93,.34*rng(),.13*sin(j+seed))
  const rootWidth=Math.min(r*(old?.49:.416),size*.145)
  const w=Math.min(rootWidth*.42,.067)
  const branches=old?3:2
  const cuts=Array.from({length:branches},(_,i)=>({
    row:i===0?8:i===1?6:5,k:(i+j)%2?2:6
  }))
  const reach=Math.hypot(end[0]-p[0],end[2]-p[2])
  const limb=crown?.extend(j,reach,end[1]-p[1],.5+.45*sin(seed+j*1.72),cuts)
  if(limb){
    branch=crown.limb[j].a
    end=limb.tip
  }else wood.branch([p,crook,third,end],[rootWidth,rootWidth*.69,rootWidth*.31,w*.61],col,14,9,1.42)
  const lower=end[1]-v.y<14.4
  for(let i=0;i<branches;i++){
    const start=i===0?third:crook
    const side=(i+j)%2?1:-1
    let a=branch+side*(.57+.376*i+rng()*.67)
    const extent=size*(.35+.47*rng())
    const rise=(rng()-.36)*extent*.63+.46
    const arc=rng(),hue=.79+rng()*.26
    let fork
    if(limb){
      ;[fork,a]=cuts[i].graft(extent,rise,a,arc)
    }else{
      fork=drift(start,a,extent,rise)
      const bend=drift(mid(start,fork,.44),a-.73,.23+.25*arc,-.16)
      wood.branch([start,bend,fork],[w*1.14,w*.82,w*.23],times(col,hue),8,6,.95)
    }
    plume(g,fork,size*(.43+.21*rng()),size*.71,rng,old?4:2,tint,style,a)
    if(lower&&(j<3||h<9)&&i===0) rememberBranch(seed,fork,a,size,style)
  }
  limb?.finish()
  plume(g,end,size*.81,size*.86,rng,old?5:3,tint,style,branch)
  if(lower&&h<11)rememberBranch(seed,end,branch,size,style)
  if(sin(phase+j*13)>.55){
    const base=limb?limb.path[5]:mid(crook,third,.36)
    const pt=drift(base,branch-.36,.52,-1.51-rng()*Math.min(3.4,h*.196))
    const low=pt[1]-hill(pt[0],pt[2])<2.813
    const l=low?b.get('lamina'):wood, post=l.f.length
    l.branch([base,drift(base,branch+.31,.34,-.53),pt],[.015,.009,.0023],
      low?[.163,.165,.093]:[.58,.59,.31],low?15:9,4,.52)
    if(low){
      for(let f=0;f<3;f++)budLeaf(l,pt,branch+2.39*f,.166,.043,-.119,.064,.276,
        [.151,.278,.094],phase+f,.117)
      hingeRun(b,base,base,b.a.herb?.f.length??0,post,base[1]-pt[1],...Array(4).fill(0),16)

    }else if(lower)rememberBranch(seed,pt,branch,.5,style)
  }
}
export function rememberBranch(seed,base,a,size,style){
  let group=trestles.get(seed)
  if(!group)trestles.set(seed,group=[])
  group.push({base,a,size,style})
}
export function budLeaf(g,p,a,L,w,height,sag,tilt,c,phase,sail,veins=4){
  const half=PI/2
  const axis=a+half
  const spin=.21*sin(phase+2.01)
  // Rounded shoulders and a long drip tip survive the middle level.
  if(L>.21&&veins<6)veins=6
  g.reduce(veins,2,L,'blade')
  for(let j=0;j<=veins;j++){
    const u=j/veins
    const at=drift(p,a+spin*u,L*u,height*u+sag*sin(PI*u))
    const bend=.82+.29*cos(phase)
    const edge=Math.pow(Math.max(0,sin(PI*u**bend)),.697+.18*sin(phase))
    const wide=(.008+edge*(1.31-.548*u)*(.963+.042*sin(16*u+phase)))*w
    for(let k=-1;k<=1;k++){
      const blade=drift(at,axis+spin*u,k*wide,wide*(k*tilt*(1.46-u)+Math.abs(k)*(.267+.115*sin(phase+u*5.5))))
      const id=g.v(blade,times(c,(.67+.435*u)*(k===0?1.13:.974+.105*k)),.5+.5*k,u,sail*u)
      if(k<1&&j<veins)g.grid(id,3)
    }
  }
}

export function twigs(b,v){
  const sites=trestles.get(v.seed)
  if(!sites)return
  const g=b.get('lamina'),w=b.get('bark'),r=dice(v.seed+303)
  let sprig=0
  for(const {a,size,style,base,rims} of sites){
    if(rims){
      const start=g.f.length
      for(const tip of rims)tipSprig(g,tip,v.seed+17099+(sprig++)*7043)
      ;(g.rimSpans??=[]).push(start,g.f.length)
    }
    const big=style===1, R=clamp(size*.42,.38,1.84)
    const color=times(big?[.139,.25,.109]:style===3?[.286,.34,.11]:[.153,.295,.092],.773+.47*r())
    for(let i=0;i<3;i++){
      // Keep one interior twig. Advance only the original local random
      // stream for the two displaced shooters so all lower joins match.
      const move=!!rims&&i>0
      const a0=a+(i%2?-1:1)*(.4*i+r()*.77)
      const reach=R*(.62+r()*.69), height=R*(.65*r()-.46),side=R*(r()-.53)*.39
      const length=5+Math.floor(r()*5),pts=[],widths=[],post=g.f.length
      for(let j=0;j<=length;j++){
        const f=j/length
        if(!move){
          pts.push(drift(drift(base,a0,f*reach,f*height+.14*R*sin(PI*f)),a0+PI/2,side*f*f))
          widths.push((.01-.009*f)*R)
        }
        if(!j)continue
        const len=(.16+.17*r())*(big?1.14:.81)*Math.min(R+ .37,1.15)
        for(let l=0;l<(j===length?3:2);l++){
          if(l>0&&j!==length&&r()<.21)continue
          const turn=l===2?a0:a0+(l?1:-1)*(.74+.63*r()+.21*(1-f))
          const angle=height*.19+len*(r()-.58)
          const bend=len*(.16+.211*r()),tilt=r()*.91-.48,tone=.77+.38*r(),phase=r()*tau
          if(!move)budLeaf(g,pts[j],turn,len,len*(style===2?.16:.26),angle,bend,tilt,times(color,tone),phase,.129)
        }
      }
      if(move)continue
      if(base[1]+Math.min(0,height)<hill(base[0],base[2])+3.17){
        g.branch(pts,widths,[.17,.142,.077],length,5,.48)
        hingeRun(b,base,base,b.a.herb?.f.length??0,post,R,...Array(4).fill(0),16)

      }else w.branch(pts,widths,[.632,.52,.294],length,5,.48)
    }
  }
}
