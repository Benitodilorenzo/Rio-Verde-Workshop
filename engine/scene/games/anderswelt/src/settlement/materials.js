import * as T from 'three/webgpu'
import {float,vec2,vec3,attribute,uv,positionWorld as P,texture,dot,mix,max,abs,pow,smoothstep as smooth,sin,normalize,cross,dFdx,dFdy,cameraPosition} from 'three/tsl'
import {plots,coverAt,local,furniture} from './plan.ts'
import t00 from '../../assets/south-cove/wood_planks_diff_1k.jpg'
import t01 from '../../assets/south-cove/wood_planks_nor_gl_1k.jpg'
import t10 from '../../assets/south-cove/rough_wood_diff_1k.jpg'
import t11 from '../../assets/south-cove/rough_wood_nor_gl_1k.jpg'
import t20 from '../../assets/south-cove/reed_roof_04_diff_1k.jpg'
import t21 from '../../assets/south-cove/reed_roof_04_nor_gl_1k.jpg'
import t30 from '../../assets/south-cove/bamboo_wall_02_diff_1k.jpg'
import t31 from '../../assets/south-cove/bamboo_wall_02_nor_gl_1k.jpg'

const one=v=>float(1).sub(v)
const lin=v=>pow(max(vec3(.00001),v),vec3(2.2))
const mask=(id,k)=>one(smooth(.1,.42,abs(id.sub(k))))

// One small local map for the two clearings. Red is the actual hip roof
// height, green the spill from low lamps and blue the sheltered ground.
let map
export function shelterField(){
 if(map)return map
 const n=512, pixels=new Uint8Array(n*n*4)
 const fittings=plots.map(p=>furniture(p))
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=268+(i+.5)/8,z=296+(j+.5)/8,k=(j*n+i)*4
   const h=coverAt(x,z)
   pixels[k]=Math.round(20*h)
   for(const p of plots){
     if(Math.abs(x-p.x)>8||Math.abs(z-p.z)>8)continue
     const [a,b]=local(p,x,z)
     if(Math.abs(a)<=p.w+.1&&Math.abs(b)<=p.d+.1){
       let gap=Math.min(p.w-Math.abs(a),p.d+b,Math.abs(b-p.room)+Math.max(0,.71-Math.abs(a)))
       for(const [x0,z0,w0,d0] of fittings[plots.indexOf(p)]){
         const d=Math.max(Math.abs(a-x0)-w0,Math.abs(b-z0)-d0)
         gap=Math.min(gap,d+.039)
       }
       pixels[k+3]=255*Math.min(1,Math.max(0,1-gap*2.7)**2)
     }
     const d2=(a-p.lampU)**2+(b-p.lampV)**2
     const fall=Math.max(0,1-d2/13)**2/(1+d2*.74)
     pixels[k+1]=Math.max(pixels[k+1],Math.round(fall*255))
     const e=Math.max(Math.abs(a)-p.w,Math.abs(b)-p.d)
     pixels[k+2]=Math.max(pixels[k+2],Math.round(255*Math.max(0,Math.min(1,.84-e*.88))))
   }
 }
 map=new T.DataTexture(pixels,n,n)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
export const shelterSample=world=>texture(shelterField(),world.xz.sub(vec2(268,296)).div(64)).level(0)

function textile(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const g=canvas.getContext('2d')
 const band=(y,h,col)=>{g.fillStyle=col;g.fillRect(0,y,512,h)}
 band(0,512,'#eee1c6')
 for(const y of [0,256]){
   band(y,128,'#291e20')
   for(const d of [4,11,114,121])band(y+d,3,'#da9a53')
   for(const d of [144,157,221,233])band(y+d,5,'#863d24')
   for(let i=0;i<5;i++){
     const x=128*i
     for(const [w,col] of [[43,'#ffecbe'],[34,'#77331e'],[23,'#d7984f'],[11,'#211d19']]){
       g.fillStyle=col
       for(let j=-w;j<w;j+=6){
         const extent=Math.max(2,Math.round((w-Math.abs(j))/6)*6)
         g.fillRect(x-extent,y+61+j,2*extent,6)
       }
     }
     g.fillStyle='#9c5430'
     for(let q=0;q<4;q++){
       g.fillRect(x+32*q,y+176,5,31)
       g.fillRect(x+32*q,y+176+26*(q%2),33,5)
     }
   }
 }
 for(let j=0;j<512;j+=2){
   band(j,1,'#2919042f')
   g.fillStyle='#e7dab923';g.fillRect(j,0,1,512)
 }
 const t=new T.CanvasTexture(canvas)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}

// The same four scans are shared by every plot. Resolve the world tangent
// from the actual grain direction, including mirrored sides and cut boards.
function relief(n,q,normal){
 const dp=dFdx(P),dq=dFdy(P),du=dFdx(q),dv=dFdy(q)
 const a=cross(dq,n),b=cross(n,dp)
 const x=a.mul(du.x).add(b.mul(dv.x))
 const y=a.mul(du.y).add(b.mul(dv.y))
 const scale=max(dot(x,x),dot(y,y)).max(1e-18).sqrt()
 return normalize(n.add(x.mul(normal.x).add(y.mul(normal.y)).div(scale)))
}

export async function loadScans(loader){
 // Two arrays, two samples per pixel. Each slice can repeat without any
 // border bleeding, even across the coarsest mip levels on a distant roof.
 const n=1024, canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.translate(0,n);ctx.scale(1,-1)
 const data=[new Uint8Array(4*n*n*4),new Uint8Array(4*n*n*4)]
 await Promise.all([t00,t01,t10,t11,t20,t21,t30,t31].map(async(url,i)=>{
   const source=await loader.loadAsync(url)
   ctx.drawImage(source.image,0,0,n,n)
   data[i%2].set(ctx.getImageData(0,0,n,n).data,(i>>1)*n*n*4)
   source.dispose()
 }))
 return data.map(bytes=>{
   const t=new T.DataArrayTexture(bytes,n,n,4)
   t.wrapS=t.wrapT=T.RepeatWrapping
   t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
   t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
   return t
 })
}

export function homeMaterials(m,{U,N,lit,surface,rand,scans,shadeBody}){
 const tint=attribute('tint','vec3'),key=attribute('flex','float')
 const lamp=attribute('homeLamp','vec4'), access=lamp.w
 const q=uv(), dye=texture(textile(),q).rgb
 const fleck=texture(rand,P.xz.add(P.y.mul(vec2(.52,.74))).mul(2.42)).r
 const stain=texture(rand,P.xz.mul(.229).add(P.y.mul(.18))).r
 const film=U.rain.mul(access)
 const t=U.t.mul(3.21).add(lamp.x.mul(4.202))
 const lampBeat=sin(t).mul(.052).add(sin(t.mul(2.75)).mul(.041)).add(.97)
 const flame=mask(key,6), lacquer=mask(key,7), clay=mask(key,9)
 const hard=clay.add(lacquer)
 const pores=texture(rand,P.xz.mul(vec2(7.43,8.16)).add(P.y.mul(vec2(2.15,9.87)))).rg
 const pit=texture(rand,P.xz.mul(1.84).add(P.y.mul(vec2(.73,1.77)))).r
 const fired=pores.r.mul(.27).add(pit.mul(.53)).add(stain.mul(.35)).add(.44)
 const layer=key.clamp(0,3).round()
 const photo=texture(scans[0],q).depth(layer).rgb
 const vector=texture(scans[1],q).depth(layer).rg.mul(2).sub(1)
 const natural=one(smooth(3.1,3.8,key))
 let base=mix(tint,tint.mul(photo),natural)
 const normal=vector.mul(natural).mul(mask(key,2).mul(.36).add(.89))
    .add(pores.sub(.5).mul(clay.mul(.38).add(lacquer.mul(.095))))
 base=base.mul(mix(float(1),fired,hard))
 base=mix(base,tint.mul(dye),mask(key,4))
 const timber=one(smooth(1.05,1.92,key))
 const damp=timber.mul(one(smooth(.04,.53,stain))).mul(.24)
 base=base.mul(fleck.mul(.134).add(.947)).mul(stain.mul(.197).add(.90)).mul(one(damp))
 const face=relief(N,q,normal)
 const delta=lamp.xyz.sub(P)
 const dist2=dot(delta,delta)
 const falloff=one(smooth(4,32,dist2)).div(dist2.add(.132))
 const facing=dot(face,normalize(delta)).mul(.69).add(.37).max(.08)
 const oil=vec3(1,.363,.085).mul(falloff).mul(lampBeat).mul(one(U.day.mul(.92)))
 const warmth=lin(base).mul(oil).mul(facing).mul(1.92)
 const source=attribute('homeLight','vec4'), ember=source.xyz.sub(P)
 const view=normalize(cameraPosition.sub(P))
 const glint=dot(face,normalize(view.add(normalize(ember)))).max(0).pow(22)
 const sky=dot(face,normalize(view.add(vec3(.18,.92,.35)))).max(0).pow(16)
 const highlights=vec3(.99,.48,.21).mul(glint).mul(source.w).div(dot(ember,ember).add(.12)).mul(.12)
   .add(vec3(.25,.32,.38).mul(sky).mul(U.day).mul(.57))
   .mul(lacquer.add(clay.mul(.18)).add(timber.mul(film).mul(.19)))
 const hearth=lin(base).mul(vec3(1,.372,.113)).mul(dot(normalize(ember),face).mul(.5).add(.5))
   .mul(source.w).mul(lampBeat).div(dot(ember,ember).add(.058))
 const r=float(.80).sub(film.mul(.34)).sub(lacquer.mul(.36))
 const grain=lit(base,face,r,access.mul(.49).add(.64),0,.028,access,access.mul(shadeBody))
   .add(hearth).add(lin(base).mul(vec3(.126,.101,.072)).mul(U.day))
 const ao=one(shelterSample(P).a.mul(.63).mul(smooth(.74,.97,N.y)).mul(mask(key,0)))
 const coal=P.x.mul(17.92).add(P.z.mul(41.1))
 const flicker=sin(coal.add(t.mul(.76))).add(sin(coal.mul(3.21).sub(t.mul(.87)))).mul(.32).add(1)
 const core=smooth(.41,.84,pit.mul(.51).add(fleck.mul(.49)))
 const light=grain.add(highlights).add(warmth).add(lin(base).mul(vec3(.019,.028,.052)).mul(one(U.day))).mul(ao)
   .add(flame.mul(vec3(6.7,2.4,.42)).mul(lampBeat))
   .add(mask(key,8).mul(tint).mul(vec3(3.18,1.41,.43)).mul(flicker).mul(core.mul(2.44).add(.19)))
 m.village=surface('South Cove · wood and weaving',light)
 // Only the two leaves sample the drawn atlas. Other village surfaces
 // keep their original shader and texture budget.
 m.paper=map=>{
  const page=texture(map,q).rgb
  const soft=lit(page,N,float(.94),.83,0,.05,access,access.mul(shadeBody))
  return surface('Ink and paper',soft.add(lin(page).mul(oil).mul(.94)).add(lin(page).mul(U.day).mul(.12)))
 }
 const net=surface('Cotton gauze',lit(tint,N,float(.94),.81,0,.18,access),fleck.mul(.118).add(.16))
 net.transparent=true;net.depthWrite=false;net.forceSinglePass=true
 m.gauze=net
}
