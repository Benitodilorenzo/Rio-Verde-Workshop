// On the lake bank, the exposed piles of cellulose carry the same folded
// surface from buried toe to shaft. Their flanks descend well below the
// crest. Friction against the stony foreshore has twisted the lower lips.
import {hill,registerToe,smooth,clamp,tau} from './terrain.ts'
const {cos,sin,min,max,PI}=Math

export const shoreRows=37
export function shoreSails(trunk,foot,feet,n,side,p,m,r,h0,colour) {
  const {first}=foot
  const stride=n+1
  const center=first+shoreRows*stride
  // Stop the top of each buttress in the first straight section. Inherit
  // exactly the radial grain and all material coordinates of the parent.
  for(let k=0;k<n;k++){
    const f=k/side
    const j=Math.round(f), tip=feet[j%feet.length]
    const s=f-j, gap=Math.abs(2*s), edge=smooth(.021,.921,gap)
    const la=tip.a+(j===feet.length?tau:0)
    const angle=feet[Math.floor(f)].a+(f%1)*((feet[Math.floor(f)+1]?.a??feet[0].a+tau)-feet[Math.floor(f)].a)
    const ax=trunk.p[3*(center+k)]-p[0]
    const az=trunk.p[3*(center+k)+2]-p[2]
    const flat=angle-la
    const profile=1-smooth(.017,.791,gap)
    const span=tip.l
    const phase=tip.a*6.8
    const ridge=cos(7.1*flat+phase)
    const biggest=clamp(.148*span)
    const toe=1-smooth(.143,.997,gap)
    for(let i=0;i<shoreRows;i++) {
      const t=max(0,(i-1)/(shoreRows-1)),u=1-t
      const id=first+i*stride+k
      const rs=sin(PI*t)
      const raw=u*toe
      const l=span*raw
      const shear=.077*sin(raw*5.26+phase)*sin(PI*raw)+tip.curl*raw
      const mid=3.62*t+phase+7*s
      const buckle=sin(mid+raw*5.13)*rs
      const warp=.089*rs*(sin(11.32*raw+phase)+.629*sin(25.4*raw-phase)+.46*sin(32.3*raw+phase*2))
      // Each groove is shared by its neighbours. Its compression and
      // angle must agree from both sides or the folds invert at the seam.
      const groove=smooth(.471,.983,gap)
      const turn=la+shear+flat*(1-.231*u*(1-groove))*(r/(r+l))
      const radius=r*(.951+.062*ridge*(1-groove)-.122*edge)+l+
        (warp+.148*buckle)*(1-groove)
      const sand=turn+sin(phase+8*flat+raw*8.82)*.023*rs*(1-groove)
      const shift=(1-smooth(.431,.994,t))*(.963+.037*profile)
      const innerShift=.319*shear*rs
      const X=p[0]+ax+(cos(sand)*radius-ax)*shift-sin(la)*innerShift
      const Z=p[2]+az+(sin(sand)*radius-az)*shift+cos(la)*innerShift
      const dirt=hill(X,Z)
      const bed=max(-.288,dirt)-.047
      const billow=.134*sin(2*mid+raw*6.4+flat*12)+.133*cos(11.27*raw-1.1*phase)
      const line=profile*(1+.139*buckle+.143*billow)
      const lift=(p[1]+h0-bed)*t**(4.43+edge*.912)
      // Long backs arch from shallow water, with low side runnels.
      const rib=(2.42+biggest*2.77+.29*ridge)*t**2.31*u*1.14
      const knuckle=rs*(.212*buckle+.057*cos(31.37*s+phase)+billow)
      const Y=i===0?dirt-.544:bed+lift+line*rib+
        (1-edge)*(.47+biggest)*knuckle+(.196+.31*profile)*u*rs
      const radial=(.87+.19*profile+.083*cos(27*s+buckle*4+phase)*(1-groove))
      const shade=(.494+.351*smooth(-.11,1.34,Y-bed)+.192*profile)*radial
      const inherit=smooth(.62,.976,t)
      const course=Y-p[1]-l*(1-smooth(.46,1,t))-.14*rs
      for(let d=0;d<3;d++){
        trunk.p[3*id+d]=[X,Y,Z][d]
        trunk.c[3*id+d]=colour[d]*shade*(1-inherit)+trunk.c[3*(center+k)+d]*inherit
      }
      const thickness=1+.3*profile
      trunk.uv[2*id]+=s*(thickness-.91)*rs+.076*buckle
      trunk.uv[2*id+1]=course/3.75
      trunk.f[id]=course
      trunk.patina[id]=.143+.57*profile*rs+.173*cos(phase+u*7-flat*12)
      trunk.elevation[id]=Y-dirt
      if(k%side===0 && i>0&&i%2===1){
        if(Y>dirt+.048&&dirt>-.117)registerToe(X,Z,.71,min(.395,Y-dirt))
      }
    }
  }
  for(let i=0;i<shoreRows;i++){
    const a=first+i*stride,b=a+n
    for(let k=0;k<3;k++){
      trunk.p[3*b+k]=trunk.p[3*a+k]
      trunk.c[3*b+k]=trunk.c[3*a+k]
    }
    trunk.f[b]=trunk.f[a]
    trunk.elevation[b]=trunk.elevation[a]
    trunk.uv[2*b+1]=trunk.uv[2*a+1]
    trunk.uv[2*b]=Math.round(trunk.uv[2*b])+trunk.uv[2*a]
    trunk.patina[b]=trunk.patina[a]
  }
}
