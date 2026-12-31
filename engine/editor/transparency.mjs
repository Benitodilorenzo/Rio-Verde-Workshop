// Where between several stilts, air roots or pillars of the ground
// The outer outline is not sufficient. From the last wooden net
// At construction open places from the bottom to the first fork are
// written in a local, monochrome mask.
// a GLB re-derived and is not one of the saved images.
import {DataTexture,RedFormat,LinearFilter,Vector4} from 'three/webgpu'
import {uniform} from 'three/tsl'
const {cos,sin,PI,min,max,hypot,floor,ceil}=Math
const W=160,H=96,R=16,S=12,N=R*S,A=3
function fange(teile,X,Y,Z,w,u,o,D,auge,M,h,maske,palme){
 const x=[],y=[],z=[],I=[]
 let radius=.28*M
 for(const {o:t} of teile){
  const art=t.userData.surface
  if(art!=='bole'&&art!=='bark')continue
  const {attributes:{position:p},index}=t.geometry,b=x.length
  for(let i=0;i<p.count;i++){
   const a=p.getX(i)-X,v=p.getY(i)-Y,f=p.getZ(i)-Z
   x.push(a);y.push(v);z.push(f)
   if((art==='bole'||palme)&&v<=h+.15*M)radius=max(radius,hypot(a,f))
  }
  for(let i=0;i<index.count;i+=3){
   const a=b+index.getX(i),d=b+index.getX(i+1),c=b+index.getX(i+2)
   if(min(y[a],y[d],y[c])<h+.4*M)I.push(a,d,c)
  }
 }
 if(!I.length)return null
 const L=min(w,1.12*radius),q=W/(2*L),r=A*H/(h-u)
 const m=new Float32Array(x.length),v=new Float32Array(x.length)
 const sum=new Float32Array(W*H),f=new Int32Array((W*A+1)*H*A)
 for(let j=0;j<N;j++){
  const c=cos(j*2*PI/N),s=sin(j*2*PI/N)
  for(let i=0;i<x.length;i++){
   const k=D/(D-x[i]*c-z[i]*s)
   m[i]=(W*.5+(x[i]*s-z[i]*c)*q*k)*A-.5
   v[i]=(auge+(y[i]-auge)*k-u)*r-.5
  }
  f.fill(0)
  // Semi-open character intervals. The prefix sum unites
  // overlaying surfaces, without columns along the triangle edges.
  for(let i=0;i<I.length;i+=3){
   let a=I[i],b=I[i+1],d=I[i+2],z
   if(v[a]>v[b]){z=b;b=a;a=z}
   if(v[b]>v[d]){z=d;d=b;b=z}
   if(v[a]>v[b]){z=b;b=a;a=z}
   const von=max(0,ceil(v[a])),bis=min(H*A,ceil(v[d]))
   if(von>=bis)continue
   const ag=(m[d]-m[a])/(v[d]-v[a]),ab=(m[b]-m[a])/(v[b]-v[a]),bg=(m[d]-m[b])/(v[d]-v[b])
   for(let l=von;l<bis;l++){
    const p=m[a]+ag*(l-v[a]),t=l<v[b]?m[a]+ab*(l-v[a]):m[b]+bg*(l-v[b])
    const links=max(0,ceil(min(p,t))),rechts=min(W*A,ceil(max(p,t)))
    if(rechts>links){
     const n=l*(W*A+1)
     f[n+links]++;f[n+rechts]--
    }
   }
  }
  const b=(j%R)*W+floor(j/R)*W*R*H
  sum.fill(0)
  for(let t=0;t<H*A;t++){
   const zeile=floor(t/A)*W
   let k=0
   for(let i=0,a=t*(W*A+1);i<W*A;i++){
    k+=f[a+i]
    if(k>0)sum[zeile+floor(i/A)]++
   }
  }
  for(let i=0;i<H;i++)for(let k=0;k<W;k++)
   maske[b+i*W*R+k]=Math.round(255*sum[i*W+k]/(A*A))
 }
 return [w/L,(o-u)/(h-u)]
}
export function durchblick(){
 const ort=uniform(new Vector4(0,1,1,0)),blick=uniform(new Vector4(0,0,0,0))
 const maske=new DataTexture(new Uint8Array([0]),1,1,RedFormat)
 maske.minFilter=maske.magFilter=LinearFilter
 maske.generateMipmaps=false
 maske.needsUpdate=true
 let anzahl
 function messe(teile,p,X,Y,Z,w,u,o,D,auge,n){
  ort.value.set(0,1,1,0)
  const r=p.wurzeln,palme=r.art==='sporn'||p.stamm.trieb==='rohr'&&p.stamm.zahl>1
  if(!palme&&!(p.stamm.haltung==='stabil'&&(r.art==='stelzen'||r.mantel||r.stuetzen)))return
  if(maske.image.width===1){
   maske.dispose()
   maske.image={data:new Uint8Array(W*R*H*S),width:W*R,height:H*S}
  }
  const M=p.stamm.massstab??1
  const h=min(o*.55,(palme?3.37:3.58)*M*max(.976,r.hoehe??1))
  const f=fange(teile,X,Y,Z,w,u,o,D,auge,M,h,maske.image.data,palme)
  if(!f)return
  maske.needsUpdate=true
  anzahl=n
  ort.value.set(1,...f,0)
 }
 function stelle(rund){
  if(!ort.value.x)return
  const q=rund*N/anzahl,j=floor(q),t=q-j
  blick.value.set(j,(j+1)%N,t*t*(3-2*t),0)
 }
 return {maske,ort,blick,messe,stelle}
}

