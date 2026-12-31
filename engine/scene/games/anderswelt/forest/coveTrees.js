import {dice,hill,smooth,tau} from '../src/terrain.ts'
import {drift,off,times} from '../src/mesh.js'
import {budLeaf} from '../src/arbor.js'
const {cos,sin,PI}=Math

// Trees framing the two yards. Leave the survey, the crown junction, the
// planted toes and exotic forms alone. A smooth bend moves the whole tree
// (including its hanging roots and registration points) in oldGrowth.
export function exposed({x,z,habit}){
 return (habit==='board'||habit==='moss'||habit==='rain')&&(
   (x-305)**2+(z-345)**2<11.3**2||(x-296)**2+(z-316)**2<12.5**2||
   (x-307)**2+(z-321)**2<6**2)
}
export function bend(v){
 const r=dice(v.seed+177)
 const a=r()*tau,amp=Math.min(.59,v.r*(1.16+r()*.55)),hand=r()>.5?1:-1
 const first=Math.min(4.9,v.h*.4)
 return (p,j)=>{
   const y=p[j+1]-v.y
   if(y<=.2||y>=first*1.35)return
   const u=(y-.2)/(first*1.35-.2),amount=amp*smooth(.0,.43,u)*(1-smooth(.55,1,u))
   p[j]+=amount*(cos(a+hand*4.18*u)+.18*sin(u*13))
   p[j+2]+=amount*(sin(a+hand*4.18*u)+.15*cos(u*10))
 }
}

// Strangler roots share the exact surface samples of the buttress. The
// strands emerge from the soil, twist over one another then fuse to bark.
export function lattice(b,sample,n,side,radius,seed,x,z){
 const rnd=dice(seed+2398),wood=b.get('bark'),leaf=b.get('lamina')
 const count=radius>.42?4:3,sense=rnd()>.5?1:-1
 for(let k=0;k<count;k++){
   const angle=(k+rnd()*.63)/count*n
   const below=Math.round(angle/side)*side
   const reach=(.22+.26*rnd())*n*sense
   const thick=Math.min(.147,radius*(.20+rnd()*.17))
   const path=[],radii=[]
   for(let j=0;j<=26;j++){
     const t=j/26, row=1+15.2*t
     const u=below+(angle-below)*smooth(.1,.71,t)+reach*(.5-.5*cos(t*PI))+.023*n*sin(t*9+seed+k)*sin(PI*t)
     const p=sample(row,u)
     const a=Math.atan2(p[2]-z,p[0]-x)
     const size=thick*(.48+.38*sin(PI*t)+.18*cos(t*14+k))*(1-smooth(.82,1,t)*.85)
     const q=drift(p,a,size*(.21+.53*sin(13*t+k))-.075*smooth(.86,1,t))
     if(!j)q[1]=hill(q[0],q[2])-.082
     path.push(q);radii.push(size)
   }
   wood.branch(path,radii,times([.765,.722,.555],.8+.55*rnd()),27,8,.95)
   const tip=path.slice(4,21).map((p,j)=>drift(p,seed+1.83*k+.61*j,radii[j+4]*.92))
   wood.branch(tip,[.003,thick*.29,thick*.16,.004],[.64,.598,.391],20,5,1.3)
   const p=path[8+Math.floor(rnd()*9)],a=Math.atan2(p[2]-z,p[0]-x)
   const start=drift(p,a,thick*.48)
   if(k%2===0){
    for(let i=0;i<11;i++){
     const len=.21+.31*rnd(),dir=a+(rnd()-.5)*3.35
     budLeaf(leaf,start,dir,len,.048*len+.014,rnd()*.51-.20,.115,.04,
       times([.187,.338,.076],.64+rnd()*.69),i*.73,.06,5)
    }
   }else{
    // Irregular little bracket fungi grow from shelving whorls on one side.
    for(let i=0;i<5;i++){
     const q=off(start,.021*sin(i*2),i*.045,.026*cos(i*2)),w=.052+.079*rnd()
     for(let j=0;j<=9;j++){
      const dir=a-1.36+2.72*j/9+.31*sin(i)
      const reach=w*(.95+.054*sin(3*j))*(.66+.34*sin(j*PI/9))
      const id=wood.v(drift(q,dir,.004,-.02),[.25,.134,.072],j/9,0)
      wood.v(drift(q,dir,reach*.88,.013),[.67,.393,.185],j/9,.06)
      wood.v(drift(q,dir,reach,.008),[1.21,.935,.583],j/9,.08)
      if(j<9){wood.grid(id,3);wood.grid(id+1,3)}
     }
    }
   }
 }
}
