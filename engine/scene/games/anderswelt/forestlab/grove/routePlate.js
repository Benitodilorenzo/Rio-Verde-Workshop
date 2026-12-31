// The dirt and moss colour layers use RGB only. In their previously opaque
// alpha bytes store the first circular moment of distance along a filament.
// Averages remain continuous across a full cycle and across tile boundaries.
// No extra image, sampler, material or per-frame CPU upload.
export const wavelength=792
export function routePlate(atlas){
  const {data,width:n,height}=atlas.image
  if(n!==1024||height!==n)throw Error('Floor phase needs the scan grid')
  const stride=n*n*4,start=stride*8+3
  for(let i=0;i<stride;i+=4){data[i+start]=128;data[i+start+stride]=128}
  const {min,max,sqrt,cos,sin,PI,round,floor,ceil}=Math
  const factor=2*PI/wavelength
  function mark(x0,y0,x1,y1,radius,strength,origin,step,order){
    const x=x0*.5,y=y0*.5,u=x1*.5,v=y1*.5
    const dx=u-x,dy=v-y,inv=1/(dx*dx+dy*dy||1)
    // A soft two-sided margin supplies the response around a buried thread.
    // The thin line itself keeps the old high-resolution coverage and SDF.
    const pad=radius*.5+(order===2?3.2:1.88)
    const l=ceil(min(x,u)-pad-.5),r=floor(max(x,u)+pad-.5)
    const top=ceil(min(y,v)-pad-.5),bottom=floor(max(y,v)+pad-.5)
    const peak=strength*(order>0?126:82)
    const angle=origin*factor,arc=step*factor
    const cx=cos(angle),cy=sin(angle),sx=-cy*arc,sy=cx*arc
    for(let j=top;j<=bottom;j++){
      const row=(j&(n-1))*n
      for(let i=l;i<=r;i++){
        const a=i+.5-x,b=j+.5-y,t=max(0,min(1,(a*dx+b*dy)*inv))
        const ex=a-t*dx,ey=b-t*dy,d2=ex*ex+ey*ey
        if(d2>=pad*pad)continue
        const k=start+(row+(i&(n-1)))*4
        const priorU=data[k]-128,priorV=data[k+stride]-128
        const q=max(0,(sqrt(d2)-radius*.5)/(pad-radius*.5))
        const weight=peak*(1-q*q*(3-2*q))
        if(weight*weight<=priorU*priorU+priorV*priorV)continue
        data[k]=128+round(weight*(cx+t*sx))
        data[k+stride]=128+round(weight*(cy+t*sy))
      }
    }
  }
  return mark
}
