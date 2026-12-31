// The first two channels of noiseField from island/water/lagoon.js.
// No access to the start value of a tree and no dependence on Three.
let feld
export function himmelsfeld(){
 if(feld)return feld
 let seed=417
 const zufall=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const bild=new Uint8Array(256*256*2)
 for(let k=0;k<2;k++){
   const sum=new Float64Array(256*256)
   let a=1,f=0
   for(let n=k?10:4;n<=256;n*=2){
     const g=Float32Array.from({length:n*n},zufall)
     for(let z=0;z<256;z++){
       const v=z*n/256,j=v|0,oben=j*n,unten=(j+1)%n*n
       let t=v-j;t*=t*(3-2*t)
       for(let x=0;x<256;x++){
         const u=x*n/256,i=u|0,r=(i+1)%n
         let s=u-i;s*=s*(3-2*s)
         sum[256*z+x]+=a*((g[oben+i]*(1-s)+g[oben+r]*s)*(1-t)+(g[unten+i]*(1-s)+g[unten+r]*s)*t)
       }
     }
     f+=a;a*=.59
   }
   for(let i=0;i<sum.length;i++)bild[i*2+k]=Math.round(255*Math.max(0,Math.min(1,(sum[i]/f-.5)*1.47+.5)))
 }
 return feld=bild
}

