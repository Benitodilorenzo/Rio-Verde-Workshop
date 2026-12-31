import {jugShade} from './sundial.js'
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from 'three/webgpu'
import {
  uv, attribute, vec2, vec3, float, dot, normalize, abs, length, max,
  texture, mix, positionWorld as P, cameraPosition as eye, smoothstep as s
} from 'three/tsl'

const one=x=>float(1).sub(x)

// A bundle of dried, longitudinally ridged leaflets. Baking the groove
// and its slope together lets the small fibres filter out at the lake.
function strawRelief(){
  const width=192,height=128,data=new Uint8Array(width*height*4)
  const turn=Math.PI*2
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const u=turn*x/width,v=turn*y/height
    const a=6*u+.67*Math.sin(2*u+v)+.26*Math.sin(5*u-v)
    const b=17*u+1.23*Math.sin(u+v)+.53*Math.cos(a-v)
    const h=.5+.5*Math.cos(a),line=(1-h)**5
    const split=(.5-.5*Math.cos(b))**4
    const i=4*(y*width+x)
    data[i]=Math.round(159+45*h-66*line-35*split+9*Math.sin(37*u+Math.sin(b+v)))
    data[i+1]=Math.round(128+72*Math.sin(a)+42*Math.sin(b))
    data[i+2]=Math.round(255-122*line-36*split)
    data[i+3]=255
  }
  const map=new DataTexture(data,width,height)
  map.wrapS=map.wrapT=RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.needsUpdate=true
  return map
}

// Exposed horizontal boards, sheltered rafters and the dripping skirt of the
// thatch each have a different view of the sky and retain moisture differently.
export function porchMaterials(m,{U,N,surface,lit,flooring,wood,rand,blob,shadeBody}){
  const q=uv(), colour=attribute('tint','vec3'), flex=attribute('flex','float')
  const sight=normalize(eye.sub(P))
  const local=P.xz.sub(vec2(210,304))
  const u=dot(local,vec2(.87758,.47943)),v=dot(local,vec2(.47943,-.87758))
  const opening=max(abs(u).sub(3.21),abs(v).sub(3.17))
  const edge=s(-1.36,.63,opening)
  const front=s(-.93,.19,opening)
  const post=vec2(abs(u).sub(2.7),abs(v.add(.125)).sub(2.405))
  const ring=s(.103,.441,length(post)).mul(.72).add(.28)
  const fruit=s(.111,.327,length(vec2(u.sub(1.11),v.sub(1.56))))
  // A falling vessel's contact darkens along the long axis of its belly.
  // Never bake either jug into the plank texture or the shadow cache.
  const crock=o=>{
    const h=P.xz.sub(o.xy),k=o.zw.sub(o.xy)
    const g=dot(h,k).div(dot(k,k).add(.00001)).clamp()
    return s(.095,.413,length(h.sub(k.mul(g))))
  }
  const clay=crock(U.urnA).mul(crock(U.urnB)).mul(.72).add(.28)
  const pool=texture(rand,P.xz.mul(vec2(.781,.682)))
  const wax=texture(rand,vec2(u.mul(.72),v.mul(4.19)))
  const floor=texture(flooring,q).rgb
  const pore=texture(flooring,q.add(vec2(.0003,.0009))).r.sub(floor.r)
  const grain=texture(rand,q.mul(vec2(1.88,11.38)))
  const damp=s(.437,.598,pool.r.mul(.67).add(wax.g.mul(.393)))
    .mul(U.humidity).mul(edge.mul(.745).add(.25))
  const board=mix(floor,floor.r.mul(vec3(.813,.594,.412)),.377)
    .mul(colour).mul(one(damp.mul(.14))).mul(grain.b.mul(.31).add(.783))
  const bump=vec3(.47943,0,-.87758).mul(pore.mul(.878).add(wax.a.sub(.5).mul(.113)))
    .add(vec3(.87758,0,.47943).mul(pool.b.sub(.5).mul(.096)))
    .mul(one(damp.mul(.68))).mul(abs(N.y))
  const face=normalize(N.add(bump))
  const rough=float(.701).sub(damp.mul(.494)).sub(edge.mul(U.humidity).mul(.146)).add(pore)
  const shade=ring.mul(one(blob.mul(.679))).mul(fruit.mul(.611).add(.389))
  const access=edge.mul(.497).add(.044).mul(wax.r.mul(.831).add(.566))
  const light=lit(board,face,rough,shade,0,.028,access,shadeBody.mul(jugShade(P,N)))
  const delta=U.lamp.sub(P),ray=normalize(delta)
  const alignment=dot(normalize(ray.add(sight)),face).clamp()
  const glimmer=U.flicker.x
  const warm=vec3(1,.353,.054).mul(glimmer).mul(ring)
    .mul(float(.354).add(dot(delta,delta)).reciprocal())
    .mul(mix(alignment.pow(23).mul(.032),alignment.pow(118).mul(.214),damp)
      .add(alignment.pow(5).mul(.027)))
  const footShade=s(.091,.184,length(delta.xz)).mul(.842).add(.158)
  m.plank=surface('Bohlen und Stufen',light.add(warm).mul(footShade).mul(one(blob.mul(.542))).mul(clay))

  const rind=texture(wood,q.mul(vec2(.682,.878))).rgb
  const coarse=texture(rand,q.mul(vec2(3.961,1.56)))
  const flute=texture(rand,q.mul(vec2(8.749,1.027)))
  const under=s(3.81,4.52,P.y).mul(one(s(-.34,.29,opening)))
  const foot=one(s(1.63,2.53,P.y))
  const bark=mix(rind,rind.r.mul(vec3(.963,.841,.656)),.575).mul(colour)
    .mul(coarse.r.mul(.414).add(.939)).mul(flute.a.mul(.278).add(.78))
    .mul(one(foot.mul(.29)))
  const bole=normalize(N.add(vec3(flute.y,coarse.g,flute.b).sub(.5).mul(.118)))
  const gap=one(under.mul(.977))
  const spec=front.mul(.24).add(.029).mul(gap)
  const cover=one(under.mul(.276)).mul(flex.mul(2.18).add(.744))
  const fibres=lit(bark,bole,float(.866).sub(front.mul(.312).mul(U.humidity)),cover,0,.027,spec)
  m.beam=surface('Sparren im Schutz des Dachs',fibres)
  const ridge=texture(strawRelief(),q)
  const gable=s(3.05,3.54,abs(v))
  const along=mix(vec3(.47943,0,-.87758),vec3(.87758,0,.47943),gable)
  const fibre=normalize(N.add(along.mul(ridge.g.sub(.5).mul(.78))))
  const dry=one(flex).mul(.19).add(.80)
  const strip=colour.mul(ridge.r.mul(1.05).add(.238)).mul(flute.g.mul(.39).add(.80))
    .mul(vec3(1,dry.mul(.2).add(.80),dry.mul(.48).add(.56)))
  const outside=s(-.76,.262,N.y)
  const skin=lit(strip,fibre,float(.94).sub(front.mul(.164)),outside.mul(.462).add(.674).mul(ridge.b.mul(.57).add(.455)),.105,.023,
    front.mul(.143).add(.08))
  m.straw=surface('Palmstroh',skin)
}
