import {stufen} from '../renderer/front.js'
import {pixel,ferngewicht} from '../renderer/crown.js'
import {nahdistanz,amBaum} from '../renderer/detail.js'
import {canopyDistance,canopyProgress,canopyLevel} from '../botany/lod.mjs'
import {softRanges} from '../botany/soft.mjs'
import {beginn,laubGrenzen,waldGrenzen} from '../renderer/silhouette.js'
const {abs,min,max,cos,sin,hypot,sqrt,tan,log2}=Math
const gameBands=[[2.6,7.2],[7.2,15],[15,25],[25,38],[42,60.4]]
const clamp=(v,l=0,h=1)=>max(l,min(v,h))
const S=(l,h,n)=>{let x=clamp((n-l)/(h-l));return x*x*(3-2*x)}

// Shared population selector. The scene supplies camera, native assets
// and buffer sink. No DOM, editor controls or presentation timeline.
export function createPopulation({arten,solo,flug,imNahfeld,kapazitaet,einzelWind,upload}){
 const pop=new Float32Array(kapazitaet*24),nah=[]
 const lists=arten.map(a=>Array.from({length:a.teil?8:a.fein&&!a.unten?7:6},(_,l)=>({l:l===7?4:min(5,l),teil:l===7,fein:l===6,a,start:0,anz:0,data:new Float32Array(12*Math.min(a.group.length,75000))})))
 const palmenFlaeche=new Float64Array(57)
 return function select({p,dir,F,ratio,mode=0,m=null,focus,hoehe,filter,windAn,rule,band,cost,nahplus,seite,massiv,ecken}){
  const nurBaum=()=>filter.keinKlein
  const [laubAb,laubVoll,obenAb,obenVoll]=solo?laubGrenzen:waldGrenzen(hoehe)
  const ty=tan(F*.5),tx=ty*ratio,hx=hypot(tx,1),hy=hypot(ty,1)
  let palm=0,kronen=0,imBild=0,rahmen=0,rein=0,gehalten=0,gleit=0,rosen=0,unten3D=0,teil=0
  const animation=solo?['aufnahme','simulation'].includes(einzelWind?.modus):!!windAn
  const tempo=solo?einzelWind?.werte.tempo:windAn===2?24:9
  let n=0,total=0,fern=0,anzahl=0,kern=0,doppel=0,pur=0,randN=0,kernTri=0
  const sicht=flug?S(25,295,Math.abs(p.y)):0
  let halfFov=Math.atan(Math.tan(F*.5)*hypot(1,ratio)),cf=cos(halfFov),sf=sin(halfFov)
  // First supply the largest crowns. A histogram of visible
  // Projections result in the budget without sorting, height levels or
  // Dependence on the frame rate. Spread over neighboring widths, so that
  // The border is constantly shifting when flying.
  let last=0,grenzeWedel=14
  palmenFlaeche.fill(0)
  const sturm=!mode&&animation&&!filter.alteWedel&&!filter.nurAtlas&&tempo>9?S(9,15,tempo):0
  if(sturm&&!solo)for(const a of arten)if(a.teil&&a.wPose)for(const x of a.group){
    const dx=x.x-p.x,dy=x.y+x.h*.45-p.y,dz=x.z-p.z,dd=dx*dx+dy*dy+dz*dz
    const k=max(2*x.r,.57*x.h)*focus,rr=x.h*.61+x.r*.59
    if(dd*196>=k*k||dd*8464<=k*k)continue
    const dot=dx*dir.x+dy*dir.y+dz*dir.z
    if(dot<cf*sqrt(max(0,dd-rr*rr))-sf*rr)continue
    if(m&&(abs(dx*m[0]+dy*m[4]+dz*m[8])>tx*dot+hx*rr||abs(dx*m[1]+dy*m[5]+dz*m[9])>ty*dot+hy*rr))continue
    const px=k/sqrt(dd)
    last+=S(14,22,px)*(1-S(55,92,px))
    if(px>=55)continue
    // Short rays and the approach of traversing remain also with
    // kleinen Kronen relevant. Daher je Krone mindestens 27² ansetzen.
    const j=Math.floor(px),k2=max(27*27,px*px)*(1-S(41,55,px))
    palmenFlaeche[j]+=k2*(1+j-px)
    palmenFlaeche[j+1]+=k2*(px-j)
  }
  let summe=0
  for(let j=55;j>=16;j--){
    summe+=palmenFlaeche[j]
    if(j<=36)grenzeWedel+=S(35000,104000,summe)
  }
  const druck=S(45,245,last)
  const batches=[],levels=[0,0,0,0,0,0]
  for(let a of arten){
   if((!mode&&((nurBaum()&&a.unten)||(filter.keineRosen&&a.schwimmt)))||(mode===3&&!a.bo))continue
   if(!mode){a.windnah=false;if(a.wPose)a.wPose.aktiv=false}
   let groups=lists[a.index]
   const grenze=rule*(cost&&a.krone?clamp((a.levels[4][0]/13500)**cost,.62,1.52):1)
   const lo=grenze*(1-band),hi=grenze*(1+band)
   for(let g of groups)g.anz=0
   function add(l,x,mix,k,lod,gewicht=null){
    let g=groups[l],t=g.data,j=g.anz++*12
    t[j++]=x.x;t[j++]=x.y;t[j++]=x.z;t[j++]=x.size;t[j++]=x.c;t[j++]=x.s;t[j++]=x.farbe;t[j++]=x.erde
    t[j++]=mix;t[j++]=k;t[j++]=lod;t[j++]=gewicht??(mode?1:x.sicht)
   }
   const liste=mode||!a.unten?a.group:imNahfeld(a,p,nah)
   for(let x of liste){
    let dx=x.x-p.x,dy=x.y+x.h*.45-p.y,dz=x.z-p.z,rr=x.h*.61+x.r*.59
    let dd=dx*dx+dy*dy+dz*dz
    if(mode){
     if(solo){add(0,x,0,0,0);continue}
     if(mode===3){if(a.bo)add(4,x,0,0,0);continue}
     if(x.rand||x.saum)continue
     if(mode==1?(abs(dx)>68+rr||abs(dz)>68+rr):(a.h<2.1||abs(dx)>214||abs(dz)>224))continue
     add(mode===1&&dd<750&&a.h>2?2:4,x,0,0,0);continue
    }
    const limit=solo?Infinity:a.bo?a.stop+rr+(flug?85+sicht*466:0):a.unten?Infinity:445+sicht*271
    if(dd>limit*limit)continue
    let d0=sqrt(dd),dot=dx*dir.x+dy*dir.y+dz*dir.z
    if(!solo&&(dot< -rr||dot<cf*sqrt(max(0,dd-rr*rr))-sf*rr))continue
    let sichtbar=false
    if(flug&&m){
      const vx=abs(dx*m[0]+dy*m[4]+dz*m[8]),vy=abs(dx*m[1]+dy*m[5]+dz*m[9])
      if(vx>tx*dot+hx*rr||vy>ty*dot+hy*rr)continue
      sichtbar=dot>0&&vx<=tx*dot&&vy<=ty*dot
      if(a.bo&&sichtbar){if(x.rand)rahmen++;else imBild++}
    }
    anzahl++;x.sicht=solo||a.unten?1:1-S(limit*.78,limit,d0)
    const ctl=solo?.controls,custom=ctl?.bands??a.canopy?.bands,bands=custom??gameBands
    let d
    if(custom){
      d=canopyDistance(a.nahform,(-dx*x.c-dz*x.s)/x.size,(p.y-x.y)/x.size,(dx*x.s-dz*x.c)/x.size,x.size)
    }else{
      const skala=a.fern*max(.78,x.size)
      d=sqrt(dx*dx+dz*dz+max(0,abs(dy)-x.h*.45)**2)/skala
      if(nahplus&&d<42)d=(a.istBaum??a.bo)?amBaum(d,p,x,a.nahform):nahdistanz(d,skala)
    }
    if(d<42)a.windnah=true
    const progress=custom?(a,b)=>canopyProgress(a,b,d):(a,b)=>S(a,b,d)
    if(ctl)ctl.distance=d
    let l=canopyLevel(bands,d)
    const [farStart,farEnd]=bands[4]
    const horizon=ctl?317+466*S(25,295,abs(p.y))+rr:limit
    let beta=progress(farStart,farEnd)
    if(beta>0&&a.krone&&!custom&&rule>0&&d0<horizon*.78){
      // With a flat view over the crowns, the
      // front foliage layer clearly against the rear.
      // Projection remains stable, even if the camera stops sideways.
      const sinEl=-dy/d0
      const vonOben=S(.65,.96,-dir.y)
      const bildgewicht=1-vonOben*(1-S(.57,.93,sinEl))
      const schraeg=seite?(.22+.78*S(4,23,p.y-x.y))*bildgewicht*(1-.46*S(.81,.99,sinEl)):0
      const faktor=1+seite*schraeg
      const px=faktor*pixel(a.krone,x,dx,dy,dz,dot,m,focus,(beta<1?.2*lo:lo)/faktor,tx,ty,schraeg)
      if(px>.2*lo){
        const dist=beta<1?S(farStart+min(7.5,(farEnd-farStart)*.95)*S(.2*lo,.56*lo,px),farEnd,d):1
        const blend=min(dist,1-S(lo,hi,px))
        // Fully back to the telephoto before it fades out on the horizon.
        const neu=ferngewicht(beta,blend,horizon,d0)
        if(neu<beta){gehalten++;beta=neu}
      }
    }
    if(a.unten&&beta>=1){anzahl--;continue}
    if(a.unten)unten3D++
    if(a.schwimmt){rosen++;beta=0}
    if(massiv&&a.bo&&!x.rand)beta=0
    let wind=1,bruecke=0
    const aktiv=animation&&a.bewegung.bild
    const palmenwind=aktiv&&a.teil&&a.wPose&&sturm
    // In the individual picture also counts the exact leaf edge at Windstille.
    const einzelWedel=solo&&a.teil&&a.wPose&&!filter.nurAtlas&&!filter.alteWedel
    const breite=palmenwind||einzelWedel?max(2*x.r,.57*x.h)*focus/max(.001,d0):0
    const laub=a.laubkrone&&!filter.nurAtlas&&!filter.alteKronen
    const pxKrone=laub?max(x.r*2,x.h)*focus/max(.001,d0):0
    // The angle to the individual tree is decisive.
    // Camera rotation must not switch the contour level anywhere.
    let praezision=0
    if(laub){
      if(solo)praezision=S(laubAb,laubVoll,pxKrone)
      else if(pxKrone>obenAb&&beta>0&&rule>0){
        const oben=S(.10,.59,-dy/d0)
        praezision=S(laubAb+(obenAb-laubAb)*oben,laubVoll+(obenVoll-laubVoll)*oben,pxKrone)
      }
    }
    const pose=laub?(solo?praezision:0)
                  :einzelWedel?S(14,22,breite)
                  :palmenwind?S(grenzeWedel,grenzeWedel+8-2*druck,breite)*sturm:0
    if(aktiv&&l===4&&beta>0&&solo?.fest==null){
      const px=max(2*x.r,x.h*(a.teil?.57:1))*focus/max(.001,d0)
      const [anteil,fern,stark]=stufen(px,a.teil,tempo,d,beta,palmenwind?sturm:0,druck)
      wind=stark
      if(einzelWedel){
        // With a single palm the precise contour is better
        // match level 4 as the simplified intermediate model.
        if(!custom)beta=min(beta,1-S(92,151,breite))
        wind=1
      }else if(a.teil&&!custom){
        bruecke=anteil;beta=fern
        if(!solo&&d0>limit*.64){
          const rand=S(limit*.64,limit*.77,d0)
          bruecke=max(bruecke,S(0,.5,rand));beta=max(beta,S(.5,1,rand));wind*=1-rand
        }
      }
    }
    if(aktiv&&l===4&&!a.teil&&beta===0&&solo?.fest==null){
      const fehler=.049*tempo/24*max(2*x.r,x.h)*focus/max(.001,d0)
      wind=max(1-S(38,50,d),S(.4,5.4,fehler))
    }
    // The contour test represents the full joint pose up to the aperture.
    if(!solo&&!custom&&praezision>0){
      // Draw the same pose directly with the rasterizer. The forest
      // does not need a second geometry buffer per tree shape.
      const neu=ferngewicht(beta,1-praezision,limit,d0)
      if(neu<beta){if(beta===1)gehalten++;beta=neu}
      wind+=(1-wind)*praezision
    }
    if(pose&&l===4)wind+=(1-wind)*pose
    if(solo){
      solo.wedelanteil=0;solo.kronenanteil=0
      if(solo.fest!=null){beta=solo.fest===5?1:0;l=min(4,solo.fest)}
      if(ctl?.split){beta=0;bruecke=0}
     solo.wedel=bruecke>0&&beta<1
      solo.windvoll=wind
      solo.stufe=beta===1?5:l
      solo.fernanteil=beta
      solo.kontur=0
      solo.gleiten=0
    }
    if(a.bo){
      if(beta>0&&beta<1)gleit++
      if(x.rand)randN++
      else{kern++;if(beta>0)doppel++;if(beta>=1){pur++;if(sichtbar)rein++}
       kernTri+=(beta<1&&bruecke<1?a.levels[l][0]/3:0)+(bruecke>0&&beta<1?a.teil[0]/3:0)+(beta>0?ecken/3:0)}
    }
    if(beta<1){
     let g=l===4?0:progress(bands[l][0],bands[l][1])
     if(solo){if(solo.fest!=null)g=solo.mix??0;solo.gleiten=g}
     if(aktiv&&wind>.00001)a.windnah=true
     if(bruecke>0){
       // A single common threshold for the two networks.
       teil++
       add(7,x,0,bruecke<1?-bruecke:1-(1-beta)*x.sicht,4,wind)
     }
     if(bruecke<1)add(l,x,g,bruecke>0?bruecke:1-(1-beta)*x.sicht,l,wind)
    }
    if(beta>0&&!a.unten){
      const size=max(x.r*2,x.h)
      // In the telegraphic image, the sign of blend.x encodes the number of
      // Rectangles, the amount transports the projected image size.
      const px=size*focus/max(.001,d0)
      const korrekt=pose>0||!a.laubkrone&&a.fein&&px>a.fein*beginn&&!filter.nurAtlas
      if(pose>0){
        a.windnah=true;a.wPose.aktiv=true
        if(laub){kronen++;if(solo)solo.kronenanteil=pose}
        else{palm++;if(solo)solo.wedelanteil=pose}
      }
      if(solo&&korrekt)solo.kontur=laub?pose:max(pose,S(a.fein*beginn,a.fein,px))
      add(korrekt?6:5,x,korrekt?(ecken===6?1+px:-px):+(ecken===6),beta,pose>0?-pose:clamp(log2(a.px/px)-.38,0,3));fern++
    }
   }
   for(let g of groups)if(g.anz){
    if(a.bo)levels[g.l]+=g.anz
    g.start=n;pop.set(g.data.subarray(0,g.anz*12),n*12);n+=g.anz;batches.push(g)
    total+=g.anz*(g.l===5?ecken/3:(g.teil?a.teil:a.levels[g.l])[0]/3)
   }
  }

  if(!mode&&solo?.controls?.split&&solo.fernanteil===0){
    const c=solo.controls,base=batches[0],a=base.a
    if(n!==1||base.l>4)throw Error('Split view requires a single 3D tree')
    pop.set(pop.subarray(0,12),12)
    total=0;levels.fill(0);batches.length=0
    for(const [i,choice] of [c.trunk,c.leaves].entries()){
      const pin=choice!=null&&c.follow?.[i]&&base.l>=choice?null:choice
      const l=pin??base.l,[num,first]=a.levels[l],wood=c.wood[l]
      const range=i?[num-wood,first+wood]:[wood,first]
      if(pin!==null)pop[i*12+8]=0
      pop[i*12+10]=l
      batches.push({...base,l,start:i,range})
      total+=range[0]/3
      levels[l]=1
    }
    n=2;kernTri=total
  }
  // The target cards are the indexed draw of the first grouped level.
  // Reuse their vertex data, drawing only the spray during the handoff.
  if(!mode&&solo?.controls)solo.controls.handoff=null
  if(!mode&&solo?.controls?.grouped&&solo.fernanteil===0){
    const leaf=batches[solo.controls.split?1:0],target=solo.controls.clusterStart??3
    if(leaf?.l===target-1&&pop[leaf.start*12+8]>0){
      const at=leaf.start*12,start=n*12,range=solo.controls.grouped
      pop.set(pop.subarray(at,at+12),start)
      pop[start+8]=0;pop[start+9]=-pop[at+8];pop[start+10]=target
      const [num,first]=leaf.a.levels[leaf.l],wood=solo.controls.wood[leaf.l]
      const k=pop[at+8],schedule=solo.controls.schedule
      const spans=schedule?softRanges(schedule,k):{from:[num-wood,first+wood],to:range}
      const trunk=solo.controls.split?batches[0]:{...leaf,range:[wood,first]}
      const from={...leaf,range:spans.from},to={...leaf,start:n++,l:target,range:spans.to}
      solo.controls.handoff={wood:trunk,from,to,k}
      // Colour, both shadow maps and mesh view consume the same ranges.
      // Wood shares the outgoing instance but always keeps its full range.
      batches.length=0
      batches.push(trunk)
      if(spans.from[0])batches.push(from)
      if(spans.to[0])batches.push(to)
      total+=(spans.from[0]+spans.to[0]-(num-wood))/3
      kernTri=total
    }
  }
  if(n*12>pop.length)throw Error("Instance buffer too small")
  upload(pop,n)
  return {batches,palm,kronen,teil,rosen,unten3D,gehalten,gleit,total,fern,anzahl,levels,kern,doppel,pur,randN,kernTri,imBild,rahmen,rein}
 }
}
