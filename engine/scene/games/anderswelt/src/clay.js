import {jugShade} from './sundial.js'
import * as T from 'three/webgpu'
import { vec3,vec2,attribute,uv,positionWorld as P,positionLocal as L,texture,mix,sin,abs,smoothstep as s,pow,fract,floor } from 'three/tsl'
import { Geometry,times } from './mesh.js'
import { tau,deck,dice } from './terrain.ts'
const {cos,sin:S,PI,max,min}=Math

// World units from the potter's foot ring up to the lip. The inside turns
// back down to a second floor, so a toppled jug has a dark hollow mouth.
export const crocks=[
  {u:1.71,v:1.69,foot:1.765,centre:.203,yaw:.362,base:[.55,.254,.118],scale:1,profile:[
    [.003,.001],[.003,.094],[.000,.109],[.000,.132],[.007,.139],[.017,.135],[.027,.126],
    [.046,.152],[.086,.199],[.137,.229],[.191,.247],[.227,.246],[.258,.238],
    [.304,.211],[.336,.168],[.359,.132],[.373,.117],[.41,.104],[.45,.107],
    [.462,.112],[.474,.126],[.489,.129],[.499,.126],[.503,.115],[.501,.106],
    [.486,.101],[.428,.085],[.386,.09],[.344,.119],[.26,.209],[.212,.222],
    [.169,.222],[.116,.193],[.056,.137],[.03,.095],[.027,.001]
  ],lip:23,handles:[[.103,.421],[.164,.437],[.237,.425],[.266,.381],[.25,.331],[.207,.297]],
    ornament:[.149,.263]},
  {u:1.72,v:3.509,foot:1.132,centre:.242,yaw:-.49,base:[.448,.187,.117],scale:1.08,profile:[
    [.003,.001],[.002,.084],[0,.096],[0,.115],[.009,.122],[.019,.119],[.04,.116],
    [.063,.151],[.09,.164],[.152,.184],[.211,.196],[.294,.211],[.338,.208],
    [.389,.188],[.428,.17],[.452,.166],[.473,.169],[.493,.19],[.503,.193],
    [.518,.187],[.522,.176],[.519,.161],[.502,.158],[.466,.145],[.423,.151],
    [.381,.17],[.296,.192],[.219,.177],[.152,.163],[.103,.144],[.043,.091],[.036,.001]
  ],lip:20,handles:[[.173,.413],[.214,.433],[.248,.402],[.25,.364],[.218,.348],[.19,.347]],
    ornament:[.251,.34]}
]
export function earthenware({surface,N,lit,rand,shadeBody}){
  const tone=attribute('tint','vec3'),q=uv(),inside=attribute('flex','float')
  const a=texture(rand,vec2(L.x.add(L.z.mul(.96)),L.y).mul(.637))
  const mineral=texture(rand,L.xz.mul(2.76).add(L.yy.mul(vec2(1.35,2.2))))
  const b=mix(mineral,texture(rand,L.zy.mul(3.21).add(L.xx.mul(vec2(-1.61,.71)))),.5)
  const y=q.y.add(a.r.sub(.5).mul(.014))
  const ink=q.x.mul(13).add(b.r.mul(.046)).add(sin(q.x.mul(75.398)).mul(.019))
  const teeth=abs(fract(ink).sub(.5)).mul(2.16).clamp()
  const stepped=floor(teeth.mul(4.391)).mul(.161).add(.104)
  const border=s(-.04,.006,y).mul(s(-1.04,-.99,y.negate()))
  const outer=abs(y.sub(.5))
  const slope=s(.032,.068,abs(y.sub(teeth.mul(.684).add(.171))))
  const motif=s(.064,.101,abs(y.sub(stepped))).mul(slope)
    .mul(s(.035,.058,abs(outer.sub(.411))))
  const gold=vec3(.811,.548,.316)
  const black=vec3(.194,.068,.048)
  const bead=pow(s(.066,.307,teeth).oneMinus().mul(s(.034,.12,abs(y.sub(.619))).oneMinus()),.636)
  const band=mix(mix(black,gold,bead),gold,motif.oneMinus().mul(.911))
  const colour=mix(tone,band,border.mul(a.r.mul(.169).add(.765)))
  const ring=L.y.mul(717.4).add(a.r.mul(6.7)).add(sin(L.z.mul(21.3)))
  const grain=sin(ring).mul(.541).add(sin(L.y.mul(331).add(a.r.mul(2.6))).mul(.539))
  const speck=s(.596,.657,b.b).mul(s(.53,.683,mineral.r))
  const clay=colour.mul(a.g.mul(.398).add(.831)).mul(b.b.mul(.164).add(.887))
    .mul(grain.mul(.032).add(.994)).mul(speck.mul(-.326).add(1))
  const n=normalizeClay(N,b,grain)
  const rough=a.g.mul(.22).add(.533).sub(border.mul(.071))
  return surface('Gebrannter Ton',lit(clay,n,rough,inside,.047,.021,.275,shadeBody.mul(jugShade(P,N))).mul(inside))
}
function normalizeClay(n,wax,grain){
  return n.add(wax.rgb.sub(.5).mul(.147)).add(vec3(0,grain.mul(.057),0)).normalize()
}

export function throwPot(id){
  const form=crocks[id],g=new Geometry()
  const {u,v,foot,scale,base,centre,handles,profile,ornament}=form
  const path=new T.CatmullRomCurve3(profile.map(([h,r])=>new T.Vector3(r,h,0)))
  const p=new T.Vector3()
  const n=72,steps=(profile.length-1)*3
  const rng=dice(id+85421)
  const probes=[]
  const body=(h,r,t)=>{
    const a=t*tau
    const irregular=.009*S(a*3+9*h)+.007*S(a*7-1.6*h)+.0065*S(a*4-18*h)
    const radius=scale*r*(1+irregular+.0025*S(a*12+h*361.3))
    const y=h*scale-centre+min(1,h*4)*(.00198*S(a*3-.51)+.00128*cos(a*7+2))
    return [cos(a)*radius,y,S(a)*radius]
  }
  for(let j=0;j<=steps;j++){
    const t=j/steps
    path.getPoint(t,p)
    const h=max(p.y,0),inside=j>form.lip*3
    const a=inside?.045+.843*Math.exp(21*(h-profile[form.lip][0])):.716+.284*min(1,h/.18)
    const y=(h-ornament[0])/(ornament[1]-ornament[0])
    for(let i=0;i<=n;i++){
      const s=i/n,pt=body(h,p.x,s)
      const colour=times(base,.92+.036*S(s*tau*4+h*7.1)+.038*rng()+.043*S(h*13.7))
      const index=g.v(pt,colour,s,inside?-2:y,a)
      if(!i)g.seams.push([index,index+n])
      if(j<steps&&i<n)g.i.push(index,index+n+1,index+1,index+1,index+n+1,index+n+2)
      if(!inside&&j%3===0&&i<n&&i%4===0)probes.push(new T.Vector3(...pt))
    }
  }
  for(const sign of [-1,1]){
    const first=g.f.length
    const rail=handles.map(([r,y])=>[r*scale*sign,y*scale-centre,0])
    g.branch(rail,[.033,.021,.019,.018,.02,.031],base,28,12,1)
    for(let i=first;i<g.f.length;i++){
      g.uv[i*2+1]=-2;g.f[i]=.916
      if((i-first)%26<12&&(i-first)%13%3===0)probes.push(new T.Vector3().fromArray(g.p,i*3))
    }
  }
  const [x,z]=deck(u,v)
  return {g,probes,form,origin:new T.Vector3(x,foot+centre,z)}
}
