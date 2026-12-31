// The material address is independent of buffer offsets, camera passes
// and the triangle currently supporting a hand or a water bead.
import type {XYZ,Time12,Surface12,Sample12,MovingSurface12} from '../contracts.ts'
import type {SurfacePoint} from './movingFace.ts'
const {min,max,hypot,abs}=Math
type IndexRange=readonly [number,number]
type Mesh={index:{array:ArrayLike<number>};drawRange?:{start:number;count:number};userData:{
  stream?:ArrayLike<number>;strips?:Array<{at:number;part:IndexRange[]}>;levels?:IndexRange[]}}
type Texel={getX(i:number):number;getY(i:number):number}
export type Material={rest:Float32Array;l:number;tri:Uint32Array;group:{attributes:{uv:Texel}}}
export type Blade={x:number;y:number;z:number;branch:number;target?:string}

// Geometry.grid and all reduced strips preserve the order of the
// patches. Return local float offsets, the same units as movingFace.
export function materialFaces(group:Mesh,first:number,last:number,visible=false){
  if(!group)return new Uint32Array(0)
  const {index,userData:meta}=group
  const stream=meta.stream||index.array
  const draw=group.drawRange
  const whole:IndexRange=visible&&draw?[draw.start,min(draw.count,stream.length-draw.start)]:meta.levels?.[0]??[0,stream.length]
  const ranges=meta.strips?meta.strips.map(b=>b.part[visible&&b.at>=0?b.at:0]):[whole]
  const data=[]
  for(const [a,n]of ranges){
    let lo=a/3,hi=(a+n)/3
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(stream[mid*3]<first)lo=mid+1
      else hi=mid
    }
    for(let i=lo*3;i<a+n&&stream[i]<last;i+=3){
      const u=stream[i],v=stream[i+1],w=stream[i+2]
      if(min(u,v,w)>=first&&max(u,v,w)<last)data.push((u-first)*3,(v-first)*3,(w-first)*3)
    }
  }
  return new Uint32Array(data)
}

// Use the stable root and its local branch number, not an absolute GPU
// index. A new buffer or a triangle change cannot start a second event.
export function bladeKey(a:Blade){
 return a.target??=(a.x+'/'+a.y+'/'+a.z+'/'+a.branch)
}
// The immutable fine index list is local to this material patch. After
// streaming, the same faces have the same signature at a different
// buffer offset. Reversed faces or a new diagonal invalidate the anchor.
const signatures=new WeakMap<Uint32Array,number>()
export function topology(tri:Uint32Array){
 let v=signatures.get(tri)
 if(v!==undefined)return v
 let h=0x811c9dc5
 for(const i of tri)h=Math.imul(h^i,0x01000193)
 v=1+(h>>>0)
 signatures.set(tri,v)
 return v
}
type Place=Pick<SurfacePoint,'i'|'j'|'k'|'u'|'v'|'w'|'side'|'face'>
export function anchor(b:Material,a:Blade,p:Place,clock:Time12):Surface12{
 const r=b.rest,t=b.group.attributes.uv
 const {i,j,k,u,v,w}=p
 const x=r[j]-r[i],y=r[j+1]-r[i+1],z=r[j+2]-r[i+2],len=hypot(x,y,z)||1
 const A=(i+b.l)/3,B=(j+b.l)/3,C=(k+b.l)/3
 const owner=bladeKey(a)
 return {realm:clock.realm,instance:owner,topology:topology(b.tri),owner,branch:a.branch,
    face:p.face,epoch:clock.epoch,side:p.side,uvw:[u,v,w],restTangent:[x/len,y/len,z/len],
    materialUV:[u*t.getX(A)+v*t.getX(B)+w*t.getX(C),u*t.getY(A)+v*t.getY(B)+w*t.getY(C)]}
}


type Frame={clock:Time12;start:Float32Array|Float64Array;end:Float32Array|Float64Array;dt:number;wet:number}
function uvAddress(b:Material,f:number,x:number,y:number,side:1|-1):Place|null{
 const i=b.tri[f*3],j=b.tri[f*3+1],k=b.tri[f*3+2],uv=b.group.attributes.uv
 const a=(b.l+i)/3,c=(b.l+j)/3,d=(b.l+k)/3
 const u=uv.getX(a),v=uv.getY(a)
 const A=uv.getX(c)-u,B=uv.getY(c)-v,C=uv.getX(d)-u,D=uv.getY(d)-v
 const det=A*D-B*C
 if(abs(det)<1e-14)return null
 const V=((x-u)*D-(y-v)*C)/det,W=((y-v)*A-(x-u)*B)/det,U=1-V-W
 if(min(U,V,W)<-1e-7)return null
 return {i,j,k,u:U,v:V,w:W,side,face:f}
}
export function movingSurface(b:Material,owner:Blade,frame:Frame):MovingSurface12{
 const identity=bladeKey(owner)
 function current(a:Surface12,t:Time12){
   return a.owner===identity&&a.instance===identity&&a.branch===owner.branch&&
     t.epoch===a.epoch&&t.realm===a.realm&&t.epoch===frame.clock.epoch&&t.realm===frame.clock.realm&&
     t.tick===frame.clock.tick&&t.sub===frame.clock.sub
 }
 function valid(a:Surface12){
   const [u,v,w]=a.uvw
   return a.topology===topology(b.tri)&&Number.isInteger(a.face)&&a.face>=0&&3*a.face+2<b.tri.length&&
      min(u,v,w)>=-1e-7&&abs(u+v+w-1)<1e-6
 }
 function remap(a:Surface12,t:Time12){
   if(!current(a,t))return null
   if(valid(a))return a
   const [u,v]=a.materialUV
   if(!Number.isFinite(u+v))return null
   let result:Place|null=null
   for(let f=0;f*3<b.tri.length;f++){
     const next=uvAddress(b,f,u,v,a.side)
     if(!next)continue
     // A shared edge is a single point. An overlapping atlas island
     // without a unique correspondence is not a valid new attachment.
     if(result){
       const x=(p:Place,n:number)=>b.rest[p.i+n]*p.u+b.rest[p.j+n]*p.v+b.rest[p.k+n]*p.w
       for(let n=0;n<3;n++)if(abs(x(result,n)-x(next,n))>.00001)return null
     }else result=next
   }
   return result?anchor(b,owner,result,t):null
 }
 function sample(a:Surface12,t:Time12):Sample12|null{
   if(!current(a,t)||!valid(a))return null
   const [u,v,w]=a.uvw,p=frame.end,r=frame.start,f=a.face*3
   const i=b.tri[f],j=b.tri[f+1],k=b.tri[f+2]
   const at=(P:Frame['end'],n:number)=>P[i+n]*u+P[j+n]*v+P[k+n]*w
   const x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2]
   const l=p[k]-p[i],m=p[k+1]-p[i+1],n=p[k+2]-p[i+2]
   const A=y*n-z*m,B=z*l-x*n,C=x*m-y*l
   const length=hypot(x,y,z),area=hypot(A,B,C)
   if(!(length>1e-9&&area>1e-12))return null
   const point:XYZ=[at(p,0),at(p,1),at(p,2)]
   const speed=(n:number)=>frame.dt>0?(point[n]-at(r,n))/frame.dt:0
   return {point,tangent:[x/length,y/length,z/length],normal:[a.side*A/area,a.side*B/area,a.side*C/area],
     velocityMps:[speed(0),speed(1),speed(2)],wet01:frame.wet}
 }
 return {sample,remap}
}
