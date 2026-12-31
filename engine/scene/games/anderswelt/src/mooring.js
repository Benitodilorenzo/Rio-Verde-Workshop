import {clamp,smooth} from './terrain.ts'
const {sqrt,abs,min,max,hypot,cos,sin,exp}=Math
// Same diagonal as basin.js and the vertex shader. Calling the continuous
// wave at the centre instead can differ by more than a centimetre.
export function sheetLevel(x,z,t,wave){
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
  const b=wave(i+1,j,t),c=wave(i,j+1,t)
  return u+v<=1?wave(i,j,t)*(1-u-v)+b*u+c*v:
    wave(i+1,j+1,t)*(u+v-1)+b*(1-v)+c*(1-u)
}
function keepClear(a,u,v,margin){
  const nx=a.u-u,nz=a.v-v
  const radius=a.r*1.038+margin
  const d=nx*nx+nz*nz
  if(!d||d>=radius*radius)return
  const k=radius/sqrt(d)-1
  a.u+=k*nx;a.v+=k*nz
}
// A step can depress the overhanging rim. The ankle still has a hard
// clearance. Once the foot is deep underwater the shin meets the rim first.
function shoe(f,sn,cs){
  if(!f||f.y>.235)return
  const x=f.w==null?sn:sin(f.w),z=f.w==null?-cs:-cos(f.w)
  const touching=1-smooth(.061,.144,f.y)
  const tread=(1-smooth(.16,.33,-f.y))*touching
  const stop=.07*(1-tread)
  return {x:f.x+stop*x,z:f.z+stop*z,r:.117-.045*tread,
    toeX:f.x+.177*x,toeZ:f.z+.177*z,tread,touching}
}

// Localized bending is common to the mesh and the frog's landing mark.
// The circular midrib stays much stiffer than the rim.
export function submersion(a,x,z){
  const arc=(a.px*x+a.pz*z)/a.r
  const bend=smooth(-.148,.987,arc)
  return a.press*(.002+min(a.clearance??.22,.056+.254*a.r)*bend*bend)
}
// Tethered discs slide around a moving capsule. Project contacts in
// short steps, including contact between pads. The tether is a spring,
// Never an instantaneous snap back to an old centre.
export function moor(x,z,r){
  return {x,z,r,u:x,v:z,a:0,b:0,dx:0,dz:0,hull:0,
    press:0,rate:0,px:0,pz:0,sunk:false,splash:0,swim:0,contact:'',load:0}
}
export function pond(pads){
  let x0=0,z0=0,stamp=-1,sideX=0,sideZ=1,landing=0
  const nearby=[]
  return (t,p,swimming,left=null,right=null,hands=null,pelvis=null)=>{
    const step=t-stamp
    if(step===0&&x0===p.x&&z0===p.z)return
    const reset=step<=0||step>.38||stamp<0||hypot(p.x-x0,p.z-z0)>1.3
    if(reset){x0=p.x;z0=p.z;sideX=cos(p.angle);sideZ=sin(p.angle)}
    stamp=t
    const travelX=p.x-x0,travelZ=p.z-z0
    const speed=hypot(travelX,travelZ)
    if(speed>.0016){
      sideX=-travelZ/speed
      sideZ=travelX/speed
    }
    const n=reset?1:max(1,Math.ceil(step*75),Math.ceil(speed/.04))
    const dt=reset?.016:step/n
    nearby.length=0
    for(const a of pads){
      a.splash=0
      if(reset){
        a.u=a.x;a.v=a.z;a.dx=a.dz=a.a=a.b=0
        a.contact='';a.load=0
        a.press=a.rate=a.px=a.pz=0;a.sunk=false;a.swim=+swimming
      }
      // Keep still neighbours in the solve until the last moving leaf in
      // their cluster is at rest, even if the player has already swum on.
      if(abs(a.x-p.x)+abs(a.z-p.z)<11||abs(a.dx)+abs(a.dz)+abs(a.a)+abs(a.b)+abs(a.press)+abs(a.rate)>.0009)nearby.push(a)
    }
    for(const a of pads){
      if(nearby.includes(a))continue
      if(nearby.some(b=>abs(a.x-b.u)+abs(a.z-b.v)<3.9))nearby.push(a)
    }
    if(!nearby.length){x0=p.x;z0=p.z;return}
    const sn=sin(p.angle),cs=cos(p.angle)
    const shoes=swimming?[]:[shoe(left,sn,cs),shoe(right,sn,cs)].filter(Boolean)
    const airborne=!swimming&&left&&right&&min(left.y,right.y)>.148
    // On landing a foot may already be over a leaf. Let it bend there
    // before the lateral displacement can take up the entire overlap.
    landing=airborne?.31:reset?0:max(0,landing-step)
    const chest=pelvis?1-smooth(.113,.521,pelvis.y):0
    const fingertips=hands?.filter(h=>h.y<.103&&h.y>-.136)??[]
    for(let i=1;i<=n&&nearby.length;i++){
      const x=x0+travelX*(i/n),z=z0+travelZ*(i/n)
      for(const a of nearby){
        const {u,v,r}=a
        if(landing){a.startX=u;a.startZ=v}
        const slide=(u-x)*sideX+(v-z)*sideZ
        const sep=hypot(u-x,v-z)
        const bend=1-smooth(r+.3,r+1.17,sep)
        a.swim+=(+swimming-a.swim)*(1-exp(-dt*12.61))
        const give=.42+.83*a.swim
        const nudged=airborne?0:bend*(slide<0?-1:1)*min(15,speed/(n*dt)*8.31)*give
        a.a+=(nudged*sideX-12.65*(u-a.x)-5.29*a.a)*dt
        a.b+=(nudged*sideZ-12.65*(v-a.z)-5.29*a.b)*dt
        a.u+=a.a*dt;a.v+=a.b*dt
        a.hull=.153+.374*a.swim+.081*chest*(1-a.swim)
      }
      for(let k=0;k<8;k++){
        for(let l=0;l<nearby.length;l++){
          const a=nearby[l]
          for(let j=0;j<l;j++){
            const b=nearby[j],x=a.u-b.u,z=a.v-b.v
            const target=(a.r+b.r)*1.02,dd=x*x+z*z
            if(dd>=target*target||dd<1e-12)continue
            const push=.501*(target/sqrt(dd)-1)
            a.u+=x*push;a.v+=z*push
            b.u-=x*push;b.v-=z*push
          }
        }
        // Elbows have more clearance when the swimmer opens the stroke.
        if(airborne)continue
        for(const a of nearby){
          const along=clamp((a.u-x)*sn-(a.v-z)*cs,-.081-.21*a.swim,.094-.065*a.swim)
          const bx=x+along*sn,bz=z-along*cs
          let nx=a.u-bx,nz=a.v-bz
          const d2=nx*nx+nz*nz
          const radius=a.r*1.028+a.hull
          if(d2<radius*radius){
            if(d2<.0000001){nx=sideX;nz=sideZ}
            else {const h=1/sqrt(d2);nx*=h;nz*=h}
            a.u=bx+radius*nx;a.v=bz+radius*nz
            const closing=min(0,nx*a.a+nz*a.b)
            a.a-=nx*closing;a.b-=nz*closing
          }
          for(const f of shoes)keepClear(a,f.x+x-p.x,f.z+z-p.z,f.r)
          for(const h of fingertips)keepClear(a,h.x+x-p.x,h.z+z-p.z,.012)
        }
      }
      for(const a of nearby){
        if(landing){
          const x=a.u-a.startX,z=a.v-a.startZ,d=hypot(x,z)
          if(d>dt*3.06){a.u=a.startX+x*(dt*3.06/d);a.v=a.startZ+z*(dt*3.06/d)}
        }
        // A tread loads a sector. A hip can part the leaves but does not
        // press the whole plate down like a foot. Only the hand emerging
        // through the surface can push the lip ahead of a swimmer.
        let dx=x-a.u,dz=z-a.v
        const gap=hypot(dx,dz)-a.r-a.hull
        let weight=airborne?0:(1-smooth(.021,.162,gap))*(.622-.436*a.swim-.132*chest)
        a.contact=weight?'leg':''
        for(const f of shoes){
          const tx=f.toeX+x-p.x-a.u,tz=f.toeZ+z-p.z-a.v
          const fx=f.x+x-p.x-a.u,fz=f.z+z-p.z-a.v
          const step=(1-smooth(.013,.146,hypot(tx,tz)-a.r))*f.tread*.948
          const shin=(1-smooth(f.r+.018,f.r+.109,hypot(fx,fz)-a.r))*.726*f.touching
          if(step>weight&&step>=shin){weight=step;dx=tx;dz=tz;a.contact='toe'}
          else if(shin>weight){weight=shin;dx=fx;dz=fz;a.contact='shin'}
        }
        for(const h of fingertips){
          const hx=h.x+x-p.x-a.u,hz=h.z+z-p.z-a.v
          const skim=(1-smooth(.032,.118,hypot(hx,hz)-a.r))*(1-smooth(.031,.119,abs(h.y)))*.478
          if(skim>weight){weight=skim;dx=hx;dz=hz;a.contact='hand'}
        }
        a.load=weight
        const approach=weight>a.press?18.31:7.84
        a.rate+=dt*(approach*approach*(weight-a.press)-1.51*approach*a.rate)
        a.press=clamp(a.press+dt*a.rate,-.09,1)
        if(weight>.0001){
          const h=1/max(.01,hypot(dx,dz))
          const follow=1-exp(-dt*(abs(a.px)+abs(a.pz)>.004?16.51:164))
          a.px+=(dx*h-a.px)*follow;a.pz+=(dz*h-a.pz)*follow
        }
        if(!a.sunk&&a.press>.49){a.sunk=true;a.splash=1}
        if(a.sunk&&a.press<.156){a.sunk=false;a.splash=-1}
        if(!weight&&abs(a.rate)+abs(a.press)<.00034)a.press=a.rate=a.px=a.pz=0
        a.dx=a.u-a.x;a.dz=a.v-a.z
        if(abs(a.dx)+abs(a.dz)+abs(a.a)+abs(a.b)<.00091){
          a.dx=a.dz=a.a=a.b=0;a.u=a.x;a.v=a.z
        }
      }
    }
    x0=p.x;z0=p.z
  }
}
