// Optional mature crown. A common displacement field for scaffold, shoots,
// lookup paths and hanging roots. Below shoulder level the field is zero.
import {bend,exposed} from './coveTrees.js'
import {b15,clothe,gladeFacing} from './b15.js'
import {vines} from './wrap.js'
import {drift,mid,times} from '../src/mesh.js'
import {budLeaf,plume,trestles} from '../src/arbor.js'
import {climbers,braces} from '../src/trees.js'
import {stream} from './botany.js'
import {hill,smooth} from '../src/terrain.ts'
const {cos,sin,PI,min,max,hypot,atan2}=Math
export function recordStart(b){
 return {sizes:Object.fromEntries(Object.entries(b.a).map(([k,g])=>[k,g.f.length])),pins:b.hinges?.length||0}
}
export function growthShift(v){
 const local=exposed(v)?bend(v):null
 const sway=b15(v.habit)?min(v.r,v.h*.053):v.r
 const phase=stream(v.seed,77841)()*2*PI,angle=phase+1.91
 return (p,j=0)=>{
   if(local)local(p,j)
   if(v.habit==='bower'){
    const f=(p[j+1]-v.y)/v.h
    const bow=v.r*1.31*smooth(.04,.41,f)*(1-smooth(.29,.79,f))
    p[j]+=bow*cos(angle-.94*f)
    p[j+2]+=bow*sin(angle-.94*f)
   }
   const t=(p[j+1]-v.y-1.61)/max(1,v.h-1.61)
   if(t<=0)return
   const soft=smooth(0,.39,t)
   const a=soft*sway*((v.habit==='board'?.47:.64)*sin(4.32*t+.36)+.135*cos(9.61*t+phase))
   const b=soft*sway*(.49*sin(6.76*t)-.16*cos(t*11.54))
   p[j]+=a*cos(angle)-b*sin(angle)
   p[j+2]+=a*sin(angle)+b*cos(angle)
 }
}
export function mature(b,v,spec,limbs,col,tint,start){
 const w=b.get('bark'),g=b.get('spray'),l=b.get('lamina')
 const r=stream(v.seed,77841),phase=r()*2*PI
 const radius=min(v.h*.314,4.78)
 const curtain=spec==='curtain', board=spec==='board'
 // Layer short, oblique sprays over the ends of the main limbs, leaving
 // irregular windows. A few nearly upright shoots break the upper rim.
 for(let i=0;i<limbs.length;i++){
  const path=limbs[i],base=path.at(-1),a=atan2(base[2]-v.z,base[0]-v.x)
  const span=radius*(.54+.33*r())
  for(let j=0;j<3;j++){
   const off=a+(j-1)*1.69+.38*r(),length=span*(.43+.46*r()),h=span*(.22+.58*r())
   const end=drift(base,off,length,h)
   const prev=drift(mid(base,end,.46),off+.76,.216*length,-.08*length)
   w.branch([base,prev,end],[.043,.031,.009],col,4,4,.93)
   const size=span*(.51+.21*r())
   plume(g,end,size,size*1.41,r,7,times(tint,.81+.32*r()),(v.seed+i)%4)
   plume(g,prev,size*.82,size*1.32,r,5,times(tint,.74+.16*r()),(v.seed+i)%4,off)
  }
  if(curtain||spec==='clasp'&&i%2===0){
   const count=curtain?9:2
   for(let j=0;j<count;j++){
    const knot=path[path.length-2-(j%4)],dist=knot[1]-hill(knot[0],knot[2])
    const H=dist*(.26+.55*r()),thick=(.013+.018*r())*(j===0?1.39:1)
    const points=[],radii=[],alpha=r()*PI*2
    for(let k=0;k<=13;k++){
     const t=k/13,turn=alpha+sin(11*t+i)+.4*sin(29*t+alpha)
     const p=drift(knot,turn,.084*sin(PI*t)+.18*t,-H*t)
     points.push(p);radii.push(thick*(.05+(1-t)**.81)*(1+.23*sin(19*t+i)))
    }
    w.branch(points,radii,times(col,.74),13,4,.71)
   }
  }
 }
 const stem=b.a.bole,info=stem.stems.at(-1),{rows,n,first}=info
 const point=(i,j)=>{const a=3*(first+(n+1)*i+(j+n)%n);return stem.p.slice(a,a+3)}
 // Clusters on sheltering upper ribs. Break a long run of exposed bark.
 for(let i=0;i<(board?2:5);i++){
  const row=rows-3-i*2,j=Math.floor(r()*n),p=point(row,j)
  const angle=atan2(p[2]-v.z,p[0]-v.x),R=.37+.63*r()
  for(let k=0;k<12;k++){
   const u=k/11,a=angle+1.49*sin(k*2.39+i)
   const length=R*(.36+.65*u)*(.81+.31*r())
   budLeaf(l,p,a,length,length*(.054+.062*r()),R*(.89-1.42*u),length*.52,.138,
    times([.143,.306,.069],1.26-.54*u+.2*r()),k+phase,.125,6)
  }
  const lines=2+Math.floor(6*r())
  for(let k=0;k<lines;k++){
   const L=R*(1.07+1.57*r()),a=angle+(r()-.5)*1.3
   const q=drift(p,a,.15+.21*r(),-L)
   w.branch([p,drift(p,a,.23,-.27),drift(mid(p,q,.52),a,.094,-.046),q],
    [.012,.009,.006,.0018],times(col,.75),8,3,.41)
  }
 }
 const shift=growthShift(v.habit?v:{...v,habit:spec})
 for(const [key,geom] of Object.entries(b.a)){
   for(let j=3*(start.sizes[key]||0);j<geom.p.length;j+=3)shift(geom.p,j)
 }
 if(b.hinges)for(let j=start.pins;j<b.hinges.length;j+=16){shift(b.hinges,j);shift(b.hinges,j+3)}
 const seen=new Set()
 const move=p=>{if(!seen.has(p)){shift(p);seen.add(p)}}
 for(const path of climbers.get(v.seed)||[])for(const p of path)move(p)
 for(const x of trestles.get(v.seed)||[])move(x.base)
 for(const x of braces.get(v.seed)||[]){move(x.skin);move(x.base)}
 const garden=vines(b,v,spec)
 if(garden){clothe(b,v,garden);gladeFacing(b,v,start)}
}
