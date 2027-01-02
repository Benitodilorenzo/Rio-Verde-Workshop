import {shootMesh,refinePrimaries} from './twigs.mjs'
import {HYBRID_START} from './levels.mjs'
import {at,parts,hash} from './substrate.mjs'
import {suchbaum} from '../generator/distance.mjs'
const {min,max,sin,cos,hypot,floor,PI}=Math
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const sub=(a,b)=>add(a,b,-1),len=a=>hypot(a[0],a[1],a[2])
const unit=a=>{const s=1/(len(a)||1);return [a[0]*s,a[1]*s,a[2]*s]}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const lerp=(a,b,t)=>add(a,sub(b,a),t)
const up=[0,1,0],sample=(c,x,t)=>at(c,768*(.5+.49*x),768*(.99-.98*t),[])
// Growth envelopes for the forms in the workshop. Lengths are model metres,
// angles radians. Compound leaves have one shared petiole and a single node.
const growth=(angle,lo,hi,pitch,tip,roll,slender,shoots,droop=0,opposite=false)=>
 ({angle,length:[lo,hi],pitch,tip,roll,slender,shoots,droop,opposite})
export const species={
 ei:growth(2.40,.065,.201,.18,.17,.42,1,8),
 hand:growth(2.41,.148,.395,.27,.39,.39,1.08,6),
 elliptisch:growth(2.42,.09,.26,.22,.21,.38,1.05,7),
 herzoval:growth(2.35,.105,.254,.19,.16,.41,1.01,8),
 doppelt:growth(2.38,.12,.362,.31,.31,.27,1.14,6),
 zwilling:growth(2.44,.086,.238,.16,.25,.38,1.08,7),
 sieben:growth(2.38,.111,.319,.34,.33,.31,1.12,6),
 gezahnt:growth(2.43,.054,.152,.19,.19,.39,.92,9),
 paarig:growth(2.41,.067,.244,.24,.31,.23,1.08,6),
 weidenblatt:growth(2.36,.033,.116,.46,.12,.52,1.19,9,.61),
 drei:growth(2.40,.104,.346,.41,.42,.29,1.05,6,.16),
 gegen:growth(PI/2,.076,.209,.23,.22,.27,.98,8,0,true),
 versetzt:growth(2.39,.14,.338,.29,.26,.29,1.11,6),
 rau:growth(2.42,.101,.24,.25,.18,.50,1,7),
 schraeg:growth(2.37,.166,.414,.32,.28,.26,1.12,6),
 herzzahn:growth(2.41,.091,.245,.21,.23,.32,1.11,7),
 traeufel:growth(PI,.055,.207,.28,.27,.37,1.16,6,.43),
 gross:growth(2.4,.109,.331,.17,.25,.35,1.09,7),
 schmal:growth(2.43,.081,.235,.35,.15,.57,1.08,9,.36),
 fieder:growth(2.38,.113,.356,.28,.29,.29,1.08,6),
 leder:{angle:2.43,length:[.075,.194],pitch:.21,tip:.12,roll:.46,slender:.91,shoots:8},
 queradern:{angle:2.37,length:[.17,.363],pitch:.29,tip:.21,roll:.34,slender:1.04,shoots:7}
}
// An occupancy grid around neighbouring sprays approximates incident skylight.
// Keep it separate from the seed sequence generating trunk and branches.
function exposure(centers){
 const cell=p=>floor(p[0]*1.4)+floor(p[2]*1.4)*128+floor(p[1]*1.4)*16384
 const density=new Map()
 for(const p of centers)density.set(cell(p),(density.get(cell(p))||0)+1)
 return p=>{
  let w=0,light=[0,.55,0]
  for(let k=0;k<8;k++){
   const a=k*PI/4,d=[cos(a),.8,sin(a)]
   let shade=0
   for(const r of [.55,1.15,1.8])shade+=(density.get(cell(add(p,d,r)))||0)/r
   const f=1/(1+shade)
   light=add(light,d,f);w+=f
  }
  return {dir:unit(light),value:w/8}
 }
}
function basis(axis,v){
 let q=cross(axis,v)
 if(len(q)<.001)q=cross(axis,Math.abs(axis[1])<.95?up:[1,0,0])
 return unit(q)
}
// All geometry levels use the same nodes. Keep leaf insertions and lateral
// junctions on the actual chord, including after a change of leaf density.
function nodePoint(branch,t){
 const {a,b,bend}=branch
 if(!bend)return lerp(a,b,t)
 return t<.49?lerp(a,bend,t/.49):lerp(bend,b,(t-.49)/.51)
}
// Build a spatial scaffold. Leaf tiles supply only the blade appearance.
// No painted twig coordinates or random calls from the parent generator are used.
export function shoots(base,sprays,sheet,hybrid,onlyClusters=false){
 const profile=species[base.plan.blaetter.form]
 if(!profile)throw Error('Missing shoot profile')
 const layers=sprays.map(parts),cards=layers[0].cards
 const sky=exposure(cards.map(c=>sample(c,0,.52)))
 const wood=[],ranked=[],sites=new Set(),crowding=new Map()
 const audit={groups:cards.length,leaves:0,tipHalf:0,minNodeGap:Infinity,segments:0,axisError:0,footError:[],maxLength:0,minLength:Infinity,adjusted:0}
 const cell=(p,s)=>floor(p[0]/s)+floor(p[2]/s)*2048+floor(p[1]/s)*4194304
 const box=profile.length[0]*.78
 const last=hybrid?HYBRID_START-1:4
 const surfaces=Array.from({length:onlyClusters?1:last+1},(_,l)=>suchbaum(base.netze.filter(g=>g.l===l&&(g.m==='bole'||g.m==='bark'))))
 // Legacy trees can lose complete sprays in coarse meshes. Never substitute
 // another spray by array index. Project the same attachment onto each LOD.
 const matching=layers.map(layer=>layer.cards.length===cards.length&&layer.cards.every((c,j)=>c.k===cards[j].k))
 const factor=min(1,base.plan.stamm.massstab??1),droop=profile.droop??0
 audit.reseated=0
 const seed=base.plan.blaetter.saat
 for(const [i,c] of cards.entries()){
  let counter=0
  const rnd=()=>hash(seed+Math.imul(i,21121)+counter++)
  const roots=surfaces.map((surface,l)=>{
   const pos=sample(matching[l]?layers[l].cards[i]:c,0,0).slice(0,3)
   if(Math.abs(surface(pos))<1e-5)return pos
   audit.reseated++
   return surface.punkt()
  })
  // Keep the original shoot envelope when distant branches have been
  // removed from the reference tree. Only its basal link follows the wood.
  const root=matching.every(Boolean)?roots[0]:sample(c,0,0).slice(0,3)
  const guide=sample(c,0,1),span=len(sub(guide,root))
  const side=unit(sub(sample(c,1,.54),sample(c,-1,.54)))
  const forward=unit(sub(guide,root)),normal=basis(forward,side)
  if(normal[1]<0)for(let k=0;k<3;k++)normal[k]*=-1
  const light=sky(sample(c,0,.54))
  const joint=add(add(lerp(root,guide,.165+.085*rnd()),side,span*(rnd()-.5)*.084),normal,span*(.018+rnd()*.029))
  const tip=add(add(lerp(root,guide,.83+.065*rnd()),light.dir,.033*span),side,span*(rnd()-.5)*.127)
  const radius=min(.014*factor,max(.005*factor,span*.0061))
  // Continue the inclination of the collar into the sunward turn. The
  // deflection is a fraction of the length and uses no extra random draw.
  const run=len(sub(tip,joint))
  const bend=add(add(lerp(joint,tip,.49),normal,run*(.012+.022*hash(seed+i*47))),side,run*.028*(hash(i*19+seed)-.5))
  const main={a:joint,b:tip,bend,r:radius*.78,side,id:i}
  const bark=surfaces[0].bark()
  wood.push({id:i,bark,roots,side,points:[root,joint,bend,tip],radii:[radius,main.r,radius*.525,0]})
  const stems=[],pool=sheet.leaves[c.k],num=profile.shoots+floor(3*rnd())-1
  const mirror=rnd()<.5?1:-1,phase=(rnd()-.5)*1.1
  const width=len(sub(sample(c,1,.5),sample(c,-1,.5)))
  for(let j=0;j<num;j++){
   const t=(.15+j+rnd()*.57)/num,sign=(j%2?-1:1)*mirror
   const a=nodePoint(main,t)
   const theta=phase+.45*sin(i+j*2.39)+(rnd()-.5)*.51
   const radial=add(add([0,0,0],side,cos(theta)*sign),normal,sin(theta)*sign)
   const d=unit(add(add(add(radial,forward,.31+.52*t+.3*rnd()),light.dir,.14+.14*light.value),up,-.16*rnd()-.57*droop))
   const length=width*(.297+.175*sin(PI*t))*(.82+.24*rnd())*(1-.28*t)
   const neck=t<.49?.78-.255*t/.49:.525*(1-t)/.51
   const shoot={a,b:add(a,d,length),r:radius*min(.45-.18*t,.76*neck),side:unit(cross(normal,d)),id:i}
   // Preserve the established flexion points. Allocate the remaining
   // curvature budget to the longest still-straight laterals below.
   shoot.flex=length>.51&&hash(seed+i*349+j)<.48
   shoot.mid=add(add(lerp(a,shoot.b,.49),normal,length*(.048+.036*hash(i*79+seed+j))),side,sign*.028*length)
   shoot.length=length
   stems.push(shoot)
  }
  // Tapering each terminal ring into one shared point frees three faces.
  // Spend six on the extra main bend and six per additional lateral bend.
  const bends=floor((stems.length-1)/2)
  const extra=stems.filter(s=>!s.flex&&s.length>.565*factor).sort((a,b)=>b.length-a.length).slice(0,bends)
  for(const s of stems){
   if(s.flex||extra.includes(s))s.bend=s.mid
   wood.push({id:i,bark,side:s.side,points:s.bend?[s.a,s.bend,s.b]:[s.a,s.b],
    radii:s.bend?[s.r,.61*s.r,0]:[s.r,0]})
  }
  stems.push(main)
  const offset=floor(rnd()*pool.length)
  let ordinal=0
  for(const [s,stem] of stems.entries()){
   const run=len(sub(stem.b,stem.a))
   const total=floor((s+1)*pool.length/stems.length)-floor(s*pool.length/stems.length)
   const turn=(rnd()<.5?-1:1)*profile.angle,initial=rnd()*2*PI
   let prior=0
   const distal=stem===main?.69:profile.tip+.06*rnd()
   let pair
   for(let j=0;j<total;j++,ordinal++){
    const f=pool[(offset+ordinal)%pool.length]
    const fraction=(j+.37+.36*rnd())/total
    // Shorter internodes towards the developing tip, one petiole per node.
    let t=distal+(1-distal)*(1-(1-fraction)**1.21)
    if(profile.opposite){
     // Decussate pairs use the two sides of one short node, with a quarter
     // turn to the next pair and a millimetric axial offset at the collar.
     if(!(j%2))pair=t
     else t=pair+min(.002/run,(t-pair)*.32)
    }
    const from=stem.bend&&t>=.49?stem.bend:stem.a,to=stem.bend&&t<.49?stem.bend:stem.b
    const axis=unit(sub(to,from)),tangent=basis(axis,normal),across=unit(cross(axis,tangent))
    const p=nodePoint(stem,t)
    if(t<=prior)throw Error('Invalid internode')
    audit.minNodeGap=min(audit.minNodeGap,(t-prior)*run);prior=t
    const key=p.map(x=>Math.fround(x)).join(',')
    if(sites.has(key))throw Error('Coincident petioles')
    sites.add(key);audit.leaves++;if(t>=.5)audit.tipHalf++
    audit.axisError=max(audit.axisError,len(cross(sub(p,from),axis)))
    const young=Math.max(0,(t-.8)/.2),vigor=.89+.15*light.value+.12*rnd()-.21*young
    const L=max(profile.length[0],min(profile.length[1],span*f.L/768*vigor*profile.slender))
    audit.maxLength=max(audit.maxLength,L);audit.minLength=min(audit.minLength,L)
    const angle=profile.opposite?initial+floor(j/2)*turn+(j%2)*PI+(rnd()-.5)*.052:initial+j*turn+(rnd()-.5)*.28
    const pitch=profile.pitch+.42*t+.38*rnd()
    const gravity=.04+.21*(1-t)+.18*rnd()+droop*(.61+.56*young)
    let best=Infinity,dir,place
    // Prefer open space without breaking the alternate sequence.
    for(const delta of profile.opposite?[0,.063,-.063]:[0,.28,-.28,.49,-.49]){
     const a=angle+delta
     const radial=add(add([0,0,0],tangent,cos(a)),across,sin(a))
     const d=unit(add(add(add(radial,axis,pitch),light.dir,.33+.17*light.value),up,-gravity))
     const k=cell(add(p,d,.63*L),box),score=(crowding.get(k)||0)+.41*Math.abs(delta)
     if(score<best){dir=d;place=k;best=score}
     if(score===0)break
    }
    if(best>0&&best<1)audit.adjusted++
    crowding.set(place,(crowding.get(place)||0)+1)
    const right=basis(dir,light.dir),lift=unit(cross(right,dir)),roll=(rnd()-.5)*profile.roll*2
    const sideways=unit(add(right,lift,roll)),n=unit(cross(sideways,dir))
    const sampleColor=sample(c,0,.24+.72*t)
    const tone=.886+.148*light.value+.085*rnd()
    for(let d=0;d<3;d++){
     sampleColor[d]=p[d];sampleColor[d+3]=n[d]
     sampleColor[d+6]*=tone*(1+young*[.19,.075,-.12][d])
    }
    const extent=L/f.L
    const frame={p:sampleColor,n,u:dir.map(v=>v*extent),v:sideways.map(v=>v*extent)}
    // A nested sequence retains a distal leaf on every shoot first.
    const priority=j===total-1?rnd():1+((j*.61803398875+s*.371+i*.833)%1)*11
    ranked.push({i,j:ordinal,frame,extent,f,priority,detail:0,score:L*(.93+.14*rnd())})
   }
  }
 }
 audit.additional=layers[0].etc.reduce((sum,c)=>sum+(c.end-c.i)/3,0)
 // Reserve every blade before spending any optional wood budget.
 const fixed=base.netze.reduce((n,g)=>n+(g.l===0&&g.m!=='spray'?g.t:0),audit.additional)
 const segments=()=>wood.reduce((sum,s)=>sum+s.points.length-1,0)
 const basic=6*segments()-3*wood.length
 audit.rounding=onlyClusters?0:refinePrimaries(wood,300000-fixed-ranked.length-basic)
 audit.segments=segments()
 audit.twigFaces=6*audit.segments-3*wood.length+audit.rounding
 for(let l=0;l<surfaces.length;l++){
  const surface=surfaces[l]
  let miss=0
  for(const s of wood)if(s.roots)miss=max(miss,Math.abs(surface(s.roots[l])))
  audit.footError.push(miss)
  if(miss>.002)throw Error('Disconnected branch base '+miss)
 }
 ranked.sort((a,b)=>a.priority-b.priority)
 return {ranked,audit,maps:onlyClusters?null:sprays.map((g,l)=>l>last?g:shootMesh(g,wood,l,last))}
}
