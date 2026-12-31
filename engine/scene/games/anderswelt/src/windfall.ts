// The dense contact surface of a fallen tree. Only the eleven windfalls
// need this finer grid. The crest follows the carved bark ridges, including
// the actual vertical variation on opposite sides of the creek.
const size=50
const tops=new Map<number,Float32Array>()
// For contact over a paw-sized area we also retain the upper triangles.
// The large movement grid above is intentionally cheap for repeated probes
// by the camera boom. The smaller detail surface interpolates the bark.
const cells=new Map<number,number[]>(),pitch=12
export const hasWood=()=>tops.size>0
export function clearWood(){tops.clear();cells.clear()}
export function woodSurface(x:number,z:number,empty=0){
  const list=cells.get(Math.floor(x*pitch)+Math.floor(z*pitch)*8192)
  let top=empty
  if(list)for(let k=0;k<list.length;k+=9){
    const u=x-list[k],v=z-list[k+1]
    const s=list[k+2]*u+list[k+3]*v
    if(s<-.00001||s>1.00001)continue
    const t=list[k+4]*u+list[k+5]*v
    if(t>=-.00001&&t+s<=1.00001)top=Math.max(top,list[k+6]+list[k+7]*s+list[k+8]*t)
  }
  return top
}
export function catchWood(g:{p:number[],i:number[]},first:number) {
  const pos=g.p,tri=g.i
  for(let f=first;f<tri.length;f+=3){
    const a=tri[f]*3,b=tri[f+1]*3,c=tri[f+2]*3
    const x=pos[a]*size,y=pos[a+1],z=pos[a+2]*size
    const u=pos[b]*size,v=pos[b+2]*size,X=pos[c]*size,Z=pos[c+2]*size
    const area=(u-x)*(Z-z)-(X-x)*(v-z)
    if(Math.abs(area)<1e-6)continue
    const x0=Math.floor(Math.min(x,u,X)*pitch/size),z0=Math.floor(Math.min(z,v,Z)*pitch/size)
    const x1=Math.floor(Math.max(x,u,X)*pitch/size),z1=Math.floor(Math.max(z,v,Z)*pitch/size)
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
      const code=i+8192*j
      let list=cells.get(code)
      if(!list)cells.set(code,list=[])
      list.push(x/size,z/size,(Z-z)*size/area,(x-X)*size/area,(z-v)*size/area,(u-x)*size/area,
          y,pos[b+1]-y,pos[c+1]-y)
    }
    for(let i=Math.ceil(Math.min(x,u,X)-.5);i<=Math.max(x,u,X)-.5;i++)
      for(let j=Math.ceil(Math.min(z,v,Z)-.5);j<=Math.max(z,v,Z)-.5;j++){
        const s=i+.5-x,t=j+.5-z
        const l=((Z-z)*s-(X-x)*t)/area,r=((u-x)*t-(v-z)*s)/area
        if(l<0||r<0||l+r>1)continue
        const h=y+l*(pos[b+1]-y)+r*(pos[c+1]-y)
        const m=Math.floor(i/size),n=Math.floor(j/size),code=m+512*n
        let map=tops.get(code)
        if(!map)tops.set(code,map=new Float32Array(size*size))
        const k=i-size*m+size*(j-size*n)
        map[k]=Math.max(map[k],h)
      }
  }
}
export function ridgeHeight(x:number,z:number){
  const m=Math.floor(x),n=Math.floor(z),map=tops.get(m+512*n)
  return map?map[Math.floor(x*size)-m*size+size*(Math.floor(z*size)-n*size)]:0
}
