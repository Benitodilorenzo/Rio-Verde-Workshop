// Uses the existing deep pyramid. Main image only after the
// Check mirrored scene without overwriting their own orders.
import {createVegetation} from '../engine/vegetation/culling.js'
import {waldGrenzen} from '../engine/renderer/silhouette.js'
export {waldGrenzen}
export async function pruefung(device,source,terrain) {
 const cap=source.size/48
 const gpu=await createVegetation(device,{source,capacity:cap,draws:200,outputCapacity:Math.min(cap,46080)})
 let minY=0,maxY=0,depth,split=0,firstFar=0,enabled=false
 for(const y of terrain){minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
 function setup(buffer,list,levels,dual,v,wind){
   enabled=false
   for(const z of list){z.voll=null;z.fern=null}
   if(!v||list.reduce((n,z)=>n+(z.l>=4?z.anz:0),0)>46080)return false
   if(depth!==buffer){
     depth=buffer
     for(const k of ['netz','fern'])gpu.view(k,depth)
   }
   gpu.begin()
   let n=Math.max(1,levels[4]*.22)
   split=0
   for(const z of list){
     if(n>0){if(z.l===4&&z.a.bo)n-=z.anz;split++;continue}
     if(z.l!==4||!z.a.bo)continue
     const {a}=z
     z.voll=gpu.add({start:z.start,count:z.anz,vertices:a.levels[4][0],first:a.levels[4][1],
       radius:a.rad,bottom:a.ymin,top:a.h,groundMin:minY-.5,groundMax:maxY+.5,groundHeight:a.h*.85,margin:wind?a.rad+a.h:.34})
   }
   firstFar=gpu.size
   for(const z of list){
     if(z.l!==5||!z.a.bo)continue
     const {a}=z,skip=dual?z.vorne:0
     if(skip>=z.anz)continue
     z.fern=gpu.add({start:z.start+skip,count:z.anz-skip,vertices:v,radius:a.rad,bottom:a.ymin,top:a.h,
        depthRadius:Math.hypot(a.rad,(a.h-a.ymin)*.5)*1.06,margin:wind?a.rad+a.h:.1})
   }
   gpu.upload()
   enabled=true
   return true
 }
 function run(enc,settings,far){
   gpu.encode(enc,far?'fern':'netz',{...settings,first:far?firstFar:0,end:far?gpu.size:firstFar})
 }
 return {get split(){return split},get netz(){return firstFar>0},get fern(){return gpu.size>firstFar},
    setup,run,draw:gpu.draw,counts:gpu.counts,get bytes(){return gpu.bytes}}
}