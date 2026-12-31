// One-way transport on welded material-space routes, evaluated in the
// existing tree worker. No camera dependence, mesh edits or per-frame loops.
import {routeArms} from './armLight.js'
import {add,diff,S,seedRand} from '../forest/trees/surface.js'
const tau=2*Math.PI
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const wrap=(d,n)=>d-n*Math.round(d/n)
export const FLOW_PERIOD=4.6
export const FLOW_FLOOR=.23
const address=p=>p?.mat?.length===2
function rescale(path){
 const arc=[0]
 for(let j=1;j<path.length;j++)arc.push(arc[j-1]+dist(path[j],path[j-1]))
 return arc
}
// Join the many secondary, initially open ascents to actual retained
// vascular traces. Use the same triangle and seam parameterization as W14.
// End before the first socket where possible. Do not span gaps with chords.
function splice(net,source,start,to,at){
 const t=source[start],tip=to[at],a=t.mat,b=tip.mat
 if(!a||!b||b[0]<=a[0])return
 const {skin,origin}=net
 const dx=wrap(b[1]-a[1],skin.n),dy=b[0]-a[0]
 const path=source.slice(0,start+1)
 const count=Math.max(7,Math.ceil(dy*3.3),Math.ceil(Math.abs(dx)*.96),Math.ceil(dist(t,tip)*8))
 const map=(v,k)=>{
  const m=skin.anchor(v,k,true)
  if(m.missing)return null
  const p=diff(m.p,origin)
  const sign=p[0]*m.N[0]+p[2]*m.N[2]<0?-1:1
  const q=add(p,m.N,sign*.007)
  q.mat=[v,k]
  return q
 }
 // Continue the chart's relief for the first few samples. Match the exact
 // vertex of the receiving channel, including any previous surface lift.
 const begin=map(...a),end=map(...b)
 if(!begin||!end)return
 const d0=diff(t,begin),d1=diff(tip,end)
 const heading=(line,i)=>{
  const p=line[i-2]?.mat,q=line[i+2]?.mat
  if(!p||!q||q[0]===p[0])return 0
  const limit=Math.min(Math.abs(dx)*.55+1,skin.n*.019)
  return Math.max(-limit,Math.min(limit,wrap(q[1]-p[1],skin.n)*dy/(q[0]-p[0])))
 }
 const u0=heading(source,start),u1=heading(to,at)
 function sample(u){
  const x=a[1]+dx*S(0,1,u)+u*(1-u)*((1-u)*u0-u*u1)
  const p=map(a[0]+dy*u,x)
  if(!p)return
  const L=1-S(0,.27,u),R=S(.76,1,u)
  for(let k=0;k<3;k++)p[k]+=d0[k]*L+d1[k]*R
  return p
 }
 // Knotted buttresses can stretch one chart row over several metres.
 // Refine just the long steps, on the actual skin, including both ends.
 function step(left,right,p,depth){
  if(dist(path.at(-1),p)>.192){
   if(depth===7)return false
   const middle=(left+right)*.5,mid=sample(middle)
   return !!mid&&step(left,middle,mid,depth+1)&&step(middle,right,p,depth+1)
  }
  path.push(p)
  return true
 }
 for(let i=1;i<=count;i++){
  const p=i===count?tip:sample(i/count)
  if(!p||!step((i-1)/count,i/count,p,0))return
 }
 return path
}
function donors(net,keep){
 const {paths}=net,options=[]
 for(let id=0;id<paths.length;id++){
  const q=paths[id]
  if(!keep[id]||q.kind!=='limb'&&q.kind!=='stem')continue
  if(q.kind==='limb'){
   if(q.graft){
    const donor=paths[q.parent]
    for(const step of [0,2,8,15,23]){
     const i=q.from-step
     if(i>0&&address(donor.path[i]))options.push({id:q.parent,i,p:donor.path[i],at:q.from,arms:true,socket:step<=2})
    }
    continue
   }
   const seam=q.path.findIndex((v,i)=>i>0&&!address(v))
   if(seam<3)continue
   for(const step of [3,11,21,30]){
    const i=seam-step
    if(i>0&&address(q.path[i]))options.push({id,i,p:q.path[i],at:seam,arms:true})
   }
  }else{
   for(let i=3;i<q.path.length*.89;i+=5){
    const p=q.path[i]
    if(address(p)&&p[1]>2.5&&(q.fadeAt?.[i]??1)>.95)options.push({id,i,p,arms:false})
   }
  }
 }
 return options
}
// The original paired flanks may converge on a trunk point already
// inside a graft. Move that junction *down* onto the same retained trunk,
// just before it turns. Nothing is changed on the root chart itself.
function flanks(net,keep){
 const {paths}=net
 const points=new Map()
 for(const [id,q] of paths.entries())if(keep[id]&&q.graft){
  if(!points.has(q.parent))points.set(q.parent,[])
  points.get(q.parent).push(q.from)
 }
 let moved=0
 for(const [id,q] of paths.entries()){
  if(!keep[id]||q.kind!=='flank'||!q.joins)continue
  const {parent,index}=q.joins,host=paths[parent]
  const at=points.get(parent)?.filter(i=>i>5&&i<=index&&host.arc[index]-host.arc[i]<3.2).sort((a,b)=>a-b)[0]
  if(at===undefined)continue
  const near=at-2-(id%2)*2,p=host.path[near]
  let start=q.path.length-2
  while(start>0&&q.path[start][1]>p[1]-1.74)start--
  if(start<4||!address(q.path[start]))continue
  const next=splice(net,q.path,start,host.path,near)
  if(!next)continue
  q.path=next
  q.arc=rescale(next)
  q.joins={parent,index:near,point:p}
  moved++
 }
 return moved
}
function feed(net,keep,stats){
 const {paths,skin}=net
 const options=donors(net,keep),load=new Uint8Array(paths.length)
 for(const tap of net.taps){
  const q=paths[tap.id]
  if(!keep[tap.id])continue
  const start=tap.index,from=q.path[start]
  if(q.kind!=='weft'||!address(from))throw Error('Missing chart endpoint')
  const candidates=[],radius=Math.max(1.05,Math.hypot(from[0],from[2]))
  const ceiling=from[1]+Math.min(5.3,1.98+radius)
  for(const a of options){
   const b=a.p
   if(b[1]<from[1]+(a.socket?.22:.65)||b[1]>ceiling+2.2||b.mat[0]<from.mat[0]+(a.socket?.25:.43))continue
   const side=Math.abs(wrap(b.mat[1]-from.mat[1],skin.n))/skin.n*tau
   const rise=b[1]-from[1],travel=side*radius
   if(side>.98||travel>rise*.84+.46)continue
   const target=from[1]+Math.min(2.2,1.3+radius*.26)
   const priority=a.socket?-1.31+.041*load[a.id]:a.arms?-.69+.045*load[a.id]:0
   const cost=priority+travel+.28*Math.abs(b[1]-target)+.07*dist(from,b)
   candidates.push({a,cost})
  }
  candidates.sort((a,b)=>a.cost-b.cost)
  let joined=false
  for(const {a} of candidates){
   const next=splice(net,q.path,start,paths[a.id].path,a.i)
   if(!next)continue
   stats.previous+=q.path.length
   q.path=next
   q.arc=rescale(next)
   q.flowJoin=[a.id,a.i]
   load[a.id]++;joined=true
   stats.current+=next.length
   stats[a.arms?'branch':'trunk']++
   break
  }
  if(!joined)stats.open++
 }
}
// The coordinate is in radians, increasing outwards along the physical
// path. A child starts at the parent's exact phase. Lateral loops and
// converging feeders arrive at precisely their recipient's phase.
export function transport(net,keep,collar){
 const {paths,seed}=net
 const stats={branch:0,trunk:0,open:0,previous:0,current:0,joins:0,limbs:0}
 stats.grafts=routeArms(net,keep,collar)
 stats.flanks=flanks(net,keep)
 feed(net,keep,stats)
 const rand=seedRand(seed^0x165ca)
 for(const [id,q] of paths.entries()){
  const phase=rand()*tau,rate=tau/(10.8+rand()*4.25)
  if(!keep[id])continue
  q.flowRate=rate
  q.flowBase=phase
  if(q.kind==='limb')stats.limbs++
 }
 const value=(q,i)=>q.flowBase+q.flowRate*(q.arc[i]-q.arc[0])
 for(const [id,q] of paths.entries()){
  if(!keep[id])continue
  const end=q.arc.length-1
  if(q.parent>=0){
   const host=paths[q.parent]
   if(!keep[q.parent]||q.path[0]!==host.path[q.from])throw Error('Lost vascular origin')
   q.flowBase=value(host,q.from)
   stats.joins++
   if(q.kind==='fork'){
    const into=host.path.indexOf(q.path[end])
    if(into<0)throw Error('Open fork')
    q.flowRate=(value(host,into)-q.flowBase)/Math.max(.00001,q.arc[end]-q.arc[0])
    stats.joins++
   }
  }
 }
 for(const [id,q] of paths.entries()){
  if(!keep[id])continue
  const join=q.flowJoin??(q.joins?[q.joins.parent,q.joins.index]:null)
  if(!join)continue
  const host=paths[join[0]]
  if(!keep[join[0]]||q.path.at(-1)!==host.path[join[1]])throw Error('Lost vascular junction')
  q.flowBase=value(host,join[1])-q.flowRate*(q.arc.at(-1)-q.arc[0])
  stats.joins++
 }
 return stats
}
