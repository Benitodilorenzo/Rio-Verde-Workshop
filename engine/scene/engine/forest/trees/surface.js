import {primaryStem,secondaryStem} from '#biome'
// Coordinates are in metres, Y up. Surface keys never depend on the camera or detail level.
export const {min,max,sin,cos,hypot,PI,sqrt,floor,abs,atan2,exp}=Math
export const clamp=x=>max(0,min(1,x)),S=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
export const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const unit=a=>{let d=hypot(...a)||1;return a.map(x=>x/d)}
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const lerp=(a,b,t)=>a+(b-a)*t,along=(a,b,t)=>add(a,diff(b,a),t)
export const seedRand=initial=>{let n=initial|0;return ()=>((n=(Math.imul(n,1664525)+1013904223)|0)>>>0)/4294967296}
export const point=(g,i)=>[g.p[i*3],g.p[i*3+1],g.p[i*3+2]]
export function ring(g,piece){
 const [offset,first,last,n,r,kind,sides]=piece, count=sides?n/sides:1
 const index=(row,col)=>first+min(last,max(0,row))*(n+1)+(col%n+n)%n
 const at=(row,col)=>point(g,index(row,col))
 const norm=(i,j)=>unit(cross(diff(at(i+1,j),at(i-1,j)),diff(at(i,j+1),at(i,j-1))))
 // Match grid diagonal and support cut-outs such as shore splices.
 const removed=g.splices&&kind==='ring'?new Set():undefined
 if(removed){
  for(let k=0;k<g.i.length;k+=3)removed.add(g.i[k]+','+g.i[k+1]+','+g.i[k+2])
 }
 function anchor(y,x,check=false){
  y=max(0,min(last,y));x=(x%n+n)%n
  const i=min(last-1,floor(y)),j=floor(x),u=y-i,v=x-j,a=first+i*(n+1)+j
  const lower=u+v<=1
  const ids=lower?[a,a+1,a+n+1]:[a+n+1,a+1,a+n+2]
  const weights=lower?[1-u-v,v,u]:[1-v,1-u,u+v-1]
  const p=[0,0,0],nn=[0,0,0]
  for(let k=0;k<3;k++){
   let l=ids[k],t=norm(floor((l-first)/(n+1)),(l-first)%(n+1))
   for(let h=0;h<3;h++){p[h]+=g.p[3*l+h]*weights[k];nn[h]+=t[h]*weights[k]}
  }
  return {p,N:unit(nn),ids,weights,row:y,col:x,missing:!!(check&&removed&&!removed.has(ids.join(',')))}
 }
 return {anchor,at,first,last,n,r,sides,count,g,offset}
}
// A single continuous warp for the skin, raised cambium, original garden and the crown.
// Radius fades at neighbouring stems. The old terrain height is transported
// relative to the sampled soil at the new location. No operation on the input arrays.
export function carve(v,form,site){
 const {soil}=site,{r,x:X,y:Y,z:Z}=v
 const scale=form.scale, side=form.hand,k=(v.seed%769)*.053
 const hero=v.seed===primaryStem,shore=v.seed===secondaryStem
 const reach=hero?6.3:shore?2.36:min(v.h*.31,r*3.86)
 const gap=site.neighbours.filter(t=>hypot(t.x-X,t.z-Z)<12)
 // Broad directional clearances keep the displacement smooth, including near adjacent stems.
 const room=new Float32Array(96)
 for(let j=0;j<room.length;j++){
  const a=2*PI*j/room.length
  let d=15
  for(let t=r+.1;t<13;t+=.25){
   let x=X+cos(a)*t,z=Z+sin(a)*t
   if(gap.some(n=>(n.x-x)**2+(n.z-z)**2<(n.r+.39)**2)){d=t;break}
  }
  room[j]=d
 }
 for(let it=0;it<4;it++){
  const tmp=room.slice()
  for(let j=0;j<room.length;j++)room[j]=min(tmp[j],.25*tmp[(j+95)%96]+.5*tmp[j]+.25*tmp[(j+1)%96])
 }
 function warp(x,y,z){
  const u=x-X,w=z-Z,h=y-Y,d=hypot(u,w),a=atan2(w,u)
  if(h>reach+.8){
   if(hero||shore)return [x,y,z]
   const f=S(reach+.8,v.h*.95,h),s=f*(.099+.083*cos(a*2+k)+.064*sin(a*3+1.97*k))
   return [x+u*s+side*.77*f*f,y+.39*sin(a*3+k)*f*S(.8,3,d),z+w*s+f*f*cos(k)*.76]
  }
  const ground=soil(x,z),rel=y-ground
  const low=1-S(.1,reach+.8,h),contact=1-S(.21,1.98,rel)
  const t=(a/(2*PI)+1)*96,j=floor(t),space=lerp(room[j%96],room[(j+1)%96],t-j)
  const expand=(.19+.078*sin(3*a+k)+.046*cos(a*5-k))*scale
  const unroll=S(.8,2.1,d/r)
  const free=S(-.2,2.4,space-d)
  const width=low*min(1.09,d*expand)*(.41+.59*unroll)*free*(hero?.74:shore?.92:1)
  const split=sin(9*a+1.2*sin(3*a+.7*h+k)-h*.36+k+sin(d*1.41))
  const groove=cos(17*a+sin(7*a+.7*h)+.81*h-.61*d+k)
  const press=r*low*S(.13,.74,rel)*(1-S(1.07,2.2,d/r))
  const relief=press*(.068*split+.027*groove+.068*sin(4*a+k+.51*h))
  const curl=side*width*(.43*sin(1.02*d+.47*h+3*a+k)+.17*cos(5.1*a-h*.8))
  const nx=x+(width+relief)*cos(a)-sin(a)*curl,nz=z+(width+relief)*sin(a)+cos(a)*curl
  let lift=low*S(.01,.38,rel)*(.12+.15*sin(3*a+k+.95*d)+.053*split)*min(rel,1.21)
  return [nx,y+(soil(nx,nz)-ground)*contact+lift,nz]
 }
 function batch(b){
  const result=new b.constructor()
  for(const [key,g] of Object.entries(b.a)){
   const h=result.get(key)
   Object.assign(h,g,{p:new Float64Array(g.p.length)})
   if(g.elevation)h.elevation=[]
   const wood=key==='bole'||key==='collar'
   if(wood){h.c=g.c.slice();h.groove=[]}
   for(let i=0;i<g.f.length;i++){
    const [x,y,z]=warp(g.p[i*3],g.p[i*3+1],g.p[i*3+2])
    h.p[i*3]=x;h.p[i*3+1]=y;h.p[i*3+2]=z
    if(h.elevation)h.elevation.push(y-soil(x,z))
    if(wood){
     const a=atan2(z-Z,x-X),d=hypot(x-X,z-Z),l=y-Y
     const valley=.5+.5*sin(9*a+1.2*sin(3*a+.7*l+k)-l*.36+k+sin(d*1.41))
     const cut=(1-S(.04,.40,valley))*(1-S(.55,reach+2,l))
     h.groove.push(cut)
     for(let q=0;q<3;q++)h.c[3*i+q]*=(.97-.31*cut+.083*valley)
    }
   }
   if(g.tributaries)h.tributaries=g.tributaries.map(t=>({...t,path:t.path.map(p=>[...warp(...p),...p.slice(3)])}))
  }
  return result
 }
 return {warp,batch}
}
