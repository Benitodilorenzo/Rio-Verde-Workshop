// Filigree nests and single-standing palm fronds benefit most.
// Variants are also classified by their growth form.
export function konturPixel(a){
 if(a.aufbau==='horst')return 76
 if(a.trieb==='rohr')return a.h<4?100:144
 return 0
}
export const beginn=.70
// The whole model counts. Otherwise, the projected
// Height of the crown and the trunk loses its contour too soon.
export const laubGrenzen=Object.freeze([16,52])
// In stock, the last network is faster than millions of individual
// Beam tests. The thresholds grow with the output resolution.
export function waldGrenzen(hoehe){
 const k=Math.max(.78,Math.pow(hoehe/720,.8))
 // Many crowns are covered under the roof.
 // its fine openings in a direct view, even at a smaller scale.
 return [112*k,176*k,62*k,98*k]
}
export function laubKontur(a,rig){
 return !!(a.bo&&a.krone&&rig&&!a.teil&&(a.istBaum??true))
}
// Spatial breakdown of the last network. Common data for all instances.
// A node stores the address behind its sub-tree, a sheet that
// Key indices of the area. In shader, a single current index is sufficient.
export function kontur(a,raw){
 const [length,start]=a.levels[4],pos=new Float32Array(raw.buffer,raw.byteOffset,a.count*15)
 const ix=new Uint32Array(raw.buffer,raw.byteOffset+60*a.count+start*4,length)
 const list=[]
 const box=()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity,0]
 const ein=(b,p)=>{for(let k=0;k<3;k++){
   b[k]=Math.min(b[k],p[k]);b[k+3]=Math.max(b[k+3],p[k+3])
 }b[6]++}
 const add=(b,p)=>{if(!p[6])return;ein(b,p);b[6]+=p[6]-1}
 const preis=b=>{if(!b[6])return 0
   let x=b[3]-b[0],y=b[4]-b[1],z=b[5]-b[2]
   return b[6]*(x*y+y*z+z*x)
 }
 for(let i=0;i<length;i+=3){
  const b=box()
  for(let j=i;j<i+3;j++)for(let k=0;k<3;k++){
   const x=pos[15*ix[j]+k]
   b[k]=Math.min(b[k],x);b[k+3]=Math.max(b[k+3],x)
  }
  b[6]=1;b.push(i,(b[0]+b[3])*.5,(b[1]+b[4])*.5,(b[2]+b[5])*.5)
  list.push(b)
 }
 const out=new Float32Array(28*list.length),u=new Uint32Array(out.buffer)
 let ptr=0
 function teile(items,depth){
   const b=box(),o=ptr
   ptr+=8
   for(const p of items)ein(b,p)
   for(let k=0;k<3;k++){out[o+k]=b[k]-.00001;out[o+k+4]=b[k+3]+.00001}
   let axis=-1,split=0,best=Infinity
   if(items.length>4&&depth<32){
     for(let k=0;k<3;k++){
       let lo=Infinity,hi=-Infinity
       for(const p of items){lo=Math.min(lo,p[k+8]);hi=Math.max(hi,p[k+8])}
       if(hi-lo<1e-6)continue
       const bins=Array.from({length:8},box),sk=7.999999/(hi-lo)
       for(const p of items)ein(bins[Math.floor((p[k+8]-lo)*sk)],p)
       const l=box(),r=box(),rechts=[]
       for(let j=7;j>0;j--){add(r,bins[j]);rechts[j]=preis(r)}
       for(let j=1;j<8;j++){
          add(l,bins[j-1])
          const v=preis(l)+rechts[j]
          if(v<best){best=v;axis=k;split=lo+j/sk}
       }
     }
   }
   if(axis>=0){
    const L=[],R=[]
    for(const p of items)(p[axis+8]<split?L:R).push(p)
    if(L.length&&R.length){teile(L,depth+1);teile(R,depth+1);u[o+7]=ptr/4;return}
   }
   u[o+3]=items.length
   for(const p of items){
     const i=p[7],j=ix[i]*15
     for(let m=0;m<3;m++){
       const v=ix[i+m]*15
       for(let d=0;d<3;d++)out[ptr+d]=pos[v+d]-(m?pos[j+d]:0)
       u[ptr+3]=v;ptr+=4
     }
   }
   u[o+7]=ptr/4
 }
 teile(list,0)
 return out.slice(0,ptr)
}
