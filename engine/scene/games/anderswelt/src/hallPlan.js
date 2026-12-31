// Metres, north is -Z. Shared by terrain workers, the walking surface and the model.
export const center=[270,4.14,359.5], turn=2*Math.PI
export const radial=(a,r,h=0)=>[270+Math.sin(a)*r,4.14+h,359.5-Math.cos(a)*r]
export const deckRadius=8.64, stepRadius=9.024, postRadius=8.2, eave=9.74, opening=1.48
// Lower surface of the palm tiles. Both the model and rain use the same roof.
export const roofRise=10.365,roofSlope=.7166667
export function underPalmRoof(x,z){
 const d2=(x-center[0])**2+(z-center[2])**2
 return d2>=opening*opening&&d2<=eave*eave
}
export const posts=Array.from({length:16},(_,i)=>radial((i+.5)*turn/16,postRadius))
export const mats=Array.from({length:9},(_,i)=>{
 const a=(i-5)*turn/9
 return {a,point:radial(a,5.6,.009)}
})
// Groups of hand-dipped candles in clay saucers. Their centres are also
// the local light sources. Keep the centre and the doorways walkable.
export const candles=[0,1,3,4,6,7].map((i,k)=>radial((i+.5)*turn/9+(i===4?.145:0),[6.1,7.56,6.42,7.29,7.6,6.32][k]))
export const wax=candles.flatMap((p,i)=>Array.from({length:i%2?3:2},(_,j)=>{
 const a=turn*j/3+i*1.7
 return {base:[p[0]+.127*Math.sin(a),p[1]+.035,p[2]+.127*Math.cos(a)],h:[.295,.156,.208][j],cluster:i}
}))
// Four forest trees at the edge of the eaves. Visual roots and collision
// centres use the same local coordinates. None stands in a doorway.
export const sentinels=[[.5,10.24,.39],[4.5,10.5,.51],[9.5,10.33,.44],[12.5,10.84,.53]].map(([i,r,width])=>({
 a:i*turn/16,base:radial(i*turn/16,r,-.34),width
}))
export const deck=(x,z)=>{
 if(Math.abs(x-270)>stepRadius||Math.abs(z-359.5)>stepRadius)return 0
 const r=Math.hypot(x-270,z-359.5)
 return r<=deckRadius?4.14:r<=stepRadius?3.97:0
}
export const ribs=Array.from({length:48},(_,i)=>{
 const a=(i+.5)*turn/48,s=Math.sin(a),c=Math.cos(a),length=Math.hypot(9.6-opening,(9.6-opening)*8.6/12)
 const u=(9.6-opening)/length,v=u*8.6/12
 return {a,length,origin:radial(a,9.6,3.36),tangent:[-s*u,v,c*u],inward:[-s*v,-u,c*v],
   uv:[[i/48,0],[(i+1)/48,1]],neighbors:[(i+47)%48,(i+1)%48]}
})

// The eight intersecting trunks plus two in the eave clearance. Keep
// their seeds in the distribution, move only after the forest is seeded.
export const transplant=new Map([
 [5085494,[255.5,354.5]],[7517664,[284,354]],[20660560,[285,358.5]],
 [9848876,[254,351]],[26965846,[250.5,351]],[13859662,[264.5,346]],
 [17572163,[279.5,370.5]],[47864152,[278,347.5]],[15222595,[287.5,354.5]],
 [15121637,[286,351]]
])
