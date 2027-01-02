import {laubbild,FORMEN} from '../generator/foliage.mjs'
import {shoots} from './shoots.mjs'
import {HYBRID_START} from './levels.mjs'
import {shieldLayers} from './shields.mjs'
import {target,atlasUv,markShoot,parts} from './substrate.mjs'
const H=768,D=3072,W=29
export const bladeScale=Object.freeze([1,2,2.3,3.3,4.3])
const make=(n,h=n)=>Object.assign(document.createElement('canvas'),{width:n,height:h})
function paint(src,plan){
 const c=make(D),p=c.getContext('2d',{willReadFrequently:true}),axes=make(1536)
 const leaves=[[],[],[]],all=[],b=plan.blaetter
 p.drawImage(src,0,0,2*H,2*H)
 const form=FORMEN[b.form]
 // Link all leaflets of a compound leaf to one petiole. Reserve room for
 // the longest terminal leaflet and for laterally spreading fans.
 const bladePixels=form.finger?68:form.spindel||form.rippen||form.p?60:form.dreier?69:79
 laubbild(axes.getContext('2d'),H,b.form,b.saat,(k,x,y,w,L,b,oldX,oldY)=>{
  // Dense sprays reuse tiles, never node positions. Continue painting on a
  // scratch canvas to keep the deterministic sequence intact.
  if(leaves[k].length>=76){
   const ctx=axes.getContext('2d')
   leaves[k].push({...leaves[k][leaves[k].length%76]})
   ctx.save();return ctx
  }
  const ix=all.length,u=160*(ix%19),v=1536+128*Math.floor(ix/19)
  if(v+128>D)throw Error('Leaf tile capacity exceeded')
  const s=bladePixels/L,f={x,y,L,b,u,v,s,co:Math.cos(w),si:Math.sin(w)}
  leaves[k].push(f);all.push(f)
  p.save();p.beginPath();p.rect(u+1,v+1,158,126);p.clip()
  p.translate(u+65,v+64);p.scale(s,s);p.rotate(-w);p.translate(-oldX,-oldY)
  return p
 })
 p.fillStyle='rgb(48,128,128)';p.fillRect(2256,336,96,96)
 for(const f of all){
  const {u,v,co,si}=f,img=p.getImageData(u,v,160,128),data=img.data
  let slope=0
  for(let i=0;i<data.length;i+=4)if(data[i+3]){
   const x=data[i+1]-128,y=data[i+2]-128
   data[i+1]=128+co*x+si*y;data[i+2]=128+co*y-si*x
   const j=i/4
   slope=Math.max(slope,(Math.abs((j/160|0)-63.5)+2)/Math.max(1,j%160-3))
  }
  f.sy=Math.min(1,59/(slope*154))
  const temp=make(160,128)
  temp.getContext('2d').putImageData(img,0,0)
  p.clearRect(u,v,160,128);p.drawImage(temp,u,v+64*(1-f.sy),160,128*f.sy)
  // Keep the basal petiole above the colour AND shadow alpha cutoffs.
  // A short overlap hides the end of the stalk inside the twig.
  p.save();p.lineCap='round';p.lineWidth=2.35
  p.strokeStyle='rgb(103,128,128)';p.beginPath()
  p.moveTo(u+63.8,v+64);p.lineTo(u+68,v+64);p.stroke();p.restore()
  f.radius=Math.min(60,slope*f.sy*154+1)
 }
 for(const pool of leaves)for(let i=76;i<pool.length;i++)pool[i]=pool[i%76]
 return {c,leaves}
}
// One padded triangle covers the entire cutout. Refinements bisect that same
// triangle, so the coarse mesh, UVs and anchor agree at the handoff.
const shapes=[
 [[2,0],[156,-1],[156,1]],
 [[2,0],[156,-1],[156,1],[156,0]],
 [[2,0],[156,-1],[156,1],[156,0],[79,-.5],[79,.5]]
]
const faces=[[0,1,2],[0,1,3,0,3,2],[0,4,5,4,1,3,4,3,5,5,3,2]]
// The atlas is parameterised along the midrib, then across the blade.
// shoots.mjs defines the upper surface as sideways × midrib. Turn every
// subtriangle together so the last surviving fold has the same front.
const bladeFront=faces.map(indices=>{
 const out=[]
 for(let i=0;i<indices.length;i+=3)out.push(indices[i],indices[i+2],indices[i+1])
 return out
})
// The clustered renderer needs only the growing tips and blade footprints.
// It never allocates the fine triangle meshes or uploads the blade atlas.
export function shootReference(base,hybrid=true,onlyClusters=false){
 const {netze,plan,blatt}=base
 const sprays=netze.filter(g=>g.m==='spray').sort((a,b)=>a.l-b.l)
 const sheet=paint(blatt,plan)
 const {ranked,audit,maps}=shoots(base,sprays,sheet,hybrid,onlyClusters)
 const original=sprays.map((_,l)=>netze.reduce((s,n)=>s+(n.l===l?n.t:0),0))
 const fixed=original[0]-sprays[0].t+audit.twigFaces+audit.additional
 const available=Math.min(ranked.length,300000-fixed)
 if(available<1)throw Error('No triangle budget for leaves')
 const defaults=[available,...[25500,15500,10000,5000].map(n=>Math.max(1,Math.min(n,Math.round(n*available/56000))))]
 audit.available=available
 return {sheet,ranked,audit,maps,original,fixed,available,defaults}
}
export function buildCanopy(base,requested,hybrid=false,reference,correctSides=true){
 const {netze,plan,blatt}=base
 const sprays=netze.filter(g=>g.m==='spray').sort((a,b)=>a.l-b.l)
 if(FORMEN[plan.blaetter.form].schild){
  const c=make(D)
  c.getContext('2d').drawImage(blatt,0,0,2*H,2*H)
  return {...shieldLayers(base,sprays,requested,hybrid),blatt:c}
 }
 const {sheet,ranked,audit,maps,original,fixed,available,defaults:bladeDefaults}=reference??shootReference(base,hybrid)
 const defaults=bladeDefaults.slice()
 const triangles=correctSides?bladeFront:faces
 const count=(requested??defaults).slice()
 const last=hybrid?HYBRID_START-1:4
 if(count.length!==5||count.some((n,l)=>l<=last&&(!Number.isInteger(n)||n<=0||n>(l?count[l-1]:available))))throw Error('Invalid leaf allocation')
 // A smaller selection retains the same curvature on each surviving leaf.
 let extra=Math.max(0,Math.min(300000,237000+audit.rounding)-fixed-available)
 const size=ranked.slice().sort((x,y)=>y.score-x.score)
 const bent=Math.min(size.length,Math.floor(extra*.116))
 for(let i=0;i<bent;i++){size[i].detail=2;extra-=3}
 for(let i=bent;i<size.length&&extra>0;i++,extra--)size[i].detail=1
 const curvature=[0,1,2].map(d=>ranked.slice(0,count[0]).filter(x=>x.detail===d).length)
 const result=netze.filter(n=>n.m!=='spray')
 const scale=bladeScale.slice()
 const meta=[],ids=new Set()
 for(const f of ranked)ids.add(f.i*4096+f.j)
 if(ids.size!==ranked.length)throw Error('Duplicate leaf ID')
 let drift=0
 for(let l=4;l>=0;l--){
  if(l>last){
   // Keep the original geometry, UV morphs and placement. The source
   // image occupies the upper left quarter of the expanded texture.
   count[l]=defaults[l]=parts(sprays[l]).cards.length
   scale[l]=1
   const g={...sprays[l],A:sprays[l].A.slice()}
   for(let j=0;j<g.A.length;j+=W){
    atlasUv(g.A,j,false)
   }
   result.push(g);meta[l]={g}
   continue
  }
  const orig=maps[l]
  const n=orig.n+(l?3*count[l]:curvature[0]*3+curvature[1]*4+curvature[2]*6)
  const A=new Float32Array(W*n),I=new Uint32Array(orig.I.length+3*(l?count[l]:curvature[0]+2*curvature[1]+4*curvature[2]))
  A.set(orig.A);I.set(orig.I)
  const keys=new Float32Array((n-orig.n)*12)
  let a=orig.n,b=orig.I.length,index=0,retire=n
  for(let r=0;r<count[l];r++){
   const item=ranked[r],{f,extent}=item,kind=l?0:item.detail
   const z=item.frame,next=z,survives=l===last||r<count[l+1]
   if(!survives&&retire===n)retire=a
   const baseVertex=a*W
   for(const t of triangles[kind])I[b++]=a+t
   function point(ref,j,x,y){return ref.u[j]*x+ref.v[j]*y}
   for(const [vi,[xx,yy]] of shapes[kind].entries()){
    const i=W*a++,x=(xx-65)/f.s,y=yy*f.radius/(f.s*f.sy)
    A.set(z.p,i);A[i+9]=(f.u+xx)/D;A[i+10]=1-(f.v+64+yy*f.radius)/D
    target(A,i,next.p)
    markShoot(A,i,item.i,126)
    // The shader applies the signed lever arm from the actual petiole.
    // The tip of a long blade can flutter farther than a young, short one.
    A[i+11]=Math.min(.84,2.42*extent*f.L)
    A[i+22]=survives?A[i+11]:0
    // Flatten the folds onto the same UV positions on the target triangle.
    // The fold passes through zero at x=65, the petiole attachment.
    // Merge redundant corners at the boundary, including the UVs, so both
    // levels rasterize the same triangle even under anisotropic filtering.
    const [tx,ty]=shapes[0][vi===3?1:vi>3?0:vi]
    if(survives&&vi>=3){
     A[i+27]=(f.u+tx)/D;A[i+28]=1-(f.v+64+ty*f.radius)/D
    }
    const lift=kind===2&&xx===79?.058:kind&&xx===156&&yy===0?.066:0
    const bend=(lift-(kind===2?.058*63/77:kind?.066*63/154:0))*extent*f.L
    for(let j=0;j<3;j++){
     keys[index+j]=z.p[j];keys[index+3+j]=point(z,j,x,y)+bend*z.n[j]
     keys[index+6+j]=next.p[j];keys[index+9+j]=survives?point(next,j,(tx-65)/f.s,ty*f.radius/(f.s*f.sy)):0
     A[i+j]=z.p[j]+keys[index+3+j]*scale[l]
     A[i+15+j]=next.p[j]+keys[index+9+j]*scale[Math.min(last,l+1)]-A[i+j]
    }
    A[i+14]=A[i+1];A[i+26]=A[i+1]+A[i+16];index+=12
   }
   // Measure the visible petiole on the finished f32 triangle(s), at
   // tile x=65. The first padded corner alone is not the attachment.
   const u=63/(kind===2?77:154)
   for(let j=baseVertex;j<baseVertex+3;j++){
    const tip=kind===2?(A[j+4*W]+A[j+5*W])*.5:kind===1?A[j+3*W]:(A[j+W]+A[j+2*W])*.5
    drift=Math.max(drift,Math.abs((1-u)*A[j]+u*tip-z.p[j-baseVertex]))
   }
  }
  if(a!==n||b!==I.length)throw Error('Unexpected mesh size')
  const g={m:'spray',l,n,t:I.length/3,A,I,patina:orig.patina}
  result.push(g);meta[l]={g,keys,offset:orig.n,retire}
 }
 const totals=original.map((v,l)=>v+meta[l].g.t-netze.find(n=>n.l===l&&n.m==='spray').t)
 if(totals[0]>300000)throw Error('Triangle budget exceeded')
 if(drift>2e-5)throw Error('Leaf attachment moved by '+drift+' m')
 return {audit,netze:result,blatt:sheet.c,count,defaults,scale,totals,meta,curvature,original,drift,hybrid}
}
export function geometryControl(model,data){
 const {mesh}=model,F=new Float32Array(mesh.buffer,mesh.byteOffset,model.masse.count*15)
 let offset=0
 for(let l=0;l<=4;l++)for(const g of data.netze.filter(g=>g.l===l)){
  if(g.m==='spray'&&data.meta[l].keys){
   data.meta[l].first=offset+data.meta[l].offset
   // The fourth target-normal byte is unused by lighting and already read
   // by the shaded and wireframe vertex paths. Flag whole retiring blades.
   const compensation=[127,114,112,102,0][l]
   for(let j=data.meta[l].retire;j<g.n;j++)mesh[(offset+j)*60+43]=compensation
   if(data.hybrid&&l===HYBRID_START-1)for(let j=0;j<g.n;j++)mesh[(offset+j)*60+43]=129
  }
  offset+=g.n
 }
 if(offset!==model.masse.count)throw Error('Vertex order changed')
 return scales=>{
  const blocks=[]
  const last=data.hybrid?HYBRID_START-1:4
  for(let l=0;l<=last;l++){
   const s=scales[l],t=scales[Math.min(last,l+1)]
   if(s===data.scale[l]&&t===data.scale[Math.min(last,l+1)])continue
   const {keys:K,first,offset,g:{A}}=data.meta[l]
   // Keep the unpacked export and the renderer in exact agreement.
   for(let p=0,k=first*15,h=offset*29;p<K.length;p+=12,k+=15,h+=29){
    for(let j=0;j<3;j++){
     A[h+j]=F[k+j]=K[p+j]+K[p+3+j]*s
     A[h+15+j]=F[k+7+j]=K[p+6+j]+K[p+9+j]*t-F[k+j]
    }
    A[h+14]=A[h+1];A[h+26]=A[h+1]+A[h+16]
   }
   blocks.push([first*60,K.length/12*60])
  }
  data.scale=scales.slice()
  return blocks
 }
}
