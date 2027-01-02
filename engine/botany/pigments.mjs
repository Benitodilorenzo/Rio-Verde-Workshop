import {parts} from './substrate.mjs'
import {bladeScale} from './canopy.mjs'

// Canvas reads straight RGBA. The leaf shader removes premultiplication,
// rejects transparent texels and uses red as pigment. Ignore the painted
// twig where the material switches to wood. The first and second moments
// let us integrate the spray's root-to-tip color gradient just once.
function pigment(ctx,x,y,w,h,blade){
 const rgba=ctx.getImageData(x,y,w,h).data
 let area=0,m0=0,m1=0,m2=0
 for(let row=0;row<h;row++){
  const t=(.99-(row+.5)/h)/.98
  if(!blade&&(t<0||t>1))continue
  // Match canopy.mjs: a triangle from (2,64) to (156,64 ± radius).
  // Spray UVs omit the outer 1% at each edge of their 768-pixel tile.
  const span=blade?Math.abs(row+.5-64)*154/blade.radius:0
  const start=blade?Math.max(2,Math.ceil(1.5+span)):8
  const end=blade?156:w-8
  for(let i=4*(row*w+start);i<4*(row*w+end);i+=4){
   if(rgba[i+3]<92)continue
   const r=rgba[i]/255
   const u=Math.max(0,Math.min(1,(r-.226)/.164))
   const weight=u*u*(3-2*u)
   const energy=weight*(r*1.38+.39)**2
   area+=weight
   m0+=energy;m1+=energy*t;m2+=energy*t*t
  }
 }
 return {area,m0,m1,m2}
}

// Integrate in the linear-light convention of materiallicht. The tile
// rectangle includes padding and is vertically compressed to fit a single
// triangle. Undo both the compression and the painting scale when weighting
// individual blades by their physical surface area.
export function matchPigments(source,reference,count=reference.defaults[2],size=bladeScale[2]){
 const layers=Array.from({length:5},(_,l)=>parts(source.netze.find(g=>g.m==='spray'&&g.l===l)).cards)
 const first=layers[0]
 // Avoid introducing a color jump on older models whose grid order or
 // population changes between levels. They have no persistent shoot IDs.
 if(layers.some(cards=>cards.length!==first.length||cards.some((c,j)=>c.k!==first[j].k)))return source
 const ctx=reference.sheet.c.getContext('2d')
 const tiles=new Map()
 const goals=Array.from({length:reference.audit.groups},()=>[0,0,0,0])
 for(let j=0;j<count;j++){
  const {f,frame,extent,i}=reference.ranked[j]
  let tile=tiles.get(f)
  if(!tile){
   tile=pigment(ctx,f.u,f.v,160,128,f)
   tiles.set(f,tile)
  }
  const area=(size*extent/f.s)**2/f.sy,goal=goals[i]
  goal[3]+=tile.area*area
  for(let d=0;d<3;d++)goal[d]+=tile.m0*area*Math.min(1,frame.p[6+d])**2
 }
 const sprays=[0,1,2].map(k=>pigment(ctx,768*(k%2),768*(k>>1),768,768))
 const gain=first.map(({A,base,n,k},i)=>{
  const goal=goals[i],tile=sprays[k]
  if(!goal[3]||!tile.area)return null
  return [0,1,2].map(d=>{
   const root=A[base*29+6+d],slope=A[(base+n-1)*29+6+d]-root
   const old=(root*root*tile.m0+2*root*slope*tile.m1+slope*slope*tile.m2)/tile.area
   return old>0?Math.sqrt(goal[d]/(goal[3]*old)):1
  })
 })
 // Fitted crowns share persistent shoot IDs. A single scale for both
 // color endpoints keeps the morph continuous under mesh reduction.
 const netze=source.netze.map(g=>{
  if(g.m!=='spray')return g
  const cards=layers[g.l],A=g.A.slice()
  for(const [j,c] of cards.entries()){
   if(!gain[j])continue
   for(let p=c.base*29;p<(c.base+c.n)*29;p+=29)for(let d=0;d<3;d++){
    A[p+6+d]*=gain[j][d]
    A[p+23+d]*=gain[j][d]
   }
  }
  return {...g,A}
 })
 return {...source,netze}
}
