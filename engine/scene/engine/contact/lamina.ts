// Contact between pliant surfaces. Pin the relative gap to the same
// material coordinates on both unconstrained proposals for this substep.
type Sheet={
  buffer:{array:Float32Array};l:number;rest:Float32Array;tri:Uint32Array
  cushion?:boolean;under?:boolean;cap?:number;capTick?:number;
  stand:number;layer?:Float32Array;touching?:number
  goal?:Float32Array;drive?:boolean;supportStep?:Float32Array
}
const {min,max,abs,sqrt,floor}=Math
const pitch=.098,side=32,width=side-1,centre=side*.5
export function laminaSupport(){
 const offsets=new Int32Array(side*side),pool:Sheet[]=[]
 let chain=new Int32Array(4096),vtx=new Int32Array(4096),size=0,baseX=0,baseZ=0
 function begin(x:number,z:number){
   size=0;offsets.fill(0);pool.length=0
   baseX=floor(x/pitch)-centre;baseZ=floor(z/pitch)-centre
 }
 function add(b:Sheet,active:boolean,cushion=false){
   b.cushion=cushion
   if(!cushion&&!b.tri?.length)return
   const id=pool.length
   pool.push(b);b.touching=0
   if(!active&&!cushion)return
   const p=b.buffer.array,l=b.l
   if(chain.length<size+b.rest.length/3+1){
     const n=2*(size+b.rest.length/3+1),c=new Int32Array(n),u=new Int32Array(n)
     c.set(chain);u.set(vtx);chain=c;vtx=u
   }
   if(b.layer)b.layer.fill(0)
   for(let j=0;j<b.rest.length;j+=3){
      const x=floor(p[l+j]/pitch)-baseX,z=floor(p[l+j+2]/pitch)-baseZ
      if(x<0||x>width||z<0||z>width)continue
      const cell=z*side+x
      vtx[++size]=(id<<16)|j;chain[size]=offsets[cell];offsets[cell]=size
   }
 }
 function close(stamp:number){
   if(!size||pool.length<2)return
   for(let id=0;id<pool.length;id++){
     const other=pool[id],q=other.buffer.array,T=other.tri
     if(!T)continue
     for(let k=0;k<T.length;k+=3){
       const A=other.l+T[k],B=other.l+T[k+1],C=other.l+T[k+2]
       const u=q[A],v=q[A+2],x=q[B],z=q[B+2],a=q[C],b=q[C+2]
       const ex=x-u,ez=z-v,gx=a-u,gz=b-v,det=ex*gz-ez*gx
       if(abs(det)<.000003)continue
       const x0=max(0,floor(min(u,x,a)/pitch)-baseX),x1=min(width,floor(max(u,x,a)/pitch)-baseX)
       const z0=max(0,floor(min(v,z,b)/pitch)-baseZ),z1=min(width,floor(max(v,z,b)/pitch)-baseZ)
       const y=q[A+1],dy=q[B+1]-y,dg=q[C+1]-y
       const nx=(dy*gz-dg*ez)/det,nz=(dg*ex-dy*gx)/det
       const mag=1+nx*nx+nz*nz
       if(mag>6.25)continue
       for(let dz=z0;dz<=z1;dz++)for(let dx=x0;dx<=x1;dx++){
         for(let n=offsets[dz*side+dx];n;n=chain[n]){
           const k=vtx[n],index=k>>>16
           if(index===id)continue
           const f=pool[index],j=k&65535,m=f.l+j,r=f.buffer.array
           const rx=r[m]-u,rz=r[m+2]-v
           const s=(rx*gz-rz*gx)/det,t=(rz*ex-rx*ez)/det
           if(s<0||t<0||s+t>1)continue
           const surface=y+s*dy+t*dg
           if(f.cushion&&other.drive&&other.goal&&!other.cushion){
             // The upper face's material point is about to reach this
             // low blade. Propagate its normal motion into the next
             // substep without synthesising a hand or foot contact.
             const o=other.goal,a=A-other.l+1,b=B-other.l+1,c=C-other.l+1
             const h=o[a]+s*(o[b]-o[a])+t*(o[c]-o[a])
             const p=other.rest
             const above=p[a]+s*(p[b]-p[a])+t*(p[c]-p[a])
             const height=surface+0.9*min(0,h-surface)-0.009
             if(height<f.rest[j+1]+.014&&above>f.rest[j+1]+.012&&height<above-.014){
               f.cap=f.capTick===stamp?min(f.cap!,height):height
               f.capTick=stamp
             }
           }
           if(f.cushion&&!f.drive)continue
           const delta=r[m+1]-surface
           if(abs(delta)>.049)continue
           const record=f.layer??=new Float32Array(f.rest.length*4/3),i=j/3*4
           if(record[i+3]&&abs(record[i+3])<=abs(delta))continue
           const sign=(abs(delta)>.00025?delta:f.stand-other.stand)<0?-1:1
           record[i]=-nx;record[i+1]=1/sqrt(mag);record[i+2]=-nz;record[i+3]=sign*max(abs(delta),1e-6)
           const drift=f.supportStep??=new Float32Array(f.rest.length/3)
           const aim=other.drive&&other.goal
           if(aim){
             const ai=A-other.l,bi=B-other.l,ci=C-other.l
             // Translation of the neighbour along the previous plane normal.
             // Rotation and bending at the hit are carried by the same weights.
             const da=aim[ai+1]-y-nx*(aim[ai]-u)-nz*(aim[ai+2]-v)
             const db=aim[bi+1]-q[B+1]-nx*(aim[bi]-x)-nz*(aim[bi+2]-z)
             const dc=aim[ci+1]-q[C+1]-nx*(aim[ci]-a)-nz*(aim[ci+2]-b)
             drift[j/3]=da+s*(db-da)+t*(dc-da)
           }else drift[j/3]=0
           f.touching=1
         }
       }
     }
   }
 }
 return {begin,add,close}
}
export function slideSheet(s:Sheet,q:Float32Array,dt:number){
 if(!s.touching||!s.layer)return
 const prev=s.buffer.array,T=s.layer
 for(let j=0,i=0;j<q.length;j+=3,i+=4){
   const d=T[i+3]
   if(!d)continue
   const k=s.l+j,nx=T[i],nz=T[i+2],m=T[i+1],sign=d<0?-1:1
   const drift=sign*(nx*(q[j]-prev[k])+q[j+1]-prev[k+1]+nz*(q[j+2]-prev[k+2])-(s.supportStep?.[j/3]??0))
   const gap=abs(d)
   if(drift+gap>.0063)continue
   const response=min(.85*dt,max(0,.0063-gap-drift))*(1-gap/.055)
   const impulse=sign*m*m*response
   q[j]+=nx*impulse;q[j+1]+=impulse;q[j+2]+=nz*impulse
 }
}

// A material point has two independent limits. Horizontal reach is
// measured from its own rest pose. Travel is measured once per displayed
// frame, never from the previous solver iteration or internal substep.
export function limitStroke(q:Float32Array,p:Float32Array,first:number,
  sides:number,source:Float32Array,travel:number){
  const reach2=sides*sides,travel2=travel*travel
  for(let j=first;j<q.length;j+=3){
    let u=q[j],y=q[j+1],w=q[j+2]
    if(sides){
      const x=u-p[j],z=w-p[j+2],rad=x*x+z*z
      if(rad>reach2){
        const c=sides/sqrt(rad)
        u=p[j]+x*c;w=p[j+2]+z*c
      }
    }
    if(travel){
      const dx=u-source[j],dy=y-source[j+1],dz=w-source[j+2],len=dx*dx+dy*dy+dz*dz
      if(len>travel2){
        const c=travel/sqrt(len)
        u=source[j]+dx*c;y=source[j+1]+dy*c;w=source[j+2]+dz*c
      }
    }
    q[j]=u;q[j+1]=y;q[j+2]=w
  }
}

// A trapped blade can be alternately repelled by a limb and the torso.
// Once the fine pads report contact, allow it to slide around the two
// volumes together along a common tangent, or directly outwards.
export function skirtLimb(q:Float32Array,i:number,j:number,k:number,
  X:number,Y:number,Z:number,r:number,x:number,z:number,guard:number){
  const u=X-x,w=Z-z,d2=u*u+w*w
  if(d2<1e-6)return
  const p=1/sqrt(d2),a=u*p,b=w*p
  const s=min(1,max(-1,(guard-r)*p))
  const t=sqrt(1-s*s)
  let nx=0,nz=0,cost=Infinity
  function tangent(l:number,v:number){
    const shift=r-min((q[i]-X)*l+(q[i+2]-Z)*v,(q[j]-X)*l+(q[j+2]-Z)*v,(q[k]-X)*l+(q[k+2]-Z)*v)
    if(shift<cost){cost=shift;nx=l;nz=v}
  }
  tangent(a*s-b*t,b*s+a*t);tangent(a*s+b*t,b*s-a*t);tangent(a,b)
  if(cost<=0)return
  for(let n=0;n<3;n++){
    const f=n===0?i:n===1?j:k
    const h=Math.abs(Y-q[f+1])
    const shift=min(.041,r-(q[f]-X)*nx-(q[f+2]-Z)*nz)
    if(shift<=0||h>r+.067)continue
    q[f]+=nx*shift;q[f+2]+=nz*shift
  }
}

// A sheet trapped across two or more stations can satisfy each pad
// alternately while passing between the stations. Look for a common
// tangent of the triangle and the occupied limb. Use the triangle
// normal and the three cross axes of the two straight features.
type Station={x:number;y:number;z:number;r:number}
export function limbPlane(q:Float32Array,i:number,j:number,k:number,
  points:Station[],first:number,end:number,maximum:number){
 const a=points[first],b=points[end-1]
 const ax=b.x-a.x,ay=b.y-a.y,az=b.z-a.z
 const u=q[j]-q[i],v=q[j+1]-q[i+1],w=q[j+2]-q[i+2]
 const r=q[k]-q[i],s=q[k+1]-q[i+1],t=q[k+2]-q[i+2]
 let nx=0,ny=0,nz=0,d=0,cost=Infinity
 function axis(X:number,Y:number,Z:number){
   const dd=X*X+Y*Y+Z*Z
   if(dd<1e-14)return
   const f=1/sqrt(dd)
   X*=f;Y*=f;Z*=f
   const p=q[i]*X+q[i+1]*Y+q[i+2]*Z
   const h=q[j]*X+q[j+1]*Y+q[j+2]*Z
   const l=q[k]*X+q[k+1]*Y+q[k+2]*Z
   let lo=Infinity,hi=-Infinity
   for(let z=first;z<end;z++){
     const c=points[z],r=c.r-.0008,e=c.x*X+c.y*Y+c.z*Z
     lo=min(lo,e-r);hi=max(hi,e+r)
   }
   const pos=hi-min(p,h,l),neg=max(p,h,l)-lo
   const need=min(pos,neg)
   if(need>=cost)return
   cost=need
   const sign=pos<neg?1:-1
   nx=X*sign;ny=Y*sign;nz=Z*sign;d=pos<neg?hi:-lo
 }
 axis(v*t-w*s,w*r-u*t,u*s-v*r)
 const X=v*az-w*ay,Y=w*ax-u*az,Z=u*ay-v*ax
 const xx=s*az-t*ay,yy=t*ax-r*az,zz=r*ay-s*ax
 axis(X,Y,Z);axis(xx,yy,zz);axis(xx-X,yy-Y,zz-Z)
 if(cost<=0||!Number.isFinite(cost))return
 for(let e=0;e<3;e++){
    const m=e===0?i:e===1?j:k
    const h=min(maximum,d-q[m]*nx-q[m+1]*ny-q[m+2]*nz)
    if(h>0){q[m]+=nx*h;q[m+1]+=ny*h;q[m+2]+=nz*h}
 }
}

// A wall plane is stored as normal and witness per affected vertex.
// Transfer the blocked portion of a correction to its neighbor so that
// the edge can shorten even while one endpoint rests against the bark.
function holdPlane(q:Float32Array,i:number,k:number,lock:number,w:Float32Array){
  if(i===lock)return
  const j=i*2,x=w[j],y=w[j+1],z=w[j+2]
  if(!x&&!y&&!z)return
  const d=x*(q[i]-w[j+3])+y*(q[i+1]-w[j+4])+z*(q[i+2]-w[j+5])
  if(d>=0)return
  q[i]-=x*d;q[i+1]-=y*d;q[i+2]-=z*d
  if(k!==lock){q[k]-=x*d;q[k+1]-=y*d;q[k+2]-=z*d}
}

export function relaxEdges(q:Float32Array,e:Float32Array,pass:number,
  lock:number,wall?:Float32Array){
  for(let t=0;t<e.length;t+=3){
    const j=pass&1?t:e.length-3-t
    const a=e[j],b=e[j+1],r=e[j+2]
    const dx=q[b]-q[a],dy=q[b+1]-q[a+1],dz=q[b+2]-q[a+2],len=dx*dx+dy*dy+dz*dz
    if(len<=r*r)continue
    const f=.603*(1-r/sqrt(len))
    const A=lock===a?0:lock===b?1.77*f:f,B=lock===b?0:lock===a?1.77*f:f
    q[a]+=dx*A;q[a+1]+=dy*A;q[a+2]+=dz*A
    q[b]-=dx*B;q[b+1]-=dy*B;q[b+2]-=dz*B
    if(wall){
      holdPlane(q,a,b,lock,wall)
      holdPlane(q,b,a,lock,wall)
    }
  }
}

// A leaf resting across two faces of a buttress can get trapped.
// First move the lower end of each overextended edge up the step,
// then enforce the surrounding geometry. Never replace a better result.
export function relaxAgainstStep(q:Float32Array,edges:Float32Array,
  best:Float32Array,cost:number,project:()=>void){
  for(let n=0;n<10;n++){
    for(let j=0;j<edges.length;j+=3){
      const i=edges[j],k=edges[j+1],reach=edges[j+2]+.003
      const rise=abs(q[i+1]-q[k+1])
      if(rise<=reach)continue
      const lower=q[i+1]<q[k+1]?i:k
      q[lower+1]+=.93*(rise-reach)
    }
    relaxEdges(q,edges,n,-1)
    project()
    const strain=strainEnergy(q,edges)
    if(strain<cost){best.set(q);cost=strain}
    if(!underTension(q,edges,.018))break
  }
  q.set(best.subarray(0,q.length))
}

export function strainEnergy(q:Float32Array,e:Float32Array){
    let peak=0,sum=0
    for(let i=0;i<e.length;i+=3){
      const a=e[i],b=e[i+1],r=e[i+2]
      const x=q[a]-q[b],y=q[a+1]-q[b+1],z=q[a+2]-q[b+2],len=x*x+y*y+z*z
      if(len<=r*r)continue
      const d=sqrt(len)-r
      peak=max(peak,d);sum+=d*d
    }
    return peak+0.046*sqrt(sum)
}
export function underTension(p:Float32Array,e:Float32Array,allowance:number,relative=false){
  for(let t=0;t<e.length;t+=3){
    const a=e[t],b=e[t+1],r=e[t+2]+(relative?max(.0077,e[t+2])*allowance:allowance)
    if((p[b]-p[a])**2+(p[b+1]-p[a+1])**2+(p[b+2]-p[a+2])**2>r*r)return true
  }
  return false
}

