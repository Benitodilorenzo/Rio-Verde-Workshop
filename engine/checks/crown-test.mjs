// Compare the final mesh with impostors. By default the test generates each template.
import {chromium} from 'playwright-core'
import {existsSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {VORLAGEN,vorlage} from '../generator/templates.mjs'
const args=process.argv.slice(2)
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const modelle=args.find(t=>t.startsWith('--models='))?.slice(9)
const ausgabe=resolve(args.find(t=>t.startsWith('--output='))?.slice(9)??'results/crowns')
const arten=Object.keys(VORLAGEN).filter(id=>vorlage(id).stamm.trieb!=='staude')
const wahl=args.filter(s=>!s.startsWith('--'))
for(const id of wahl)if(!arten.includes(id))throw Error('No tree template for '+id)
const liste=wahl.length?wahl:arten
mkdirSync(ausgabe,{recursive:true})
const daten=[],fehler=[]
const browser=await chromium.launch({channel:process.env.KRONEN_BROWSER||'chrome',headless:true,
 args:['--force-high-performance-gpu','--disable-gpu-watchdog','--disable-renderer-backgrounding']})
try{
 const page=await browser.newPage({viewport:{width:512,height:384}})
 page.on('pageerror',e=>fehler.push(e.message))
 page.on('console',e=>{if(e.type()==='error')fehler.push(e.text())})
 await page.route('http://localhost/**',async route=>{
   const k=new URL(route.request().url()).pathname.slice(1)
   if(!k)return route.fulfill({contentType:'text/html',body:'<canvas width="512" height="384"></canvas>'})
   if(k==='modul')return route.fulfill({path:join(root,'ForestRenderer.mjs'),contentType:'text/javascript'})
   if(modelle&&liste.includes(k))return route.fulfill({path:resolve(modelle,k+'.glb'),contentType:'application/octet-stream'})
   return route.abort()
 })
 await page.goto('http://localhost/')
 await page.evaluate(async()=>{
    window.lib=await import('/modul')
    const cv=document.querySelector('canvas'),out=document.createElement('canvas')
    out.width=cv.width;out.height=cv.height
    const ctx=out.getContext('2d',{alpha:false,willReadFrequently:true})
    const aufnahme=()=>{ctx.drawImage(cv,0,0);return ctx.getImageData(0,0,cv.width,cv.height).data}
    const maske=(m,j)=>m[j]===252&&m[j+1]===84&&m[j+2]===120||m[j]===172&&m[j+1]===137&&m[j+2]===255||m[j]===255&&m[j+1]===145&&m[j+2]===56
    let cut=0
    window.pruefe=async (id,glb)=>{
      const m=glb?await lib.lies(await (await fetch('/'+id)).arrayBuffer()):await lib.erzeuge(id)
      const masse=glb?lib.packeNetze(m.netze).masse:m.masse
      const g=glb?await lib.ladeGLB(cv,await (await fetch('/'+id)).arrayBuffer()):await lib.einzelmodell(cv,m)
      const palme=g.meta.front.wedel.length>0,werte=[]
      const focus=cv.height/(2*Math.tan(24*Math.PI/180))
      try{
        for(let sturm of [false,true]){
          if(sturm)g.wind.aufnehmen({tempo:24,richtung:0,boeen:.92,dauer:8,hz:48})
          else g.wind.stille()
          g.wind.regen=false
          const tour=[[0,0],[6,27],[19,70],[31,128],[46,173],[57,211],[71,260],[83,302],[90,346]]
          const weg=[...tour.map(([e,a])=>[216,e,a,false]),...tour.map(([e,a])=>[64,e,a,false]),...[186,114,65].flatMap(p=>[[p,3,21,true],[p,32,65,true],[p,67,141,true]])]
          for(const [px,el,az,auto] of weg){
            const d=Math.max(2*masse.rad,masse.h)*focus/px
            const a=az*Math.PI/180,e=el*Math.PI/180
            const cam={x:d*Math.sin(a)*Math.cos(e),y:.49*masse.h+d*Math.sin(e),z:d*Math.cos(a)*Math.cos(e),pitch:-e,yaw:-a,fov:48,near:Math.max(.002,d*.043),far:1100}
            const bild=fest=>{
              // Beide Aufnahmen nutzen dieselbe Teilpixelposition.
              if(sturm)g.wind.suche(auto?5.02:3.12)
              const r=g.draw({...cam,cut:++cut},0,{fest})
              const rgb=aufnahme()
              g.draw({...cam,cut:++cut},0,{fest,farben:1})
              return {rgb,m:aufnahme(),r}
            }
            const x=bild(4),y=bild(auto?null:5)
            let i=0,u=0,mae=0,n24=0
            for(let j=0;j<x.rgb.length;j+=4){
              const p=maske(x.m,j),q=maske(y.m,j)
              if(!p&&!q)continue
              u++;i+=+(p&&q)
              const r=Math.abs(x.rgb[j]-y.rgb[j]),gr=Math.abs(x.rgb[j+1]-y.rgb[j+1]),b=Math.abs(x.rgb[j+2]-y.rgb[j+2])
              mae+=(r+gr+b)/3;n24+=+(Math.max(r,gr,b)>24)
            }
            if(!u||(!auto&&y.r.dreiecke!==2))throw Error('Invalid impostor for '+id)
            const qualitaet=!auto||y.r.fernanteil>0
            werte.push({id,px,el,az,sturm,auto,palme,fern:y.r.fernanteil,dreiecke:y.r.dreiecke,iou:i/u,mae:mae/u,n24,anteil:n24/u,
              auffaellig:qualitaet&&(i/u<.975||mae/u>6||y.r.konturanteil<.98)})
          }
        }
        await g.done()
        return werte
      }finally{g.dispose()}
    }
 })
 for(const id of liste){
   const glb=!!modelle&&existsSync(resolve(modelle,id+'.glb'))
   const z=await page.evaluate(([id,glb])=>pruefe(id,glb),[id,glb])
   daten.push(...z)
   console.log(id,glb?'GLB':'generated',z.length,'images',z.filter(v=>v.auffaellig).length,'flagged')
   writeFileSync(join(ausgabe,'Measurements.json'),JSON.stringify(daten,null,1))
   if(fehler.length)throw Error(fehler.join('\n'))
 }
 const alarm=daten.filter(z=>z.auffaellig)
 if(alarm.length){console.table(alarm.slice(0,15));process.exitCode=1}
 console.log(daten.length,'comparisons,',alarm.length,'flagged views')
}finally{await browser.close()}

