import assert from 'node:assert/strict'
import {matchPigments} from '../engine/botany/pigments.mjs'

// Two blades share a shoot. The second covers eight times as much physical
// area after its atlas compression and world scale are taken into account.
const context={getImageData(x,y,w,h){
 const data=new Uint8ClampedArray(w*h*4)
 const red=w===768?130:x===0?110:170
 data.set([red,128,128,255],4*(w*(h/2)+75))
 data.set([240,128,128,0],4*(w*(h/2)+76))
 if(w!==768)data.set([220,128,128,255],4*(w*(h/2)+159)) // outside the cutout
 return {data}
}}
const leaf=(id,colour,u,extent,sy)=>({
 i:id,frame:{p:[0,0,0,0,1,0,...colour]},extent,
 f:{s:1,sy,u,v:1536,radius:55}
})
const warm=[.38,.49,.21],cool=[.16,.41,.26]
const reference={sheet:{c:{getContext:()=>context}},defaults:[3,3,2],audit:{groups:2},
 ranked:[leaf(0,warm,0,1,1),leaf(0,cool,160,2,.5),leaf(1,cool,0,1,1)]}
const wood={m:'bole'}
const source={netze:[wood,...Array.from({length:5},(_,l)=>{
 const A=new Float32Array(29*8),I=Uint32Array.from([0,2,1,1,2,3,4,6,5,5,6,7])
 for(let i=0;i<8;i++){
  A.set([.2,.3,.1,.0025+.245*(i%2),.505+.49*((i>>1)%2)],29*i+6)
  A.set([.2,.3,.1],29*i+23)
 }
 return {m:'spray',l,A,I}
})]}
const original=structuredClone(source)
const fitted=matchPigments(source,reference)
assert.deepEqual(source,original)
assert.equal(fitted.netze[0],wood)
const red=value=>(.39+1.38*value/255)**2
for(const g of fitted.netze.slice(1)){
 const prior=source.netze[g.l+1]
 assert.equal(g.I,prior.I)
 for(let k=0;k<g.A.length;k++){
  const field=k%29,d=field-(field>=23?23:6)
  if(d<0||d>2||k>=4*29)assert.equal(g.A[k],prior.A[k])
  else {
   const target=(red(110)*warm[d]**2+8*red(170)*cool[d]**2)/9
   assert.ok(Math.abs(g.A[k]**2*red(130)-target)<1e-6)
  }
 }
}
assert.deepEqual(matchPigments(source,reference,2,4),fitted)
assert.notDeepEqual(matchPigments(source,reference,3).netze[1].A,fitted.netze[1].A)
console.log('Verified shoot pigments, blade coverage, scale, selection and both colour endpoints.')
