import {createVegetation} from './culling.js'
import {biegegrenze,feldgrenze} from './bounds.js'

// The scene adapter provides the conservative support of a wind-bent
// tree. It never retains a camera, time, pose or depth from another frame.
export async function waldSicht(device,source,terrain,arten){
 const modelCount=arten.length
 const slots=2*arten.reduce((n,a)=>n+(a.bo?a.group.length:0),0)
 const maxDraws=modelCount*4+Math.ceil(source.size/(48*4096))+8
 const gpu=await createVegetation(device,{source,capacity:source.size/48,draws:maxDraws,outputCapacity:Math.min(source.size/48,Math.max(1,slots))})
 let groundMin=0,groundMax=0
 for(const y of terrain){groundMin=Math.min(groundMin,y);groundMax=Math.max(groundMax,y)}
 let split=0,enabled=false,occlude=false,options
 function resize(z,r){
   for(const name of ['mesh','atlas']){
     gpu.view(name,z);gpu.view(name+'-spiegel',r)
   }
 }
 function prepare(data,{wind,filter,vertices,active,y}){
   gpu.begin();options=filter
   enabled=active&&!filter.ohneVegetation
   split=0
   if(!enabled)return
   // Keep the entire sequence of draw calls in the original order.
   // An early contiguous run provides the occluding geometry.
   // At altitude very few geometry instances can fully cover a tree.
   // Keep the original draws, including their depth tests, in that case.
   const close=y<38||filter.immer
   let before=Math.floor(data.levels[4]*.22),started=false
   for(const item of data.batches){
      item.sicht=null;item.davor=!started
      const {l,a,anz,start}=item
      if(l===5)continue
      if(!close||!a.bo||l!==4||item.teil||filter.nurFerne)continue
      if(before>0){before-=anz;continue}
      started=true;item.davor=false
      const h=a.huelle
      let margin=wind?Math.max(biegegrenze(a),1.23*feldgrenze(a,wind)):0
      if(!Number.isFinite(margin))continue
      item.sicht=gpu.add({start,count:anz,vertices:a.levels[4][0],first:a.levels[4][1],
          radius:h.radius,bottom:h.bottom,top:h.top,margin,groundMin,groundMax,groundHeight:(a.h-a.ymin)*.526*.85})

   }
   split=gpu.size
   for(const item of data.batches){
      if(!close||item.l!==5||filter.nurNetz)continue
      const {a,start,anz}=item
      const depthRadius=Math.hypot(a.rad,(a.h-a.ymin)*.5)*1.06
      const margin=Math.max(1.321*feldgrenze(a,wind),item.fein&&a.wPose?.aktiv?a.rad*.568:0)
      if(!Number.isFinite(margin))continue
      item.sicht=gpu.add({start,count:anz,vertices,radius:a.rad,bottom:a.ymin,top:a.h,depthRadius,margin})
   }
   occlude=split>0&&!filter.keineTiefe
   gpu.upload()
 }
 function encode(enc,ref,far,settings,depth){
   const first=far?split:0,end=far?gpu.size:split
   if(!enabled||end===first)return
   gpu.encode(enc,(far?'atlas':'mesh')+(ref?'-spiegel':''),{...settings,first,end,depth:depth&&!options.keineTiefe})
 }
 function draw(pass,item,slot){
    if(!enabled||!item.sicht)return false
    gpu.draw(pass,slot,item.sicht,slot===1)
    return true
 }
 return {resize,prepare,encode,draw,snapshot:gpu.snapshot,dispose:gpu.dispose,counts:gpu.counts,
    get bytes(){return gpu.bytes},get mesh(){return enabled&&split>0},get blockers(){return occlude},
    get far(){return enabled&&gpu.size>split}}
}