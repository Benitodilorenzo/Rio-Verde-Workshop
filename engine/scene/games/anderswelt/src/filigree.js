import {sapPulse} from '../adapters/render/barkPulse.js'
import { shoreRows } from './tidalwood.js'
import { storeBounce } from './resonance.js'
import * as T from 'three/webgpu'
import {vec3,vec2,float,attribute,positionLocal as here,cameraPosition as eye,uv,normalize,cross,exp,abs,
        mix,length,smoothstep as s,pow,cos,sin,fract,fwidth,max,min} from 'three/tsl'
import {axis,mid,off} from './mesh.js'
import {dice,tau,smooth,clamp} from './terrain.ts'
import {vsub,relief} from './crevice.js'

const {PI, sin:sn, cos:cs, hypot,ceil,round,max:hi,min:lo}=Math

// Faint photons follow the cambium in world space. A transported surface
// trace is expanded perpendicular to the view, even for the separate eye
// below the lake. Only a narrow glow skirt is expanded. The depth test stays
// on, so leaves, ridge flanks and the water itself can conceal the light.
export function filamentMaterial(U){
  const mat=new T.NodeMaterial()
  mat.name='Leitbündel'
  mat.transparent=true
  mat.depthWrite=false
  mat.side=T.DoubleSide
  mat.forceSinglePass=true
  mat.blending=T.AdditiveBlending
  mat.toneMapped=false
  const trail=attribute('trail','vec3')
  const prop=attribute('strandInfo','vec4')

  const phase=prop.x, green=prop.y, amplitude=prop.z
  const royal=max(prop.w,0), echo=max(prop.w.negate(),0)
  const rel=eye.sub(here)
  const d=length(rel)
  const v=normalize(rel)
  const side=normalize(cross(trail,v).add(.000001))
  const span=royal.mul(.019).add(.0127).add(d.mul(.0097))
  const st=uv()
  // Compensate for the ridge relief between the near and far rings.
  const zMove=d.mul(.00214).add(.0065).min(.176)
  mat.positionNode=here.add(side.mul(st.x).mul(span)).add(v.mul(zMove))
  const y=st.y
  const clock=U.t.mul(U.pulse)
  const one=a=>float(1).sub(a)
  // Preserve the measured lines in the wood. Each separate route carries
  // a soft, intermittent packet in metres of cambium, from root to tip.
  const scale=royal.mul(2.632).add(1).add(echo.mul(.52))
  const travel=clock.mul(.956).add(sin(clock.mul(.61).sub(phase)).mul(.266))
  const cadence=sin(phase.mul(13.71)).mul(1.813).add(11.84)
  const elapsed=y.div(scale).sub(travel).div(cadence).add(phase.mul(.159155))
  const lead=fract(elapsed.add(.5)).sub(.5).mul(cadence).mul(scale)
  const beatShape=cos(clock.mul(.349).sub(phase.mul(2.137))).mul(.38).add(.62)
  const width=span.mul(.114).add(scale.mul(.014))
  const radial=st.x.mul(span).div(width)
  const travelWidth=width.mul(1.103).add(.011)
  const ds=lead.div(travelWidth)
  const rr=ds.mul(ds).add(radial.mul(radial))
  const spark=exp(rr.negate()).mul(2.49).add(exp(rr.mul(-.138)).mul(.376))
    .mul(beatShape).mul(U.pulse).mul(one(echo.mul(.714)))
  const tail=lead.div(scale).mul(mix(float(2.417),float(9.12),s(-.225,.148,lead)))
  const advancing=exp(tail.mul(tail).negate()).mul(beatShape)
  const flow=y.mul(.832).add(phase).sub(clock.mul(.867)).add(sin(clock.mul(.227).sub(phase)).mul(.48))
  const rise=cos(flow).mul(.5).add(.5)
  const gate=sin(phase.mul(2.642).add(y.mul(.237)).add(clock.mul(.421))
    .add(sin(clock.mul(.101).add(phase)).mul(.619))).mul(.5).add(.5)
  const crest=rise.mul(rise).mul(gate.mul(.528).add(.471))
  const opening=s(.178,.648,gate.mul(.558).add(rise.mul(.424)).add(advancing.mul(.399)))
  const wake=gate.mul(.327).add(crest.mul(.633)).add(advancing.mul(.203))
  const hot=crest.mul(crest).mul(.57).add(gate.mul(.209))
  const grain=sin(y.mul(4.21).add(phase)).mul(.236).add(sin(y.mul(8.371).sub(phase.mul(2.184))).mul(.114))
    .add(sin(y.mul(34.77).add(phase.mul(5.194))).mul(.097)).mul(one(s(2,22,d)))
  const x=abs(st.x.add(grain.mul(.117)))
  // Approximate the integral of a hairline over the footprint of a pixel
  // with a widened area-preserving kernel. A surrounding skirt decays
  // to zero at the ribbon edge and keeps the warm fringe in the mirror.
  const radius=float(.0226).add(royal.mul(.014)).add(wake.mul(.027))
    .mul(one(echo.mul(.265))).mul(grain.mul(.42).add(1))
  const df=fwidth(st.x).clamp(.006,.68)
  const sigma=radius.mul(radius).add(df.mul(df).mul(.162)).sqrt()
  const dx=x.div(sigma)
  const core=exp(dx.mul(dx).negate()).mul(radius.div(sigma))
  const close=s(.04,1.7,d)
  const skirt=exp(x.mul(-5.63)).mul(one(s(.47,.992,x)))
  const heat=hot.mul(hot).mul(.896).add(.072)
  const hue=mix(vec3(1,.316,.028),vec3(.071,.593,.416),green)
  const incandescent=mix(hue,mix(vec3(1,.716,.274),vec3(.471,1,.777),green),heat)
  const strength=wake.mul(.626).add(.163).add(hot.mul(hot).mul(.684)).add(advancing.mul(.682))
  const line=core.mul(strength).mul(1.29).add(skirt.mul(wake.mul(.179).add(.047)))
    .add(exp(x.mul(-3.61)).mul(one(s(.389,1,x))).mul(royal).mul(.036))
  const gain=U.energy.mul(.399).add(U.energy.mul(U.energy).mul(.65)).mul(U.breath).add(U.vision.mul(.817))
  const distance=mix(mix(one(s(8.9,53,d)),float(1),royal),s(5.4,23,d).mul(one(s(U.treeRange.sub(24),U.treeRange.sub(7),d))),echo)
    .mul(one(s(89,151,d)))
  const density=distance.mul(amplitude).mul(gain).mul(close.mul(.421).add(.509))
  const embers=mix(vec3(1,.686,.227),vec3(.39,.998,.742),green)
  const sustain=opening.mul(.656).add(.291).add(echo.mul(.313))
  const colour=incandescent.mul(line).mul(sustain).add(embers.mul(spark).mul(.912))
  mat.colorNode=colour.mul(density).mul(0.21).mul(sapPulse(U,phase.add(y.mul(.535))))
  mat.opacityNode=float(1)
  return mat
}

// Relax only the shortest bends of a measured surface path. Short offsets
// stay within its visible diameter. Endpoint and saddle positions are pinned.
function fair(path,width) {
  if(path.length<7)return path
  let cur=path
  for(let it=0;it<3;it++) {
    const q=[cur[0]]
    for(let i=1;i<cur.length-1;i++){
      const a=cur[i-1],p=cur[i],b=cur[i+1]
      const left=hypot(...vsub(a,p)),right=hypot(...vsub(b,p))
      const target=mid(a,b,left/(left+right||1))
      const point=mid(p,target,.568)
      const deviation=hypot(...vsub(point,path[i]))
      const m=deviation>width?mid(path[i],point,width/deviation):point
      if(p.length>3)m[3]=p[3]
      q.push(m)
    }
    q.push(cur.at(-1))
    cur=q
  }
  return cur
}

export function loom(){
  const p=[],t=[],u=[],info=[],tri=[]
  function trace(path,phase,hue,strength,royal=0,origin=0,fade=true,end=.823) {
    if(royal>=0)path=fair(path,royal?.027:.008)
    let len=origin
    const n=path.length-1
    for(let i=0;i<=n;i++){
      const before=path[hi(0,i-1)], pt=path[i], aft=path[lo(i+1,n)]
      if(i)len+=hypot(...vsub(pt,before))
      const dir=axis(vsub(aft,before))
      const f=i/n, fadeOut=(1-smooth(end,1,f))*(fade?smooth(0,.114,f):1)
        *(pt[3]??1)
      const power=strength*fadeOut
      const k=p.length/3
      p.push(pt[0],pt[1],pt[2],pt[0],pt[1],pt[2])
      t.push(...dir,...dir)
      u.push(-1,len,1,len)
      info.push(phase,hue,power,royal, phase,hue,power,royal)
      if(i<n)tri.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    return len
  }
  function finish(material){
    if(!tri.length)return null
    const g=new T.BufferGeometry()
    for(const [key,data,width] of [['position',p,3],['trail',t,3],['uv',u,2],['strandInfo',info,4]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,width))
    g.setIndex(tri)
    g.computeBoundingSphere()
    g.boundingSphere.radius+=1
    const mesh=new T.Mesh(g,material)
    mesh.userData.surface='current'
    mesh.name='Saftstrom'
    mesh.renderOrder=2
    return mesh
  }
  return {trace,finish}
}

// One vascular route per buttress. Lateral fibres open, sometimes
// disappear into the wood, then rejoin. Parameterise the upper half in
// metres, so the slow bends survive changes of vertex density.
const turn=(a,n)=>a-n*round(a/n)
const range=(count,f)=>Array.from({length:count+1},(_,i)=>f(i/count,i))
function trunk(g,part,rand,draw,royal) {
  const [,first,rows,n,r,,sides]=part
  const at=relief(g,first,n,rows+1)
  const count=n/sides
  const foot=g.ancient?51:royal?shoreRows:19
  const height=range(rows,(_,i)=>at(i,0)[1])
  const last=height[rows]
  const base=height[foot]
  const toRow=y=>{
    let j=rows
    while(j>foot&&height[j-1]>y)j--
    return j===foot?foot:j-1+clamp((y-height[j-1])/(height[j]-height[j-1]))
  }
  const rise=row=>{
    const i=lo(rows-1,Math.floor(row))
    return (height[i]+(height[i+1]-height[i])*(row-i)-base)/(last-base)
  }
  const ducts=[]
  for(let k=0;k<count;k++){
    const a=rand()-.5,phase=tau*rand(), wind=rand()*.831-.407
    const col=row=>{
      const f=clamp((row-1)/(foot-1)), u=rise(row)
      const twist=f+.41*u
      const toe=.021*a+.038*sn(4.41*f+phase)+.016*sn(10.7*f-phase*.56)
      const chisel=.008*sn(twist*21.7+phase+u*31)+.0061*cs(38.51*twist-phase*1.6)
      const spiral=.407*sn(u*6.53+phase)+.162*sn(13.53*u-phase*.662)+.051*sn(u*26.3+phase*1.37)
      let coord=(k+toe+chisel+smooth(.386,1,f)*(.081*sn(6.4*f+phase)+spiral+u*wind))*sides
      // Steer wrapping fibres over the intact sides of the water oak.
      // Two others below actually cross the saddles onto the branch mesh.
      if(g.splices){
        if(k===6){
          const h=u*(last-base)+base
          const wave=139.61+10.7*sn(h*1.143-.681)+3.51*sn(h*2.13-.18)+.961*cs(h*3.392-.917)
          const t=smooth(.07,.85,f)
          coord=coord*(1-t)+wave*t
        }
        if(k===0)coord-=sn((base+u*(last-base))*1.61+.19)*5.73*smooth(.21,.83,f)
        if(k===3) coord=lo(coord,74+.87*sn(6.2*u+.762))
        if(k===4) coord=lo(coord,76.4+sn(26.2*u+1.21))
      }
      return coord
    }
    const hue=royal?.023*rand():(k+(g.ancient?.seed||0))%3===0&&k!==6?.83+.143*rand():.041*rand()
    // The trunk contact passes into the collar here rather than carrying
    // on straight across an empty cell.
    if(g.splices&&k===5)continue
    const strength=royal?(k%3===0?1.13:.808):(g.splices&&k===6?1.04:.487+.366*rand())
    const row=u=>u<.392?1+(foot-1)*u/.392:toRow(base+(last-base)*(u-.392)/.608)
    const fibre=(u,shift=0)=>{
      const i=row(u)
      return at(i,col(i)+shift*sides,.005)
    }
    const line=range(royal?165:189,u=>fibre(u))
    draw(line,phase,hue,strength,royal,0,true,.64)
    const arc=[0]
    for(let i=1;i<line.length;i++)arc.push(arc[i-1]+hypot(...vsub(line[i],line[i-1])))
    const address=(value)=>{
      const x=clamp(value)*(line.length-1)
      const i=lo(arc.length-2,Math.floor(x))
      return arc[i]+(arc[i+1]-arc[i])*(x-i)
    }
    ducts.push({col,phase,hue,line,address})
    const countSide=royal?2:4
    for(let j=0;j<countSide;j++){
      const start=rand()*.591, reach=.144+rand()*.251
      const sign=rand()<.5?1:-1, arc=sign*(.106+.14*rand())
      if(g.splices&&(k===4||k===6)&&sign*(k-5)<0)continue
      const trace=range(39,u=>{
        const f=start+reach*u
        const a=sn(PI*u)*arc*(.731+.231*sn(5.94*u+phase)+.095*sn(14.31*u))
        return fibre(f,a)
      })
      draw(trace,phase+.024*j,hue,strength*(royal?.218:.228)*(.678+.521*rand()),royal,address(start))
    }
  }
  // Locate the closest point on the support in intrinsic coordinates.
  // This gives a route back down to the real mother vein of each limb.
  const join=(point)=>{
    const row=point[1]>base?toRow(point[1]):1+(foot-1)*Math.sqrt(clamp((point[1]-height[1])/(base-height[1])))
    let col=0,error=1e6
    for(let k=0;k<n;k++){
      const p=at(row,k)
      const d=hypot(...vsub(point,p))
      if(d<error){col=k;error=d}
    }
    const parent=ducts.reduce((a,b)=>Math.abs(turn(col-a.col(row),n))<Math.abs(turn(col-b.col(row),n))?a:b)
    const delta=turn(col-parent.col(row),n)
    const begin=point[1]-lo(6.17,r*(1.369+.93*Math.abs(delta)/sides))
    const from=begin>=base?toRow(begin):1+(foot-1)*Math.sqrt(clamp((begin-height[1])/(base-height[1])))
    const route=range(15,u=>{
      const i=from+(row-from)*u
      return at(i,parent.col(i)+delta*u*u*(1.46-.46*u),.005)
    })
    const origin=parent.address(from<=foot?(from-1)/(foot-1)*.392:.392+rise(from)*.608)
    return {...parent,origin,route}
  }
  for(const [index,arm] of (g.splices||[]).entries()){
    const {firstFree,sides:m,steps,bottom,boundary,right}=arm
    const skin=relief(g,firstFree,m,steps)
    for(let j=0;j<3;j++){
      // Run directly through the vertex common to the two surfaces.
      const vertex=round(m*[.363,.733,.343][j])
      const id=boundary[vertex]-first
      const contact=id%(n+1),top=(id-contact)/(n+1)
      const from=index?22:1, hand=contact>97?1:-1
      const origin=(index?hand>0?123:74:hand>0?116:92)
      const bed=range(index?63:67,u=>{
        const i=from+(top-from)*u
        const end=smooth(index?.564:.281,1,u)
        let col=origin+(contact-origin)*end+sn(u*PI)*((index?3.86:2.29)*sn(u*5.24+j+.41)+.739*cs(u*12.22-j))
        if(index&&i<35)col=hand>0?hi(119,col):lo(77,col)
        if(i>bottom&&i<top)col=hand>0?hi(col,right):lo(col,arm.left)
        return at(i,col,.003)
      })
      const path=range(91,t=>skin(t*(steps-1),
        vertex+m*smooth(0,.285,t)*(.043*sn(t*8.43+j)-.109+.021*sn(13.42*t-index)), -.004))
      const hue=j===2?.88:.015
      const strength=j===0?.886:j===1?.428:.083
      draw(bed.concat(path),index*2.31+j*3.6,hue,strength,0,0,true,.784)
    }
  }
  return join
}

function stems(wood,part,rand,draw,royal,join){
  const [,first,rows,n,size]=part
  const at=relief(wood,first,n,rows+1)
  const steps=hi(23,rows*2)
  const count=join?2:1
  for(let j=0;j<count;j++){
    const phase=rand()*tau
    const rotation=.078*sn(phase)+.061
    const sign=(at(rows*.53,n*.25)[2]>at(rows*.53,n*.75)[2]?1:-1)*(j?-1:1)
    const bearing=sign*(join?.25:.228)
    const coord=f=>bearing+rotation*f+.067*sn(f*7.14+phase)+.022*sn(f*18.1+phase)
    const path=range(steps,f=>{
      const p=at(rows*f,n*coord(f),-.003)
      p[3]=(.827+.173*cs(f*2.97))*(join?smooth(.016,.163,f)*.198+.802:1)
      return p
    })
    const parent=join?.(path[0])
    const warm=royal?.017:parent?.hue??(rand()<.24?.874:.024)
    const strength=join?(j?.361:.826)*(royal?1.23:.927)*(.883+rand()*.218):
      (royal?.318:.293)*lo(1,.396+size*.99)
    draw(parent?parent.route.concat(path):path,parent?.phase??phase,warm,strength,royal,parent?.origin??2.96,true,.709)
  }
}

export function channels(batch, root, material, seed, royal=0,startIndex=0,limbIndex=0){
  const rand=dice(seed+10303), {trace,finish}=loom()
  const b=batch.get('bole')
  let join
  for(const piece of b.pieces.slice(startIndex))
    if(piece[5]==='ring'&&piece[6]) join=trunk(b,piece,rand,trace,royal)
  const g=batch.get('bark')
  for(const piece of g.pieces.slice(limbIndex)){
    const [,first,rows,n,size,type]=piece
    if(type==='branch'&&size>=(royal?.221:.163)&&rows>6) stems(g,piece,rand,trace,royal)
  }
  if(batch.a.collar)for(const piece of batch.a.collar.pieces)
    stems(batch.a.collar,piece,rand,trace,royal,seed===883?null:join)
  for(const {path,phase,hue,strength} of b.tributaries||[])
    trace(path,phase,hue,strength,royal)
  const mesh=finish(material)
  if(mesh){storeBounce(mesh); root.add(mesh)}
  return mesh
}
