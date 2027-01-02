// Unchanged positions, sliding targets and UVs in f32. 60 bytes per point,
// followed by u32 indices. The geometry in the generator remains untouched.
const sn=x=>Math.round(Math.max(-1,Math.min(1,x))*127),un=x=>Math.round(Math.max(0,Math.min(1,x))*255)
export function packeNetze(netze){
 const count=netze.reduce((s,n)=>s+n.n,0),indices=netze.reduce((s,n)=>s+n.I.length,0)
 const buf=new Uint8Array(count*60+indices*4)
 const F=new Float32Array(buf.buffer,buf.byteOffset,count*15),I=new Uint32Array(buf.buffer,buf.byteOffset+count*60,indices)
 let offset=0,u=0,h=0,ymin=5,rad=0,leafMin=100
 const levels=[]
 for(let j=0;j<5;j++){
  const first=u
  for(const {m,n,A,I:e,patina} of netze.filter(n=>n.l===j)){
   const t=['bole','bark','spray','lamina'].indexOf(m)
   if(t<0||A.length!==29*n||e.length%3)throw Error('Unexpected mesh at level '+j)
   for(let i=0;i<n;i++){
    const a=29*i,o=(i+offset)*15,k=o*4
    h=Math.max(h,A[a+1]);ymin=Math.min(ymin,A[a+1]);rad=Math.max(rad,Math.hypot(A[a],A[a+2]))
    if(t==2)leafMin=Math.min(leafMin,A[a+1])
    for(let d=0;d<3;d++){
     F[o+d]=A[a+d];F[o+7+d]=A[a+15+d]
     buf[k+12+d]=sn(A[a+3+d]);buf[k+40+d]=sn(A[a+19+d])
     buf[k+16+d]=un(A[a+6+d]);buf[k+44+d]=un(A[a+23+d])
    }
    buf[k+15]=t
    // The fourth color channel of the branch group is free. The organ ID remains
    // received in GLB. No change of wind binding or vertex size.
    const organ=A[a+13]
    buf[k+19]=t===1?(organ===11?1:organ===12||organ===7?2:organ===13?3:organ===14?4:0):Math.max(0,organ-128)
    F[o+5]=A[a+9];F[o+6]=A[a+10];F[o+12]=A[a+27];F[o+13]=A[a+28]
    buf[k+56]=un(A[a+11]*.5);buf[k+57]=un(A[a+22]*.5)
    buf[k+58]=un(A[a+12]*.5+.5);buf[k+59]=un(A[a+18]*.5+.5)
    // A shoot uses both patina bytes for its wind attachment. Store its
    // inherited moss weight in target alpha, above the two leaf flags.
    if(patina&&(organ===252||organ===253)){
      const moss=patina[buf[k+58]+256*buf[k+59]]
      buf[k+47]=3+Math.round(252*Math.max(0,Math.min(1,.5+.5*moss)))
    }
   }
   for(const v of e)I[u++]=offset+v
   offset+=n
  }
  if(u===first)throw Error("Empty level "+j)
  levels.push([u-first,first])
 }
 if(offset!==count||u!==indices||!Number.isFinite(h+rad)||!(rad>0&&h>ymin))throw Error('Invalid model dimensions')
 return {mesh:buf,masse:{h,ymin,rad,leafMin,count,levels}}
}
