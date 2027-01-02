import {softRanges} from '../engine/botany/soft.mjs'

// Each tree in a batch can be at a different point in its transition.
// Leave wood instanced, then draw only the live suffix of blades and the
// live prefix of clusters. Both use the same transform and wind pose.
function rioStageShoots(z,source,next){
 const {a,l,anz,start,rioRanges}=z,[count,first]=a.levels[l],wood=a.canopy.wood[l]
 const draws=z.rioDraws=[[wood,anz,first,start]]
 let delta=0
 for(let j=0;j<anz;j++){
   const active=rioRanges[j],instance=start+j
   if(!active){
     const last=draws.at(-1)
     if(last[2]===first+wood&&last[0]===count-wood&&last[3]+last[1]===instance)last[1]++
     else draws.push([count-wood,1,first+wood,instance])
     continue
   }
   const {from,to}=active
   delta+=(from[0]+to[0]+wood-count)/3
   if(from[0])draws.push([from[0],1,from[1],instance])
   if(!to[0])continue
   const at=instance*12,dest=next*12
   if(dest+12>source.length)throw Error('Hybrid instance buffer full: '+a.id)
   source.copyWithin(dest,at,at+12)
   // Keep the shared phase in blend.x. The shader resets only the
   // incoming surface's own geometry morph to zero after reading it.
   source[dest+10]=-30-(l+1)
   draws.push([to[0],1,to[1],next++])
 }
 return {next,delta}
}

function rioDrawShoots(pass,draws,wire){
 for(const [count,n,start,instance] of draws){
   if(wire)pass.draw(count,n,start,instance)
   else pass.drawIndexed(count,n,start,0,instance)
 }
}

// Collections predating shoot metadata retain the two-layer dissolve.
// No extra colour, depth or merge passes are needed by new hybrid trees.
const mergeShader=`
@fragment fn treeColor(o:Out,@builtin(front_facing) front:bool)->@location(0) vec4f{
 return rioSurface(o,front);
}
@fragment fn rioSpray(o:Out,@builtin(front_facing) front:bool)->@location(0) vec4f{
 if(o.pos.z>=textureLoad(zuvor,vec2i(o.pos.xy),0)){discard;}
 return rioSurface(o,front);
}
struct RioQuad{
 @builtin(position) pos:vec4f,
 @location(0) @interpolate(flat) weight:f32
}
@vertex fn rioQuad(i:Inst,@builtin(vertex_index) v:u32)->RioQuad{
 let uv=vec2f(f32((v<<1u)&2u),f32(v&2u));
 return RioQuad(vec4f(uv*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.),i.blend.x);
}
@group(1) @binding(16) var rioOutColor:texture_2d<f32>;
@group(1) @binding(17) var rioInColor:texture_2d<f32>;
@group(1) @binding(18) var rioOutDepth:texture_depth_2d;
@group(1) @binding(19) var rioInDepth:texture_depth_2d;
struct RioPixel {
 @location(0) color:vec4f,
 @builtin(frag_depth) z:f32
}
@fragment fn rioMix(q:RioQuad)->RioPixel{
 let p=vec2i(q.pos.xy);
 let a=textureLoad(rioOutDepth,p,0);
 let b=textureLoad(rioInDepth,p,0);
 let wa=select(0.,1.-q.weight,a<1.);
 let wb=select(0.,q.weight,b<1.);
 let coverage=wa+wb;
 if(coverage<=0.){discard;}
 let x=textureLoad(rioOutColor,p,0).rgb;
 let y=textureLoad(rioInColor,p,0).rgb;
 return RioPixel(vec4f(x*wa+y*wb,coverage),mix(a,b,wb/coverage));
}
// Keep the signed tree and level ID in the HDR alpha channel for picking
// and the whole-scene LOD overlay. Colour blending uses alpha as coverage.
@fragment fn rioIdentity(q:RioQuad)->@location(0) vec4f{
 let p=vec2i(q.pos.xy);
 let a=textureLoad(rioOutDepth,p,0);
 let b=textureLoad(rioInDepth,p,0);
 let wa=select(0.,1.-q.weight,a<1.);
 let wb=select(0.,q.weight,b<1.);
 if(wa+wb<=0.){discard;}
 let code=select(textureLoad(rioOutColor,p,0).a,textureLoad(rioInColor,p,0).a,wb>wa);
 return vec4f(0.,0.,0.,code);
}
`

// Project a padded crown box using this frame's jitter and the actual
// target resolution. If a box crosses the eye use the full viewport.
function rioScreenBox(model,verts,at,m,w,h,mirror,wind){
 const s=verts[at+3],x0=verts[at],y0=verts[at+1],z0=verts[at+2]
 const extra=.5+model.h*s*(wind===2 ? .55 : wind ? .3 : .06)
 const r=model.rad*s+extra
 const bottom=y0+(model.leafMin??model.ymin)*s-extra,top=y0+model.h*s+extra
 let l=Infinity,t=Infinity,right=-Infinity,b=-Infinity
 for(let k=0;k<8;k++){
  const x=x0+(k&1?r:-r),y=(k&2?top:bottom)*(mirror?-1:1),z=z0+(k&4?r:-r)
  const d=x*m[3]+y*m[7]+z*m[11]+m[15]
  if(!(d>0))return [0,0,w,h]
  const u=w*.5*(1+(x*m[0]+y*m[4]+z*m[8]+m[12])/d)
  const v=h*.5*(1-(x*m[1]+y*m[5]+z*m[9]+m[13])/d)
  l=Math.min(l,u);right=Math.max(right,u)
  t=Math.min(t,v);b=Math.max(b,v)
 }
 l=Math.max(0,Math.floor(l)-2);t=Math.max(0,Math.floor(t)-2)
 right=Math.min(w,Math.ceil(right)+2);b=Math.min(h,Math.ceil(b)+2)
 return right>l&&b>t?[l,t,right-l,b-t]:null
}

// Reuse the same pair of colour/depth passes for disjoint screen regions.
// Order only matters where their projections overlap. A tree in a hold
// draws once, even if its species also has a transitioning instance.
function rioDrawLayers(batches,eye,m,w,h,mirror,wind){
 const crowns=[],layers=[],holds=[]
 for(const z of batches)if(z.rioFade){
  const a=z.a,verts=z.data
  let next=z.rioStart
  for(let j=0;j<z.anz;j++){
   const at=j*12,instance=z.start+j
   if(verts[at+8]===0){
    const prev=holds.at(-1)
    if(prev?.z===z&&prev.instance+prev.n===instance)prev.n++
    else holds.push({z,instance,n:1})
    continue
   }
   const target=next++
   const rect=rioScreenBox(a,verts,at,m,w,h,mirror,wind)
   if(!rect)continue
   const dx=verts[at]-eye.x,dz=verts[at+2]-eye.z
   const dy=verts[at+1]+a.h*verts[at+3]*.65-(mirror?-eye.y:eye.y)
   crowns.push({z,instance,target,rect,dist:dx*dx+dy*dy+dz*dz})
  }
 }
 crowns.sort((a,b)=>b.dist-a.dist)
 for(const crown of crowns){
  const [l,t,w,h]=crown.rect
  let i=layers.length
  while(i>0&&!layers[i-1].some(({rect:[x,y,u,v]})=>
   l<x+u&&x<l+w&&t<y+v&&y<t+h))i--
  ;(layers[i]??=[]).push(crown)
 }
 return {holds,layers}
}

// The scene's refraction and occlusion textures Yr and Ns are idle
// between the opaque scene and the river pass. They hold one endpoint.
const create=`
 ${softRanges.toString()}
 ${rioStageShoots.toString()}
 ${rioDrawShoots.toString()}
 ${rioScreenBox.toString()}
 ${rioDrawLayers.toString()}
 const rioHasHybrid=n.some(a=>a.rioGroup&&!a.rioSoft)
 const rioLayers=rioHasHybrid?dt(["f","f","d","d"],16):null
 const rioMixer=identity=>u.createRenderPipelineAsync({
  label:identity?'Hybrid ID':'Hybrid full blend',
  layout:u.createPipelineLayout({bindGroupLayouts:[wt,rioLayers]}),
  vertex:{module:Tt,entryPoint:'rioQuad',buffers:[Ue]},
  fragment:{module:Tt,entryPoint:identity?'rioIdentity':'rioMix',targets:[identity
   ?{format:Hi,writeMask:GPUColorWrite.ALPHA}
   :{format:Hi,writeMask:GPUColorWrite.RED|GPUColorWrite.GREEN|GPUColorWrite.BLUE,
    blend:{color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},
           alpha:{srcFactor:'one',dstFactor:'zero'}}}]},
  primitive:{topology:'triangle-list'},
  depthStencil:{format:'depth24plus',depthWriteEnabled:!identity,depthCompare:'always'}
 })
 const [rioSprays,rioMerge,rioTag]=rioHasHybrid?await Promise.all([
  ai('plant','rioSpray',[Et,kt,gr],[fn,Ue]),rioMixer(false),rioMixer(true)
 ]):[]
 let rioScratch,rioCreateScratch
`


// Lazily allocate the extra pair on the first visible transition only.
// The normal resize path destroys all textures in ca before calling this.
const scratch=`
 rioScratch=null
 rioCreateScratch=()=>{
  const color=H(),depth=H("depth24plus")
  ca.push(color,depth)
  return {color,depth,main:tt(gr,[En],2),mirror:tt(gr,[Pr],2),
    group:tt(rioLayers,[Yr,color,Ns,depth],16)}
 }
`

const paint=`
 if(rioHasHybrid&&Ct.batches.some(z=>z.rioFade)){
  const width=Ti.width,height=Ti.height
  const {holds,layers}=rioDrawLayers(Ct.batches,ui,Le.elements,width,height,Zi,windKanal.aktiv)
  const resume=()=>Re.beginRenderPass({
   colorAttachments:[{view:st(Ti),loadOp:'load',storeOp:'store'}],
   depthStencilAttachment:{view:st(Ei),depthLoadOp:'load',depthStoreOp:'store'}})
  const leaves=(pass,items,incoming=false)=>{
   pass.setViewport(0,0,width,height,0,1)
   pass.setPipeline(items===holds?ys:rioSprays)
   pass.setBindGroup(0,jt.group);pass.setBindGroup(2,Vn)
   if(items!==holds)pass.setBindGroup(3,Zi?rioScratch.mirror:rioScratch.main)
   pass.setVertexBuffer(1,BR)
   for(const {z,instance,target,rect,n=1} of items){
    const a=z.a,[count,start]=a.levels[z.l],wood=a.canopy.wood[z.l]
    if(rect)pass.setScissorRect(...rect)
    pass.setBindGroup(1,a.grp);pass.setVertexBuffer(0,a.geo,0,a.base)
    pass.setIndexBuffer(a.geo,"uint32",a.base)
    if(incoming)pass.drawIndexed(a.rioGroup[0],n,a.rioGroup[1],0,target)
    else pass.drawIndexed(count-wood,n,start+wood,0,instance)
   }
   pass.end()
  }
  if(holds.length)leaves(resume(),holds)
  for(const layer of layers){
   rioScratch??=rioCreateScratch()
   const spray=(color,depth)=>Re.beginRenderPass({
    colorAttachments:[Cs(st(color))],depthStencilAttachment:Ts(depth)})
   leaves(spray(Yr,Ns),layer)
   leaves(spray(rioScratch.color,rioScratch.depth),layer,true)
   const mixPass=resume()
   mixPass.setBindGroup(0,jt.group);mixPass.setBindGroup(1,rioScratch.group)
   mixPass.setVertexBuffer(0,BR)
   for(const pipeline of [rioMerge,rioTag]){
    mixPass.setPipeline(pipeline)
    for(const {instance,rect} of layer){
     mixPass.setScissorRect(...rect)
     mixPass.draw(3,1,0,instance)
    }
   }
   mixPass.end()
  }
 }
`

export function integrateSceneBlend(set,part){
 const after=(key,text)=>set(key,key+text)
 // Negative detail codes distinguish edited canopies and the two live
 // ends of a soft handoff. Preserve the visibility channel for culling.
 set('je(Xe, ct, Qi, 1 - (1 - _t) * ct.sicht, Xe);',`
                je(Xe,ct,Qi,1-(1-_t)*ct.sicht,mt.canopy?
                  (Xe===mt.rioHandoff?(mt.rioSoft&&Math.fround(Qi)>0?-20:-10):-1)-Xe:Xe);
                if(Xe===mt.rioHandoff&&Math.fround(Qi)>0){
                  if(mt.rioSoft){
                    const row=dn[Xe],active=softRanges(mt.rioSoft,Math.fround(Qi))
                    ;(row.rioRanges??=[])[row.anz-1]=active
                    if(mt.bo&&!ct.rand)Ct+=(active.from[0]+active.to[0]+mt.canopy.wood[Xe]-mt.levels[Xe][0])/3
                  }else dn[Xe].rioFade=(dn[Xe].rioFade||0)+1
                }`)
 after('Hs.push(xt), Ci += xt.anz * (xt.l === 5 ? Ke / 3 : mt.levels[xt.l][0] / 3);',
       `
       if(xt.rioRanges){
        const {next,delta}=rioStageShoots(xt,Or,Pt)
        Pt=next
        Ci+=delta
       }else if(xt.rioFade){
        if((Pt+xt.rioFade)*12>Or.length)throw Error('Hybrid instance buffer full: '+mt.id)
        Ci+=xt.rioFade*mt.rioGroup[0]/3
        xt.rioStart=Pt
        for(let j=0;j<xt.anz;j++)if(xt.data[j*12+8]>0){
         const from=(xt.start+j)*12,to=Pt++*12
         Or.copyWithin(to,from,from+12)
         Or[to+8]=0
         Or[to+10]=-2-xt.l
        }
       }`)
 // The GPU culler only replaces LOD 4 and Far. Active shoots use the
 // ordinary depth-tested pass in both the main view and its reflection.
 set('Q.drawIndexed(yt.levels[ei][0],Ut,yt.levels[ei][1],0,Si);',
     'zt.rioDraws?rioDrawShoots(Q,zt.rioDraws,false):Q.drawIndexed(zt.rioFade?yt.canopy.wood[ei]:yt.levels[ei][0],Ut,yt.levels[ei][1],0,Si);')
 set('pass.draw(level[0],z.anz,level[1],z.start);',`
       if(z.rioDraws)rioDrawShoots(pass,z.rioDraws,true)
       else{
         pass.draw(level[0],z.anz,level[1],z.start)
         if(z.rioFade)pass.draw(z.a.rioGroup[0],z.rioFade,z.a.rioGroup[1],z.rioStart)
       }`)

 set('@location(11) @interpolate(flat) rvId:u32',
   '@location(11) @interpolate(flat) rvId:u32, @location(12) @interpolate(flat) rioBlend:f32')
 set('fn placed(v:V,i:Inst,ix:u32)->Out{\n var o=base(v,i.blend.x);',`
 ${part('fn shootSeed(v:V)','// End shoot timing')}
 fn placed(v:V,instance:Inst,ix:u32)->Out{
 var i=instance;
 let soft=i.blend.z<= -20.;
 let arriving=i.blend.z<= -30.;
 if(i.blend.z<0.){
   let category=select(select(-1.,-10.,i.blend.z<= -10.),select(-20.,-30.,arriving),soft);
   i.blend.z=category-i.blend.z;
 }
 if(arriving){i.blend.x=0.;}
 var o=base(v,i.blend.x);
 if(soft&&u32(round(v.n.w*127.))==2u){
   o.rvId=shootSeed(v);
   let fade=shootFade(instance.blend.x,o.rvId);
   o.rioBlend=select(fade,-max(fade,.00001),arriving);
 }
 if(instance.blend.z<0. && v.nn.w>0. && o.kind==2u){
   let k=i.blend.x;
   ${part('let leafK=k-', 'o.uv=mix(v.uv,v.st,k);')}
 }`)
 // The common wind module consumes these fields for petiole flutter.
 set('let wind=select(0.,1.,i.cs.w> -900.)*mix(v.extra.r,v.extra.g,i.blend.x)*2.*',
     part('var flutter=mix(v.extra.r,','let wind=select(0.,1.,i.cs.w> -900.)*flutter*')+
     'let wind=select(0.,1.,i.cs.w> -900.)*flutter*')
 after('a.n=unpack4x8snorm(raw[z+3u]);','a.color=unpack4x8unorm(raw[z+4u]);a.color2=unpack4x8unorm(raw[z+11u]);')

 // Use exactly the editor's object-space mask on either side of the
 // switch. It stays anchored when a camera, reflected ray or leaf moves.
 const color='@fragment fn treeColor(o:Out,@builtin(front_facing) front:bool)->@location(0) vec4f{'
 set(color,`
 ${part('fn localMask(o:Out)','// End shoot mask')}
 fn rioClip(o:Out){
   if(o.rioBlend==0.){return;}
   let mask=localMask(o);
   if((o.rioBlend>0.&&mask<o.rioBlend)||(o.rioBlend<0.&&mask>=-o.rioBlend)){discard;}
 }
 ${mergeShader}
 fn rioSurface(o:Out,front:bool)->vec4f{
 rioClip(o);`)
 after('@fragment fn depthOnly(o:Out){','rioClip(o);')
 after('@location(4) @interpolate(flat) blend:f32',`,
 @location(5) @interpolate(flat) rvId:u32, @location(6) local:vec3f,
 @location(7) @interpolate(flat) rioBlend:f32`)
 after('o.tex=localUv(p.uv);o.kind=f32(p.kind);o.blend=i.blend.y;',
       'o.rvId=p.rvId;o.local=p.local;o.rioBlend=p.rioBlend;')
 after('@fragment fn wireLeaf(o:Edge)->@location(0) vec4f{',`
 if(o.rioBlend!=0.){
   var tree:Out;
   tree.pos=o.pos;tree.rvId=o.rvId;tree.local=o.local;tree.rioBlend=o.rioBlend;
   rioClip(tree);
 }`)
 const init='let Sa = -9, ua = false, Ea = true,'
 set(init,create+'\n'+init)
 after('Te = null, $n = 0, Ce = 0;',scratch)
 after('qJ(pt, Si, jt), pt.end();',paint)
}
