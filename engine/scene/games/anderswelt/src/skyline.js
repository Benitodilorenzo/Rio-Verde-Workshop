import {crowns,fitCrown} from '../forest/crownBounds.js'
import {palmAxis,palms} from '../forest/palmStudy.js'
import {growthShift} from '../forest/oldGrowth.js'
import * as T from 'three/webgpu'
import { vec3,texture,uv,attribute,positionWorld as P, mix, smoothstep as s, length, sin as wave } from 'three/tsl'
import { Geometry } from './mesh.js'
import { dice,tau,trees } from './terrain.ts'
import { packSurface } from './pack.js'
const {cos,sin,PI,floor,min,max}=Math

// Six broadleaf habits, two palms. All stems start on the same centre
// line. Pigment and crown exposure are stored separately from opacity.
function skylineAtlas(){
  const cell=384,img=document.createElement('canvas')
  img.width=cell*4;img.height=cell*2
  const p=img.getContext('2d')
  const colour=(r,g,b)=>'rgb('+floor(r)+','+floor(g)+','+floor(b)+')'
  // Compress only the outer fring, so an overhanging spray cannot
  // be cropped into a straight wall at the neighbouring atlas tile.
  const taper=x=>Math.abs(x)<=142?x:Math.sign(x)*(142+30*Math.tanh((Math.abs(x)-142)/30))
  p.lineCap='round'
  for(let id=0;id<8;id++){
    const rng=dice(3972152+id*7156)
    p.save()
    p.translate(cell*((id%4)+.5),cell*((id>>2)+1))
    p.scale(1,-1)
    p.beginPath();p.rect(-191,1,382,382);p.clip()
    const stem=1.88+1.23*rng(),palm=id>=6
    const line=(x,y,u,v,a,b)=>{
      if(!palm){x=taper(x);u=taper(u);if(y>332)y=190+taper(y-190);if(v>332)v=190+taper(v-190)}
      p.strokeStyle=b;p.lineWidth=a
      p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
    }
    const bark=colour(61,1,39)
    const leaves=[]
    function grow(x,y,dx,dy,w,n){
      const vx=x+dx,vy=y+dy
      line(x,y,vx,vy,w,bark)
      if(!n){
        leaves.push([vx,vy,10+17*rng()])
        return
      }
      for(let j=0;j<3;j++){
        const a=(j-1)*(.46+rng()*.52)+.18*(rng()-.5)
        const len=.36+.33*rng()
        const ox=(dx*cos(a)-dy*sin(a))*len,oy=(dy*cos(a)+dx*sin(a))*len
        grow(vx,vy,ox*.91+1.37*(rng()-.5),oy*.61+5,w*.51,n-1)
      }
    }
    let X=0,Y=2
    for(let i=1;i<=9;i++){
      const u=i/9
      const x=sin(u*PI)*sin(u*2.7+id*4.17)*(palm?22:5)
      const y=u*(palm?277:256)
      line(X,Y,x,y,palm?stem*1.77:stem*(4.17-2.67*u),bark)
      if(!palm&&i>=(id%3===0?5:6)){
        const scale=(i-4)/5
        for(const sign of [-1,1]){
          const range=(74+26*rng())*(.74+.36*sin(PI*scale))
          grow(x,y,sign*range*(.78+rng()*.23),24+28*rng(),4.9-2.4*scale,3)
        }
      }
      X=x;Y=y
    }
    if(palm){
      for(let j=0;j<18;j++){
        const dir=cos(2.399*j+id)
        const lift=.12+rng()*.75
        const reach=(.86+.15*rng()-lift*.28)*155*dir
        const h=lift*154
        let x=X,y=Y
        const pigment=colour(69+87*lift,146,101)
        for(let i=1;i<=28;i++){
          const t=i/28,a=X+t*reach,b=Y+t*h+36*sin(t*PI)-t*t*62
          line(x,y,a,b,3.8-2.9*t,pigment)
          const length=(9+21*sin(t*PI))*(.77+.37*rng())
          for(const side of [-1,1])line(x,y,a+.21*reach*(1-t)*.4+side*2.2,b-length*(side>.1?.89:1.04),
            1.07+rng()*1.34,colour(81+lift*111,178+65*rng(),143))
          x=a;y=b
        }
      }
    }else{
      for(let j=0;j<5;j++){
        const d=(j-2)*.5
        grow(0,225+9*j,d*(87+19*rng()),59+23*rng()-16*d*d,3.54,3)
      }
      leaves.sort((a,b)=>a[1]-b[1])
      for(const [x,y,r] of leaves){
        const light=.5+.4*rng(),radius=r*(id%3===2?.617:.816)
        for(let i=0;i<13;i++){
          const angle=rng()*tau
          const d=Math.sqrt(rng())
          const u=x+cos(angle)*radius*d,v=245+(y-245)*(id%2?.857:.651)+sin(angle)*radius*d*.714
          const k=(.9+.65*rng())*(1.12-.75*d)
          const col=colour(81+116*light+43*sin(angle)-21*d,171+64*rng(),61+126*light)
          p.fillStyle=col;p.beginPath()
          p.ellipse(taper(u),190+taper(v-190),10*k,5.6*k,rng()*.72-.36,0,tau);p.fill()
          line(u,v,u+4.17*cos(angle),v+4.87*sin(angle),1.71,col)
        }
      }
    }
    p.restore()
  }
  const atlas=new T.CanvasTexture(img)
  atlas.name='Ferne Kronenschichten'
  atlas.anisotropy=2
  return atlas
}

export function skylineMaterial(U,surface,screen){
  const q=uv(),sample=texture(skylineAtlas(),q),tone=attribute('tint','vec3')
  const v=attribute('flex','float')
  const fibre=sample.r.mul(sample.r).mul(1.74).add(.11)
  const colour=mix(vec3(.032,.024,.016),vec3(.041,.084,.028),sample.g)
    .mul(tone).mul(fibre).mul(v.mul(.716).add(.312))
  const high=s(.586,.919,v.add(sample.b.sub(.49).mul(.23)))
  const cloud=wave(P.x.mul(.96).add(P.z.mul(.37))).mul(.24)
    .add(wave(P.z.mul(.669).sub(P.x.mul(.29))).mul(.25)).add(.55)
  const key=high.mul(cloud.mul(1.63).add(.329)).mul(U.day).mul(U.rain.mul(-.91).add(1))
  const light=mix(vec3(.0102,.0196,.048),vec3(.82,.866,.856),U.day)
    .add(vec3(1.672,1.27,.867).mul(key))
    .add(vec3(.427,.162,.061).mul(U.sunset)).mul(U.rain.mul(-.53).add(1))
  const d=length(P.xz.sub(U.walker.xz))
  const enter=s(-28,-9.6,d.sub(U.forestRange))
  const leave=s(269,337,d).oneMinus()
  const mat=surface('Kronen am Gegenhang',colour.mul(light).mul(U.nightAmbient),sample.a)
  mat.alphaTest=.283
  // Vary the handoff within the crown. The old alpha/green threshold
  // switched almost every opaque leaf at the same distance. The red
  // channel is the baked per-leaf pigment and moves with the tree.
  const lobes=sample.r.sub(.18).mul(1.48).add(sample.a.oneMinus().mul(.19)).clamp(.05,.95)
  mat.maskNode=mix(screen,lobes,s(.015,.33,U.woods)).lessThan(enter.mul(leave))
  return mat
}

// Two folded silhouettes per surveyed tree, held in its own local frame.
// Use the same lean, habit and crown height as grow(), with no yaw billboarding.
// The lower atmospheric layer behind them is still the measured hillside.
export function skyline(scene,m){
  const tiles=new Map()
  for(const tree of trees){
    const {x,y,z,seed,h,r,kind}=tree,palm=kind===1
    const rnd=dice(seed),a=rnd()*tau
    const lean=rnd()*(palm?1.9:1.22)
    const tip=tree.palmType?palmAxis(tree,h):[x+cos(a)*lean,y+h-.24,z+sin(a)*lean]
    if(tree.habit)growthShift(tree)(tip)
    const dx=tip[0]-x,dz=tip[2]-z
    const form=palms[tree.palmType]
    const size=form?form.reach*min(1.3,max(.7,h/form.h)):palm?min(5.1,2.7+h*.104):min(h*.475,kind===2?6.31+rnd()*3.982:2.44+rnd()*2.58)
    const j=floor(x/100)+floor(z/100)*5
    let g=tiles.get(j)
    if(!g){g=new Geometry();tiles.set(j,g)}
    const colour=[.63+.38*rnd(),.61+.36*rnd(),.57+.381*rnd()]
    const bounds=crowns.get(tree)
    const high=h*(palm?1.246:1.101+.088*rnd())
    const tilt=(rnd()-.5)*size*.216
    for(let k=0;k<2;k++){
      const angle=a+k*.5*PI+rnd()*.154
      const card=palm?6+((seed+k)%2):(seed+k*3)%6
      const width=size*(1.488+.497*rnd())
      const fit=bounds&&fitCrown(tree,bounds,angle)
      const w=fit?.width??width
      // Separate the skirts of the larger distant crowns in depth.
      // Endpoints and stem lean stay on their surveyed positions. A
      // side view now exhibits an overhang rather than a vertical increase.
      const shoulder=!palm&&w>4.5
      const levels=shoulder?[0,.675,1]:[0,1]
      for(let l=0;l<=2;l++){
        const f=l-1,offset=f*w
        const across=(.117+rnd()*.31)*w*f*f*(fit?.fold??1)
        for(const v of levels){
          const middle=v>0&&v<1&&f!==0
          const depth=middle?across+w*(.18+.09*sin(seed+2*k+f)):across
          const u=x+offset*cos(angle)+(fit?.dx??dx)*v-depth*sin(angle)
          const t=z+offset*sin(angle)+(fit?.dz??dz)*v+depth*cos(angle)
          const Y=y-.78+v*((fit?.height??high)+tilt*f+.64)
          const tint=middle?colour.map(c=>c*.87):colour
          const id=g.v([u,Y,t],tint,((card%4)+.5+f*.497)/4,((1-(card>>2))+.003+v*.994)/2,v)
          if(l<2&&v<1)g.grid(id,levels.length)
        }
      }
    }
  }
  const rows=[]
  for(const g of tiles.values()){
    const mesh=g.mesh(m.skyline)
    mesh.renderOrder=3
    packSurface(mesh.geometry,'leaf')
    scene.add(mesh);rows.push(mesh)
  }
  return (x,z,range)=>{
    for(const o of rows){
      const {center:c,radius:r}=o.geometry.boundingSphere
      const d=Math.hypot(x-c.x,z-c.z)
      o.visible=d<338+r&&d+r>range-30
    }
  }
}
