// The finished tree as a file (glTF binary, .glb): all steps with sliding targets, shape picture, remote views, leaf image and construction plan.
// Each program that glTF reads shows the finest level. The game also reads the fields with underscore and "extras.anderswelt".
import {glbWind} from './wind-glb.mjs'
import {BREIT} from './pack.mjs'
import {atlasPng} from './atlas.mjs'
const FL=5126,U8=5121,I8=5120,U16=5123,I16=5122,U32=5125,{max,min,round,abs,hypot}=Math,kl=(x,a,b)=>x<a?a:x>b?b:x
const ART={bole:'Holz',bark:'Lianen',spray:'Laub',lamina:'Bromelien'},ZURUECK=Object.fromEntries(Object.entries(ART).map(([a,b])=>[b,a]))
const strom=async(b,S,art)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S(art))).arrayBuffer())
export const packe=b=>strom(b,CompressionStream,'gzip'),entpacke=b=>strom(b,DecompressionStream,'gzip')
const CRC=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=CRC[(c^x)&255]^c>>>8;return ~c>>>0}
// Own PNG writer, because browser colors at transparent places otherwise falsify
export async function png(d,w,h){const z=new Uint8Array((4*w+1)*h);for(let y=0;y<h;y++){const o=y*(4*w+1);z[o]=1;for(let x=0;x<4*w;x++)z[o+1+x]=d[y*4*w+x]-(x>3?d[y*4*w+x-4]:0)}const k=async(t,b)=>{const a=new Uint8Array(b.length+12),v=new DataView(a.buffer);v.setUint32(0,b.length);for(let i=0;i<4;i++)a[4+i]=t.charCodeAt(i);a.set(b,8);v.setUint32(8+b.length,crc(a.subarray(4,8+b.length)));return a}
 const H=new Uint8Array(13),v=new DataView(H.buffer);v.setUint32(0,w);v.setUint32(4,h);H.set([8,6,0,0,0],8);const T=[Uint8Array.of(137,80,78,71,13,10,26,10),await k('IHDR',H),await k('IDAT',await strom(z,CompressionStream,'deflate')),await k('IEND',new Uint8Array(0))],a=new Uint8Array(T.reduce((s,t)=>s+t.length,0));let o=0;for(const t of T){a.set(t,o);o+=t.length}return a}
// Return for the two RGBA8 remote images from png().
// contains data also with alpha 0. A canvas would discard these bytes.
export async function fernwerte(bytes,w,h,umdrehen=false){
 if(!bytes||bytes.length<57)return null
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const n=v.getUint32(33)
 if(v.getUint32(0)!==0x89504e47||v.getUint32(16)!==w||v.getUint32(20)!==h||
  v.getUint8(24)!==8||v.getUint8(25)!==6||v.getUint32(37)!==0x49444154||
  n>bytes.length-57||crc(bytes.subarray(37,41+n))!==v.getUint32(41+n))return null
 const z=await strom(bytes.subarray(41,41+n),DecompressionStream,'deflate')
 const a=new Uint8Array(4*w*h),b=w*4
 if(z.length!==h*(1+b))return null
 for(let y=0;y<h;y++){
  const i=y*(b+1),o=(umdrehen?h-1-y:y)*b
  if(z[i]!==1)return null
  for(let j=0;j<b;j++)a[o+j]=z[i+1+j]+(j<4?0:a[o+j-4])
 }
 return a
}
// Only the original sprays and their atlas are needed to change foliage
// modes again. All other primitives come from the normal GLB meshes.
// The payload is independent of the quantized, publicly visible canopy.
const SOURCE_LIMIT=64*1024*1024, PNG_LIMIT=16*1024*1024
function requireSource(ok){
 if(!ok)throw Error('Invalid editable canopy source')
}
function checkAtlas(bytes){
 requireSource(bytes.length>=57 && bytes.length<=PNG_LIMIT)
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 requireSource(v.getUint32(0)===0x89504e47 && v.getUint32(4)===0x0d0a1a0a &&
   v.getUint32(8)===13 && v.getUint32(12)===0x49484452 &&
   v.getUint32(16)===1536 && v.getUint32(20)===1536 &&
   v.getUint32(29)===crc(bytes.subarray(12,29)) && v.getUint32(bytes.length-8)===0x49454e44)
}
function sourceSize(n,t){
 requireSource(Number.isSafeInteger(n) && n>0 && Number.isSafeInteger(t) && t>0)
 const size=4*(n*BREIT+t*3)
 requireSource(size<=SOURCE_LIMIT)
 return size
}
function checkSpray(A,I,n){
 requireSource(A.every(Number.isFinite) && I.every(index=>index<n))
}
async function writeCanopy({netze,blatt},levels,put){
 requireSource(Array.isArray(netze) && levels>0 && levels<=5)
 const sheets=[]
 let total=0
 for(let l=0;l<levels;l++){
  const meshes=netze.filter(q=>q.l===l)
  const source=meshes.filter(q=>q.m==='spray')
  requireSource(source.length===1)
  const {A,I}=source[0]
  requireSource(A instanceof Float32Array && (I instanceof Uint32Array || I instanceof Uint16Array))
  const n=A.length/BREIT,t=I.length/3,bytes=sourceSize(n,t)
  total+=bytes
  requireSource(total<=SOURCE_LIMIT)
  checkSpray(A,I,n)
  // [n × 29 floats][t × 3 uints], one gzip stream per level.
  const raw=new Uint8Array(bytes)
  new Float32Array(raw.buffer,0,A.length).set(A)
  new Uint32Array(raw.buffer,A.byteLength).set(I)
  sheets.push({n,t,slot:meshes.indexOf(source[0]),bufferView:put(await packe(raw))})
 }
 if(!(blatt instanceof Uint8Array)){
  requireSource(blatt?.height===1536 && (blatt.width===1536 || blatt.width===3072))
  blatt=await atlasPng(blatt)
 }
 checkAtlas(blatt)
 return {version:1,stride:BREIT,sheets,atlas:put(blatt)}
}
async function readCanopy(source,netze,J,B){
 requireSource(source.version===1 && source.stride===BREIT &&
   Array.isArray(source.sheets) && source.sheets.length===J.meshes.length &&
   source.sheets.length>0 && source.sheets.length<=5)
 function bytes(index,limit){
  const q=J.bufferViews[index]
  requireSource(Number.isInteger(index) && q?.buffer===0 &&
   Number.isSafeInteger(q.byteOffset) && q.byteOffset>=0 &&
   Number.isSafeInteger(q.byteLength) && q.byteLength>0 && q.byteLength<=limit &&
   q.byteOffset+q.byteLength<=B.length)
  return B.subarray(q.byteOffset,q.byteOffset+q.byteLength)
 }
 const blatt=bytes(source.atlas,PNG_LIMIT)
 checkAtlas(blatt)
 const original=[]
 let total=0
 for(const [l,sheet] of source.sheets.entries()){
  const meshes=netze.filter(n=>n.l===l && n.m!=='spray')
  requireSource(sheet && Number.isInteger(sheet.slot) && sheet.slot>=0 && sheet.slot<=meshes.length)
  const {n,t}=sheet,size=sourceSize(n,t)
  total+=size
  requireSource(total<=SOURCE_LIMIT)
  const compressed=bytes(sheet.bufferView,size+65536)
  const raw=new ArrayBuffer(size),dst=new Uint8Array(raw)
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
  let write=0
  // Reject overlong streams before allocating or appending excess bytes.
  await stream.pipeTo(new WritableStream({write(chunk){
   requireSource(write+chunk.length<=size)
   dst.set(chunk,write)
   write+=chunk.length
  }}))
  requireSource(write===size)
  const A=new Float32Array(raw,0,n*BREIT),I=new Uint32Array(raw,A.byteLength)
  checkSpray(A,I,n)
  meshes.splice(sheet.slot,0,{m:'spray',l,n,t,A,I})
  original.push(...meshes)
 }
 return {netze:original,blatt:blatt.slice()}
}
// Standard glTF readers select a material per primitive. Expose runs of
// wood in the vine and foliage streams as Bark, sharing the same vertices,
// joints and index buffer. On import restore the original editing ranges.
function splitWood(J,netze){
 const acc=J.accessors
 for(const [l,mesh] of J.meshes.entries()){
   const sources=netze.filter(g=>g.l===l)
   mesh.primitives=mesh.primitives.flatMap((p,j)=>{
     const {m,A,I,patina}=sources[j]
     if(!I.length||!(m==='bark'||m==='spray'&&patina))return [p]
     const material=i=>{
       const tag=A[I[i]*BREIT+13]
       return (m==='bark'?tag===14:tag===252||tag===253)?0:p.material
     }
     const full=acc[p.indices],stride=full.componentType===U16?2:4
     const runs=[]
     let start=0,active=material(0)
     for(let i=3;i<=I.length;i+=3){
       const next=i<I.length?material(i):-1
       if(next===active)continue
       if(i===I.length&&!start)return [{...p,material:active}]
       const indices=acc.push({...full,byteOffset:start*stride,count:i-start})-1
       const extras=start?{...p.extras,continuation:true}:{...p.extras,whole:p.indices}
       runs.push({...p,indices,material:active,extras})
       start=i;active=next
     }
     return runs
   })
 }
}
export async function schreibe({netze,form,bilder={},angaben,name='Plant',rig=angaben?.wind?.rig,canopySource}){const buf=[],views=[],acc=[],meshes=[],nodes=[],images=[];let pos=0
 const lege=(a,ziel,stride)=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);const v={buffer:0,byteOffset:pos,byteLength:b.length};if(ziel)v.target=ziel;if(stride)v.byteStride=stride;views.push(v);buf.push(b);pos+=b.length;const r=-pos&3;if(r){buf.push(new Uint8Array(r));pos+=r}return views.length-1}
 const zu=(a,typ,art,n,norm,grenzen)=>{const q={bufferView:lege(a,34962),componentType:typ,count:n,type:art};if(norm)q.normalized=true;Object.assign(q,grenzen);acc.push(q);return acc.length-1}
 const mats={bole:0,bark:1,spray:2,lamina:3},stufen=Math.max(...netze.map(n=>n.l))+1
 // The same interval on all stages holds two interlocking
 // Key points also after the quantization equal to the cover. The volume number
 // selects fruit peel, leaf base or root cork when loading.
 const spannen={}
 for(const {A,m} of netze){
  const q=spannen[m]??={farbe:1,wind:1.05}
  for(let i=0;i<A.length;i+=BREIT){
   q.farbe=max(q.farbe,A[i+6],A[i+7],A[i+8],A[i+23],A[i+24],A[i+25])
   if(m!=='bole')q.wind=max(q.wind,A[i+11],A[i+22])
  }
 }
 for(let l=0;l<stufen;l++){const prim=[];for(const N of netze.filter(n=>n.l===l)){const n=N.A.length/BREIT,A=N.A,g=(o,k,f)=>{for(let i=0;i<n;i++)for(let j=0;j<k;j++)f(i,j,A[i*BREIT+o+j])};
   const P=new Float32Array(3*n),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];g(0,3,(i,j,v)=>{P[3*i+j]=v;const w=P[3*i+j];lo[j]=min(lo[j],w);hi[j]=max(hi[j],w)});let s=1e-6;g(15,3,(i,j,v)=>s=max(s,abs(v)));
   const {farbe,wind}=spannen[N.m]
   const fein=angaben?.bauplan?.stamm?.haltung==='stabil'&&l<stufen-1?254:0
   const No=new Int8Array(4*n),Uv=new Float32Array(2*n),C=new Uint16Array(4*n).fill(65535),W=new Int16Array(4*n),Nz=new Int8Array(4*n),Uz=new Float32Array(2*n),Cz=new Uint16Array(4*n),E=new Uint8Array(4*n)
   g(3,3,(i,j,v)=>No[4*i+j]=round(kl(v,-1,1)*127));g(6,3,(i,j,v)=>C[4*i+j]=round(kl(v/farbe,0,1)*65535));g(9,2,(i,j,v)=>Uv[2*i+j]=v);g(15,3,(i,j,v)=>W[4*i+j]=round(v/s*32767));g(19,3,(i,j,v)=>Nz[4*i+j]=round(kl(v,-1,1)*127));g(23,3,(i,j,v)=>Cz[4*i+j]=round(kl(v/farbe,0,1)*65535));g(27,2,(i,j,v)=>Uz[2*i+j]=v)
   for(let i=0;i<n;i++){const a=i*BREIT;W[4*i+3]=round(kl(A[a+18],-1,1)*32767);E[4*i]=round(kl(A[a+11]/wind,0,1)*255);E[4*i+1]=round(kl(A[a+12]*.5+.5,0,1)*255);E[4*i+2]=N.m==='bole'?A[a+13]-128:A[a+13];E[4*i+3]=round(kl(A[a+22]/wind,0,1)*255)}
   // Three unused bytes of the two four-part target attributes
   // record the rounding rest for x, y, z. _ZIELWEG itself remains
   // valid. Older readers continue to use the full 16-bit information.
   // The rest byte is prefixed and lies in [-127,127].
   if(fein)for(let i=0;i<n;i++){
    const t=4*i
    const rest=j=>round((A[i*BREIT+15+j]/s*32767-W[t+j])*fein)
    Cz[t+3]=(rest(0)&255)|((rest(1)&255)<<8)
    Nz[t+3]=rest(2)
   }
   // Older models have fallen at single leaf tips
   // For standard skins, take the adjacent direction.
   // The workshop format remembers the affected points for the return journey.
   let nullNormalen
   if(rig)for(let i=0;i<n;i++)if(!No[4*i]&&!No[4*i+1]&&!No[4*i+2]){
     ;(nullNormalen??=[]).push(i)
     let k=i+1
     while(k<n&&!No[4*k]&&!No[4*k+1]&&!No[4*k+2])k++
     if(k===n)k=i-1
     if(k>=0)No.set(No.subarray(4*k,4*k+3),4*i)
     else No[4*i+1]=127
   }
   const at={POSITION:zu(P,FL,'VEC3',n,0,{min:lo.map(Math.fround),max:hi.map(Math.fround)}),NORMAL:zu(No,I8,'VEC4',n,1),TEXCOORD_0:zu(Uv,FL,'VEC2',n),COLOR_0:zu(C,U16,'VEC4',n,1),_ZIELWEG:zu(W,I16,'VEC4',n,1),_ZIELRICHTUNG:zu(Nz,I8,'VEC4',n,1),_ZIELUV:zu(Uz,FL,'VEC2',n),_ZIELFARBE:zu(Cz,U16,'VEC4',n,1),_EXTRA:zu(E,U8,'VEC4',n,1)};acc[at.NORMAL].type='VEC3';views[acc[at.NORMAL].bufferView].byteStride=4
   const I=n<65536?Uint16Array.from(N.I):N.I;acc.push({bufferView:lege(I,34963),componentType:n<65536?U16:U32,count:I.length,type:'SCALAR'});prim.push({attributes:at,indices:acc.length-1,material:mats[N.m],extras:{teil:ART[N.m],nullNormalen,zielweg:s,...(fein?{restweg:fein}:{}),...(farbe>1?{farbe}:{}),...(wind>1.05?{wind}:{})}})}
  meshes.push({name:`LOD ${l}`,primitives:prim});nodes.push({name:`${name} LOD ${l}`,mesh:l})}
 const bild=(b,n)=>{images.push({name:({vorschau:'Preview',blattbild:'Leaf atlas',fern_farbe:'Impostor color',fern_richtung:'Impostor direction'})[n]??n,mimeType:'image/png',bufferView:lege(b)});return images.length-1},IM={};for(const[k,b]of Object.entries(bilder))if(b)IM[k]=bild(b,k)
 const x={...angaben,fassung:1,einheit:'Meter, y zeigt nach oben',stufen,bilder:IM};if(form){const z=await packe(form);x.formbild={...angaben.formbild,bufferView:lege(z),packung:'gzip',format:'RGBA8'}}
 // Buffer-view indices belong only to this export, even on a re-save.
 delete x.canopySource
 if(canopySource)x.canopySource=await writeCanopy(canopySource,stufen,lege)
 nodes[0].extensions={MSFT_lod:{ids:nodes.slice(1).map((_,i)=>i+1)}}
 const mat=(n,f,r,o={})=>({name:n,pbrMetallicRoughness:{baseColorFactor:[...f,1],metallicFactor:0,roughnessFactor:r,...(o.t!=null?{baseColorTexture:{index:o.t}}:{})},...(o.m??{})}),dop={doubleSided:true}
 const tex=IM.vorschau!=null?[{source:IM.vorschau}]:[]
 const J={asset:{version:'2.0',generator:'Río Verde Workshop'},extensionsUsed:['KHR_mesh_quantization','MSFT_lod'],extensionsRequired:['KHR_mesh_quantization'],scene:0,scenes:[{name,nodes:[0]}],nodes,meshes,accessors:acc,bufferViews:views,buffers:[{byteLength:pos}],materials:[mat('Bark',[.42,.40,.24],.95),mat('Vine',[.55,.45,.32],.95),mat('Foliage',[1,1,1],.7,{t:tex.length?0:null,m:{...dop,alphaMode:'MASK',alphaCutoff:.45}}),mat('Bromeliad',[1,1,1],.6,{m:dop})],...(tex.length?{textures:tex}:{}),images,extras:{anderswelt:x}}
 if(rig){glbWind(J,netze,rig,angaben?.wind,lege,zu);J.buffers[0].byteLength=pos}
 splitWood(J,netze)
 if(!images.length)delete J.images
 let j=new TextEncoder().encode(JSON.stringify(J));const r=-j.length&3;if(r){const q=new Uint8Array(j.length+r).fill(32);q.set(j);j=q}
 const aus=new Uint8Array(12+8+j.length+8+pos),v=new DataView(aus.buffer);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,aus.length,true);v.setUint32(12,j.length,true);v.setUint32(16,0x4e4f534a,true);aus.set(j,20);let o=20+j.length;v.setUint32(o,pos,true);v.setUint32(o+4,0x004e4942,true);o+=8;for(const b of buf){aus.set(b,o);o+=b.length}return aus}
// Reads back such a file without recalculating anything
// Also for a node buffer or an excerpt of it a Uint8Array view
// Buffer.slice() alone would share the entire GLB memory.
export async function lies(roh){const b=ArrayBuffer.isView(roh)?new Uint8Array(roh.buffer,roh.byteOffset,roh.byteLength):new Uint8Array(roh),v=new DataView(b.buffer,b.byteOffset,b.byteLength);if(v.getUint32(0,true)!==0x46546c67)throw Error('Invalid GLB file');const jl=v.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(b.subarray(20,20+jl))),B=b.subarray(28+jl),x=J.extras?.anderswelt;if(!x)throw Error('This model is not a Workshop GLB')
 const view=i=>{const q=J.bufferViews[i];return B.slice(q.byteOffset,q.byteOffset+q.byteLength)},K={[FL]:Float32Array,[U8]:Uint8Array,[I8]:Int8Array,[U16]:Uint16Array,[I16]:Int16Array,[U32]:Uint32Array},hol=i=>{const a=J.accessors[i];return new K[a.componentType](view(a.bufferView).buffer)},netze=[]
 J.meshes.forEach((M,l)=>{for(const p of M.primitives){
   if(p.extras.continuation)continue
   const t=p.attributes,n=J.accessors[t.POSITION].count,A=new Float32Array(BREIT*n),m=ZURUECK[p.extras.teil],s=p.extras.zielweg,{farbe=1,wind=1.05,restweg=0}=p.extras,[P,N,U,C,W,Nz,Uz,Cz,E]=['POSITION','NORMAL','TEXCOORD_0','COLOR_0','_ZIELWEG','_ZIELRICHTUNG','_ZIELUV','_ZIELFARBE','_EXTRA'].map(k=>hol(t[k]))
   if(p.extras.nullNormalen)for(const i of p.extras.nullNormalen)N.fill(0,4*i,4*i+3)
   for(let i=0;i<n;i++){const a=i*BREIT;for(let j=0;j<3;j++){A[a+j]=P[3*i+j];A[a+3+j]=N[4*i+j]/127;A[a+6+j]=C[4*i+j]/65535*farbe;A[a+15+j]=W[4*i+j]/32767*s;A[a+19+j]=Nz[4*i+j]/127;A[a+23+j]=Cz[4*i+j]/65535*farbe}for(let j=0;j<2;j++){A[a+9+j]=U[2*i+j];A[a+27+j]=Uz[2*i+j]}
    if(restweg===254){
     const t=4*i,k=Cz[t+3]
     A[a+15]=(W[t]+(k<<24>>24)/restweg)/32767*s
     A[a+16]=(W[t+1]+(k<<16>>24)/restweg)/32767*s
     A[a+17]=(W[t+2]+Nz[t+3]/restweg)/32767*s
    }
    const y=A[a+1],X=A[a]+A[a+15],Y=y+A[a+16],Z=A[a+2]+A[a+17],h=m==='bole';A[a+11]=h?y-.2*hypot(A[a],A[a+2]):E[4*i]/255*wind;A[a+12]=h||E[4*i+1]!==128?E[4*i+1]/255*2-1:0;A[a+13]=(h?128:0)+E[4*i+2];A[a+14]=y;A[a+18]=W[4*i+3]/32767;A[a+22]=h?Y-.2*hypot(X,Z):E[4*i+3]/255*wind;A[a+26]=Y}
   const I=Uint32Array.from(hol(p.extras.whole??p.indices));netze.push({m,l,n,t:I.length/3,A,I})}})
 const canopySource=x.canopySource?await readCanopy(x.canopySource,netze,J,B):undefined
 return{netze,angaben:x,...(canopySource?{canopySource}:{}),form:x.formbild?(await entpacke(view(x.formbild.bufferView))).buffer:null,bild:k=>x.bilder[k]!=null?view(J.images[x.bilder[k]].bufferView):null}}
