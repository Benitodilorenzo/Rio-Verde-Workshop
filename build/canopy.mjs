import {HYBRID_START} from '../engine/botany/levels.mjs'
import {canopyDistance,canopyLevel,canopyProgress,defaultBands,normalizedBands} from '../engine/botany/lod.mjs'
import {integrateSceneBlend} from './scene-blend.mjs'

// The editor offers canopy settings on trees and palms. Stock catalogue
// geometry also follows those distances, without a synthetic hybrid mesh.
function rioCanopy(model,hybridStart){
 const settings=model.canopy
 if(!settings){
   if(model.trieb!=='staude')model.rioBands=defaultBands()
   return
 }
 const {bands,mode,wood,grouped}=settings
 if(!['individual','hybrid','clusters'].includes(mode))throw Error('Invalid foliage mode for '+model.id)
 model.rioBands=normalizedBands(bands,settings.linear===false)
 if(mode!=='hybrid')return
 // Older exports have the LOD 3 indices but no clusterStart. Read the
 // range from their actual mesh, without reinterpreting their LOD 2 blades.
 const start=[hybridStart,3].find(l=>{
   if(settings.clusterStart!==undefined&&settings.clusterStart!==l)return false
   const [length,first]=model.levels[l]
   return Number.isInteger(wood?.[l])&&wood[l]>=0&&wood[l]<length&&wood[l]%3===0&&
     grouped?.[0]===length-wood[l]&&grouped[1]===first+wood[l]
 })
 if(start===undefined)throw Error('Invalid grouped leaf range for '+model.id)
 model.rioHandoff=start-1
 model.rioGroup=grouped
 if(settings.soft){
   // Offsets are measured in the full index stream. Validate both sorted
   // tables once, before the first frame can submit partial GPU draws.
   const [length,first]=model.levels[start-1],trunk=wood[start-1]
   const valid=(table,base,size)=>{
     const {keys,offset}=table??{}
     return Array.isArray(keys)&&keys.length>0&&Array.isArray(offset)&&
       offset.length===keys.length+1&&offset[0]===base&&offset.at(-1)===base+size&&
       keys.every((key,i)=>Number.isInteger(key)&&key>=0&&key<=65535&&(!i||key>keys[i-1])&&
         offset[i]%3===0&&offset[i]<offset[i+1])
   }
   const schedule=settings.schedule
   if(start!==hybridStart||!(trunk>=0&&trunk<length)||
     !valid(schedule?.from,first+trunk,length-trunk)||!valid(schedule?.to,grouped[1],grouped[0]))
     throw Error('Invalid shoot ranges for '+model.id)
   model.rioSoft=schedule
 }
}

// The scene repeats every 768 m. dx and dz use the translated tree
// position for this tile. Invert yaw and scale before querying its boxes.
function rioTreeGap(model,tree,dx,dy,dz){
 const scale=tree.size,end=model.rioBands[4][1]
 // A box corner can extend beyond the radial bound on a vertex.
 const reach=end+Math.SQRT2*model.rad*scale
 if(dx*dx+dz*dz>reach*reach)return end
 return canopyDistance(model.nahform,(dx*tree.c+dz*tree.s)/scale,dy/scale,
   (dz*tree.c-dx*tree.s)/scale,scale)
}

// The parallel ground-layer selector also draws small trees and palms.
// Each type has a vec4 header, followed by its optional local box list in
// the same storage buffer. The zero offset retains the plant profile.
function rioUnderstoryHeaders(count,models,threshold){
 const rows=new Array(count*4).fill(0)
 for(const m of models){
   const b=m.rioBands,boxes=m.nahform,idx=m.index*4
   rows[idx]=(m.fein||0)*threshold
   rows[idx+1]=b?.[4][0]??42
   rows[idx+2]=b?.[4][1]??60.4
   if(!b)continue
   rows[idx+3]=rows.length/4
   rows.push(boxes.length/6,Math.SQRT2*m.rad,0,0)
   for(let j=0;j<boxes.length;j+=6)
     rows.push(boxes[j],boxes[j+1],boxes[j+2],0,boxes[j+3],boxes[j+4],boxes[j+5],0)
 }
 return new Float32Array(rows)
}

export function integrateCanopy(set,part){
 const after=(key,text)=>set(key,key+text)
 const helpers=[defaultBands,normalizedBands,canopyDistance,canopyProgress,canopyLevel,
   rioCanopy,rioTreeGap,rioUnderstoryHeaders].map(fn=>fn.toString()).join('\n')
 set('async function oA(e, t) {',helpers+'\n  async function oA(e, t) {')
 after('async function iJ(Q) {',`\n        rioCanopy(Q,${HYBRID_START});`)
 set('Q.bo && (Q.krone = Lm(Q, H), Q.nahform = mm(Q, H)),',
     'Q.bo && (Q.krone=Lm(Q,H)), (Q.bo||Q.rioBands) && (Q.nahform=mm(Q,H)),')
 set('for (let xt of dn) xt.anz = xt.vorne = 0;',`
          const bands=mt.rioBands;
          for(let xt of dn){xt.anz=xt.vorne=0;xt.rioFade=false;xt.rioRanges=xt.rioDraws=null}
 `)
 set('let Qa = mt.fern * Gn(0.78, ct.size), Ie = ql(Ni * Ni + vt * vt + Gn(0, ar(Dt) - ct.h * 0.45) ** 2) / Qa;',
     'let Qa = bands ? 1 : mt.fern * Gn(0.78, ct.size), Ie = bands ? rioTreeGap(mt,ct,-Ni,Q.y-ct.y,-vt) : ql(Ni * Ni + vt * vt + Gn(0, ar(Dt) - ct.h * 0.45) ** 2) / Qa;')
 set('Aa && Ie < 42 &&','!bands && Aa && Ie < 42 &&')
 set('let Xe = Ie < 7.2 ? 0 : Ie < 15 ? 1 : Ie < 25 ? 2 : Ie < 38 ? 3 : 4, _t = gi(42, 60.4, Ie);',`
              let Xe,_t;
              if(bands){
                Xe=canopyLevel(bands,Ie);
                _t=canopyProgress(bands[4][0],bands[4][1],Ie);
              }else{
                Xe=Ie<7.2?0:Ie<15?1:Ie<25?2:Ie<38?3:4;
                _t=gi(42,60.4,Ie);
              }`)
 set('if (_t > 0 && mt.krone && OR > 0','if (!bands && _t > 0 && mt.krone && OR > 0')
 set('Xe === 4 ? 0 : gi([2.6, 7.2, 15, 25][Xe]',
     'Xe === 4 ? 0 : bands ? canopyProgress(bands[Xe][0],bands[Xe][1],Ie) : gi([2.6, 7.2, 15, 25][Xe]')
 integrateSceneBlend(set,part)

 // Include all CPU instances for which the custom fade is incomplete.
 // Once the search spans 768 m minus one 16 m cell, scan the group once
 // to avoid visiting wrapped cells twice.
 set('e.suchradius = 60.4 * e.fern * Oa(0.78, t);',
     'e.suchradius=e.rioBands?e.rioBands[4][1]+Math.SQRT2*e.rad*t:60.4*e.fern*Oa(.78,t);')
 set('return aI(e.zonen, t.x, t.z, e.suchradius, i);',
     'return e.suchradius>=376?e.group:aI(e.zonen,t.x,t.z,e.suchradius,i);')
 set('let m = new Float32Array(i.length);\n    for (let M of R) m[M.index] = M.fein * Xs;',
     'let m=rioUnderstoryHeaders(i.length,R,Xs);')
 set('grenze:array<f32>;', 'grenze:array<vec4f>;')
 set('if(xz2>(weit+155.)*(weit+155.)||d2<42.*42.*o.masse.z*o.masse.z)',`
 let band=grenze[u32(o.masse.w)];
 let first=u32(band.w);
 if(xz2>(weit+155.)*(weit+155.)||(first==0u&&d2<band.y*band.y*o.masse.z*o.masse.z))`)
 set('let genau=o.basis.w>0.&&groesse>grenze[u32(o.masse.w)]',`
 // Compute the same LOD 0 envelope gap as the CPU before reserving an
 // indirect instance. A fully distant tree needs no per-box iteration.
 var fade=1.;
 if(first==0u){
   fade=smoothstep(band.y,band.z,sqrt(d2)/o.masse.z);
 }else{
   let header=grenze[first];
   let reach=band.z+header.y*o.loc.w;
   if(xz2<=reach*reach){
     let p=vec3f(-dir.x*o.cs.x-dir.z*o.cs.y,-dir.y,dir.x*o.cs.y-dir.z*o.cs.x)/o.loc.w;
     var best=1e30;
     for(var j=0u;j<u32(header.x);j++){
       let lo=grenze[first+1u+2u*j].xyz;
       let hi=grenze[first+2u+2u*j].xyz;
       let gap=max(vec3f(0.),max(lo-p,p-hi));
       best=min(best,dot(gap,gap));
     }
     let metres=sqrt(best)*o.loc.w;
     if(metres<=band.y+.000001){return;}
     if(metres<band.z-.000001){fade=(metres-band.y)/(band.z-band.y);}
   }
 }
 let genau=o.basis.w>0.&&groesse>band.x`)
 set('let d=sqrt(d2)/o.masse.z;', '')
 set('smoothstep(42.,60.4,d),lod,mask','fade,lod,mask')
}
