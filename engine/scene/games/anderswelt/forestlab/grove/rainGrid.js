// 32 by 26 metres, 22 layers. The last rows of the local sky texture
// were empty. They now hold three pre-integrated directions of rainfall.
// Reading the same samples on the CPU keeps the listener and blade impacts
// aligned with the near and far sheets. Sunlight is not a rain mask.
export const rainGrid={x:159.5,z:332.5,y:2,dx:32,dz:26,dy:22,step:1.55,j:224}
const {x:X,z:Z,y:Y,dx,dz,dy,step}=rainGrid
const {round,floor,abs,max,min,hypot,exp,sin}=Math
const n=dx*dz,total=n*dy
const clamp=x=>min(1,max(0,x))
function soft(a,b,t){
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
export function roofMass(){
  const density=new Float32Array(total)
  let amount=0
  const offsets=[.25,.25,.25,.5,.5,.25]
  function add(x,y,z,mass){
    const u=x-X,w=z-Z,k=min(dy-1,round((y-Y)/step))
    if(u<0||w<0||u>=dx-1||w>=dz-1||k<0)return
    const a=floor(u),b=floor(w),i=k*n+b*dx+a
    const sx=u-a,sz=w-b
    density[i]+=mass*(1-sx)*(1-sz);density[i+1]+=mass*sx*(1-sz)
    density[i+dx]+=mass*(1-sx)*sz;density[i+dx+1]+=mass*sx*sz
    amount+=mass
  }
  function accept(p,indices,begin,count,alpha){
    let triangles=0
    for(let i=begin;i<begin+count;i+=3){
      const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2]
      const x=p[a],y=p[a+1],z=p[a+2]
      if(y<5.4&&p[b+1]<5.4&&p[c+1]<5.4)continue
      if(x<X-7||x>X+dx+7||z<Z-7||z>Z+dz+7)continue
      const u=p[b]-x,v=p[b+1]-y,w=p[b+2]-z
      const l=p[c]-x,h=p[c+1]-y,r=p[c+2]-z
      const mass=alpha*.5*(abs(w*l-u*r)+.041*abs(v*r-w*h)+.025*abs(u*h-v*l))
      if(mass<.000003)continue
      triangles++
      if(mass<.071)add(x+(u+l)/3,y+(v+h)/3,z+(w+r)/3,mass)
      else for(let j=0;j<6;j+=2){
        const s=offsets[j],t=offsets[j+1]
        add(x+s*u+t*l,y+s*v+t*h,z+s*w+t*r,mass/3)
      }
    }
    return triangles
  }
  return {density,accept,count:()=>amount}
}
// Prefer the same full geometry as the approach to the tree. Never sum
// proxy meshes or alternative draw ranges over it. In districts without
// a full mesh, the continuously available canopy envelope is sufficient.
export function collectRoof(groups,high,extra=[]){
  const field=roofMass()
  const records={}
  function gather(mesh){
    if(!mesh.isMesh||mesh.isInstancedMesh)return
    const {index,attributes,drawRange,userData}=mesh.geometry
    if(!index||!attributes.position||attributes.position.itemSize!==3)return
    const kind=mesh.userData.surface||mesh.material?.name||''
    if(!/leaf|leaves|crown|blatt|laub|wedel|fächer|palm|bark|bole|ast|äste|holz|wood|krone|lamina|runner|liane|zweig|kron|frond|farn|stamm|al(t|ter)baum|branch|tendril/i.test(kind))return
    const opacity=/leaf|leaves|crown|blatt|laub|palm|lamina|wedel|kron|fächer|frond/i.test(kind)?.47:.88
    const span=userData.levels?.[0]
    const first=span?.[0]??drawRange.start,length=min(span?.[1]??drawRange.count,index.count-first)
    const used=field.accept(attributes.position.array,index.array,first,length,opacity)
    if(used)records[kind]=(records[kind]||0)+used
  }
  for(const g of groups){
    if(abs(g.x-175)>45||abs(g.z-345)>43)continue
    const full=g.normal.children.some(c=>c.name.startsWith('Wald · Nahbereich '))
    for(const child of g.normal.children){
      if(full&&child.name.startsWith('Wald · Fernbereich '))continue
      child.traverse(gather)
    }
  }
  for(const g of high)if(hypot(g.x-175,g.z-345)<44)g.giant.traverse(gather)
  for(const patch of extra)patch.group.traverse(gather)
  return {density:field.density,records,area:field.count()}
}

function bi(a,u,v,i,row,inc,c){
  const left=a[i+c]*(1-u)+a[i+c+inc]*u
  return left+(a[i+c+row]*(1-u)+a[i+c+inc+row]*u-left)*v
}
const slants=[[0,0],[.04,-.026],[.138,-.074]]
export function columnField(density,shade=null){
  const data=new Uint8Array(4*total)
  // Trace the two tilted directions up-wind. Sample each slice just
  // once at its actual offset to avoid diffusion between vertical layers.
  for(let y=0;y<dy;y++)for(let z=0;z<dz;z++)for(let x=0;x<dx;x++){
    const i=4*(y*n+z*dx+x)
    const mask=shade?.(X+x,Z+z)??1
    for(let j=0;j<3;j++){
      const [a,b]=slants[j]
      let mass=0
      for(let k=y+1;k<dy;k++){
        const s=step*(k-y),u=x+a*s,v=z+b*s
        const l=floor(u),r=floor(v)
        if(l<0||r<0||l>=dx-1||r>=dz-1)break
        mass+=bi(density,u-l,v-r,k*n+r*dx+l,dx,1,0)
      }
      const sky=exp(-mass*.684)
      data[i+j]=round(255*clamp((.078+.922*sky)*(.77+.23*mask)))
    }
    data[i+3]=round(255*clamp(mask))
  }
  return data
}
export function rainAt(data,x,y,z,slant=0,base=1){
  if(!data)return base
  const a=x-X,b=z-Z,c=(y-Y)/step
  const edge=min(a,b,dx-1-a,dz-1-b,dy-1-c)
  if(edge<=0)return base
  const u=floor(a),v=floor(b),k=max(0,floor(c)),h=clamp(c-k)
  const cell=4*(k*n+v*dx+u),i=min(1,floor(slant)),t=clamp(slant-i)
  function channel(j){
    const low=bi(data,a-u,b-v,cell,4*dx,4,j)
    const high=bi(data,a-u,b-v,cell+n*4,4*dx,4,j)
    return (low+(high-low)*h)/255
  }
  const value=channel(i)*(1-t)+channel(i+1)*t
  return base+(value-base)*soft(0,2.4,edge)
}

export function printColumns(field,width,columns){
  for(let k=0;k<dy;k++)for(let v=0;v<dz;v++){
    const dst=4*((k*250+rainGrid.j+v)*width+250)
    const src=4*(k*n+v*dx)
    field.set(columns.subarray(src,src+dx*4),dst)
  }
}
let through=null,active=false,angle=0
export function rainRoof(data){through=data}
export const localGarden=(x,z)=>active&&through?soft(0,2.4,min(x-X,z-Z,X+dx-1-x,Z+dz-1-z)):0
export const localRain=(x,y,z,base=1)=>active?rainAt(through,x,y,z,angle,base):base
export function advanceWater(state,wet,time,wind,dt){
  const gust=clamp(soft(.1,.87,.56*sin(time*.335)+.48*sin(time*.187+1.12))+.46*(wind-1))
  const slope=.57+.38*clamp(wind)+.96*gust
  const charge=(q,loss)=>wet+(q-wet)*exp(-dt*(wet>q?.57:loss))
  state.set(slope,charge(state.y,.143),charge(state.z,.034),gust)
}
export function rainClock(U,dt){
  active=!!U.hainStudy
  const w=U.drizzle.value
  if(!active){w.set(0,0,0,0);return}
  advanceWater(w,U.rain.value,U.t.value,U.wind.value,min(.2,dt))
  angle=w.x
}
