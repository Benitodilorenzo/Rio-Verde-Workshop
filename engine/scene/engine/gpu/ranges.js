// Three r187 issues a queue write per range in WebGPU. Coalesce only
// touching/overlapping spans of the very same attribute at upload time,
// after all producers have written their final values. Preserve gaps.
export function compactRanges(ranges){
 if(!ranges||ranges.length<2)return
 let sorted=true
 for(let i=1;i<ranges.length;i++)if(ranges[i].start<ranges[i-1].start){sorted=false;break}
 if(!sorted)ranges.sort((a,b)=>a.start-b.start)
 let j=0
 for(let i=1;i<ranges.length;i++){
  const prev=ranges[j],next=ranges[i]
  if(next.start<=prev.start+prev.count){
   prev.count=Math.max(prev.count,next.start+next.count-prev.start)
  }else ranges[++j]=next
 }
 ranges.length=j+1
}
export function compactUploads(backend){
 if(!backend?.isWebGPUBackend||!backend.updateAttribute)return
 const original=backend.updateAttribute
 backend.updateAttribute=function(attribute){
  compactRanges(attribute.updateRanges)
  return original.call(this,attribute)
 }
}

// Exact coverage of the union of changed morph targets. Keep the four
// widest gaps instead of collapsing six or more spans to one giant upload.
export function plan50(targets,position,normal){
 function spans(field,total){
  const out=[]
  let left=-1,right=-1
  const n=field.list?.length??total/3
  for(let i=0;i<n;i++){
   const j=i*3,at=field.list?field.list[i]*3:j
   if(!Number.isSafeInteger(at)||at<0||at+3>total||at<right)return [0,total]
   if(!field.v[j]&&!field.v[j+1]&&!field.v[j+2])continue
   if(left<0)left=at
   else if(at>right+128){out.push(left,right);left=at}
   right=at+3
  }
  if(left>=0)out.push(left,right)
  return out
 }
 const map=targets.map(t=>[spans(t.p,position.array.length),spans(t.n,normal.array.length)])
 // Consecutive expressions typically change the same set of channels.
 // Cache the exact union, independent of weights. A pending upload (e.g.
 // a second pose before a draw) must never be baked into the cached plan.
 const changed=new Uint8Array(targets.length),cache=[null,null]
 function merge(att,slot,same){
  if(same&&cache[slot]){
   const ranges=cache[slot]
   if(!ranges.length)return
   if(!att.updateRanges.length){
    for(let i=0;i<ranges.length;i+=2)att.addUpdateRange(ranges[i],ranges[i+1])
    att.needsUpdate=true
    return
   }
  }
  const rr=[]
  for(let i=0;i<changed.length;i++)if(changed[i]){
   const list=map[i][slot]
   for(let j=0;j<list.length;j+=2)rr.push({start:list[j],count:list[j+1]-list[j]})
  }
  if(!rr.length){cache[slot]=[];return}
  const pending=att.updateRanges.length
  if(!same)cache[slot]=null
  for(const entry of att.updateRanges)rr.push(entry)
  rr.sort((a,b)=>a.start-b.start)
  let left=rr[0].start,right=left+rr[0].count
  const gaps=[]
  for(const {start,count} of rr){
   if(start-right>128){
    const len=start-right
    if(gaps.length<4||len>gaps[3].len){
     gaps.push({end:right,start,len});gaps.sort((a,b)=>b.len-a.len);if(gaps.length>4)gaps.pop()
    }
   }
   right=Math.max(right,start+count)
  }
  att.clearUpdateRanges()
  for(const g of gaps.sort((a,b)=>a.start-b.start)){
   att.addUpdateRange(left,g.end-left);left=g.start
  }
  att.addUpdateRange(left,right-left)
  att.needsUpdate=true
  if(!pending){
   const ranges=cache[slot]=[]
   for(const {start,count} of att.updateRanges)ranges.push(start,count)
  }
 }
 return (prev,w)=>{
  let same=true
  for(let i=0;i<w.length;i++){
   const dirty=prev[i]!==w[i]?1:0
   if(changed[i]!==dirty){same=false;changed[i]=dirty}
  }
  merge(position,0,same)
  merge(normal,1,same)
 }
}
