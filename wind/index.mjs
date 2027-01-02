// Uses the modules of the workshop directly.
// deliberately exact and fail loudly in unexpected changes.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {gunzipSync,gzipSync} from 'node:zlib'
const {buildSync}=createRequire(import.meta.url)('../engine/node_modules/esbuild')
const lesen=name=>readFileSync(new URL(name,import.meta.url),'utf8').replace(/^\uFEFF/,'').replaceAll('\r','')
const shader=name=>lesen('../engine/renderer/'+name+'.wgsl')
// The standard recordings are an archive. At the runtime only
// the archive of a model, for workshop variants it is completely omitted.
function windpaket(){
 const text=lesen('../runtime/wind-data.js').trim()
 if(!text.startsWith("export default '")||!text.endsWith("'"))throw Error('Invalid workshop wind data.')
 const archiv=JSON.parse(gunzipSync(Buffer.from(text.slice(16,-1),'base64')))
 for(const id of Object.keys(archiv))archiv[id]=gzipSync(JSON.stringify(archiv[id])).toString('base64')
 return JSON.stringify(archiv)
}
function kern(){
 return buildSync({entryPoints:[fileURLToPath(new URL('field.js',import.meta.url))],platform:'browser',format:'iife',globalName:'windKern',bundle:true,target:'es2022',minify:true,write:false}).outputFiles[0].text
}
export function mitWind(src){
 function rep(a,b){
  const k=src.indexOf(a)
  if(k<0||src.indexOf(a,k+1)>=0)throw Error('Wind insertion point is ambiguous '+a.slice(0,100))
  src=src.slice(0,k)+b+src.slice(k+a.length)
 }
 const vor=(a,b)=>rep(a,b+a)
 const nach=(a,b)=>rep(a,a+b)
 // Bindings 8/9 are the contour grid and the original geometry.
 // 10/11 are only in the plant layout, never in the full-screen passports.
 rep('H === "p" || H === "s" ? 3','H === "p" || H === "s" || H === "b" ? 3')
 rep('Et = dt(["u", "f", "f", "f", "f", "f", "f", "v", "b", "b"])','Et = dt(["u", "f", "f", "f", "f", "f", "f", "v", "b", "b", "b", "b"])')
 nach('async function oA(e, t) {','\n'+kern())
 vor('let tJ = la(1), gR = 0, aa = 0;',`
       const windKanal=windKern.feld(Object.assign(${windpaket()}, window.rioWindClips),Y,w,N,hl)
       window.rioWindClips=null
       `)
 nach('let D = await i(Q.id), H = await hl(D.mesh);',' const bewegung=await windKanal.binden(Q,H);')
 for(const set of ['...ui','bn, bn, bn']){
   rep(set+', b, yt, Q.geo]',set+', b, yt, Q.geo, bewegung.buffer, bewegung.skin]')
 }
 vor('Sa !== Q.cut && (Ce = 0, Te = null, Sa = Q.cut);','windKanal.aktualisieren(D); ')
 nach('meta: { kompakt: z, bytesKontur: aa,',' get wind(){return windKanal.stats},')
 // The Wedels keep the full joint pose up to stage 4.
 // The screen will move the network into the same sector movement,
 // which is also based on the 144 views.
 vor('if (mt.unten && _t >= 1) {',`if (!mt.rioBands && _t>0 && mt.bo && mt.rioPalme && windKanal.aktiv && OR>0 && !Ai.nurAtlas){
                const breite=Gn(2*ct.r,.57*ct.h)*xr/Gn(.001,is)
                const last=windKanal.aktiv===2?1:1.24
                _t=Xm(_t,Ar(_t,1-gi(35*last,66*last,breite)),ts+Fi,is)
              }
              `)
 // The active mode is stored in the head of the pose.
 // The very light local leaf flutter of the game remains.
 const front=shader('front')
 const canopy=front.slice(front.indexOf('fn blattneigung')).replaceAll('C.stil.w','rig.cfg.w')
   .replace('let ort=i.loc.xyz;', 'let xz=kanon(i.loc.xz);let ort=vec3f(xz.x,i.loc.y,xz.y);')
 const skin=shader('wind').replace('let ort=p+i.loc.xyz;','let xz=kanon(i.loc.xz);let ort=p+vec3f(xz.x,i.loc.y,xz.y);')
 vor('const kompakt:bool=` + z + ', '\n'+[skin,lesen('front.wgsl'),canopy,lesen('hub.wgsl')].join('\n')+'\n')
 rep('@vertex fn plant(v:V,i:Inst)->Out{return placed(v,i);}', '@vertex fn plant(v:V,i:Inst,@builtin(vertex_index) ix:u32)->Out{return placed(v,i,ix);}')
 rep('fn placed(v:V,i:Inst)->Out{','fn placed(v:V,i:Inst,ix:u32)->Out{')
 rep('let p=placed(a,i);','let p=placed(a,i,z/15u);')
 const scene=shader('scene')
 const motion=scene.slice(scene.indexOf('   let kraft=boeenfront(i.loc.xyz'),scene.indexOf(' }else if(rig.cfg.x==0.&&einzel)'))
   .replace('let voll=select(0.,i.blend.w,rig.cfg.x>0.);','let voll=select(0.,1.-smoothstep(.0,.93,i.blend.y),rig.cfg.x>0.);')
 if(!motion.includes('biegen(ix')||!motion.includes('let voll='))throw Error('Missing wind binding')
 const pulse='o.world+=vec3f(pulse,.029*cos(dot(u,vec2f(82.,144.))+2.43*C.eye.w),pulse*.35)*wind;'
 rep(pulse,`if(rig.cfg.w>0.){
${motion}
 }else{${pulse}}`)
 // Maximum 16 interpolators. The free component cs.w carries the second
 // Gradients. For a resting image, both deviations remain exactly zero.
 nach('@location(3) @interpolate(flat) ang:vec4f,@location(4) @interpolate(flat) bands:vec4f',', @location(5) @interpolate(flat) bewegung:vec4f')
 nach('@location(13) @interpolate(flat) t2:vec4f,@location(14) @interpolate(flat) t3:vec4f',', @location(15) @interpolate(flat) bewegung:vec4f')
 nach('model.fenster[i32(b.p.z)],model.fenster[i32(b.q.z)]',',o.bewegung')
 const proj='o.q=basis(a,h)*vec3f(rect.xy*xy+vec2f(0,rect.z),0);'
 rep(proj,`o.cs=vec4f(i.cs.xyz,0.);
 o.bewegung=vec4f(0.);
 if(rig.cfg.w>0.){
   let zug=windzug(i,boeenfront(i.loc.xyz,model.bbox.y*1.9*i.loc.w));
   let weich=smoothstep(.14,.66,length(zug.delta)*C.ctl.w*i.loc.w/max(1.,length(high)));
   o.bewegung=zug.delta*weich;
   o.cs.w=zug.seite*weich;
   let pad=(length(o.bewegung.xyz)+length(vec2f(o.bewegung.w,o.cs.w)))*1.32;
   o.q=basis(a,h)*vec3f((rect.xy+pad)*xy+vec2f(0,rect.z),0);
 }else{${proj}}`)
 rep('o.loc=vec4f(c,i.loc.w);o.cs=i.cs;','o.loc=vec4f(c,i.loc.w);')
 rep('let probeOrt=o;let hub=vec3f(0.);','var probeOrt=o;let hub=rioHub(o);probeOrt.q-=hub;probeOrt.eye-=hub;')
 nach('let strahl=normalize(o.eye-o.q);','\n let ort=o.q-rioHub(o);')
 rep('hit=ursprung(o.q,strahl);','hit=ursprung(ort,strahl);')
 for(let j=0;j<4;j++){
   const a='probe(o.t'+j+',o.p'+j+',o.e'+Math.floor(j/2)+','
   rep(a+'o.q,strahl,',a+'ort,strahl,')
 }
 rep('let N=rot(normalize(normal+vec3f(.001)),o.cs.xy);',`var N=rot(normalize(normal+vec3f(.001)),o.cs.xy);
 if(rig.cfg.w>0.){N=rot(feldnormal(normalize(normal+vec3f(.001)),ort+vec3f(0,model.bbox.z,0),o.bewegung,o.cs.w),o.cs.xy);}`)
 return src
}
