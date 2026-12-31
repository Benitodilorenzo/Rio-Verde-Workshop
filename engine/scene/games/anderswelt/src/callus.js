import {tau,smooth,mix,clamp} from './terrain.ts'
import {axis} from './mesh.js'
import {relief} from './crevice.js'
const {cos,sin,floor,round,max,min}=Math

// Interpolate all properties of the cambium on the *same* growth triangle.
// UVs can turn multiple times before meeting the seam. The structural
// coordinate can wrap, the packed tree identity must remain constant.
export function cambium(b,first,n,rows) {
  const skin=relief(b,first,n,rows)
  const repeat=round(b.uv[2*(first+n)]-b.uv[2*first])
  const address=round(b.strands[first]),turns=round(b.strands[first+n]-address)
  return (h,k,alt=0)=>{
    h=clamp(h,0,rows-1-.00001)
    const turns0=floor(k/n),j=floor(k)-turns0*n,i=floor(h)
    let u=h-i,v=k-floor(k)
    let a=first+i*(n+1)+j,c=a+1,d=a+n+1
    if(u+v>1){a=d+1;u=1-u;v=1-v;const q=d;d=c;c=q}
    const f=1-u-v
    const val=(ar,w=1,l=0)=>f*(ar[a*w+l]||0)+u*(ar[d*w+l]||0)+v*(ar[c*w+l]||0)
    const [p,normal]=skin(h,k,alt,true)
    return {p,normal,colour:[val(b.c,3),val(b.c,3,1),val(b.c,3,2)],
      u:val(b.uv,2)+turns0*repeat,v:val(b.uv,2,1),h:val(b.f),age:val(b.patina),e:val(b.elevation),
      strand:val(b.strands)+turns0*turns,address}
  }
}
function matchNormals(g,shape){
  const N=g.attributes.normal
  for(const [id,q,s] of shape.bindings){
    const a=N.getX(id),b=N.getY(id),c=N.getZ(id)
    const n=axis([mix(a,q[0],s),mix(b,q[1],s),mix(c,q[2],s)])
    N.setXYZ(id,n[0],n[1],n[2])
  }
}
// Continue hue, moss, relief direction and sapwood coordinates into the arm.
// Taper the normal constraint before leaving the shoulder. The trunk keeps
// its independent subdivision levels even where two branch roots overlap.
export function continuation(g,begin,sides,bed,span=6,long=false) {
  const root=bed[0],base=root.address
  const last=g.f.length
  if(!g.bindings){g.bindings=[];g.refinedNormals=matchNormals}
  const rise=root.p[1]-root.e
  const rings=last-begin
  const head=begin+floor(sides*.5)
  const ls=g.uv[head*2+1]
  const center=bed[floor(sides*.5)]
  const width=(g.uv[2*(begin+sides)]-g.uv[2*begin])
  const grain=round(width)||1
  const u0=(root.u+center.u)*.5
  const uv=(root.v+center.v)*.5
  const h0=(root.h+center.h)*.5
  const weight=long?1.114:1.07
  const lin=g.c
  const tubes=max(1,round(width))
  for(let j=0;j<rings;j++) {
    const i=floor(j/(sides+1)), index=j%(sides+1),f=index/sides
    const sample=bed[min(i,span-1)*(sides+1)+index]
    const t=smooth(.13,1.24,i/span)
    const grad=smooth(.29,1.43,i/span)
    const id=begin+j
    const arclen=g.uv[id*2+1]
    const dv=arclen-ls
    const rel=g.p[id*3+1]-rise
    const baseS=clamp(sample.strand-base,0,14.98)
    const c=clamp(root.strand-base,.27,11.7)
    g.strands.push(base+mix(baseS,max(0,c+f*tubes),t))
    g.patina[id]=mix(sample.age,.103+.14*cos(dv+6.283*f),t)
    ;(g.elevation??=[]).push(mix(sample.e,rel,t))
    const sm=sin(tau*f*2+arclen*1.313)
    const relief=cos(tau*f*5-dv*.842)
    for(let l=0;l<3;l++)lin[3*id+l]=mix(sample.colour[l],lin[3*id+l]*weight+.034*relief,t)
    g.uv[2*id]=mix(sample.u,u0+(.5-f)*grain+sm*.046,grad)
    g.uv[2*id+1]=mix(sample.v,uv+dv+.052*sin(f*tau+dv),grad)
    g.f[id]=mix(sample.h,h0+dv*1.64+.13*sm,t)
    if(i<span)g.bindings.push([id,sample.normal,1-smooth(.153,.922,i/span)])
  }
}
