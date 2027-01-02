// Compare alpha-tested projections, including gaps and occlusion. All work
// happens at generation time. No views, masks or new textures are exported.
const {min,max,ceil,floor,cos,sin}=Math
const n=192
const views=[[0,0],[1.57,0],[2.43,.41],[4.18,-.21],[5.27,1.08],[0,Math.PI/2]]
  .map(([a,e])=>[cos(a),sin(a),cos(e),sin(e)])

function projected(points,view,scale,cy,alpha){
 const [ca,sa,ce,se]=view
 const mask=new Uint8Array(n*n)
 let area=0
 for(let j=0;j<points.length;j+=15){
  const x=n*.5+scale*(ca*points[j]-sa*points[j+2])
  const y=n*.5-scale*(ce*(points[j+1]-cy)-se*(sa*points[j]+ca*points[j+2]))
  const X=n*.5+scale*(ca*points[j+5]-sa*points[j+7])
  const Y=n*.5-scale*(ce*(points[j+6]-cy)-se*(sa*points[j+5]+ca*points[j+7]))
  const z=n*.5+scale*(ca*points[j+10]-sa*points[j+12])
  const t=n*.5-scale*(ce*(points[j+11]-cy)-se*(sa*points[j+10]+ca*points[j+12]))
  const x0=max(0,ceil(min(x,X,z))),x1=min(n-1,floor(max(x,X,z)))
  const y0=max(0,ceil(min(y,Y,t))),y1=min(n-1,floor(max(y,Y,t)))
  const det=(X-x)*(t-y)-(Y-y)*(z-x)
  if(!det)continue
  for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){
   if(mask[v*n+u])continue
   const a=((u-x)*(t-y)-(v-y)*(z-x))/det,b=((v-y)*(X-x)-(u-x)*(Y-y))/det
   if(a<0||b<0||a+b>1)continue
   const h=(1-a-b)*points[j+3]+a*points[j+8]+b*points[j+13]
   const k=(1-a-b)*points[j+4]+a*points[j+9]+b*points[j+14]
   if(alpha[4*((h|0)+3072*(k|0))+3]>92){mask[v*n+u]=1;area++}
  }
 }
 return {mask,area}
}

function blades(ref,count,size){
 const pts=new Float32Array(count*15)
 let j=0
 for(let i=0;i<count;i++){
  const {frame:r,f}=ref.ranked[i]
  for(let k=0;k<3;k++){
   const h=k?156:2,b=(k-1.5)*2*f.radius*Number(k>0)
   const x=size*(h-65)/f.s,y=size*b/(f.s*f.sy)
   for(let d=0;d<3;d++)pts[j++]=r.p[d]+x*r.u[d]+y*r.v[d]
   pts[j++]=f.u+h;pts[j++]=f.v+64+b
  }
 }
 return pts
}

// Match width independently of the upward reach. A crown with sparse
// foliage needs a different correction from one with many overlapping cards.
export function balance(cards,ids,fits,ref,count,size,alpha){
 const ctl=blades(ref,count,size)
 const out=new Float32Array(cards.reduce((a,c)=>a+c.end-c.i,0)*5)
 let radius=0,lo=Infinity,hi=-Infinity
 for(let i=0;i<ctl.length;i+=5){
  radius=max(radius,Math.hypot(ctl[i],ctl[i+2]))
  lo=min(lo,ctl[i+1]);hi=max(hi,ctl[i+1])
 }
 const scale=.87*n/max(.1,2*radius,hi-lo),cy=(lo+hi)*.5
 const refs=views.map(v=>projected(ctl,v,scale,cy,alpha))
 function evaluate(width,amount){
  let j=0
  for(let i=0;i<cards.length;i++){
   const c=cards[i],{A,I}=c,f=fits[ids[i]]
   for(let e=c.i;e<c.end;e++){
    const p=29*I[e],u=(A[p+9]-A[c.base*29+9]-.1225)/.1225,t=(A[p+10]-A[c.base*29+10])/.49
    for(let d=0;d<3;d++)out[j++]=A[p+d]+(f?amount*(f.shift[d]*t+f.wide[d]*u)+width*f.side[d]*u:0)
    out[j++]=A[p+9]*3072;out[j++]=(1-A[p+10])*1536
   }
  }
  let loss=0,bias=0
  for(let i=0;i<views.length;i++){
   const p=projected(out,views[i],scale,cy,alpha),q=refs[i]
   if(!q.area)continue
   let delta=0
   for(let j=0;j<p.mask.length;j++)delta+=p.mask[j]^q.mask[j]
   const ratio=p.area/q.area-1
   // Pixel disagreement carries more weight than the total area:
   // closing a real gap must not compensate for a missing group elsewhere.
   loss+=delta/((q.area+p.area+delta)*.5)+.46*Math.abs(ratio)
   bias+=ratio
  }
  return {loss,bias:bias/views.length,width,amount}
 }
 const first=evaluate(0,1)
 if(Math.abs(first.bias)<.045)return first
 const cap=x=>max(-.14,min(.34,x))
 const second=evaluate(cap(-first.bias*2.7),1)
 let best=second.loss<first.loss?second:first
 const slope=(second.bias-first.bias)/second.width
 if(slope>.05){
  const w=cap(-first.bias/slope)
  if(Math.abs(w-best.width)>.025){
   const third=evaluate(w,1)
   if(third.loss<best.loss)best=third
  }
 }
 const original=evaluate(0,0)
 if(original.loss<1.10*best.loss){
  const partial=evaluate(best.width*.5,.5)
  if(partial.loss<best.loss)best=partial
 }
 if(original.loss<best.loss)best=original
 return best
}
