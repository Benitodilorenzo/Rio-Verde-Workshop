// The lower leaves share six free tiles of the sky probe texture.
// Accumulate painted blade area, not vertices: subdivision must not make
// the forest brighter. Each tile has a texel of matching neighbours.
export const leafGrid={x:166,y:2.25,z:338.5,nx:90,nz:60,ny:22,scale:4,tile:30}
const {x:x0,y:y0,z:z0,nx,ny,nz,scale,tile}=leafGrid
const {round,floor,max,min,hypot}=Math
const pitch=nx*nz

export function leafSources(groups){
  const area=new Float32Array(pitch*ny)
  for(const g of groups){
    if(!g)continue
    const {p,i}=g
    for(let j=0;j<i.length;j+=3){
      const a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3
      const x=round(((p[a]+p[b]+p[c])/3-x0)*scale)
      const y=round(((p[a+1]+p[b+1]+p[c+1])/3-y0)*scale)
      const z=round(((p[a+2]+p[b+2]+p[c+2])/3-z0)*scale)
      if(x<0||x>=nx||y<0||y>=ny||z<0||z>=nz)continue
      const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2]
      const r=p[c]-p[a],s=p[c+1]-p[a+1],t=p[c+2]-p[a+2]
      area[y*pitch+z*nx+x]+=.5*hypot(v*t-w*s,w*r-u*t,u*s-v*r)
    }
  }
  return area
}
const hood=[]
for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)for(let i=-2;i<=2;i++){
  const d=hypot(i,j,k)
  if(d<2.48)hood.push([i,j,k,(1-d/2.48)**2/max(.75,d),max(.75,d)])
}

export function paintFlux(area,data,dim=250){
  const width=dim+tile+2
  // Gather in metres at load time. Premultiply direction before filtering.
  // Alpha is incident flux. RGB encodes the moment towards the sources.
  const accum=new Float32Array(4*area.length)
  for(let n=0;n<area.length;n++){
    if(!area[n])continue
    const y=floor(n/pitch),z=floor(n/nx)%nz,x=n%nx
    for(const [i,j,k,w,norm] of hood){
      if(x+i<0||x+i>=nx||z+k<0||z+k>=nz||y+j<0||y+j>=ny)continue
      const u=4*(n+i+j*pitch+k*nx),f=w*min(.32,area[n])
      accum[u]-=f*i;accum[u+1]-=f*j;accum[u+2]-=f*k
      accum[u+3]+=f*norm
    }
  }
  for(let band=0;band<6;band++)for(let y=0;y<ny;y++){
    for(let b=0;b<32;b++)for(let a=0;a<32;a++){
      const x=max(0,min(nx-1,(band%3)*tile+a-1)),z=max(0,min(nz-1,floor(band/3)*tile+b-1))
      const q=4*(y*pitch+z*nx+x),off=4*((y*dim+(band+1)*32+b)*width+dim+a)
      const gain=1/(.093+accum[q+3])
      for(let j=0;j<3;j++)data[off+j]=128+round(126*gain*accum[q+j])
      data[off+3]=round(255*gain*accum[q+3])
    }
  }
}
