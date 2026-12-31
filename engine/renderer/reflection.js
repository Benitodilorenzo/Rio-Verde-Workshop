// Conservative projection of the river strip. The waves change height
// by a maximum of 5,9 mm. Even inclined flying cameras can strip the
// See outside the center of the image. Therefore cut off before division.
export function flussfenster(m,x,y,z,w,h,vorlauf=0){
 let l=1,r=-1,b=1,t=-1
 const zeile=(x,z)=>[x*m[0]+z*m[8]+m[12],x*m[1]+z*m[9]+m[13],x*m[3]+z*m[11]+m[15]]
 // Keep the full mirror for small camera heights.
 if(y<1)return [0,0,w,h]
 if(Math.abs(x)>2000||Math.abs(z)>2000)return [0,0,w,h]
 const e=22.02+.006*(Math.abs(x)+22.02)/(y-.006)
 let p=[zeile(-e,-760),zeile(e,-760),zeile(e,720),zeile(-e,720)]
 // Stay in the positive camera hemisphere and within the image boundaries.
 for(const f of [v=>v[2]-.01,v=>v[2]+v[0],v=>v[2]-v[0],v=>v[2]+v[1],v=>v[2]-v[1]]){
   if(!p.length)return null
   const neu=[]
   let a=p[p.length-1],s=f(a)
   for(const v of p){
     const u=f(v)
     if((s<0)!==(u<0)){
       const q=s/(s-u)
       neu.push([a[0]+q*(v[0]-a[0]),a[1]+q*(v[1]-a[1]),a[2]+q*(v[2]-a[2])])
     }
     if(u>=0)neu.push(v)
     a=v;s=u
   }
   p=neu
 }
 if(!p.length)return null
 for(const [x,z,v] of p){
   const X=x/v,Y=-z/v
   l=Math.min(l,X);r=Math.max(r,X);b=Math.min(b,Y);t=Math.max(t,Y)
 }
 // Limits of the two wave components in the water shader including
 // Breaking, linear filtering and a little preliminary for the next frame.
 const u=Math.max(0,Math.min(1,(44.01-y)/35)),fein=u*u*(3-2*u)
 const dx=(.015+.086*fein)/(1+.015*(y-.01))+vorlauf
 const dy=(.040+.14*fein)/(1+.015*(y-.01))+vorlauf
 const X=Math.max(0,Math.floor(w*((l+1)*.5-dx))-2)
 const Y=Math.max(0,Math.floor(h*((b+1)*.5-dy))-2)
 return [X,Y,Math.min(w,Math.ceil(w*((r+1)*.5+dx))+2)-X,Math.min(h,Math.ceil(h*((t+1)*.5+dy))+2)-Y]
}
export function innen(neu,alt){
 return !neu||!!alt&&neu[0]>=alt[0]&&neu[1]>=alt[1]&&neu[0]+neu[2]<=alt[0]+alt[2]&&neu[1]+neu[3]<=alt[1]+alt[3]
}

