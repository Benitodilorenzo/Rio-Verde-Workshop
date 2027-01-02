import {chromium} from '../engine/node_modules/playwright-core/index.mjs'
import {readFile} from 'node:fs/promises'
import {vorlage,VORLAGEN} from '../engine/generator/templates.mjs'
import {isPalm} from '../engine/palm-botany/canopy.mjs'
import assert from 'node:assert/strict'

const ids=Object.keys(VORLAGEN).filter(id=>isPalm(vorlage(id)))
const variant=Number(process.argv[2]??0)
assert.ok(ids.length>=8)
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
try{
 const page=await browser.newPage()
 await page.route('http://workshop.test/**',async route=>{
  const name=new URL(route.request().url()).pathname
  if(name==='/')return route.fulfill({body:'<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.core.js"}}</script>',contentType:'text/html'})
  if(name!=='/node_modules/three/build/three.core.js'&&!/^\/(generator|renderer|palm-botany|botany)\/[\w-]+\.m?js$/.test(name))return route.abort()
  const file=await readFile(new URL('../engine'+name,import.meta.url))
  return route.fulfill({body:file,contentType:'text/javascript'})
 })
 await page.goto('http://workshop.test/')
 for(const id of ids){
  const report=await page.evaluate(async ({id,variant})=>{
   const {vorlage}=await import('/generator/templates.mjs')
   const {geruest}=await import('/generator/blueprint.mjs')
   const {packeNetze}=await import('/renderer/model.js')
   const {windskelett}=await import('/generator/wind.mjs')
   const {windbindung}=await import('/generator/wind-mesh.mjs')
   const {buildPalmCanopy,adjustPalmClusters,geometryControl}=await import('/palm-botany/canopy.mjs')
   const {fiederbild,WEDEL}=await import('/generator/frond-map.mjs')
   const W=29,plan=vorlage(id,variant),F=WEDEL[plan.blaetter.form]
   const rig=windskelett(plan),shape=geruest(plan).B.flaechen,netze=shape.baue()
   const blatt=document.createElement('canvas')
   blatt.width=blatt.height=1536
   fiederbild(blatt.getContext('2d'),768,F,plan.blaetter.saat)
   const base={plan,netze,blatt}
   const group=adjustPalmClusters(base)
   const check=(test,msg)=>{if(!test)throw Error(id+' '+msg)}
   const stalks=shape.jobs.filter(q=>q.art==='Blattstiel')
   const wood=netze.filter(g=>g.m==='bark')
   const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
   for(const [index,st] of stalks.entries()){
     const leaf=shape.jobs.find(q=>q.blatt&&q.elter===st)
     check(leaf&&leaf.ort>0&&leaf.ort<1,'Missing transition into midrib')
     check(distance(st.achse(leaf.ort),leaf.ansatz)<1e-6,'Moved leaf base')
     check(st.dicke(1)===0&&st.hinten,'Open petiole')
     for(let i=1;i<=128;i++)check(st.dicke(i/128)<st.dicke((i-1)/128),'Petiole thickens')
     for(const [l,[rows,cols]] of st.st.entries()){
       const {A}=wood[l],begin=st.erster[l],end=st.letzter[l]-1
       check(end-begin===rows*(cols+1),'Expected a single closed tip')
       const joint=begin+Math.max(1,Math.min(rows-1,Math.round(leaf.ort*rows)))*(cols+1)
       const targetT=A[end*W+10]-1
       const tip=(rows===1?leaf.ansatz:leaf.lage(targetT,.5)).map(v=>v*shape.B.massstab)
       check(distance(tip,A.subarray(W*end,W*end+3))<.000005,'Detached midrib tip')
       check(A[W*joint+10]===1&&A[W*joint+28]===1,'Migrating leaf base')
       if(rows>1)check(targetT>0&&targetT<.25,'Invalid midrib reach')
       for(let j=begin;j<=end;j++){
         const h=W*j
         check(Math.round((A[h+12]+1)*127.5)===index+1,'Wrong petiole ID')
         check(A[h+12]===A[h+18],'Petiole changes frond during morph')
       }
     }
   }
   const c=group.defaults.map((n,l)=>l<2?n:Math.max(1,n-2*l))
   const thin=adjustPalmClusters(base,c,[1,1,1.1,1.25,1.5])
   const spray=data=>data.netze.filter(g=>g.m==='spray').sort((a,b)=>a.l-b.l)
   const original=spray(base)
   for(const g of spray(group)){
    const raw=original[g.l]
    check(g.I.every((i,j)=>i===raw.I[j]),'Unscaled frond connectivity changed')
    for(let k=0;k<g.A.length;k+=W)for(const d of [0,1,2,15,16,17]){
     check(g.A[k+d]===raw.A[k+d],'Unscaled frond changed')
    }
   }
   for(const sizes of [[5,5,5,5,5],[1,1.5,2.1,3.8,5]]){
    const enlarged=spray(adjustPalmClusters(base,null,sizes))
    for(const g of enlarged){
     const next=enlarged[Math.min(4,g.l+1)]
     const key=(a,k,target=false)=>[13,target?27:9,target?28:10].map(i=>a[k+i]).join('/')
     const lookup=new Map()
     for(let k=0;k<next.A.length;k+=W)lookup.set(key(next.A,k),k)
     for(let k=0;k<g.A.length;k+=W){
      if(g.A[k+13]===255)continue
      check(Math.min(g.A[k+1],g.A[k+1]+g.A[k+16])>=0,'Frond crosses the ground')
      const end=lookup.get(key(g.A,k,true))
      for(let d=0;d<3;d++)check(Math.abs(g.A[k+d]+g.A[k+15+d]-next.A[end+d])<.000005,'Grouped frond drift')
     }
    }
   }
   const checkSkin=(model,mesh)=>{
    const codes=windbindung(rig,model.masse,model.mesh)
    const join=new Map()
    let offset=0
    for(let l=0;l<=4;l++)for(const g of mesh.filter(x=>x.l===l)){
     if(g.m==='bark')for(const [index,st] of stalks.entries()){
       for(let j=st.erster[l];j<st.letzter[l];j++){
         for(const end of [0,1]){
           const code=codes[2*(offset+j)+end],bone=rig.joints[(code>>>12)&4095]
           check(bone?.[6]===index+1+rig.staemme,'Incorrect petiole binding at LOD '+l)
           if(!end&&g.A[W*j+10]===1)join.set(l*256+index+1,code)
         }
       }
     }
     if(g.m==='spray')for(let j=0;j<g.n;j++){
      const tag=g.A[W*j+13]
      if(tag===255)continue
      const code=codes[2*(offset+j)],bone=rig.joints[(code>>>12)&4095]
      check(tag>=129&&bone[6]===tag-128+rig.staemme,'Incorrect frond binding at LOD '+l)
      if(model.mesh[60*(offset+j)+58]===0){
        check(join.get(l*256+tag-128)===code,'Petiole and leaf base have different wind weights')
      }
     }
     offset+=g.n
    }
   }
   checkSkin(packeNetze(group.netze),group.netze)
   checkSkin(packeNetze(thin.netze),thin.netze)
   const result=[]
   for(const hybrid of [true,false]){
    const data=buildPalmCanopy(hybrid?{...base,netze:thin.netze}:base,null,hybrid)
    check(data.totals[0]<=300000,'LOD0 budget')
    const model=packeNetze(data.netze)
    const update=geometryControl(model,data),scales=data.scale.slice()
    checkSkin(model,data.netze)
    const last=hybrid?1:4
    if(hybrid)for(const g of spray(thin).slice(2)){
     const {g:target,keys}=data.meta[g.l]
     check(!keys&&data.count[g.l]===c[g.l],'Expected whole fronds at LOD '+g.l)
     check(target.I.length===g.I.length&&target.I.every((i,j)=>i===g.I[j]),'Hybrid changed frond topology')
     for(let k=0;k<g.A.length;k+=W)for(const d of [0,1,2,15,16,17]){
      check(target.A[k+d]===g.A[k+d],'Hybrid changed frond motion at LOD '+g.l)
     }
    }
    // Both sides of the rachis inherit the parent frond's upper side.
    // Check net area rather than the sign of each triangle: a curved
    // ribbon can locally fold back across its smoothed shading normal.
    const orientation=[]
    for(let l=0;l<=last;l++){
     const {g:{A,I},offset,nx,ny,count}=data.meta[l]
     let signed=0,absolute=0
     const indices=nx*ny*6,begin=I.length-count*indices
     for(let j=begin;j<I.length;j+=3){
      const leaf=Math.floor((j-begin)/indices)
      const reversed=(I[j+1]>I[j+2])!==((j-begin)%6===3)
      if(l===0&&(j-begin)%indices===0)orientation.push(reversed)
      check(orientation[leaf]===reversed&&I[j]>=offset,'Inconsistent winding across pinna folds or LODs')
      const a=I[j]*W,b=I[j+1]*W,c=I[j+2]*W
      const x=A[b]-A[a],y=A[b+1]-A[a+1],z=A[b+2]-A[a+2]
      const u=A[c]-A[a],v=A[c+1]-A[a+1],w=A[c+2]-A[a+2]
      const dot=(y*w-z*v)*A[a+3]+(z*u-x*w)*A[a+4]+(x*v-y*u)*A[a+5]
      signed+=dot;absolute+=Math.abs(dot)
     }
     check(signed>.7*absolute,'Wrong leaflet side at LOD '+l)
    }
    check(orientation.filter(Boolean).length===(F.faecher?0:orientation.length/2),'Unbalanced frond sides')
    let error=0
    for(const scale of [[5,1,3,2,4],scales]){
     update(scale)
     const raw=new Float32Array(model.mesh.buffer)
     for(let l=0;l<=last;l++){
      const {g:{A,n,I},first,offset,nx,ny,stride}=data.meta[l],next=data.meta[l+1]
      check(A.length===n*W&&I.every(x=>x<n),'Invalid mesh')
      check(A.every(Number.isFinite),'Nonfinite attributes')
      for(let j=offset;j<n;j++){
       const i=j*W,b=(first+j-offset)*15
       check(A[i+9]>=0&&A[i+9]<=1&&A[i+10]>=0&&A[i+10]<=1,'Invalid UV')
       for(let d=0;d<3;d++)check(raw[b+d]===A[i+d]&&raw[b+7+d]===A[i+15+d],'Export mismatch')
       const r=Math.floor((j-offset)/stride)
       if(l===last||r>=next.count)continue
       const v=(j-offset)%stride,x=v%(nx+1),y=Math.floor(v/(nx+1))
       const dest=W*(next.offset+r*next.stride+Math.round(y*next.ny/ny)*(next.nx+1)+Math.round(x*next.nx/nx))
       for(let a=0;a<3;a++)error=Math.max(error,Math.abs(A[i+a]+A[i+15+a]-next.g.A[dest+a]))
       check(A[i+27]===next.g.A[dest+9]&&A[i+28]===next.g.A[dest+10],'UV drift')
      }
     }
    }
    check(error<.000005,'Target drift '+error)
    result.push({triangles:data.totals,counts:data.count,error})
   }
   return result
  },{id,variant})
  console.log(id,JSON.stringify(report))
 }
}finally{await browser.close()}
console.log(ids.length+' palms, variant '+variant+', three foliage modes, five detail levels')
