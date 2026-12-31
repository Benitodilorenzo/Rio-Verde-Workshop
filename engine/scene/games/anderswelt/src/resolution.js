// Several index ranges share the same vertices, normals and UVs. The near
// footprint and a stable subset of ring vertices survive changes of resolution.
// This also avoids rebinding attributes or allocating GPU buffers mid-stride.
import {BufferAttribute} from 'three/webgpu'
import {patchStrips} from '@forest/engine/render/stripStream.ts'
import {IndexWriter} from '@forest/engine/render/indexWriter.ts'
import {leafShape,foldEnd} from './fold.js'

function sequence(n,step) {
  const count = Math.max(1, Math.round(n / step)), v = [0]
  for(let i=1;i<=count;i++) v.push(Math.round(i*n/count))
  return v
}
function grid(out,base,rows,cols,stride) {
  for(let j=1;j<rows.length;j++){
    const a=base+rows[j-1]*stride, b=base+rows[j]*stride
    for(let k=1;k<cols.length;k++){
      const left=cols[k-1], right=cols[k]
      out.push(a+left,a+right,b+left,b+left,a+right,b+right)
    }
  }
}
function simplified(part,out,far) {
  const [offset,first,seg,sides,size,kind,each,keep,step] = part
  if(kind==='summit'){
    for(const i of keep.low)out.push(i)
  }else if(kind==='leafTip'){
    // Two single endpoints flank seg rows of [left, rib, right].
    // Each end fan and each interior band have half as many faces at LOD.
    const tip=first+3*seg+1
    const [rows,cols]=leafShape(seg,sides,kind,size)
    out.push(first+1,first,first+3)
    grid(out,first+1,rows,cols,3)
    out.push(tip-3,tip-1,tip)
  }else if(kind==='spray'&&part[10]){
    grid(out,first,[0,1,2],sides===1?[0,1]:[0,1,2],sides+1)
  }else if(kind==='spray'||kind==='frond'||kind==='lobes'||kind==='blade'){
    const [rows,cols]=leafShape(seg,sides,kind,size)
    grid(out,first,rows,cols,sides+1)
  }else if(kind==='stem'){
    if(far&&size<.008)return
    grid(out,first,sequence(seg,far?4:2),[0,2,3,5],sides+1)
  }else if(kind==='pinna'){
    if(far&&size<.0091)return
    grid(out,first,far?[0,1,3]:[0,1,2,3],[0,1],2)
  }else if(kind==='soil'){
    const n=seg, stride=n+1
    const width=far?n:Math.min(n,4)
    for(let z=0;z<n;z+=width)for(let x=0;x<n;x+=width){
      const base=first+z*stride+x, mid=base+(stride+1)*width/2
      const west=x===0&&(!far||(each&1)),east=x+width===n&&(!far||(each&2))
      const north=z===0&&(!far||(each&4)),south=z+width===n&&(!far||(each&8))
      if(!(west||east||north||south)){
        const b=base+stride*width
        out.push(base,base+width,b,b,base+width,b+width)
        continue
      }
      const edge=(start,step,finely)=>{
        const hop=finely?1:width
        for(let i=0;i<width;i+=hop)out.push(start+i*step,start+(i+hop)*step,mid)
      }
      edge(base,1,north)
      edge(base+width,stride,east)
      edge(base+width*(stride+1),-1,south)
      edge(base+width*stride,-stride,west)
    }
  }else if(kind==='ring'){
    const stride=sides+1
    let row
    if(far && keep)row=keep
    else row=sequence(seg,far?7:step||2)
    const col=[]
    if(each) {
      // Always preserve the peak of each root, including the seam.
      const per=far?(size>2.6&&sides>=280?11:sides>=100?5:2):Math.min(each,Math.max(3,Math.round(each/(step||2))))
      for(let j=0;j<sides;j+=each) for(let k=0;k<per;k++) col.push(j+Math.round(k*each/per))
      col.push(sides)
    }else col.push(...sequence(sides,far?3:2))
    if(part[9]) {
      // The next band owns actual branches. Retain the whole boundary
      // loop, including the seam, as the body below becomes coarser.
      const last=first+row.pop()*stride
      grid(out,first,row,col,stride)
      const prev=first+row.at(-1)*stride
      for(let j=1;j<col.length;j++){
        const a=col[j-1],b=col[j]
        out.push(prev+a,prev+b,last+a)
        for(let i=a;i<b;i++)out.push(last+i,prev+b,last+i+1)
      }
    }else grid(out,first,row,col,stride)
  }else if(kind==='tube'){
    if(far&&size<0.043)return
    grid(out,first,sequence(seg,seg/Math.max(3,Math.ceil(seg/(far?3:1.75)))),[0,1],2)
  }else{
    if(far&&size<0.049||!far&&size<0.009)return
    const m=Math.min(sides, Math.max(4, Math.ceil(sides/(far?3:1.65))))
    const n=Math.max(kind==='sphere'?3:1,Math.ceil(seg/(far?4:2)))
    grid(out,first,sequence(seg,seg/n),sequence(sides,sides/m),sides+1)
  }
}
export function attachLevels(geom,src,packed=import.meta.env?.VITE_AW13_INDICES!=='off',remoteOnly=false) {
  if(src.i.length<1800 || !src.pieces.length)return
  const indices=packed?geom.index.array:src.i
  const all=[indices]
  const single=src.fold==='spray'||src.fold==='herb'
  const packet=packed&&remoteOnly
  for(const far of (single||packet?[true]:[false,true])){
    const out=packed?new IndexWriter(Math.ceil(indices.length*(far?.45:.74)),indices.constructor):[]
    let cursor=0
    for(const piece of src.pieces){
      const offset=piece[0]
      if(packed)out.copy(indices,cursor,offset)
      else while(cursor<offset)out.push(indices[cursor++])
      simplified(piece,out,far)
      cursor=piece[5]==='summit'?piece[7].end:offset+piece[2]*piece[3]*6
    }
    if(packed)out.copy(indices,cursor,indices.length)
    else while(cursor<indices.length)out.push(indices[cursor++])
    all.push(packed?out.finish():out)
  }
  if(all.at(-1).length>indices.length*.93)return
  // This packet never reaches a renderer. The far index is consumed
  // immediately by the cell writer. Keep the original full mesh for
  // normals, folds and the threshold decision until that point.
  if(packet){geom.userData.remote=all.at(-1);return}
  const size=all.reduce((n,r)=>n+r.length,0)
  const buffer=packed?new indices.constructor(size):
    src.f.length>=65535?new Uint32Array(size):new Uint16Array(size)
  let start=0
  geom.userData.levels=all.map(arr=>{
    const range=[start,arr.length]
    buffer.set(arr,start)
    start+=arr.length
    return range
  })
  if(single)geom.userData.levels.push(geom.userData.levels[1])
  geom.setIndex(packed?new BufferAttribute(buffer,1):new geom.index.constructor(buffer,1))
  geom.setDrawRange(0,indices.length)
}
export function level(o,l){
  const g=o.geometry, ls=g?.userData.levels
  if(!ls)return
  const [first,count]=ls[l]
  if(!count) {o.visible=false; o.userData.culledRange=true}
  else if(o.userData.culledRange){o.visible=true; o.userData.culledRange=false}
  if(g.drawRange.start!==first||g.drawRange.count!==count)g.setDrawRange(first,count)
}
// The index choice and the coating are independent. Switch to the cheap
// material only once every surface in this draw is on the far side of the
// shader's spatial transition. A tree can reach far beyond its cell.
export function groupLevel(group,detail,x,z){
  const change=group.userData.detail!==detail
  group.userData.detail=detail
  for(const node of group.children){
    const g=node.geometry
    if(!g)continue
    const view=(node.material?.canopyBase||node.material)?.userData?.bladeEye?.value
    if(g.userData.strips)chooseStrips(node,x,z,view)
    else if(view&&g.userData.levels){
      if(!g.boundingBox)g.computeBoundingBox()
      const box=g.boundingBox
      const dx=Math.max(box.min.x-view.x,0,view.x-box.max.x)
      const dz=Math.max(box.min.z-view.z,0,view.z-box.max.z)
      level(node,dx*dx+dz*dz<(foldEnd+.21)**2?0:detail)
    }
    else if(g.userData.fold==='spray'&&x!==undefined) {
      // The tree at the corner of a sector can reach several metres past it.
      if(!g.boundingBox)g.computeBoundingBox()
      const box=g.boundingBox
      const dx=Math.max(box.min.x-x,0,x-box.max.x)
      const dz=Math.max(box.min.z-z,0,z-box.max.z)
      level(node,dx*dx+dz*dz>25*25?2:0)
    }else if(change)level(node,(g.userData.ancient||g.userData.stems)&&detail<2?0:detail)
    const style=node.material
    if(!style)continue
    const base=style.canopyBase||style
    if(!base.canopyFar)continue
    let far=detail>0
    if(x!==undefined) {
      if(!g.boundingBox)g.computeBoundingBox()
      const box=g.boundingBox
      const dx=Math.max(box.min.x-x,0,x-box.max.x)
      const dz=Math.max(box.min.z-z,0,z-box.max.z)
      const cutoff=base.farBy+(style===base?1.7:.34)
      far=dx*dx+dz*dz>cutoff*cutoff
    }
    node.material=far?base.canopyFar:base
  }
}
// The nursery uploads one index stream per material. Change only the 3m
// squares whose nearest point crossed a boundary. A large leaf, overhanging
// vine, etc. always stays in a single square, including its outlying tips.
export function stripTable(src,index,levels){
  if(!levels||!src.pieces.length)return
  const p=src.p, tag=new Uint16Array(p.length/3)
  const cells=new Map(), buckets=[{x:Infinity,z:Infinity,X:-Infinity,Z:-Infinity,part:[[],[],[]]}]
  for(const [,first,seg,sides,,kind] of src.pieces){
    const width=src.fold==='herb'?1.5:3
    const id=Math.floor(p[first*3]/width)+Math.floor(p[first*3+2]/width)*512
    let j=cells.get(id)
    if(j==null){
      j=buckets.length
      cells.set(id,j)
      buckets.push({x:Infinity,z:Infinity,X:-Infinity,Z:-Infinity,part:[[],[],[]]})
    }
    const b=buckets[j],end=first+(kind==='leafTip'?seg*3+2:(seg+1)*(sides+1))
    if(src.fold&&leafShape(seg,sides,kind))b.roll=true
    tag.fill(j,first,end)
    for(let i=first*3;i<end*3;i+=3){
      b.x=Math.min(b.x,p[i]);b.z=Math.min(b.z,p[i+2])
      b.X=Math.max(b.X,p[i]);b.Z=Math.max(b.Z,p[i+2])
    }
  }
  let cursor=0
  for(let l=0;l<3;l++){
    const [start,length]=levels[l]
    if(l===2&&start===levels[1][0])continue
    for(let i=start;i<start+length;i+=3){
      const b=buckets[tag[index[i]]]
      b.part[l].push(index[i],index[i+1],index[i+2])
    }
    for(const b of buckets){
      const n=b.part[l]
      index.set(n,cursor)
      b.part[l]=[cursor,n.length]
      cursor+=n.length
    }
  }
  if(levels[2][0]===levels[1][0])for(const b of buckets)b.part[2]=b.part[1]
  buckets[0].x=buckets[0].z=-1e4
  buckets[0].X=buckets[0].Z=1e4
  return buckets
}

export function chooseStrips(o,x,z,view,partial=import.meta.env?.VITE_AW13_STRIPS!=='off'){
  const g=o.geometry, {strips,stream}=g.userData
  let dirty=false,first,last,delta=0
  for(const b of strips){
    const u=b.roll&&view?view.x:x,v=b.roll&&view?view.z:z
    const dx=Math.max(0,b.x-u,u-b.X), dz=Math.max(0,b.z-v,v-b.Z)
    const r=dx*dx+dz*dz
    const a=(b.roll?foldEnd+.21:5.61)+(b.at===0?.73:0), c=13.45+(b.at===1?1.13:0)
    const level=r<a*a?0:r<c*c?1:2
    if(b.at!==level){
      if(partial){
        const old=b.part[b.at],next=b.part[level]
        if(old!==next){
          first??=b;last=b
          delta=old?delta+next[1]-old[1]:Infinity
          dirty=true
        }
      }else dirty||=b.part[b.at]!==b.part[level]
      b.at=level
    }
  }
  if(!dirty)return
  if(partial){
    o.visible=!!patchStrips(g,first,last,delta)
    return
  }
  const dst=g.index.array
  let cursor=0
  for(const b of strips){
    const [start,n]=b.part[b.at]
    if(n){dst.set(stream.subarray(start,start+n),cursor);cursor+=n}
  }
  g.setDrawRange(0,cursor)
  if(cursor){
    g.index.clearUpdateRanges()
    g.index.addUpdateRange(0,cursor)
    g.index.needsUpdate=true
  }
  o.visible=!!cursor
}

export function detailByDistance(group,d,near,far){
  const previous=group.userData.detail
  const a=near+(previous===0?2:0),b=far+(previous===1?3:0)
  return d<a?0:d<b?1:2
}
