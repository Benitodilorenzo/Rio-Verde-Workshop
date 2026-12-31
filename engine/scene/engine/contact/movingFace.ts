// Relative motion over one contact interval. Vertex ids are float offsets
// in the local patch. 'start' is the last published sheet, 'end' its final
// (corrected) positions. The solver needs no copy of either array.
import type {SweptPoint} from './sheet.ts'
const {min,max,sqrt}=Math
export function surfacePoint(){
  return {face:-1,probe:-1,side:1 as 1|-1,time:2,gap:0,i:-1,j:-1,k:-1,u:0,v:0,w:0,x:0,y:0,z:0,nx:0,ny:1,nz:0,motion:0}
}
export type SurfacePoint=ReturnType<typeof surfacePoint>

// Keep the first hit and the contact at the end independent. A graze can
// begin and end between two displayed poses without carrying any weight.
// The supporting plane can turn with a contacting edge or face. For its
// direction Q + t*D use |Q+t*D| <= |Q| + t*(Q.D)/|Q| + t²*|D|²/(2|Q|).
// Thus the first root is a conservative lower bound on contact time.
function crossing(clearance:number,rate:number,curve:number){
 if(curve>=0&&rate>=0)return Infinity
 const disc=rate*rate-4*curve*clearance
 if(disc<0)return Infinity
 return rate<=0?2*clearance/(sqrt(disc)-rate):(-rate-sqrt(disc))/(2*curve)
}
export function movingFace(start:Float32Array|Float64Array,base:number,end:Float32Array|Float64Array,
 i:number,j:number,k:number,c: SweptPoint,first:SurfacePoint,last:SurfacePoint,face=0,probe=0){
 const a=base+i,b=base+j,d=base+k,r=c.r
 const ax=start[a]-c.x,ay=start[a+1]-c.y,az=start[a+2]-c.z
 const bx=start[b]-c.x,by=start[b+1]-c.y,bz=start[b+2]-c.z
 const cx=start[d]-c.x,cy=start[d+1]-c.y,cz=start[d+2]-c.z
 const vx=end[i]-start[a]-c.dx,vy=end[i+1]-start[a+1]-c.dy,vz=end[i+2]-start[a+2]-c.dz
 const wx=end[j]-start[b]-c.dx,wy=end[j+1]-start[b+1]-c.dy,wz=end[j+2]-start[b+2]-c.dz
 const ux=end[k]-start[d]-c.dx,uy=end[k+1]-start[d+1]-c.dy,uz=end[k+2]-start[d+2]-c.dz
 let t=first.time===0?1:0,hit=false
 for(let iteration=0;iteration<28;iteration++){
   const x=ax+vx*t,y=ay+vy*t,z=az+vz*t
   const ex=bx+wx*t-x,ey=by+wy*t-y,ez=bz+wz*t-z
   const fx=cx+ux*t-x,fy=cy+uy*t-y,fz=cz+uz*t-z
   const ee=ex*ex+ey*ey+ez*ez,ff=fx*fx+fy*fy+fz*fz,ef=ex*fx+ey*fy+ez*fz
   const m=-(x*ex+y*ey+z*ez),n=-(x*fx+y*fy+z*fz),det=ee*ff-ef*ef
   let v=det>1e-23?(m*ff-n*ef)/det:-1,w=det>1e-23?(n*ee-m*ef)/det:-1
   if(v<0||w<0||v+w>1){
     // Clamp to the closest edge, including degenerate faces and vertices.
     v=max(0,min(1,m/max(1e-28,ee)));w=0
     let best=v*(v*ee-2*m)
     const ac=max(0,min(1,n/max(1e-28,ff))),dd=ac*(ac*ff-2*n)
     if(dd<best){v=0;w=ac;best=dd}
     const gg=max(1e-28,ee+ff-2*ef),h=ee-ef+n-m
     const bc=max(0,min(1,h/gg))
     if(ee-2*m+bc*(bc*gg-2*h)<best){v=1-bc;w=bc}
   }
   const X=x+v*ex+w*fx,Y=y+v*ey+w*fy,Z=z+v*ez+w*fz
   const norm2=X*X+Y*Y+Z*Z,len=sqrt(norm2),gap=len-r
   if(gap<=1e-10){
     hit=true
     const pickup=t<first.time||t===first.time&&gap<first.gap
     const on=t===1&&(last.time>1||gap<last.gap)
     if(pickup||on){
       const point=pickup?first:last
       point.time=t;point.gap=min(0,gap)
       point.i=i;point.j=j;point.k=k;point.face=face;point.probe=probe
       point.u=1-v-w;point.v=v;point.w=w
       point.x=c.x+c.dx*t+X;point.y=c.y+c.dy*t+Y;point.z=c.z+c.dz*t+Z
       let nx=-X,ny=-Y,nz=-Z
       if(len<1e-11){
         nx=ey*fz-ez*fy;ny=ez*fx-ex*fz;nz=ex*fy-ey*fx
         if(nx*c.dx+ny*c.dy+nz*c.dz>0){nx=-nx;ny=-ny;nz=-nz}
         if(nx*nx+ny*ny+nz*nz<1e-24){nx=0;ny=1;nz=0}
       }
       const scale=1/sqrt(nx*nx+ny*ny+nz*nz)
       point.side=(ey*fz-ez*fy)*nx+(ez*fx-ex*fz)*ny+(ex*fy-ey*fx)*nz<0?-1:1
       point.nx=nx*scale;point.ny=ny*scale;point.nz=nz*scale
       const rx=vx+v*(wx-vx)+w*(ux-vx),ry=vy+v*(wy-vy)+w*(uy-vy),rz=vz+v*(wz-vz)+w*(uz-vz)
       point.motion=rx*point.nx+ry*point.ny+rz*point.nz
       if(pickup&&on)Object.assign(last,point)
     }
     if(t===1)return true
     t=1
     continue
   }
   if(t===1)return hit
   const ra=X*vx+Y*vy+Z*vz,rb=X*wx+Y*wy+Z*wz,rc=X*ux+Y*uy+Z*uz
   const gapQ=gap*len,ga=max(gapQ,X*x+Y*y+Z*z-r*len)
   const gb=max(gapQ,X*(x+ex)+Y*(y+ey)+Z*(z+ez)-r*len)
   const gc=max(gapQ,X*(x+fx)+Y*(y+fy)+Z*(z+fz)-r*len)
   let advance=min(ra<0?-ga/ra:Infinity,rb<0?-gb/rb:Infinity,rc<0?-gc/rc:Infinity)
   if(iteration>=2&&advance<1-t&&advance>0){
     let de=0,df=0
     if(v>0&&w>0){
       if(v+w<1-1e-12&&det>1e-23){
         de=((ra-rb)*ff-(ra-rc)*ef)/det
         df=((ra-rc)*ee-(ra-rb)*ef)/det
       }else{df=(rb-rc)/max(1e-28,ee+ff-2*ef);de=-df}
     }else if(v>0&&v<1)de=(ra-rb)/ee
     else if(w>0&&w<1)df=(ra-rc)/ff
     const I=ex*de+fx*df,J=ey*de+fy*df,K=ez*de+fz*df
     const base=I*x+J*y+K*z-(I*X+J*Y+K*Z)*r/len
     const cost=(I*I+J*J+K*K)*r/(2*len)
     const ta=crossing(ga,ra+base,I*vx+J*vy+K*vz-cost)
     const tb=crossing(gb,rb+base+I*ex+J*ey+K*ez,I*wx+J*wy+K*wz-cost)
     const tc=crossing(gc,rc+base+I*fx+J*fy+K*fz,I*ux+J*uy+K*uz-cost)
     advance=max(advance,min(ta,tb,tc))
   }
   if(advance>1-t+1e-10)return hit
   t=t+advance>first.time||iteration>=25?1:min(1,t+advance)
 }
 return hit
}
