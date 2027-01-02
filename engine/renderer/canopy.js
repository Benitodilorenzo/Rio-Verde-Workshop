import {buildCanopy,geometryControl,shootReference,bladeScale} from '../botany/canopy.mjs'
import {HYBRID_START} from '../botany/levels.mjs'
import {scheduleShoots} from '../botany/soft.mjs'
import {fittedSource} from '../botany/cluster-fit.mjs'
import {matchPigments} from '../botany/pigments.mjs'
import {defaultBands,normalizedBands} from '../botany/lod.mjs'
import {lightSheet} from '../botany/leaf-light.mjs'
import {solarOffsets} from '../botany/solar.mjs'
import {species} from '../botany/shoots.mjs'
import {buildPalmCanopy,adjustPalmClusters,isPalm,geometryControl as palmControl} from '../palm-botany/canopy.mjs'
import {broadleafClusters} from './clusters.js'
import {pflanzendaten} from './single.js'

export function checkCanopy({mode='hybrid',linear=true,bands=defaultBands(),counts,sizes,clusterStart=HYBRID_START}={}){
 if(!['individual','hybrid','clusters'].includes(mode)||typeof linear!=='boolean')throw Error('Unknown foliage mode.')
 if(mode==='hybrid'&&![HYBRID_START,3].includes(clusterStart))throw Error('Unknown hybrid foliage layout.')
 if(counts&&(!Array.isArray(counts)||counts.length!==5||counts.some((n,i)=>!Number.isSafeInteger(n)||n<1||i>0&&!(mode==='hybrid'&&i===clusterStart)&&n>counts[i-1])))throw Error('Use whole counts, decreasing by level within each foliage type.')
 if(sizes&&(!Array.isArray(sizes)||sizes.length!==5||sizes.some(s=>!Number.isFinite(s)||s<1||s>5)))throw Error('Use sizes between 1× and 5×.')
 return {mode,linear:true,bands:normalizedBands(bands,!linear),counts,sizes,...(mode==='hybrid'?{clusterStart}:{})}
}
// Only saved, unversioned blueprints and GLBs used leaves through LOD 2.
// Fresh UI and generator options without a version use the current layout.
export function restoredCanopy(settings){
 const active=checkCanopy({clusterStart:3,...settings})
 if(settings.lodByMode){
   active.lodByMode={}
   for(const mode of ['hybrid','individual','clusters']){
     if(mode!==active.mode&&Object.hasOwn(settings.lodByMode,mode))
       active.lodByMode[mode]=normalizedBands(settings.lodByMode[mode])
   }
 }
 return active
}
function atlas(g,hybrid){
 if(g.m!=='spray')return g
 const A=g.A.slice()
 for(let p=0;p<A.length;p+=29)for(const uv of [9,27]){
   // Generator coordinates address the left half of a 2:1 atlas.
   if(hybrid)A[p+uv+1]=.5+.5*A[p+uv+1]
   else A[p+uv]*=2
 }
 return {...g,A}
}
const ones=()=>[1,1,1,1,1]
export function canopyModel(base,settings){
 const {id,plan}=base,palm=isPalm(plan)
 const {mode,linear,bands,counts,sizes,clusterStart}=checkCanopy(settings)
 const hybrid=mode==='hybrid',group=mode==='clusters',start=group?0:hybrid?HYBRID_START:5
 const clusters=palm?adjustPalmClusters:broadleafClusters
 const limits=start<5?clusters(base,null,null).defaults:[]
 // A former blade count and blade scale are not meaningful for a spray.
 // Use this species' native grid at the new level and keep all other edits.
 const usesGroup=l=>l>=(hybrid?clusterStart:start)
 const grouped=limits.map((n,l)=>usesGroup(l)&&counts?counts[l]:n)
 if(grouped.some((n,i)=>n>limits[i]))throw Error('Too many clusters for this tree.')
 const groupSizes=ones().map((n,l)=>usesGroup(l)&&sizes?sizes[l]:n)
 // Fit both modes to the same shoots. Keep the unmodified generator source
 // for edits and GLB reloads. Palms, shield leaves and legacy grids have
 // their own construction and do not have these persistent spray anchors.
 const fit=start<5&&!palm&&plan.stamm.haltung==='stabil'&&species[plan.blaetter.form]
 const reference=fit?shootReference(base,true,group):null
 const retained=fit&&hybrid?(counts??reference.defaults)[start-1]:undefined
 const extent=fit&&hybrid?(sizes??bladeScale)[start-1]:undefined
 const shape=fit?fittedSource(base,reference,retained,extent,group):base
 const source=fit?matchPigments(shape,reference,retained,extent):shape
 const edited=start<5?clusters(source,grouped,groupSizes):null
 let data
 if(group){
   data={netze:edited.netze.map(g=>atlas(g,false)),blatt:base.blatt,scale:groupSizes,count:grouped,defaults:limits}
 }else{
   const wanted=counts&&(hybrid?counts.map((n,l)=>l<start?n:1):counts)
   data=palm?buildPalmCanopy(hybrid?{...base,netze:edited.netze}:base,wanted,hybrid):buildCanopy(base,wanted,hybrid,reference)
   if(hybrid&&!palm)for(let l=start;l<5;l++){
     const g=atlas(edited.netze.find(n=>n.l===l&&n.m==='spray'),true)
     data.netze[data.netze.indexOf(data.meta[l].g)]=g
     data.meta[l].g=g
   }
 }
 // Keep one contiguous range per layer, including epiphytes in the
 // unblended mesh if they use the separate lamina material.
 const netze=data.netze=data.netze.slice().sort((a,b)=>Number(a.m==='spray')-Number(b.m==='spray'))
 const model=pflanzendaten(netze,plan,id),wood=[0,0,0,0,0]
 for(const g of netze)if(g.m!=='spray')wood[g.l]+=g.I.length
 const controls={wood,bands,linear,split:false,trunk:null,leaves:null,stable:true}
 if(fit){
   data.blatt=lightSheet(data.blatt,source,reference,true,true)
   controls.solar=solarOffsets(source,edited,netze,start,groupSizes)
 }
 const count=data.count.map((n,i)=>i>=start?grouped[i]:n)
 const maximum=count.map((_,i)=>i>=start?limits[i]:data.audit?.available??data.defaults[0])
 const defaults=data.defaults.map((n,i)=>i>=start?limits[i]:n)
 const scale=data.scale.map((s,i)=>i>=start?groupSizes[i]:sizes?.[i]??Number(s.toFixed(2)))
 if(!group){
   const update=(palm?palmControl:geometryControl)(model,data)
   const ranges=update(scale)
   if(ranges.length){
     // Custom widths can change the capture volume. Keep the final atlas,
     // wind bounds and the camera's near envelope in the same coordinates.
     let h=0,ymin=Infinity,rad=0,leafMin=Infinity
     for(const g of netze)for(let k=0;k<g.A.length;k+=29){
       const y=g.A[k+1]
       h=Math.max(h,y);ymin=Math.min(ymin,y)
       rad=Math.max(rad,Math.hypot(g.A[k],g.A[k+2]))
       if(g.m==='spray')leafMin=Math.min(leafMin,y)
     }
     Object.assign(model.masse,{h,ymin,rad,leafMin})
   }
 }
 if(hybrid){
   const [length,first]=model.masse.levels[start]
   controls.clusterStart=start
   controls.grouped=[length-wood[start],first+wood[start]]
   controls.schedule=scheduleShoots(model,controls,base,data,edited,palm)
   if(!fit&&groupSizes.every(n=>n===1)){
     const {h,ymin,rad,leafMin}=pflanzendaten(base.netze,plan,id).masse
     Object.assign(model.masse,{h,ymin,rad,leafMin})
   }
 }
 const canopy={mode,linear,bands,counts:count,sizes:scale,...(hybrid?{clusterStart:start}:{})}
 return {...model,controls,canopy,netze,blatt:data.blatt,source:base,
   foliage:{palm,maximum,defaults,start,audit:data.audit,fit:source.farFit}}
}
