// Connects the world of the delivered game with a current plant catalog.
import {readFileSync} from 'node:fs'
import {integrateCanopy} from './canopy.mjs'
export function verbinden(src) {
 function set(a,b){
   const parts=src.split(a)
   if(parts.length!==2)throw Error('Unexpected runtime code near '+a)
   src=parts[0]+b+parts[1]
 }
 function vor(a,b){set(a,b+'\n'+a)}
 // The plant editor and preview use the same WGSL sections.
 const shader=readFileSync(new URL('../engine/renderer/scene.wgsl',import.meta.url),'utf8').replaceAll('\r','')
 function teil(von,bis){
   const i=shader.indexOf(von),j=shader.indexOf(bis,i+von.length)
   if(i<0||j<0)throw Error('Missing shader section '+von)
   return shader.slice(i,j)
 }
 set('@location(8) @interpolate(flat) detail:f32',teil('@location(8) @interpolate(flat) detail:f32','\n}'))
 set('o.kind=u32(round(v.n.w*127.));\n o.moos=mix(v.extra.b,v.extra.a,k)*2.-1.;',
     teil('o.kind=u32(round(v.n.w*127.));','\n return o;'))
 vor('fn base(v:V,k:f32)->Out{',teil('fn surfaceKind(p:u32)','// End precise bark'))
 set('let p=vec4u(v0.w,v1.w,v2.w,punkte[v0.w+3]>>24u);','let p=vec4u(v0.w,v1.w,v2.w,surfaceKind(v0.w));')
 set('p.moos=dot(vec3f(unpack4x8unorm(punkte[a+14]).b,unpack4x8unorm(punkte[b+14]).b,unpack4x8unorm(punkte[c+14]).b),bary)*2.-1.;',
     'p.moos=dot(vec3f(surfacePatina(a),surfacePatina(b),surfacePatina(c)),bary);')
 set('}else if(o.kind==0u){',teil('}else if(o.kind==0u||','\n'))
 set('let params=g*w.z+h*w.x+q*w.y;', 'var params=g*w.z+h*w.x+q*w.y;')
 set('let coarse=vec3f(G,0)','var coarse=vec3f(G,0)')
 set('let fine=vec3f(N0.x','var fine=vec3f(N0.x')
 set('let slope=(coarse*',teil('// ROOT WOOD','let slope=(coarse*')+'let slope=(coarse*')
 set('}else if(o.kind==1u){',teil('}else if(o.wurzel==2u','}else if(o.kind==1u){')+'}else if(o.kind==1u){')
 vor('var { sin: Ba,',`
  for (const form of Ae) {
    const delta=window.rioFormen?.[form.id]
    if (delta) Object.assign(form,delta,{id:form.id})
  }
  const rioDirekt=new URLSearchParams(location.search).has('direkt')
  `)

 set('var jp = (e) => new Promise((t, i) => {','var jp = (e) => new Promise((t, i) => { if(window.rioPakete?.[e]){t(window.rioPakete[e]);return;}')
 // Embedded file previews may not read the gamepad depending on your browser.
 vor('function WA(e) {', `let rioGamepadErlaubt=true
 function rioPads(){
   if(rioGamepadErlaubt)try{return navigator.getGamepads?.()??[]}
   catch(e){if(e.name!=="SecurityError")throw e;rioGamepadErlaubt=false}
   return []
 }`)
 set('navigator.getGamepads?.().find(', 'rioPads().find(')
 // integrateCanopy below applies the editor's metre bands to all trees.
 // Only ground plants retain the original scene distance calculation.
 // The proven two-stage Intel path remains unaffected.
 set('BR = Y(Or.byteLength, w.VERTEX)', 'BR = Y(Or.byteLength, w.VERTEX | w.STORAGE)')

 set('let Xn = p ? null : await om(', 'let rioGpu=null; let Xn = p ? null : await om(')
 set('let Q = HR(Se(0, 0, 0), E, 1, 1, 1)',`if(!p&&!z&&!rioDirekt)rioGpu=await RioSicht.pruefung(u,BR,ve.data);
       window.rioSicht=rioGpu;
       let Q = HR(Se(0, 0, 0), E, 1, 1, 1)`)
 set('Q.draw(Ke, Ut, 0, Si);',`D===ye&&rioEinsatz&&_!==1&&zt.fern ? (rioGpu.draw(Q,0,zt.fern,false),Q.setVertexBuffer(0,BR)) : Q.draw(Ke,Ut,0,Si);`)
 set('Q.drawIndexed(yt.levels[ei][0], Ut, yt.levels[ei][1], 0, Si);',`D===ye&&rioEinsatz&&zt.voll ? (rioGpu.draw(Q,1,zt.voll,true),Q.setVertexBuffer(1,BR)) : Q.drawIndexed(yt.levels[ei][0],Ut,yt.levels[ei][1],0,Si);`)
 set('let rioGpu=null;', 'var rioEinsatz=false;let rioGpu=null;')
 set('kn && Dr(pt, jt, Ct.batches, false, 0, 0);',`
     rioEinsatz=!Zi&&kn&&rioGpu&&ui.y<38&&!Ai.ohneVegetation&&
       rioGpu.setup(Ei,Ct.batches,Ct.levels,je,Ke,window.rioWind?.()!=='aus')
     const camSettings={matrix:Le.elements,eye:[ui.x,ui.y,ui.z],near:Jt,far:Kt,fx:2*xr/v,fy:2*xr/it}
     if(rioEinsatz&&rioGpu.netz){
       Dr(pt,jt,Ct.batches.slice(0,rioGpu.split),false,0,0)
       pt.end()
       rioGpu.run(Re,camSettings,false)
       pt=Re.beginRenderPass({colorAttachments:[{view:st(Ti),loadOp:"load",storeOp:"store"}],depthStencilAttachment:{view:st(Ei),depthLoadOp:"load",depthStoreOp:"store"}})
       Dr(pt,jt,Ct.batches.slice(rioGpu.split),false,0,0)
     } else if(kn) Dr(pt,jt,Ct.batches,false,0,0)
     `)
 set('function _r() {\n            return pt.end(), Re.copyTextureToTexture(',`function _r(fern=false) {
       pt.end()
       if(rioEinsatz && rioGpu.fern && (fern||!je))rioGpu.run(Re,camSettings,true)
       return Re.copyTextureToTexture(`)
 set('let Ji = _r();','let Ji = _r(true);')
 vor('Ai.ohneBoden || (pt.setPipeline(Mr)', 'rioEinsatz=false;')
 integrateCanopy(set,teil)
 return src
}
