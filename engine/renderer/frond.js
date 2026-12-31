// Each template divides a moving spatial contour per image.
// A firm topology of the existing contour. The dynamic
// Buffers depend only on the template, never on the number of copies.
export function wedelDaten(daten,nurBewegt=false){
 const u=new Uint32Array(daten.buffer,daten.byteOffset,daten.byteLength/4)
 const punkte=[],flaechen=[],zellen=[],grob=[],fein=[]
 let min=Infinity,max=0
 const lese=i=>{
   const id=zellen.length/4,a=flaechen.length/4,stop=u[i*4+7]
   const m=u[i*4+3]
   zellen.push(0,0,0,0)
   if(m){
     for(let j=i+2;j<stop;j+=3){
       const v=[u[j*4+3],u[j*4+7],u[j*4+11]].map(x=>x/15)
       min=Math.min(min,...v);max=Math.max(max,...v)
       flaechen.push(...v,0)
     }
   }else{
     let k=i+2
     while(k<stop)k=lese(k)
   }
   const b=flaechen.length/4
   zellen[id*4]=a;zellen[id*4+1]=b;zellen[id*4+2]=zellen.length/4;zellen[id*4+3]=m
   return stop
 }
 lese(0)
 for(let k=0;k<flaechen.length;k++)if((k&3)!==3)flaechen[k]-=min
 // Determine small cells directly from the dots. For all larger cells,
 // Cells are sufficient already grouped sub-areas.
 for(let id=0;id<zellen.length/4;id++){
   const j=4*id,a=zellen[j],b=zellen[j+1],start=punkte.length
   if(b-a<=32||zellen[j+3]){
     const ids=new Set()
     for(let i=4*a;i<b*4;i++)if(i%4!==3)ids.add(flaechen[i])
     punkte.push(...ids)
     fein.push(id,start,punkte.length,0)
   }else{
     for(let k=id+1;k<zellen[j+2];){
       if(zellen[4*k+1]-zellen[4*k]<=32||zellen[4*k+3]){
         punkte.push(k);k=zellen[4*k+2]
       }else k++
     }
     grob.push(id,start,punkte.length,1)
   }
 }
 const n=max-min+1,m=zellen.length/4
 // The pure pose only needs a reference to the movement data.
 // For palm trees, the unformed tree remains for its second stage.
 const prefix=nurBewegt?8:u.length
 const l=prefix+8+zellen.length+flaechen.length+fein.length+grob.length
 const neu=new Uint32Array((l+punkte.length+3)&~3)
 let ptr=0
 const extra=v=>{neu.set(v,ptr);ptr+=v.length}
 if(nurBewegt){neu[7]=2;ptr=8}else extra(u)
 extra([min,n,m,flaechen.length/4,fein.length/4,grob.length/4,l/4,0])
 extra(zellen);extra(flaechen);extra(fein);extra(grob);extra(punkte)
 return {daten:neu,einzelBytes:32*(n+m),bytes:16*(n*3+m*6),mehr:neu.byteLength-prefix*4,basis:prefix*4,gruppen:[n,fein.length/4,grob.length/4]}
}

