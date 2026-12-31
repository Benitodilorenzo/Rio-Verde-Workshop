import * as T from 'three/webgpu'
import {modelWorldMatrix,positionLocal,uv,vec4,vec2,vec3,attribute,positionWorld as P,cameraPosition as eye,smoothstep as s,texture,normalize,
  sin,cos,pow,float,mix,abs,dot,fract,max,exp,clamp} from 'three/tsl'
import {integument} from './pores.js'
import {skinPlate} from './dermis.js'
import {dice} from './terrain.ts'
const one=v=>float(1).sub(v)

// This texture holds one repeat, not a projected decal. The thread count
// is kept small so that the design survives downsampling at walking scale.
function band(){
  const n=192,m=96,rand=dice(152463)
  const data=new Uint8Array(n*m*4)
  // One small linen tile shares the alpha channel of the existing
  // woven-trim texture. Alternating crossings and thicker slubs are
  // filtered in the same mip chain as the embroidery.
  const spun=dice(947513)
  const warp=Array.from({length:n/3},()=>.814+.382*spun())
  const weft=Array.from({length:m/3},()=>.851+.312*spun())
  const a=[74,37,29],b=[171,75,43],c=[216,169,95],d=[207,184,139],e=[31,54,52]
  const thread=Array.from({length:n},()=>.89+rand()*.138)
  for(let y=0;y<m;y++){
    const v=Math.floor(Math.abs(y+.5-m*.5)/3),w=.896+rand()*.167
    for(let x=0;x<n;x++){
      const u=Math.floor((x+.5)/3)
      const dx=Math.abs((u+.5)%32-16)
      const f=dx+v
      let col=v>=15?e:v>=14?c:v>=12?a:v===11?b:v===10?c:f<3?c:f<6?a:f<8?d:f<11?b:f<13?e:f<15?c:f<18?a:f<21?b:e
      const shade=w*thread[x]*(.902+rand()*.168)*(x%3===0?.81:1)*(y%3===2?.86:1)
      const i=(x+n*y)*4
      for(let j=0;j<3;j++)data[i+j]=Math.min(255,col[j]*shade)
      const row=Math.floor(y/3),column=Math.floor(x/3)
      const strand=(row+column)%2===0
      const u0=warp[column]*(x%3===0?-.538:.5)
      const v0=weft[row]*(y%3===0?-.469:.43)
      const bias=warp[column]+weft[row]-2+.24*(spun()-.5)
      data[i+3]=Math.min(255,Math.max(0,104+128*(bias+(strand?u0+.31*v0:v0+.31*u0))))
    }
  }
  const map=new T.DataTexture(data,n,m,T.RGBAFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  return map
}
export function dyer(m,{U,N,lit,surface,rand,shadeBody}){
  const tone=attribute('tint','vec3'),key=attribute('flex','float')
  const is=id=>one(s(.16,.33,abs(key.sub(id))))
  const face=is(8).mul(s(-.048,-.008,positionLocal.z))
  const nail=is(9)
  const skin=is(0).add(is(8)).add(nail),textile=is(1),leather=is(2),hair=is(3),cornea=is(4)
  const metal=is(5),iris=is(6),brocade=is(7)
  const cloth=textile.add(brocade)
  const v=uv()
  const d=eye.sub(P).length()
  const fine=texture(rand,v.mul(vec2(5.1,7.3)))
  const follicle=texture(rand,v.mul(vec2(.762,1.14)))
  const rust=s(.642,.991,follicle.a).mul(.126).add(s(.648,.911,fine.a).mul(.062))
  const skinInk=texture(skinPlate(),v)
  const grain=skin.mul(rust.sub(.044)).mul(.27).sub(face.mul(skinInk.r.sub(.65)))
  const pore=vec3(1,.932,.869).mul(one(grain))
  const mottled=texture(rand,v.mul(vec2(.928,1.19)))
  const nap=texture(rand,v.mul(vec2(1.31,13.722)))
  const weave=texture(band(),mix(v,v.mul(vec2(10,26)),textile))
  const yarn=weave.a.sub(.5).mul(textile)
  const soot=mottled.b.mul(.196).add(.902).mul(nap.r.mul(.112).add(.951))
  const dry=one(U.soak.mul(cloth.mul(.189).add(.041)))
  const {stain,pearl,veins,fold}=integument(U,is(0),N)
  const pigment=tone.mul(mix(vec3(1),skinInk.rgb.mul(1.472),cornea))
  const albedo=mix(pigment,weave.rgb.mul(tone.mul(.451).add(.751)),brocade)
    .mul(mix(float(1),soot,cloth.add(leather)))
    .mul(fine.a.sub(.5).mul(.062).add(1)).mul(yarn.mul(.495).add(1)).mul(dry).mul(mix(vec3(1),pore,skin)).mul(stain)
  const relief=brocade.mul(.29).add(textile.mul(.141)).add(leather.mul(.18)).add(skin.mul(.066)).add(hair.mul(.125))
  const relief2=skinInk.gb.sub(.5).mul(face).mul(.531)
  const normal=normalize(N.add(fine.bga.sub(.5).mul(relief)).add(vec3(.41,.19,.33).mul(fold.add(yarn.mul(.315)))).add(modelWorldMatrix.mul(vec4(relief2,0,0)).xyz))
  const rough=float(.862).sub(skin.mul(.257)).sub(leather.mul(.148)).sub(hair.mul(.217))
    .sub(nail.mul(.226)).sub(skinInk.a.mul(face).mul(.142)).sub(metal.mul(.493)).sub(cornea.mul(.43)).sub(U.soak.mul(.092))
  const access=float(.086).add(skin.mul(.213)).add(cornea.mul(.527)).add(hair.mul(.221)).add(metal.mul(.25))
  const shine=float(.0143).add(skin.mul(.009)).add(nail.mul(.024)).add(hair.mul(.0067)).add(metal.mul(.138))
  const side=dot(normal,normalize(eye.sub(P))).clamp()
  const shadow=float(.711).add(skin.mul(.128)).add(hair.mul(.023)).add(iris.mul(.24))
  const level=U.plane.add(sin(P.x.mul(1.38).add(P.z.mul(.82)).sub(U.t.mul(1.21))).mul(.018))
    .add(cos(P.z.mul(2.07).sub(P.x.mul(.4)).add(U.t.mul(1.55))).mul(.011))
  const column=level.sub(P.y)
  const immersed=s(-.016,.031,column).mul(U.soak)
  const freshet=texture(rand,P.xz.mul(vec2(.068,.135)).add(vec2(.08,U.t.mul(.023))))
  const ray=s(.517,.951,freshet.g.add(freshet.b.mul(.174)))
  const specular=shine.mul(one(immersed.mul(.84)))
  // A solid surface loses direct light as the sun moves behind its
  // geometric tangent. The fibre normal still shapes the lit side.
  const horizon=s(-.024,.164,dot(N,U.sun))
  const daylightMask=shadeBody.mul(horizon).mul(one(skin.mul(.439).add(is(0).add(nail).mul(.251)))).mul(one(immersed.mul(.738)))
  const gloss=lit(albedo,normal,rough,shadow,.0178,specular,access,daylightMask)
  const reflected=one(s(-.073,-.002,eye.y.sub(U.plane)))
  const ambience=dot(N,normalize(vec3(-.564,.796,-.411))).mul(.496).add(.677)
  // Soft wrap under the cheek and a broad skylight on curved skin.
  // Never use a white edge along the camera silhouette.
  const roll=dot(normal,normalize(vec3(-.216,.83,.538))).mul(.493).add(.516)
  const diffuse=roll.mul(roll).mul(skin).mul(U.day.mul(.296).add(.0057))
  const warmBounce=vec3(1,.869,.701).mul(diffuse)
  const ridge=skinInk.a.mul(face).mul(U.day).mul(pow(roll,4)).mul(.095)
  const dermis=warmBounce.add(vec3(.8,.71,.663).mul(ridge)).add(vec3(.117,.052,.025).mul(roll).mul(one(side)).mul(U.day).mul(skin))
  const soft=vec3(.159,.102,.069).mul(U.day.mul(.751).add(.049))
    .add(vec3(.021,.029,.041)).mul(skin.mul(.717).add(.398).add(reflected.mul(.42))).mul(ambience)
  const glow=pow(one(side),2.72).mul(vec3(.031,.153,.102)).mul(U.energy).mul(U.vision)
  const pulse=sin(v.y.mul(27).add(v.x.mul(8)).add(mottled.g.mul(8)).add(U.t.mul(1.87)))
  const touch=skin.mul(s(.921,.992,pulse)).mul(U.energy).mul(U.breath).mul(.0127).mul(one(s(.47,1.31,d)))
  const warm=vec3(.57,.192,.053).mul(touch)
  const light=gloss.add(albedo.mul(albedo).mul(soft.add(dermis))).add(iris.mul(vec3(.489,.426,.362)).mul(U.day.mul(.747).add(.259)))
    .add(U.beyond.mul(albedo).mul(.162)).add(glow).add(warm)
  const cooling=vec3(.439,.68,.776).mul(ray.mul(.499).add(.839))
  // Blue light scatters up into the chin and shoulders from the water
  // responding to the stroke. Fade it before the skin dries on the bank.
  const shore=one(s(.02,.477,abs(column))).mul(U.soak)
  const glowLift=one(side).mul(.836).add(.174).mul(shore).mul(U.energy.add(.243))
    .mul(one(U.day)).mul(U.breath.mul(.593).add(.328))
  const pool=vec3(.019,.14,.208).mul(glowLift).mul(N.y.mul(.417).add(.583))
  const attenuated=light.add(veins).add(pool).add(pearl.mul(one(immersed))).mul(mix(vec3(1),cooling,immersed))
    .add(vec3(.002,.021,.027).mul(immersed).mul(U.day))
  m.wetness=U.rain
  m.daylight=U.day
  const plate=pow(dot(normal,normalize(normalize(eye.sub(P)).add(vec3(-.413,.816,.303)))).clamp(),26)
    .mul(nail).mul(U.day).mul(.038).mul(one(immersed))
  m.body=surface('Leinen, Leder und Haut',attenuated.add(vec3(.79,.864,1).mul(plate)))
  // A pair of soft window reflections on the actual curved cornea.
  // They track the view and are occluded by both rims during a blink.
  const view=normalize(eye.sub(P))
  // A sky aperture seen in the cornea stays above the iris, even as the
  // pupil dilates. A smaller light sits on the lip and lower eyelid.
  const axis=positionLocal.sub(vec3(0,0,skinInk.a.mul(.00587)))
  const ball=normalize(modelWorldMatrix.mul(vec4(axis,0)).xyz.add(vec3(.0000001)))
  const outdoors=U.day.mul(.951).add(.042)
  const catchlight=dot(ball,normalize(view.add(vec3(-.317,.173,.166)))).clamp()
  const sky=dot(ball,normalize(view.add(vec3(.416,.142,.133)))).clamp()
  const moisture=pow(catchlight,831).mul(.746).add(pow(sky,381).mul(.138))
    .add(pow(catchlight,55).mul(.024)).mul(cornea).mul(outdoors)
  const pane=s(.09,.29,ball.y).mul(s(-.53,.783,dot(view,ball))).mul(.022)
    .add(s(-.39,.11,ball.y).mul(.0019)).mul(cornea).mul(outdoors)
  const reflection=vec3(.817,.905,.944).mul(moisture.add(pane))
  const fibre=texture(rand,v.mul(vec2(1.96,.052))).a
  const glancing=pow(dot(N,normalize(view.add(vec3(-.422,.832,.25)))).clamp(),6)
  const sheen=hair.mul(U.day.mul(.86).add(.056)).mul(one(immersed.mul(.63)))
    .mul(fibre.sub(.5).mul(3.783).clamp(-.77,1.37).add(1)).mul(roll.mul(.49).add(.52))
  const silk=vec3(.026,.019,.016).mul(glancing).add(albedo.mul(albedo).mul(.292)).mul(sheen)
  // Wet microfacets return the broad sky on the convex planes of the
  // face. Use the evaluated normal, gloss mask and soft cavity tint.
  const aperture=normalize(vec3(-.627,.846,.22))
  const tilt=dot(normal,normalize(view.add(aperture))).clamp()
  const up=dot(normal,normalize(view.add(vec3(.486,.776,-.275)))).clamp()
  const window=pow(tilt,21).mul(.028).add(pow(up,24).mul(.020))
  const oil=skinInk.a.mul(.927).add(.134)
  const pores=window.mul(face).mul(oil).mul(outdoors).mul(s(.17,.57,tone.r))
    .mul(one(immersed)).mul(U.soak.mul(.497).add(1))
  const satin=vec3(.757,.843,.977).mul(pores)
  m.head=surface('Blick und Haar',attenuated.add(reflection).add(satin).add(silk).add(vec3(.0127,.0098,.0074).mul(ridge).mul(8)))
}

// Contact shading at the two soles and below the pelvis. Both move on
// the same sub-frame as the soles, independent of the canopy cache.
export function contactShadow(U) {
  function pad(u){
    const dx=P.xz.sub(u.xz)
    const v=vec2(sin(u.w),cos(u.w).negate())
    const b=dot(v,dx),h=P.y.sub(u.y)
    const a=dot(v.yx.mul(vec2(-1,1)),dx)
    const blur=max(0,h.negate()).mul(.46).add(.081)
    const l=blur.add(.104)
    const e=pow(abs(a).div(blur),2).add(pow(abs(b.sub(.045)).div(l),2))
    return exp(e.negate()).mul(one(s(.062,.36,abs(h)))).mul(.78)
  }
  const p=U.pelvis
  const delta=P.xz.sub(p.xz)
  const span=P.y.sub(p.y)
  const mass=exp(dot(delta,delta).mul(-5.96)).mul(one(s(.75,1.41,abs(span)))).mul(.379)
  return one(pad(U.leftFoot)).mul(one(pad(U.rightFoot))).mul(one(mass))
}
