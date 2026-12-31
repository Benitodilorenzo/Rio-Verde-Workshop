// Stretching the natural form and uniform scale are independent.
// The core continues to work in its original units.
// In the GLB there are points, heights and all position differences real meters.
export const massstab=p=>p?.stamm?.massstab??1
export const reichweite=p=>Math.min(1,Math.max(.038,massstab(p)**.76))
export function sichtweiten(p){
 const f=reichweite(p),d=x=>+(f*x).toFixed(5)
 return {f,grenzen:[7.2,15,25,38].map(d),von:[2.6,7.2,15,25,38,70].map(d),bild:[d(42),d(60.4)]}
}
export function skaliere(netz,f){
 if(!f||f===1)return
 for(const {A,n,m} of netz){
  const k=A.length/n
  for(let i=0;i<A.length;i+=k){
   // After the conversion of units, the sliding points meet the same rounded
   // Coordinate like the corner points of the next stage.
   for(let j=0;j<3;j++){
    const a=i+j,b=a+15,y=Math.fround(A[a]+A[b])
    A[a]*=f;A[b]=Math.fround(y*f)-A[a]
   }
   A[i+14]*=f;A[i+26]*=f
   if(m==='bole'){A[i+11]*=f;A[i+22]*=f}
   else if(f<1){const g=f**.78;A[i+11]*=g;A[i+22]*=g}
  }
 }
}
