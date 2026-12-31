import { Geometry } from './mesh.js'
import { N, ix, ground, hill, shore, smooth } from './terrain.ts'
import { packSurface } from './pack.js'

// A view from a high bank can see right across the river despite looking
// *away* from the nearest patch of open water. Cover the entire surface,
// including the seam to the outer reach, irrespective of forest residency.
// The lagoon, inshore water and lily pads share the one-metre diagonal.
// A five-metre grid only replaces the deep, inaccessible outer channel.
const span=N-1, L=5, cells=span/L, block=20
const {max,min}=Math
export function swellAt(x,z){
  const k=ix(x,z)
  const lagoon=x>=155&&x<=327&&z>=217&&z<=306
  return smooth(0,6,min(x,z,span-x,span-z))*(lagoon?1:smooth(-23,-10,shore[k]))
}

export function channels(add){
  const out=new Uint8Array(cells*cells)
  for(let z=0;z<span;z+=L)for(let x=0;x<span;x+=L){
    const mid=ix(x+2,z+2)
    if(shore[mid]<-29&&(x>330||x<150||z<212||z>306))out[(x+cells*z)/L]=1
  }
  for(let bz=0;bz<cells;bz+=block)for(let bx=0;bx<cells;bx+=block){
    const g=new Geometry(),p=new Map()
    function vertex(x,z){
      const k=ix(x,z)
      let n=p.get(k)
      if(n===undefined){
        n=g.v([x,0,z],[max(0,-hill(x,z)),1,swellAt(x,z)])
        p.set(k,n)
      }
      return n
    }
    function offshore(a,b){
      const x=a*L,z=b*L,k=a+b*cells
      const north=b===0||!out[k-cells],east=a===cells-1||!out[k+1]
      const south=b===cells-1||!out[k+cells],west=a===0||!out[k-1]
      if(!(north||east||south||west)){
        const A=vertex(x,z),B=vertex(x+L,z),C=vertex(x,z+L),D=vertex(x+L,z+L)
        g.i.push(A,B,C,C,B,D)
        return
      }
      // An edge touching fine water carriers the same row of positions.
      const centre=g.v([x+L*.5,0,z+L*.5],[3.58,1,0])
      let last=vertex(x,z)
      const next=(x,z)=>{
        const id=vertex(x,z);g.i.push(last,id,centre);last=id
      }
      for(let j=north?1:L;j<=L;j+=north?1:L)next(x+j,z)
      for(let j=east?1:L;j<=L;j+=east?1:L)next(x+L,z+j)
      for(let j=south?1:L;j<=L;j+=south?1:L)next(x+L-j,z+L)
      for(let j=west?1:L;j<=L;j+=west?1:L)next(x,z+L-j)
    }
    for(let b=bz;b<bz+block;b++)for(let a=bx;a<bx+block;a++){
      if(out[a+b*cells]){offshore(a,b);continue}
      for(let v=0;v<L;v++)for(let u=0;u<L;u++){
        const x=L*a+u,z=L*b+v,i=ix(x,z)
        if(shore[i]>=2.4&&min(ground[i],ground[i+1],ground[i+N],ground[i+N+1])>.18)continue
        const l=vertex(x,z),r=vertex(x+1,z),j=vertex(x,z+1),k=vertex(x+1,z+1)
        g.i.push(l,r,j,j,r,k)
      }
    }
    if(g.i.length)add(g)
  }
  // The border vertices are fixed at water level, so the four continuations
  // never display a hairline of sky beneath a moving wave.
  const g=new Geometry(),r=740
  for(const [x,z,u,v] of [[-r,-r,span+r,0],[-r,span,span+r,span+r],[-r,0,0,span],[span,0,span+r,span]])
    g.quad([x,0,z],[u,0,z],[x,0,v],[u,0,v],[3.58,1,0])
  add(g,true)
}
export function basinSheets(scene,m){
  const sheets=[]
  channels((g,rim)=>{
    const mesh=g.mesh(m.water)
    mesh.renderOrder=-1
    mesh.userData.surface='water'
    packSurface(mesh.geometry,'water')
    mesh.geometry.boundingSphere.radius+=.15
    scene.add(mesh)
    sheets.push(mesh)
    if(rim&&m.mirror){
      m.mirror.rotation.x=-Math.PI*.5
      mesh.add(m.mirror)
    }
  })
  return sheets
}
