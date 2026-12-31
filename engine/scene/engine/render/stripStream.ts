import type {BufferGeometry,BufferAttribute} from 'three'

type Bucket={part:ReadonlyArray<readonly [number,number]>;at:number}
type Stream=Uint16Array|Uint32Array
// Compact the existing index ranges in their original order. Attribute
// upload might have been skipped for any number of views. Pending ranges
// must be kept for every surviving index, even across several changes.
export function patchStrips(geometry:BufferGeometry,first:Bucket,last:Bucket,delta:number){
 const index=geometry.index!
 const {strips,stream}=geometry.userData as {strips:readonly Bucket[],stream:Stream}
 const dst=index.array
 let start=-1,end=-1,cursor=0
 for(const b of strips){
  if(b===first)start=cursor
  const p=b.part[b.at],size=p[1]
  if(start>=0&&end<0&&size>0)dst.set(stream.subarray(p[0],p[0]+size),cursor)
  cursor+=size
  // Only an changed length proves that the following ranges contain
  // their old offsets. The first publication always copies everything.
  if(b===last&&delta===0)end=cursor
 }
 if(start<0||cursor>dst.length)throw Error('Missing or oversized index interval')
 if(end<0)end=cursor
 geometry.setDrawRange(0,cursor)
 if(start<end)queueRange(index,start,end,cursor)
 return cursor
}

function queueRange(index:BufferAttribute,start:number,end:number,live:number){
  for(const old of index.updateRanges){
   start=Math.min(start,old.start)
   end=Math.max(end,old.start+old.count)
  }
  // Never drop pending writes in the live prefix. A later increase in
  // length necessarily rewrites the suffix up to its new end.
  end=Math.min(end,live)
  index.clearUpdateRanges()
  index.addUpdateRange(start,end-start)
  index.needsUpdate=true
}

type Sector={start:number;cut:number;end:number;culled:boolean;fine:boolean}
// The visible output is the ordered concatenation of all enabled sectors.
// A length change shifts the following sectors. Only the prefix before
// the first visibility/detail change can be reused unconditionally.
export function patchRelief(geometry:BufferGeometry,first:Sector){
 const index=geometry.index!
 const {clusters,stream}=geometry.userData as {clusters:readonly Sector[],stream:Stream}
 let cursor=0,start=index.version===0?0:-1
 for(const b of clusters){
  if(start<0&&b===first)start=cursor
  if(b.culled)continue
  const from=b.fine?b.start:b.cut,end=b.fine?b.cut:b.end
  if(start>=0)index.array.set(stream.subarray(from,end),cursor)
  cursor+=end-from
 }
 if(start<0||cursor>index.array.length)throw Error('Missing or oversized relief interval')
 geometry.setDrawRange(0,cursor)
 if(start<cursor)queueRange(index,start,cursor,cursor)
 return cursor
}
