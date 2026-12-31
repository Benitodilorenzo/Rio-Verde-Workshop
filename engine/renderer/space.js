// Distance grid of the last 3D stage as in the workshop.
// One model occupies 108 KiB, all instances share the same data.
export const N=48
const S=N*N
// Lower envelope of square spacing functions along a
// Grid line. In three directions the spatial distance is available.
function abstaende(q){
 const p=new Int32Array(N),t=new Float32Array(N+1),f=new Float32Array(N)
 for(const [x,y,z] of [[1,N,S],[N,S,1],[S,1,N]]){
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const k=i*y+j*z
   let b=0
   p[0]=0;t[0]=-Infinity;t[1]=Infinity
   for(let a=0;a<N;a++)f[a]=q[k+x*a]
   for(let a=1;a<N;a++){
    let grenze
    for(;;){
     const u=p[b]
     grenze=(f[a]-f[u]+a*a-u*u)/(2*(a-u))
     if(grenze>t[b])break
     b--
    }
    b++;p[b]=a;t[b]=grenze;t[b+1]=Infinity
   }
   b=0
   for(let a=0;a<N;a++){
    while(t[b+1]<a)b++
    q[k+x*a]=(a-p[b])**2+f[p[b]]
   }
  }
 }
}

export function abstand(a,raw,blatt){
 const w=new Float32Array(S*N).fill(1e6)
 const [n,first]=a.levels[4],offset=raw.byteOffset
 const pos=new Float32Array(raw.buffer,offset,a.count*15)
 const indices=new Uint32Array(raw.buffer,offset+60*a.count+first*4,n)
 const sk=(N-5)/(2*a.rad),sy=(N-5)/(a.h-a.ymin)
 const el=document.createElement('canvas')
 el.width=el.height=512
 const ctx=el.getContext('2d',{willReadFrequently:true})
 ctx.imageSmoothingQuality='high';ctx.drawImage(blatt,0,0,512,512)
 const rgba=ctx.getImageData(0,0,512,512).data
 function punkt(k){
  const u=k*15
  return [N*.5+pos[u]*sk,2.5+(pos[u+1]-a.ymin)*sy,N*.5+pos[u+2]*sk,pos[u+5]*512,(1-pos[u+6])*512]
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
 for(let i=0;i<n;i+=3){
  const A=punkt(indices[i]),B=punkt(indices[i+1]),C=punkt(indices[i+2])
  const m=Math.max(1,Math.ceil(1.6*Math.max(dist(A,B),dist(B,C),dist(C,A))))
  for(let j=0;j<5;j++){B[j]=(B[j]-A[j])/m;C[j]=(C[j]-A[j])/m}
  const transparent=raw[indices[i]*60+15]===2
  for(let j=0;j<=m;j++){
   let x=A[0]+j*B[0],y=A[1]+j*B[1],z=A[2]+j*B[2],u=A[3]+j*B[3],v=A[4]+j*B[4]
   for(let k=0;k<=m-j;k++){
    const uv=Math.min(511,Math.max(0,u|0))+512*Math.min(511,Math.max(0,v|0))
    if(!transparent||rgba[4*uv+3]>17)w[(x|0)+N*(y|0)+S*(z|0)]=0
    x+=C[0];y+=C[1];z+=C[2];u+=C[3];v+=C[4]
   }
  }
 }
 abstaende(w)
 return Uint8Array.from(w,x=>Math.min(255,Math.round(Math.sqrt(x)*8)))
}
