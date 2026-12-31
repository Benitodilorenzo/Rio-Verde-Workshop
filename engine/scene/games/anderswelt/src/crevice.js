// Tangents and anchors sampled on the two triangles of each growth quad.
// i goes from the ground to the crown, k around the trunk. Mesh.grid uses
// the diagonal (i,k+1) -- (i+1,k). Never float a vine chord across a hollow.
import { axis, cross, mid, off, drift, times } from './mesh.js'
import { hill, smooth, tau } from './terrain.ts'
export const vsub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
export const along=(p,n,d)=>[p[0]+d*n[0],p[1]+d*n[1],p[2]+d*n[2]]
export function relief(g,start,n,rows) {
  const pos=(i,j)=>{
    const offset=3*(start+Math.min(rows-1,Math.max(i,0))*(n+1)+((j%n)+n)%n)
    return g.p.slice(offset,offset+3)
  }
  const up=(i,j)=>axis(cross(vsub(pos(i+1,j),pos(i-1,j)),vsub(pos(i,j+1),pos(i,j-1))))
  const mix3=(get,i,j,u,v)=>{
    let a,b,c
    if(u+v<1){a=get(i,j);b=get(i+1,j);c=get(i,j+1)}
    else { a=get(i+1,j+1);b=get(i,j+1);c=get(i+1,j);u=1-u;v=1-v }
    return along(along(a,vsub(b,a),u),vsub(c,a),v)
  }
  return (h,k,delta=0,frame=false)=>{
    h=Math.min(rows-1,Math.max(0,h))
    const i=Math.floor(h), j=Math.floor(k), u=h-i,v=k-j
    const base=mix3(pos,i,j,u,v)
    if(!delta&&!frame)return base
    const normal=axis(mix3(up,i,j,u,v))
    const p=along(base,normal,delta)
    return frame?[p,normal]:p
  }
}

// Find the edge where wood actually meets the disturbed ground. A ground
// mound can bury one flank to a very different depth than its partner.
export function bankLine(get,row,span,sign,sides){
  const high=v=>v[1]-hill(v[0],v[2])
  const peak=get(row,span)
  if(high(peak)<.023)return
  let a=peak
  for(let col=1;col<=sides/2;col++) {
    const b=get(row,span+col*sign)
    if(high(b)<=0) {
      let lo=0,hi=1
      for(let j=0;j<6;j++){
        const f=(lo+hi)*.5
        if(high(mid(a,b,f))>0)lo=f
        else hi=f
      }
      const pt=mid(a,b,(lo+hi)*.5)
      const grad=get(row,span+sign*(col-1+lo),0,true)[1]
      const radial=axis([pt[0]-peak[0],0,pt[2]-peak[2]])
      const flatNormal=axis([grad[0],0,grad[2]])
      const dir=dot(flatNormal,radial)<.26?radial:axis(mid(radial,flatNormal,.65))
      return [pt,Math.atan2(dir[2],dir[0]),sign,row]
    }
    a=b
  }
}

// A long ribbon of pleurocarp moss conforms to the ridges of the supporting
// bark. Shade the underside; exposed young shooters and an occasional spore
// capsule on a leaning copper seta at the edge facing sky.
export function pleurocarp(moss,flat,r,bed) {
  const phase=r()*tau, c=times(r()<.73?[.172,.276,.064]:[.246,.303,.107],.72+r()*.34)
  const {sin,cos}=Math
  const pad=[]
  for(let i=0;i<6;i++)for(let j=0;j<=8;j++){
    const [p,n]=bed[9*i+j]
    const x=(j-4)*.26,y=(i-2.5)*.406
    const f=1-x*x-y*y-.12*cos(i*3.4+phase)-.207*sin(j*2.7+phase+i*.8)
    const h=(f<.09?-.035+.059*f:.009+.017*f+.022*r()-.013*sin(x*9+y*7+phase))
    const q=along(p,n,h)
    const dark=.31+.52*smooth(-.21,.67,f)+.186*r()
    const id=moss.v(q,times(c,dark),f,1)
    if(i<5&&j<8)moss.grid(id,9)
    pad.push({q,n,f})
  }
  for(let i=0;i<5;i++)for(let j=0;j<8;j++){
    const id=i*9+j,{q,n,f}=pad[id]
    if(f<.025||n[1]<-.21)continue
    const tx=axis(vsub(pad[id+1].q,q)),ty=cross(n,tx)
    const count=Math.floor(4.4+5*f+6*r())
    for(let k=0;k<count;k++){
      const u=r(),v=r()*(1-u)
      const base=along(along(q,vsub(pad[id+1].q,q),u),vsub(pad[id+9].q,q),v)
      const a=phase+k*2.4+i*.6-j*.81+r(),rise=.005+r()**2*.021
      const w=.0011+.0039*r()
      const lean=along(times(tx,cos(a)),ty,sin(a))
      const side=cross(n,lean)
      const at=along(base,n,-.002)
      const tip=along(along(base,n,rise),lean,rise*(.63+.55*r()))
      const joint=moss.v(along(at,side,-w),times(c,.55),2,0)
      moss.v(along(at,side,w),times(c,.72),2,0)
      moss.v(tip,times(c,1.13+.56*r()),2,0)
      moss.i.push(joint,joint+1,joint+2)
      if(r()<.0049&&n[1]>-.03) {
        const cap=off(along(base,n,.023+r()*.034),.003,.028,.004)
        const end=along(cap,lean,.009)
        flat.tube(at,cap,.0011,.00065,[.418,.245,.074],3)
        flat.tube(cap,end,.0016,.0023,[.697,.384,.067],4)
        flat.tube(end,along(end,lean,.0031),.0023,.00033,[.415,.226,.063],4)
      }
    }
  }
}

export function tracer(get,start,finish,total,col,depth) {
  const line=[]
  for(let j=0;j<=total;j++) {
    const u=j/total
    line.push(get(start+u*(finish-start),col(u),depth*(Math.min(1,Math.min(u,1-u)*18)*1.44-.88)))
  }
  return line
}

// Thin woody rootlets break into bifurcating, buried threads. Keep both
// endpoints in the soil even on slopes; middle knots sit partly exposed.
export function feeders(g,p,k,r,w,len,color,level=1) {
  let a=k
  const phi=tau*r(), pos=[], radii=[]
  const n=level>0?14:7
  for(let j=0;j<=n;j++) {
    const u=j/n
    a+=.24*sinCurve(u,phi)+.45*(r()-.5)
    const pt=j===0?[...p]:drift(pos[j-1],a,len/n)
    const radius=w*(1-.89*u)*(.9+.16*r()+.09*Math.sin(u*19))
    const bury=.31*Math.sin(u*14+phi)+.23*Math.cos(u*23+phi)
    pt[1]=j===0?p[1]:hill(pt[0],pt[2])+radius*(.21+bury)-.028*smooth(.71,1,u)
    pos.push(pt)
    radii.push(radius)
  }
  g.branch(pos,radii,color,n*2,level?8:5,.64)
  if(level>0)for(let j=0;j<2;j++) {
    const ix=3+j*5+Math.floor(r()*2)
    const arc=Math.atan2(pos[ix][2]-pos[ix-1][2],pos[ix][0]-pos[ix-1][0])
    feeders(g,pos[ix],arc+(j?1:-1)*(.57+r()*.86),r,radii[ix]*.67,len*(.24+r()*.29),times(color,.84),level-1)
  }
}
function sinCurve(t,phi){return Math.sin(12*t+phi)+.46*Math.cos(t*18-phi)}
