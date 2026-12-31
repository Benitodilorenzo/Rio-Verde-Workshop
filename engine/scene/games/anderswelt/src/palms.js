import {dice,tau} from './terrain.ts'
import {drift,off,times,mid} from './mesh.js'
import {budLeaf} from './arbor.js'
const {cos,sin,PI,pow,round,floor,min}=Math

// Pinnae emerge in alternating pairs, not from a single sawtooth outline.
// Tip, notch, torn margins and degree of loss differ with leaf age. The
// third column of the shoot atlas carries both halves of these folds.
export function featherPrints(p,cell) {
  function pen(l,x,z){return 'rgb('+round(l)+','+round(x)+','+round(z)+')'}
  for(let id=0;id<4;id++){
    const r=dice(937689+id*1739), old=id===3, narrow=id===0
    p.save()
    p.translate(cell*(2.25+.5*(id%2)),cell*(1+(id>>1)))
    p.scale(cell/1024,-cell/1024)
    p.beginPath()
    p.rect(-253,1,506,1021)
    p.clip()
    const n=[49,41,38,33][id]
    for(const side of [-1,1]){
      const spine=.11*r(),phase=r()*tau
      for(let j=0;j<n;j++){
        const f=(j+.6*r())/n
        const base=62+f*835
        if(r()<(old?.21:narrow?.081:.02))continue
        const ends=.245+pow(Math.max(.01,sin(PI*(f*.947+.049))),.63)*.8
        const w=(narrow?13.5:old?12.8:17.2)*(.61+.53*r())*(1-.37*f*f)
        const spread=213*(.82+.31*r())*ends*pow(1-.569*f,.34)
        const slope=(f*.13+spine+.25+r()*.05)*spread-21
        const shape=(old?69:id===1?32:47)*(.34+r())
        const length=old?r()*.51+.49:r()<.061?.63+r()*.29:1
        const eye=sin(7*f+phase)*18+95+r()*58
        const shade=eye*(old?.854:1)
        const u=(f-.34)*48+136+r()*19
        const v=126+r()*98-48
        p.save()
        p.translate(0,base)
        p.scale(side,1)
        const blade=(u,sgn)=>{
          const norm=pow(sin(Math.max(0,Math.min(1,u))*PI),.44)
          const t=u*length, bend=shape*(1.59*t*t-.59*t)
          return [t*spread+slope*.002*w*norm*sgn,slope*t+bend+w*norm*(1.34-.72*u)*sgn+sin(5.1*u+f*18)*3.1*u]
        }
        for(const half of [-1,1]){
          p.beginPath()
          p.moveTo(0,0)
          for(let l=1;l<10;l++){
            const t=l/9
            p.lineTo(...blade(t,half*((r()<.046||old&&r()<.24)?.48:1)))
          }
          for(let l=9;l>=0;l--)p.lineTo(...blade(l/9,-half*.023))
          p.fillStyle=pen(shade*(half>0?.83:1.04),u+side*half*31,v+half*22)
          p.fill()
          for(let i=0;i<2;i++){
            p.beginPath()
            for(let l=1;l<=9;l++)p.lineTo(...blade(l/9,half*(.29+i*.39)))
            p.strokeStyle=pen(shade*(half>0?.91:1.13),u+side*half*20,v+half*16)
            p.lineWidth=.94
            p.stroke()
          }
        }
        p.beginPath()
        p.moveTo(0,0)
        for(let l=1;l<10;l++)p.lineTo(...blade(l/9,0))
        p.lineWidth=1.81
        p.strokeStyle=pen(eye+50,u+31,126)
        p.stroke()
        p.restore()
      }
    }
    for(let i=0;i<6;i++){
      p.beginPath();p.moveTo(-2,851)
      p.quadraticCurveTo(i*7-22,957,i*19-54,1007-27*r())
      p.quadraticCurveTo(i*4-7,934,7,868)
      p.fillStyle=pen(104+r()*51,144,122+r()*56);p.fill()
    }
    for(const side of [-1,1]){
      p.beginPath()
      p.moveTo(-.72*side,2)
      p.lineTo(side*13.4,2);p.lineTo(side*9.5,160)
      p.lineTo(side*1.6,963);p.lineTo(-.72*side,946)
      p.fillStyle=pen(old?93:188+side*37,128+side*41,143);p.fill()
    }
    p.restore()
  }
}
function palmForm(v,q,a,f){
  const r=dice(v.seed+4109), size=min(2.93+2.25*r(),v.h*.528)
  const lank=v.z<148||v.seed%7===1
  const hips=12+floor(5*r())
  const bracts=lank?5:1+floor(3*r())
  const hue=r()
  for(let j=-bracts;j<hips;j++){
    const phi=a+j*2.39996+r()*.297
    const age=j<0?1.09+r()*.25:j/hips
    const shape=oldShape(age,j,r)
    const length=size*(.81+.28*r())*(j<0?.77:1)
    const w=length*(shape===0?.139:.155)*(.84+.37*r())
    const arch=(.135+.112*r()+.042*age)*length
    const steep=(1-age)*1.12-.521*age+r()*.25-.08
    const end=j<0?-1.31+r()*.47:steep
    const axis=length*cos(end)*(.97+r()*.07)
    const lift=sin(end)*length
    const yaw=.24*r()-.119
    const tilt=(r()*2-1)*.477
    const c=j<0?[.321,.232,.111]:[.176+.076*hue,.282+.074*hue,.121-.045*hue]
    f({o:off(q,0,-.021-age*.263,0),phi,shape,age,j,w,axis,lift,arch,yaw,tilt,c:times(c,.76+(1-age)*.34+r()*.23)})
  }
}
function oldShape(age,j,r){return j<0?3:age<.325?0:r()<.57?1:2}
function spine(f,t) {
  const {o,phi,axis,lift,arch,yaw,age}=f
  const L=axis*t+arch*(age<.5?-.4:.345)*sin(PI*t)
  return drift(o,phi+yaw*t,L,lift*t+arch*sin(PI*t))
}
export function palmCrown(b,v,p,a) {
  const g=b.get('spray')
  palmForm(v,p,a,f=>{
    const {w,phi,shape,age,yaw,tilt,c,j}=f
    const midU=.5625+(shape%2)*.125, y0=shape>1?0:.5
    const k=6
    g.reduce(k,2,w,'frond')
    for(let i=0;i<=k;i++){
      const t=i/k, base=spine(f,t), s=sin(PI*t)
      const width=w*(.94+.08*s)
      for(let l=-1;l<=1;l++) {
        const angle=phi+yaw*t*1.63+PI*.5
        const roll=sin(5.3*t+j)
        const hang=(.42+.45*age+.32*s+.13*roll)*width
        const delta=l*(tilt+.34*roll)*width-Math.abs(l)*hang
        const pt=drift(base,angle+.18*l*s,l*width,delta)
        const color=times(c,(.69+.38*t+.12*s)*(1+l*.094-.128*Math.abs(l)))
        const idx=g.v(pt,color,midU+l*.06195,y0+.001+.497*t,(.067+1.79*t*t)*(.93+l*.23))
        if(i<k&&l<1)g.grid(idx,3)
      }
    }
  })
}
// The crownshaft is ringed with overlapping persistent leaf bases, an
// emerging spear, fruit trusses and small independently moving leaf tips.
export function palmHeart(b,v) {
  const rng=dice(v.seed), a=tau*rng()
  const p=drift([v.x,v.y-.24,v.z],a,rng()*1.9,v.h)
  const g=b.get('lamina'), stalk=b.get('bark')
  const r=dice(v.seed+4235), color=[.834,.924,.425], thickness=min(v.r,.29)
  const deep=[.188,.31,.095],fresh=[.349,.482,.149]
  palmForm(v,p,a,f=>{
    const {o,phi,j,age}=f
    const stem=drift(o,phi,thickness*.41,-thickness*1.32)
    const start=spine(f,.095)
    const joint=mid(o,start,.59)
    stalk.branch([stem,mid(o,stem,.39),joint,start],[thickness*.41,thickness*.55,.061,.032],j<0?[1,.86,.54]:color,5,5,.67)
    if(j%2!==0)return
    for(let i=0;i<6;i++){
      const t=.1+.227*r(),base=spine(f,t)
      const h=-(.087+age*.64+r()*.56)*f.w
      const angle=phi+(i%2?1:-1)*(.87+.499*r())
      budLeaf(g,base,angle,(.66+.48*r())*f.w,.017+r()*.027,h,.098+.13*r(),r()*.47,
        times(j<0?[.33,.217,.092]:deep,.68+.58*r()),t*21,t*.54,4)
    }
  })
  for(let j=0;j<4;j++){
    const dir=a+j*2.4
    budLeaf(g,p,dir,.37+.57*r(),.112,1.3+r()*1.2,.12,r()*.58,times(fresh,.79+.31*r()),j,.73,6)
  }
  if(v.h>13||r()<.26)return
  const bunch=b.get('stone'), number=1+floor(r()*3)
  for(let j=0;j<number;j++){
    const w=a+j*2.4
    const hook=drift(p,w,.37,-.426),bottom=drift(hook,w,.13,-.716)
    stalk.branch([p,hook,bottom],[.055,.031,.011],color,5,5,.72)
    const mass=.061+r()*.051
    for(let i=0;i<17;i++){
      const t=i/19,stone=drift(mid(hook,bottom,t),w+i*2.4,mass*(1.41-.73*t))
      const q=mass*(1.21-.49*t)*(.73+.399*r())
      bunch.sphere(stone,q,q*1.16,q,times([.398,.221,.079],1.27-.47*t),6,4)
    }
  }
}
