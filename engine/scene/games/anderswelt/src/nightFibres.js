import {DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping} from 'three/webgpu'

const {min,max,ceil,floor,cos,sin,sqrt,PI}=Math

// One sample serves two scales. RG store the integrated coverage of ribs and
// capillaries. BA carry the signed edge distance and its local intensity for
// magnification. Minification uses coverage, never averaged distance as a mask.
export function fibrePlate(size,repeat=false){
  const data=new Uint8Array(size*size*4)
  function segment(x,y,u,v,radius,light,fine){
    const dx=u-x,dy=v-y,inv=1/(dx*dx+dy*dy||1)
    const pad=radius+2
    const l=ceil(min(x,u)-pad-.5),r=floor(max(x,u)+pad-.5)
    const top=ceil(min(y,v)-pad-.5),bottom=floor(max(y,v)+pad-.5)
    for(let j=top;j<=bottom;j++){
      if(!repeat&&(j<0||j>=size))continue
      const row=((j%size+size)%size)*size
      for(let i=l;i<=r;i++){
        if(!repeat&&(i<0||i>=size))continue
        const a=i+.5-x,b=j+.5-y,t=max(0,min(1,(a*dx+b*dy)*inv))
        const ex=a-t*dx,ey=b-t*dy,d2=ex*ex+ey*ey
        if(d2>=pad*pad)continue
        const k=(row+((i%size+size)%size))*4
        const inside=radius-sqrt(d2)
        // Convolution with a one-texel box also conserves subtexel strands.
        const area=max(0,min(1,radius*2,inside+.5))
        const channel=k+(fine?1:0)
        data[channel]=max(data[channel],Math.round(light*area*255))
        const sdf=min(255,Math.round(128+inside*63))
        if(sdf>data[k+2]||(sdf===data[k+2]&&light*255>data[k+3])){
          data[k+2]=sdf
          data[k+3]=Math.round(light*255)
        }
      }
    }
  }
  function texture(name){
    const map=new DataTexture(data,size,size)
    map.name=name
    if(repeat)map.wrapS=map.wrapT=RepeatWrapping
    map.magFilter=LinearFilter
    map.minFilter=LinearMipmapLinearFilter
    map.anisotropy=4
    map.generateMipmaps=true
    map.needsUpdate=true
    return map
  }
  return {size,segment,texture}
}

// Reuse the exact Bezier paths from the day plate. Do not consume any draws
// from the leaf generator's random stream or change tears and normal maps.
export function leafFibres(plate,id,size,random){
  const ox=id%2*size,oy=(id>>1)*size
  const density=plate.size/(2*size)
  function stroke(x,y,u,v,r,gain,fine=false){
    if(min(x,u)<3||max(x,u)>size-3||min(y,v)<3||max(y,v)>size-3)return
    plate.segment((ox+x)*density,(oy+y)*density,(ox+u)*density,(oy+v)*density,
      r*density,gain,fine)
  }
  // The continuous midrib is evaluated analytically in the leaf shader.
  return (curve,dir)=>{
    const point=t=>{
      const a=1-t
      const at=k=>a*a*a*curve[k]+3*a*a*t*curve[k+2]+3*a*t*t*curve[k+4]+t*t*t*curve[k+6]
      return [at(0),at(1)]
    }
    const gain=.64+.28*random(),scale=id<2?1:id===2?.49:.71
    let [x,y]=point(0)
    for(let j=1;j<=48;j++){
      const t=j/48,[u,v]=point(t)
      stroke(x,y,u,v,(.97-.61*t)*scale,gain*(1-.46*t*t))
      x=u;y=v
    }
    // Fine vessels fork along the growth direction. Occasional links between
    // adjacent forks leave small, irregular cells with dark interiors.
    const spacing=scale*scale
    for(const sign of [-1,1]){
      let prev
      for(let t=.055+random()*.094;t<.9;t+=.062+random()*.104){
        const reach=.027+random()*.101,rise=sign*spacing*(11+random()*34)
        const glint=random(),bend=random()-.5
        let [x,y]=point(t)
        if(glint>.89)stroke(x,y,x,y,1.08*scale+.28,1)
        let fork
        for(let j=1;j<=12;j++){
          const a=j/12,arch=sin(PI*a)
          const [px,py]=point(t+reach*a)
          const u=px+dir*arch*6*bend
          const v=py+rise*(a*(1.61-.61*a)+arch*bend*.23)
          stroke(x,y,u,v,(.61-.27*a)*scale,(.42+.26*glint)*(1-.43*a),true)
          if(j===6){
            fork=[u,v]
            if(prev&&glint<.37&&id<2){
              const k=(u+prev[0])/2+dir*3,h=(v+prev[1])/2+rise*.14
              stroke(...prev,k,h,.34,.28,true)
              stroke(k,h,u,v,.36,.33,true)
            }
          }
          x=u;y=v
        }
        if(glint>.51){
          const k=fork[0]+dir*(7+random()*14),h=fork[1]+rise*.12
          stroke(...fork,k,h,.38*scale,.39,true)
          stroke(k,h,k+dir*9,h+rise*.28,.29*scale,.21,true)
          if(glint>.87)stroke(...fork,...fork,1.09*scale,1,true)
        }
        prev=[x,y]
      }
    }
  }
}

// A seamless independent forest-floor network. The width and branching
// hierarchy are measured in texels, not in screen pixels. Build once per world.
export function soilFibres(random,route=null){
  const size=2048,plate=fibrePlate(size,true)
  const sign=()=>random()<.5?-1:1
  function grow(x,y,angle,length,width,power,order,origin=0){
    const count=ceil(length/4),step=length/count,phase=random()*6.28
    const curl=order===0&&random()<.17?sign()*(4+random()*5):0
    const offset=sign()*(2.5+random()*6)
    let next=.08+.21*random(),turn=0,px=x,py=y
    for(let i=1;i<=count;i++){
      const t=i/count
      turn=turn*.88+(random()-.5)*.084
      angle+=turn+sin(phase+t*10)*.027+curl*t*t*3/count
      const u=x+step*cos(angle),v=y+step*sin(angle)
      const strength=power*(.81+.19*cos(phase+t*13))*(1-t*t*.85)
      const radius=width*(1-.81*t)
      plate.segment(x,y,u,v,radius,strength,order===0)
      if(route)route(x,y,u,v,radius,strength,origin,step,order)
      if(order===2){
        const distance=offset*sin(PI*t)*(1.3+.6*cos(phase+t*21))
        const ax=u-distance*sin(angle),ay=v+distance*cos(angle)
        plate.segment(px,py,ax,ay,.56,strength*.56,true)
        if(route)route(px,py,ax,ay,.56,strength*.56,origin,step,0)
        px=ax;py=ay
      }
      origin+=step
      if(order>0&&t>next&&t<.87){
        const side=sign()
        if(random()<.38)plate.segment(u,v,u,v,radius+1.12,1)
        grow(u,v,angle+side*(.29+random()*.54),length*(.14+random()*.23),max(.48,radius*.73),.77*power,order-1,origin)
        next=t+.088+random()*.16
      }
      x=u;y=v
    }
  }
  for(let i=0;i<17;i++){
    const x=random()*size,y=random()*size,a=random()*PI
    // Both arms start with the same phase. Preserve the existing random stream.
    for(const dir of [0,PI])grow(x,y,a+dir,520+random()*860,.92+random()*.62,.68+random()*.32,2,i*316.69)
  }
  return plate.texture('Bodengeflecht')
}
