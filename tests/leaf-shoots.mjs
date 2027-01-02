// node tests/leaf-shoots.mjs
// CPU regression for actual bark and spray grids. The blade atlas
// is irrelevant here. Small tile pools exercise the node planner without
// a browser or a GPU. tests/botany.mjs checks the full atlas and the rig.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {lies} from '../engine/generator/glb.mjs'
import {shoots} from '../engine/botany/shoots.mjs'
const sheet={leaves:Array.from({length:3},()=>Array.from({length:24},()=>({L:96})))}
const axes=[0,1,2],add=(a,b,t)=>axes.map(d=>a[d]+b[d]*t)
const sub=(a,b)=>add(a,b,-1),length=a=>Math.hypot(...a)
const unit=a=>a.map(v=>v/length(a)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const point=(A,i,t=0)=>axes.map(d=>A[29*i+d]+t*A[29*i+15+d])
const tag=(A,i)=>A[29*i+13]-128
const id=(A,i)=>Math.round((A[29*i+12]+1)*127.5)+256*Math.round((A[29*i+18]+1)*127.5)
const near=(a,b)=>length(sub(a,b))<3e-6
function paths({A,I,l,n}){
 const result=[]
 let index=0
 for(let i=0;i<n;){
  if(tag(A,i)!==124){i++;continue}
  const b=i,k=id(A,b)
  while(i<n&&tag(A,i)===124&&id(A,i)===k)i++
  while(index<I.length&&I[index]!==b)index+=3
  assert(index<I.length,'Missing root triangle')
  // The second vertex is the homologous corner on the following ring.
  const w=I[index+1]-b
  assert(l===0?w===7||w===4:l===1?w===3:w===2)
  assert.equal((i-b-1)%w,0)
  const path=[]
  for(let j=b;j<i-1;j+=w){
   const count=w===2||w===3&&j===b?2:3
   path.push(axes.map(d=>Array.from({length:count},(_,r)=>A[(j+r)*29+d]).reduce((a,b)=>a+b)/count))
  }
  path.push(point(A,i-1))
  result[k]={path,b,w}
 }
 return result
}
// Collapsed triangles may remain in the index list at exactly 100%.
// Every surviving face must have the same corners, winding and normals.
function handoff(a,b){
 let j=0
 for(let i=0;i<a.I.length;i+=3){
  const vs=a.I.subarray(i,i+3)
  if(![124,125].includes(tag(a.A,vs[0])))break
  const [p,q,r]=Array.from(vs,k=>point(a.A,k,1))
  if(near(p,q)||near(q,r)||near(r,p))continue
  for(const k of vs){
   const y=b.I[j++]
   assert.equal(id(a.A,k),id(b.A,y))
   assert.equal(tag(a.A,k),tag(b.A,y))
   assert(near(point(a.A,k,1),point(b.A,y)))
   for(const axis of axes)assert.equal(a.A[k*29+19+axis],b.A[y*29+3+axis])
  }
 }
 assert(j>0&&!([124,125].includes(tag(b.A,b.I[j]))))
}
function turns(a,b){
 let worst=0
 for(let i=0;i<a.length;i++){
  const path=a[i].path,next=b[i].path
  assert.equal(path.length,next.length)
  for(let j=0;j<=40;j++){
   let p=add(path[0],sub(next[0],path[0]),j/40),prev
   for(let k=1;k<path.length;k++){
    const q=add(path[k],sub(next[k],path[k]),j/40),d=unit(sub(q,p))
    if(prev)worst=Math.max(worst,Math.acos(Math.max(-1,Math.min(1,dot(prev,d))))*180/Math.PI)
    prev=d;p=q
   }
  }
 }
 return worst
}
// Measure the projected width of the whole base ring as the viewer
// revolves around the shoot axis. A single flat sliver reaches zero.
function narrowest(m,{path,b,w}){
 const axis=unit(sub(path[1],path[0]))
 const v=unit(cross(axis,sub(point(m.A,b),point(m.A,b+1)))),u=cross(v,axis)
 const corners=Array.from({length:w},(_,i)=>sub(point(m.A,b+i),path[0]))
 let minimum=Infinity
 for(let i=0;i<360;i++){
  const t=i*Math.PI/180
  const x=corners.map(p=>dot(p,v)*Math.cos(t)+dot(p,u)*Math.sin(t))
  minimum=Math.min(minimum,Math.max(...x)-Math.min(...x))
 }
 return minimum*1000
}
export function checkShoots(base,fixture=false){
 const sprays=base.netze.filter(m=>m.m==='spray').sort((a,b)=>a.l-b.l)
 return [true,false].map(hybrid=>{
 const {audit,maps}=shoots(base,sprays,sheet,hybrid)
 assert.equal(maps[0].t,audit.twigFaces+audit.additional)
 assert(audit.axisError<1e-6&&audit.footError.every(f=>f<.002))
 const levels=maps.slice(0,hybrid?2:5),frames=levels.map(paths)
 const angles=[]
 for(let l=0;l<levels.length-1;l++){
  handoff(levels[l],levels[l+1])
  assert.equal(frames[l].length,audit.groups)
  const angle=turns(frames[l],frames[l+1])
  assert(angle<45,'Excessive collar turn at LOD '+l+': '+angle)
  angles.push(+angle.toFixed(2))
 }
 const widths=frames[1].map(f=>narrowest(levels[1],f))
 const minimum=Math.min(...widths)
 assert(minimum>0,'Vanishing base in '+base.id)
 if(fixture)assert(widths[873]>5,'Vanishing base of shoot 873')
 return {mode:hybrid?'Hybrid':'Individual Leaves',shoots:audit.groups,angles,minWidthMm:+minimum.toFixed(2),
   ...(fixture?{minWidth873mm:+widths[873].toFixed(2)}:{})}
 })
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const tree=await lies(readFileSync(new URL('../runtime/kapok.glb',import.meta.url)))
 const base={id:'kapok',plan:tree.angaben.bauplan,netze:tree.netze}
 console.log(checkShoots(base,true))
}
