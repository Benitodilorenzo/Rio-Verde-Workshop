const {min,max,sqrt,abs}=Math
export type SweptPoint={
  x:number;y:number;z:number;dx:number;dy:number;dz:number;r:number
  part:string;hand:number;left:number;right:number;low:number;high:number;near:number;far:number
}
export type Touch={
  time:number;u:number;v:number;w:number;i:number;j:number;k:number
  x:number;y:number;z:number;part:string;hand:number;source:number;moving:boolean;depth:number
}
export const emptyTouch=():Touch=>({time:2,u:0,v:0,w:0,i:0,j:0,k:0,x:0,y:0,z:0,part:'',hand:-1,source:-1,moving:false,depth:0})

export function setCast(p:SweptPoint,x:number,y:number,z:number,X:number,Y:number,Z:number,r:number,part:string,hand=-1){
  p.x=x;p.y=y;p.z=z;p.dx=X-x;p.dy=Y-y;p.dz=Z-z;p.r=r;p.part=part;p.hand=hand
  p.left=min(x,X)-r;p.right=max(x,X)+r
  p.low=min(y,Y)-r;p.high=max(y,Y)+r
  p.near=min(z,Z)-r;p.far=max(z,Z)+r
  return p
}

// Temporary index for repeated casts on the *same* deformed sheet.
// Partition by index order. Each retained block is copied in that order,
// so ties and the early return on deep penetration remains deterministic.
const block = 12*3
export function castIndex(){
  let boxes=new Float64Array(64*6),ids=new Uint32Array(64*block),length=0
  function build(p:Float32Array,l:number,t:Uint32Array){
    length=t.length
    if(length>ids.length){
      const size=Math.ceil(length/block)
      boxes=new Float64Array(6*size);ids=new Uint32Array(block*size)
    }
    for(let i=0,k=0;i<length;i+=block,k+=6){
      const stop=min(i+block,length)
      let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
      for(let f=i;f<stop;f++){
        const j=l+t[f],x=p[j],y=p[j+1],z=p[j+2]
        x0=min(x0,x);y0=min(y0,y);z0=min(z0,z)
        x1=max(x1,x);y1=max(y1,y);z1=max(z1,z)
      }
      boxes[k]=x0;boxes[k+1]=x1;boxes[k+2]=y0
      boxes[k+3]=y1;boxes[k+4]=z0;boxes[k+5]=z1
    }
  }
  function test(p:Float32Array,l:number,t:Uint32Array,c:SweptPoint,h:Touch,
                index:number,moving:boolean,pad?:Touch){
    let n=0
    for(let i=0,k=0;i<length;i+=block,k+=6){
      if(boxes[k]>c.right||boxes[k+1]<c.left||boxes[k+2]>c.high||
         boxes[k+3]<c.low||boxes[k+4]>c.far||boxes[k+5]<c.near)continue
      const end=min(i+block,length)
      for(let f=i;f<end;f++)ids[n++]=t[f]
    }
    return n>0&&castTriangles(p,l,ids,c,h,index,moving,pad,0,n)
  }
  return {build,test}
}

// First contact of a swept ball with an edge capsule. Endpoint spheres
// are included at the start of each of the triangle's three edges.
function edgeTime(x:number,y:number,z:number,ax:number,ay:number,az:number,
                  vx:number,vy:number,vz:number,r2:number,cap:number){
  const ll=ax*ax+ay*ay+az*az, vv=vx*vx+vy*vy+vz*vz
  const offset=x*ax+y*ay+z*az, shift=vx*ax+vy*ay+vz*az
  const origin=x*x+y*y+z*z-r2, v0=x*vx+y*vy+z*vz
  let t=cap
  if(origin<=0)return 0
  if(v0<0&&vv>1e-16){
    const det=v0*v0-vv*origin
    if(det>=0)t=min(t,origin/(-v0+sqrt(det)))
  }
  if(ll<1e-16)return t
  const a=ll*vv-shift*shift,b=ll*v0-offset*shift,c=ll*origin-offset*offset
  if(c<=0){
    if(offset>=0&&offset<=ll)return 0
  }else if(b<0&&a>1e-22){
    const q=b*b-a*c
    if(q>=0){
      const u=c/(-b+sqrt(q)),where=offset+u*shift
      if(where>=0&&where<=ll)t=min(t,u)
    }
  }
  return t
}

// Use barycentric coordinates of the exact impact. A coarse frond can
// straddle a hand even when all of its vertices lie outside the hand.
export function castTriangles(p:Float32Array,base:number,indices:Uint32Array,cast:SweptPoint,
                             hit:Touch,source:number,moving:boolean,candidate?:Touch,begin=0,end=indices.length){
  const {x,y,z,dx,dy,dz,r}=cast
  let first=1.00000001, best=Infinity
  const r2=r*r
  for(let f=begin;f<end;f+=3){
    const i=indices[f]+base,j=indices[f+1]+base,k=indices[f+2]+base
    const a=p[i],b=p[i+1],c=p[i+2]
    if(min(a,p[j],p[k])>cast.right||max(a,p[j],p[k])<cast.left||
       min(c,p[j+2],p[k+2])>cast.far||max(c,p[j+2],p[k+2])<cast.near||
       min(b,p[j+1],p[k+1])>cast.high||max(b,p[j+1],p[k+1])<cast.low)continue
    const ex=p[j]-a,ey=p[j+1]-b,ez=p[j+2]-c
    const fx=p[k]-a,fy=p[k+1]-b,fz=p[k+2]-c
    const u=x-a,v=y-b,w=z-c
    const nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx
    const sq=nx*nx+ny*ny+nz*nz
    const start=u*nx+v*ny+w*nz,d=dx*nx+dy*ny+dz*nz
    let time=2,beta=0,gamma=0
    if(sq>1e-22){
      const h=r*sqrt(sq)
      if(start>h&&start+d*first>h||start< -h&&start+d*first< -h)continue
      const t=abs(start)<=h?0:((start<0?-h:h)-start)/d
      if(t>=0&&t<=first){
        const X=u+dx*t,Y=v+dy*t,Z=w+dz*t
        const l=((Y*fz-Z*fy)*nx+(Z*fx-X*fz)*ny+(X*fy-Y*fx)*nz)/sq
        const m=((ey*Z-ez*Y)*nx+(ez*X-ex*Z)*ny+(ex*Y-ey*X)*nz)/sq
        if(l>=0&&m>=0&&l+m<=1){time=t;beta=l;gamma=m}
      }
    }
    if(time>first){
      let t=edgeTime(u,v,w,ex,ey,ez,dx,dy,dz,r2,2)
      const j0=edgeTime(u-ex,v-ey,w-ez,fx-ex,fy-ey,fz-ez,dx,dy,dz,r2,2)
      const k0=edgeTime(u-fx,v-fy,w-fz,-fx,-fy,-fz,dx,dy,dz,r2,2)
      t=min(t,j0,k0)
      if(t>first)continue
      time=t
      const X=u+dx*t,Y=v+dy*t,Z=w+dz*t
      let nearest=Infinity
      for(let m=0;m<3;m++){
        const sx=m===0?0:m===1?ex:fx,sy=m===0?0:m===1?ey:fy,sz=m===0?0:m===1?ez:fz
        const ux=m===0?ex:m===1?fx-ex:-fx,uy=m===0?ey:m===1?fy-ey:-fy,uz=m===0?ez:m===1?fz-ez:-fz
        const s=min(1,max(0,((X-sx)*ux+(Y-sy)*uy+(Z-sz)*uz)/max(1e-19,ux*ux+uy*uy+uz*uz)))
        const dist=(X-sx-s*ux)**2+(Y-sy-s*uy)**2+(Z-sz-s*uz)**2
        if(dist<nearest){nearest=dist;beta=m===0?s:m===1?1-s:0;gamma=m===0?0:m===1?s:1-s}
      }
    }
    const px=ex*beta+fx*gamma,py=ey*beta+fy*gamma,pz=ez*beta+fz*gamma
    const dist=(u+dx*time-px)**2+(v+dy*time-py)**2+(w+dz*time-pz)**2
    if(time===first&&dist>=best)continue
    first=time;best=dist
    // Return a second, local contact for the swept limb without
    // changing the earliest impact that drives the sheet solver.
    if(candidate){
      candidate.time=min(1,time);candidate.depth=max(0,r-sqrt(dist))
      candidate.x=px+a;candidate.y=py+b;candidate.z=pz+c;candidate.u=1-beta-gamma;candidate.v=beta;candidate.w=gamma
      candidate.i=i-base;candidate.j=j-base;candidate.k=k-base;candidate.source=source
      candidate.part=cast.part;candidate.hand=cast.hand;candidate.moving=moving
    }
    if(time<hit.time||time===hit.time&&r-sqrt(dist)>hit.depth){
      hit.time=min(1,time);hit.depth=max(0,r-sqrt(dist))
      hit.x=px+a;hit.y=py+b;hit.z=pz+c;hit.u=1-beta-gamma;hit.v=beta;hit.w=gamma
      hit.i=i-base;hit.j=j-base;hit.k=k-base;hit.source=source
      hit.part=cast.part;hit.hand=cast.hand;hit.moving=moving
    }
    if(time===0&&hit.depth>.004)break
  }
  return first<=1
}
