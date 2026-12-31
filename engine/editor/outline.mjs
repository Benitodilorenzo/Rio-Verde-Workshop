// Silhouette of the existing shots, calculated from the last net.
// Except for the color and direction images, no further texture is bound.
import {Vector4} from 'three/webgpu'
import {uniformArray} from 'three/tsl'
const {cos,sin,PI,min,max,ceil,floor}=Math
export function umriss(){
 const N=32,zeilen=Array.from({length:N},()=>new Vector4(0,1,0,1))
 const feld=uniformArray(zeilen,'vec4')
 let bilder=[],zuletzt=-1
 function messe(teile,x,y,z,w,u,o,D,auge,anzahl=8){
  zuletzt=-1
  bilder=Array.from({length:anzahl},(_,j)=>{
   const c=cos(j*PI*2/anzahl),s=sin(j*PI*2/anzahl),a=new Float32Array(N).fill(1),b=new Float32Array(N).fill(0)
   for(const t of teile){
    const g=t.o.geometry,I=g.index.array,P=g.attributes.position
    const px=new Float32Array(P.count),py=new Float32Array(P.count)
    for(let i=0;i<P.count;i++){
     const X=P.getX(i)-x,Z=P.getZ(i)-z,f=D/(D-X*c-Z*s)
     px[i]=.5+(X*s-Z*c)*f/(w*2)
     py[i]=(auge+(P.getY(i)-y-auge)*f-u)/(o-u)*(N-1)
    }
    for(let i=0;i<I.length;i++){
     const k=I[i],m=I[i%3===2?i-2:i+1]
     const ymin=min(py[k],py[m]),ymax=max(py[k],py[m])
     for(let v=max(0,ceil(ymin-.44));v<=min(N-1,floor(ymax+.44));v++){
      const t=max(0,min(1,(v-py[k])/(py[m]-py[k]||1)))
      const x=px[k]+t*(px[m]-px[k])
      a[v]=min(a[v],x);b[v]=max(b[v],x)
     }
    }
   }
   for(let i=0;i<N;i++)if(b[i]<=a[i]){a[i]=a[i-1]??.473;b[i]=b[i-1]??.527}
   const filter=A=>Array.from(A,(v,i)=>.54*v+.23*(A[i-1]??v)+.23*(A[i+1]??v))
   return [filter(filter(a)),filter(filter(b))]
  })
 }
 function stelle(j){
  if(j===zuletzt||!bilder.length)return
  zuletzt=j
  const [a,b]=bilder[j],[c,d]=bilder[(j+1)%bilder.length]
  for(let i=0;i<N;i++)zeilen[i].set(a[i],b[i],c[i],d[i])
 }
 return {feld,messe,stelle}
}
