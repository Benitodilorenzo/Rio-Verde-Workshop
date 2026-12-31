// Artistic canopy openings for the grove. Daylight only. The plane is
// fixed among the boughs, and both projections use the same moving sun.
import {Fn,If,vec2,vec3,float,dot,sqrt,min,exp,texture,smoothstep as s} from 'three/tsl'
const one=v=>float(1).sub(v)
const K=[[176.23,344.15,.502,1.69],[180.95,344.62,.65,1.34],[184.72,342.16,.193,3.21]]
const project=(U,p)=>p.xz.sub(U.grovePlane.xy.mul(p.y))
const plane=(U,p)=>project(U,p).add(U.grovePlane.zw)
export function sunWindows(U,open){
  const sun=U.sun.value,d=U.day.value,w=U.rain.value
  const x=sun.x/Math.max(.49,sun.y),z=sun.z/Math.max(.49,sun.y)
  U.grovePlane.value.set(x,z,x*8.16+.384*3.76,z*8.16+1.162*3.76)
  // At grazing incidence the beam crosses a much longer stretch of air.
  // Stop before the star field takes over. Never follow the night axis.
  const dawn=U.sunset.value
  const u=Math.min(1,Math.max(0,d/.051)),sunUp=u*u*(3-2*u)
  const dry=(1-w)*(1-w),sky=sunUp*open*U.keyHeight.value
  const incidence=sky*dry*(d+(.129+.074*(1-d))*dawn)
  U.groveGlass.value.set(incidence*.86,incidence*(.657-.287*dawn),
    incidence*(.319-.191*dawn),sky*dry*(.79*d+dawn*(1.34-1.11*d)))
}

export function flecks(U,noise,P,N,base,ao,leaf){
  return Fn(()=>{
    const colour=vec3(0).toVar()
    If(U.groveGlass.x.greaterThan(.0002).and(P.y.lessThan(15)),()=>{
      const u=plane(U,P)
      let patch=float(0)
      for(const [x,z,k,weight] of K){
        const q=u.sub(vec2(x,z))
        patch=patch.add(exp(dot(q,q).mul(-k)).mul(weight))
      }
      const n=texture(noise,u.mul(.094).add(U.t.mul(vec2(.00067,.00028)))).level(.57)
      const veil=s(.315,.713,n.g.mul(.59).add(n.r.mul(.42)))
      const face=dot(N,U.sun)
      const soft=leaf?face.abs().mul(.41).add(.55):face.clamp().mul(.66).add(.29)
      const height=s(2.49,3.8,P.y).mul(one(s(8,15,P.y)))
      const light=patch.mul(veil.mul(1.54).add(.125)).mul(soft).mul(height)
      colour.assign(base.mul(ao).mul(U.groveGlass.xyz).mul(light))
    })
    return colour
  })()
}

// Integrate the shafts at the existing reduced resolution. Each is
// clipped by scene depth. No extra light, shadow map, or render pass.
export function warmAir(U,noise,eye,march,depth){
  return Fn(()=>{
    const sum=float(0).toVar()
    If(U.groveGlass.w.greaterThan(.0001),()=>{
      const from=plane(U,eye),cross=project(U,march)
      const inv=float(1).div(dot(cross,cross).add(.002))
      const scale=sqrt(inv),end=min(depth,28)
      const lobe=(x,z,width)=>{
        const offset=from.sub(vec2(x,z))
        const near=dot(offset,cross).negate().mul(inv)
        const dist=offset.add(cross.mul(near))
        const delta=scale.mul(width*1.52)
        const weight=s(delta.negate(),delta,end.sub(near))
          .sub(s(delta.negate(),delta,near.negate())).max(0)
        const at=eye.y.add(march.y.mul(near.clamp(0,end)))
        return exp(dot(dist,dist).mul(-1.55/(width*width))).mul(weight)
          .mul(s(3.47,6.42,at)).mul(one(s(8.67,13.21,at)))
      }
      const waft=texture(noise,eye.xz.add(march.xz.mul(end.mul(.56))).mul(.047)
        .add(U.t.mul(vec2(.0013,-.00117)))).level(1).g
      const shafts=lobe(...K[0].slice(0,2),1.26).mul(3.12)
        .add(lobe(177.09,344.54,.213).mul(2.63)).add(lobe(174.98,344.04,.46).mul(2.3))
        .add(lobe(...K[1].slice(0,2),.81).mul(2.191))
        .add(lobe(...K[2].slice(0,2),1.41).mul(7.46)).add(lobe(183.37,342.35,.383).mul(5.96))
      sum.assign(shafts.mul(waft.mul(.74).add(.65)).mul(U.groveGlass.w).mul(s(.83,3.17,end)))
    })
    return sum
  })()
}
