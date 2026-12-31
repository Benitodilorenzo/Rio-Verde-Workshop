import {hill,tau} from '../src/terrain.ts'
import {drift,mid,times} from '../src/mesh.js'
import {budLeaf} from '../src/arbor.js'
const {cos,sin,PI,min,max,floor,pow}=Math
// A low crown is visible from the path even on a tall, leaning trunk.
// Sample uphill as well as right below the crown. This is decided once
// when growing the tree, independently of camera, draw range and LOD.
export function highPalmCrown(v,axis,reach,ground=hill){
 const [x,y,z]=axis(v,v.h)
 let floorY=v.y
 if(!v.studio){
   floorY=max(floorY,ground(x,z))
   const radius=.67*reach
   for(let i=0;i<8;i++){
     const a=i*PI/4
     floorY=max(floorY,ground(x+cos(a)*radius,z+sin(a)*radius))
   }
 }
 // The oldest collar sits ~1.5 trunk radii down. Its hanging blades
 // reach another ~56% of the frond length below the collar.
 return y-1.5*v.r-.56*reach-floorY>=6
}

// Retain the full, rounded leaflets and their original bend, UVs and
// wind on reachable palms. Every detail range keeps the bend and tip.
function fullPinna(g,p,angle,L,w,liftTip,droop,c,bank,curvature,socket,ribbed,fade,side,patch){
 // Wider blades with a rib in the lower crown, narrow drooping pinnae above.
 const cols=ribbed?2:1,rows=4
 // Keep rachis, bend and tip of every pinna in the distance tier.
 const low=[],base=g.f.length,detail={low,end:g.i.length+rows*cols*6}
 g.reduce(rows,cols,w,'summit',0,detail)
 const knee=base+2*(cols+1),tip=base+rows*(cols+1)
 for(const [x,y] of [[base,knee],[knee,tip]])low.push(x,x+cols,y,y,x+cols,y+cols)
 for(let i=0;i<=rows;i++){
  const f=i===1?.18:i===2?.454:i===3?.746:i/rows,ang=angle+f*curvature
  const len=L*f*(1-.296*f**2*droop)
  const midrib=drift(p,ang,len,L*f*(liftTip-droop*f+.064*sin(PI*f)))
  const width=w*(.146+.887*sin(PI*f**.77)**.29)*(1.05-.96*f**3.48)
  for(let q=0;q<=cols;q++){
   const sideway=(q*2/cols-1)
   const roll=bank+.38*f*sin(4*f+fade*5+side+patch)
   const blade=drift(midrib,ang+PI*.5,sideway*width,width*(sideway*roll-.37*Math.abs(sideway)))
   const idx=g.v(blade,times(c,(.61+.42*f+.14*sin(PI*f))*(sideway===0?1.16:1+(.09+.12*roll)*sideway)),q/cols,f,socket+.36*f)
   if(i<rows&&q<cols)g.grid(idx,cols+1)
  }
 }
}
// Reuse the same outline on both sides of the detail boundary. Narrow
// pinnae use a pointed pair of triangles, the middle tier has two curved
// spans and the conspicuous lower fans get a ridge and a rolled tip.
// No decision depends on the viewer. Keep the six-vertex .454 UV chart
// on the simpler strips for the optional, distant crown compressor.
function pinna(g,p,dir,L,w,lift,sag,c,bank,curve,baseFlex,age,cluster,mark,mode){
 const tired=age*age
 const scar=tired>.32&&mark>.74
 const dry=scar?.85:tired*max(0,(mark-.31)*1.1)
 const twist=(.49*cluster+.32*mark)*(.58+age)
 const gust=(.18+.16*(cluster+1)+.09*mark)*(scar?.73:1)
 const strand=strips[mode]
 const first=g.f.length
 for(let i=0;i<strand.length;i++){
   const [u,n]=strand[i],a=dir+u*(curve+twist*.18)
   const tip=scar?u*(1-.18*u**3):u
   const span=L*tip*(1-(.24+.085*tired)*tip*tip*sag)
   const ht=L*tip*(lift-sag*tip+.073*sin(PI*tip)+.042*cluster*tip**3)
   const X=p[0]+cos(a)*span,Y=p[1]+ht,Z=p[2]+sin(a)*span
   const edge=w*(.16+.91*max(0,sin(PI*u**.82))**.35)*(1-.88*u**3)
   const roll=bank*(.9-.48*u)+twist*u*(.55+u)
   const shade=(.66+.44*u+.125*sin(PI*u))*(1+.046*cluster)
   for(let q=0;q<n;q++){
     const side=n===1?0:q*2/(n-1)-1
     const offset=side*edge*(1+side*.12*cluster)
     const brown=dry*u**3*(.74+.26*side)
     const hue=shade*(side?1+(.085+.12*roll)*side:n===3?1.19:1)
     const colour=[c[0]*hue*(1+1.31*brown),c[1]*hue*(1-.34*brown),c[2]*hue*(1-.46*brown)]
     const pos=[X-sin(a)*offset,Y+roll*offset-.29*Math.abs(offset),Z+cos(a)*offset]
     // The fissure starts just beyond the last ridge. The two dry margins
     // end at different lengths and keep moving with the parent pinna.
     if(scar&&mode===3&&i===strand.length-1){
       for(const s of [-1,0,1]){
         const pull=s===0?.103:s<0?.034:0,dx=L*pull
         const shear=s*w*.24
         g.v([X-cos(a)*dx-sin(a)*shear,Y-dx*(lift-1.6*sag)+shear*roll,Z-sin(a)*dx+cos(a)*shear],
           colour,.5+.28*s,u-pull,baseFlex+gust*(u-pull))
       }
     }else g.v(pos,colour,.5+.5*side,u,baseFlex+gust*u*(.68+.32*u+.09*side*u))
   }
 }
 if(mode===1){g.grid(first);g.grid(first+2);return}
 const a=first+1,b=a+1
 if(mode===3){
   // Two ridges. The last three vertices form an actual V cut when torn.
   const d=a+3,e=d+1,h=d+2
   g.i.push(a,first,b,b,first,b+1)
   g.grid(a,3);g.grid(b,3)
   if(scar)g.i.push(d,e,h+1,h+1,e,h+2,e,h,h+2,h+2,h,h+3)
   else g.i.push(d,e,h+1,h+1,e,h)
 }else{
   g.i.push(a,first,b)
   const last=a+2*(strand.length-3)
   for(let v=a;v<last;v+=2)g.grid(v)
   g.i.push(last,last+1,last+2)
 }
}
const taper=[[0,1],[.41,2],[1,1]],clean=[[0,2],[.454,2],[1,2]]
const curled=[[0,1],[.288,2],[.634,2],[1,1]],ridged=[[0,1],[.274,3],[.682,3],[1,1]]
const trailing=[[0,1],[.2,2],[.449,2],[.71,2],[1,1]]
const strips=[taper,clean,curled,ridged,trailing]
// All leaflets start on a measured rachis. The local slope turns down toward
// the older tips. The terminal spine and both halves share the same wind weight.
export function palmFan(b,v,rng,axis,form){
 const g=b.get('lamina'),w=b.get('bark'),az=rng()*tau
 const arch=v.palmType==='arch',stilt=v.palmType==='stilts'
 const reach=form.reach*min(1.3,Math.max(.7,v.h/form.h))
 const high=highPalmCrown(v,axis,reach)
 const n=form.fronds+floor(rng()*3)
 for(let j=0;j<n;j++){
  const age=(j+.21*rng())/n,a=az+j*2.399963+.29*(rng()-.5)
  const baseHeight=v.h-.063-v.r*(1.46*age+.09*rng())
  const o=axis(v,baseHeight),d=v.r*(.68+.21*age)
  const curve=.43*(rng()-.5),roll=.47*(rng()-.5),fade=rng()*.91
  const spread=reach*(.54+.56*sin(PI*(.03+.865*age)))*(.94+.26*rng())
  const lift=1.38-1.48*age**1.72+.156*(rng()-.5)+(!arch&&!stilt?.257*age**2:0)
  // Mature outer fronds bow more; the young, upright spear stays stiff.
  const wave=high?sin(j*3.761+az+fade*2.7):0
  const bow=high ? .397+.941*Math.sqrt(age)+.28*rng()+age*(.146*wave+.124*age)
                 : .423+.916*Math.sqrt(age)+.28*rng()
  const tone=times(stilt?[.154,.285,.056]:arch?[.088,.243,.088]:[.118,.283,.064],
    (1.21-.56*age)*(.84+.28*rng()))
  const counts=stilt?15:arch?27:25
  const segments=counts+3
  const chord=[drift(o,a,.59*d,-.056)],rr=[.37*d]
  for(let i=1;i<=segments;i++){
   const t=(i-.5)/segments,theta=high?lift-bow*(.72*t+.28*t*t)+.06*wave*sin(PI*t):lift-bow*(.82*t+.18*t*t)
   const L=spread/segments
   chord.push(drift(chord.at(-1),a+curve*t,cos(theta)*L,sin(theta)*L))
   rr.push((.077*d+.022)*(1.04-.987*i/segments)+.09*d*(1-t)**12)
  }
  // Leaf base broadens into the crownshaft.
  const base=axis(v,baseHeight-.236)
  const collar=drift(base,a,d*.79)
  w.branch([collar,drift(o,a,d*.88,-.057),chord[1],chord[3]],[d*.31,d*.41,rr[1]*1.17,rr[3]*.87],
     times([1.13,1.43,.57],1.21-.71*age),5,6,.83)
  const first=g.f.length
  g.branch(chord,rr,times([.357,.428,.121],1.17-.62*age),segments/2,3,.63)
  for(let i=first;i<g.f.length;i++)g.f[i]=.38*(floor((i-first)/4)*2/segments)**2
  for(let k=3;k<=segments;k++)for(let side of [-1,1]){
    if(k<segments-1&&age>.66&&rng()<.044)continue
    const t=k/segments,u=(k-2)/(segments-1)
    const p=k%2?mid(chord[k-1],chord[k+1],.5):chord[k],tilt=roll*sin(PI*t)*side,phi=a+curve*t
    const patch=sin(k*.76+fade*3+side*2.3)+.48*cos(1.81*k+side)
    // Clustered, differently inclined fans on the stilt form.
    const group=stilt?sin(floor((k+side)*.43)*2.34+fade*3.4):0
    const angle=phi+side*(1.37-.821*u**2.16+.082*patch+.096*(rng()-.5)+.113*group)
    const L=spread*(stilt?.262:arch?.223:.265)*(.19+.84*pow(sin(PI*u),.58))*(.796+.33*rng()+.101*patch)
    const w=spread/segments*(stilt?.656+.151*group:arch?.453:.551)*(.82+.21*rng())*(1-.56*u**5)
    const liftTip=.218-.356*t+.192*patch+.28*rng()+tilt-.193*age+.19*group
    const droop=.293+.247*age+.39*rng()
    const c=times(tone,.847+.286*rng()+.076*patch)
    const sway=.172+.16*rng(),curvature=-side*(.138+.085*rng())
    const socket=.38*(t*t+(k%2)/(segments*segments))
    if(!high){
      fullPinna(g,p,angle,L,w,liftTip,droop,c,sway+tilt,curvature,socket,stilt&&k%3===0,fade,side,patch)
      continue
    }
    // Adjacent fingers move together, with occasional gaps and longer,
    // individually rolled fingers. Use no extra draws or random samples.
    const cluster=sin(k*.81+side*2.24+j*1.72+fade)+.33*group
    const mark=sin(k*19.7+side*8.46+fade*16.8+j*4.137)
    const older=age>.56&&mark>.905
    const long=L/spread
    const featured=long>.165&&(older||mark<(arch?-.968:-.981)||stilt&&k%5===0&&mark<-.9)
    const length=L*(1+.116*cluster+.066*mark-(older?.059:0))
    const depth=droop*(.93+.126*cluster)+.136*age-.074*mark
    // A hard knee is apparent in profile when the leaf is both long
    // and heavily bowed. Spend the extra span there, even at distance.
    const bend=depth*length/spread
    const mode=featured?3:long<(arch?.144:.163)&&bend<.142?0:bend>.238?4:bend<.119?1:2
    const slope=liftTip+.172*cluster+.081*mark
    const wide=w*(.95+.087*wave+.098*cluster)
    pinna(g,p,angle+side*(.096*cluster+.062*mark),length,wide,slope,depth,c,
      sway+tilt+.179*patch,curvature,socket,age,cluster,mark,mode)
  }
 }
 const top=axis(v,v.h-.115)
 for(let i=0;i<5;i++){
  const a=az+i*2.4,scale=reach*(.25+.18*rng())
  budLeaf(g,top,a,scale*(.13+.47*rng()),.047+.071*rng(),scale,.173*scale,.52,
    times([.364,.534,.091],.71+.39*rng()),i,.42,8)
 }
 // Old petioles bend toward gravity. A few decaying leaflet remnants are retained.
 for(let i=0;i<(arch?8:5);i++){
  const a=az+2.4*i+.27*rng(),z=v.h-v.r*(1.32+.762*rng()),base=axis(v,z)
  const L=min(v.h*.34,reach*(.28+.28*rng()))
  const pts=Array.from({length:11},(_,j)=>{
   const t=j/10;return drift(base,a+sin(t*3)*.116,v.r*.62+L*(.84*t-.653*t*t),L*(.19*t-1.13*t*t))
  })
  const color=times([.902,.653,.395],.656+.391*rng())
  w.branch(pts,pts.map((_,j)=>v.r*(.263-.257*j/10)),color,10,5,.871)
  for(let k=3;k<=9;k++){
   const span=L*(.055+.144*rng())
   budLeaf(g,pts[k],a+(k%2?1:-1)*1.31,span,span*.145,-span*1.83,.043,.19,
    times([.269,.153,.033],.7+.3*rng()),k,.143)
  }
 }
}
