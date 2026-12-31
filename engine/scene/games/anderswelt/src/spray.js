import { featherPrints } from './palms.js'
import * as T from 'three/webgpu'
import { dice,tau } from './terrain.ts'

// Each quadrant is a different ramified shoot. R contains the blade lightness
// and age, GB are the two components of a folded leaf normal. Alpha keeps the
// actual holes between leaves. Draw in unlit space so both sides can receive
// sunlight, quiet moonlight and transmission through young leaves.
export function leafPrints(){
  const cell=768, img=document.createElement('canvas')
  img.width=4*cell
  img.height=2*cell
  const p=img.getContext('2d',{alpha:true}),{cos,sin,PI}=Math
  const rgba=(value,x,z)=>'rgb('+Math.round(value)+','+Math.round(x)+','+Math.round(z)+')'
  p.lineCap='round'
  // Columns 1–2 remain the dense thicket / climber prints and 3 holds
  // palm pinnae. The last column contains four narrower, open twigs.
  // Crown, reflection and shadow passes all read the same silhouette.
  for(let slot=0;slot<8;slot++){
    const id=slot%4, crown=slot>=4
    const r=dice(76617+slot*1733),waxy=id===1, narrow=id===2, round=id===3
    p.save()
    p.translate(cell*(crown?3.25+.5*(id%2):id%2+.5),cell*(1+(id>>1)))
    p.scale(cell/(crown?2048:1024),-cell/1024)
    let gap=false
    function twig(x,y,u,v,width,upper=false) {
      const dx=v-y,dy=x-u,inv=width/Math.sqrt(dx*dx+dy*dy+.01)
      const c=rgba(25+(upper?27:4)+r()*21,126,126)
      if(gap)return
      p.fillStyle=c
      p.beginPath()
      p.moveTo(x-dx*inv,y-dy*inv)
      p.lineTo(x+dx*inv,y+dy*inv)
      p.lineTo(u+dx*inv*.58,v+dy*inv*.58)
      p.lineTo(u-dx*inv*.58,v-dy*inv*.58)
      p.closePath()
      p.fill()
    }
    function leaf(x,y,a,len,w,prime=false) {
      const s=sin(a),c=cos(a)
      // Clip whole leaves before painting, never crop a blade into a straight
      // edge at the side of the atlas or into an adjacent species.
      if(Math.abs(x+c*len)+w*.67>495||y+s*len>1004||y+s*len<41)return
      const roll=(r()-.53)*1.48,pitch=(r()-.5)*1.01
      const shoot=(prime?143:91)+r()*75+(y-320)*.032
      const bend=(r()-.5)*w*1.03,age=r()
      const pointed=narrow?.57:waxy?.42:.35
      const reach=w*(.71+r()*.53)*(crown?1.12:1)
      // Let the gaps between neighbouring laterals survive minification.
      // The terminal leaves stay intact. Thin inside the twig only after
      // consumption its random stream, so the surrounding tree stays fixed.
      if(gap||!prime&&age<(waxy?.16:round?.21:.12))return
      p.save()
      p.translate(x,y)
      p.rotate(a)
      for(const side of [-1,1]){
        const curve=.54*roll+side*(.21+.114*age)
        const nx=128+111*(curve*-s+pitch*c)
        const ny=128+111*(curve*c+pitch*s)
        const light=shoot+17*side+(crown?roll*27+pitch*24:0)
        const stripe=p.createLinearGradient(0,0,len,side*reach*.17)
        stripe.addColorStop(0,rgba(light*.65,nx-pitch*11,ny+pitch*9))
        stripe.addColorStop(.52,rgba(light,nx,ny))
        stripe.addColorStop(1,rgba(light+24,nx+27*c,ny+27*s))
        p.fillStyle=stripe
        p.beginPath()
        p.moveTo(0,0)
        p.bezierCurveTo(len*.14,side*reach+ bend*.61,len*(1-pointed),bend+side*reach*(round?1.57:1.04),len,bend)
        p.quadraticCurveTo(len*.49,bend*1.02,0,0)
        p.fill()
        if(len>47){
          p.strokeStyle=rgba(light+19,nx-11*side,ny+side*9)
          p.lineWidth=.86
          for(let k=1;k<=5;k++){
            const t=k*.137
            const width=sin(PI*t)*side*reach*.76
            const curve=bend*(t*2-t*t)
            p.beginPath()
            p.moveTo(t*len,curve)
            const f=.17-.1*t
            p.quadraticCurveTo(len*(t+.052),curve+width*.62,(t+f)*len,curve+width*.71)
            p.stroke()
          }
        }
      }
      p.lineWidth=Math.max(.56,reach*.047)
      p.strokeStyle=rgba(shoot+38,133,132)
      p.beginPath()
      p.moveTo(-2,0)
      p.quadraticCurveTo(len*.49,bend*1.02,len,bend)
      p.stroke()
      p.restore()
    }
    function sideBranch(x,y,a,reach,count,scale) {
      const sway=r()*.38-.19
      let u=x,v=y
      for(let j=1;j<=count;j++) {
        const t=j/count
        const next=a+sway*t*2+sin(j*3.1)*.067
        let cx=u+cos(next)*reach/count, cy=v+sin(next)*reach/count
        if(Math.abs(cx)>462||cy>959)break
        twig(u,v,cx,cy,scale*((1-t)*2.12+.55),true)
        const l=(waxy?113:round?88:narrow?114:69)*scale*(1.12-.43*t)*(crown?1.12:1)
        const width=waxy?.255:round?.367:narrow?.147:.264
        for(const sign of [-1,1]){
          if(j<2&&r()<.23)continue
          const a0=next+sign*(.39+r()*.58+.37*(1-t))
          const t0=r()*.36
          const sz=l*(.79+.41*r())
          leaf(cx+(u-cx)*t0,cy+(v-cy)*t0,a0,sz,sz*width*(.69+r()*.49),j===count)
        }
        if(j===count)leaf(cx,cy,next+.12,l*.87,l*width*.85,true)
        u=cx;v=cy
      }
    }
    let x=0,y=8, phase=r()*tau
    if(crown){
      // Alternating side branches in uneven groups. A terminal tuft and
      // two long lower spurs break the outline in the coarse mips as well.
      const tiers=[11,9,13,10][id]
      for(let i=1;i<=tiers;i++){
        const u=(i+r()*.54-.27)/tiers
        const cx=sin(u*6+phase)*40+sin(u*14+phase)*13,cy=43+815*u
        twig(x,y,cx,cy,9.5-7.9*u)
        const side=(i+id)%2?1:-1
        const yaw=side*(1.38-.63*u+(r()-.47)*.65)
        const at=.54+.45*r(),sx=x+(cx-x)*at,sy=y+(cy-y)*at
        const length=(.55+.45*sin(u*PI))*(301+r()*141)
        const n=waxy?5:narrow?8:6
        sideBranch(sx,sy,PI*.5+yaw,length,n,.91+r()*.29)
        if((i+id)%3===1||i===tiers-1)
          sideBranch(x,y,PI*.5-yaw*.87,length*.87,n-1,1.04)
        x=cx;y=cy
      }
      sideBranch(x,y,PI*.5,90,3,.94)
      p.restore()
      continue
    }
    const bands=waxy?12:narrow?19:15
    for(let i=1;i<=bands;i++){
      const u=i/bands
      const cx=sin(u*8+phase)*26+sin(u*21+phase)*10, cy=31+884*u
      const length=(waxy?372:round?406:352)*(.36+.67*sin(Math.pow(u,.74)*PI)**.63)
      twig(x,y,cx,cy,(1-u)*7+1)
      for(let j=0;j<(waxy?1+(r()<.44):1+(r()<.72));j++){
        const side=(i+j)%2?1:-1
        const angle=PI*.5+side*(.91+.51*r()-.46*u)
        const t=r()*.61
        const f=cx+(x-cx)*t,g=cy+(y-cy)*t
        // Leave whole windows in the busy centre of the print. Holes
        // between individual leaves alone disappear in the lower mips.
        gap=j===1&&(i+id)%3===1
        sideBranch(f,g,angle,length*(.63+r()*.47),waxy?6:8,.78+r()*.39)
        if((i%3===1&&j===0)||(!waxy&&r()<.31))sideBranch(f,g,angle-.57*side,length*.69,5,.88)
        gap=false
      }
      x=cx;y=cy
    }
    leaf(x,y,1.56,76,15,true)
    p.restore()
  }
  featherPrints(p,cell)
  const map=new T.CanvasTexture(img)
  map.name='Lianen und Blattzweige'
  map.anisotropy=4
  return map
}
