import {VORLAGEN as species} from '../generator/templates.mjs'
import {windlabor} from './wind.js'
import {einzelmodell,farben,pflanzendaten} from '../renderer/single.js'

// The workshop retains a camera and a set of controllers.
// Do not change the blueprint or re-cure the tree.
export function waldansicht(cv,aktualisieren){
 const $=s=>document.querySelector(s),wind=windlabor()
 const flaeche=$('#waldcanvas'),wald=$('#waldpfad'),alt=$('#referenz'),farbe=$('#lodfarben')
 const kontur=$('#konturwahl'),hinweis=$('#fernkontur')
 const info=$('#waldfeld'),schieber=$('#trennung'),teilung=$('#netzanteil')
 const feld=$('#stufenband'),legende=$('#legende')
 const req=new URLSearchParams(location.search)
 let g,will=req.get('ansicht')!=='referenz',aktiv=false,bunt=false,fehler='',netz=false,cut=0,webgpu=false
 const press=(b,v)=>b.setAttribute('aria-pressed',String(v))
 const liste=['0','1','2','3','4','F']
 for(const [i,s] of liste.entries()){
   const t=document.createElement('span')
   t.style.setProperty('--stufe',farben[i]);t.textContent=s;t.title=i===5?'Impostor':'Level of detail '+i
   legende.append(t)
 }
 function zeigen(){
   aktiv=!!g
   g?.darstellung(will?'regenwald':'referenz')
   flaeche.hidden=!aktiv;wind.aktiv(aktiv)
   hinweis.hidden=!aktiv||!g.meta.bytesKontur
   press(wald,aktiv&&will);press(alt,!aktiv||!will)
   $('#pfadtext').textContent=!aktiv?'WebGL · Classic view':will?'Soft light and humid haze':'Warm sunlight and crisp shadows'
   wald.disabled=!g
   farbe.disabled=!aktiv
   press(farbe,aktiv&&bunt)
   feld.hidden=$('#grenze').hidden=!aktiv||!netz
   legende.hidden=!aktiv||!bunt
   info.hidden=!fehler;info.textContent=fehler
   $('#netz').textContent=aktiv?'Mesh':'Triangles'
   cut++
   aktualisieren()
 }
 wald.onclick=()=>{will=true;zeigen()}
 alt.onclick=()=>{will=false;zeigen()}
 farbe.onclick=()=>{bunt=!bunt;zeigen()}
 kontur.onchange=()=>{g?.konturen(kontur.value!=='atlas');cut++}
 const griff=$('#griff'),strich=$('#strich')
 schieber.oninput=()=>{
   const p=100-schieber.value
   teilung.textContent=schieber.value+' %'
   strich.style.left=p+'%'
   griff.style.left='clamp(20px,'+p+'%,100% - 20px)'
 }
 function ziehen(e){
   const b=cv.getBoundingClientRect()
   schieber.value=Math.round(100*(b.right-e.clientX)/b.width)
   schieber.oninput()
 }
 griff.onpointerdown=e=>{griff.setPointerCapture(e.pointerId);ziehen(e)}
 griff.onpointermove=e=>{if(griff.hasPointerCapture(e.pointerId))ziehen(e)}
 function fehlschlag(e){
   g?.dispose();g=null
   fehler='WebGL fallback view. '+String(e.message??e).slice(0,200)
   console.warn(fehler)
   zeigen()
 }
 function resize(){
  if(g&&(cv.width!==flaeche.width||cv.height!==flaeche.height))g.resize(cv.width,cv.height)
 }
 const view=new Float64Array(16)
 const api={
   get aktiv(){return aktiv},get gpu(){return g},get stand(){return g?.stand},
   get meta(){return g?.meta},get fehler(){return fehler},
   start(web){
     webgpu=web
     if(!webgpu)fehler='WebGL 2 · Lighting comparison requires WebGPU.'
     zeigen()
   },
   packen(netze,p,id){return webgpu?pflanzendaten(netze,p,id):null},
   async laden(modell,laub,rinde){
     if(!modell)return
     fehler=''
     g?.dispose();g=null;aktiv=false
     try{
       const blatt=document.createElement('canvas'),n=laub.height
       blatt.width=blatt.height=n
       blatt.getContext('2d').drawImage(laub,0,0,n,n,0,0,n,n)
       flaeche.width=cv.width;flaeche.height=cv.height
       g=await einzelmodell(flaeche,{...modell,blatt,rinde},{
         kompression:req.get('bc')!=='0',fehler:fehlschlag,konturen:kontur.value!=='atlas'
       })
       wind.laden(g.wind,species[modell.id]?.name??'Plant');zeigen()
     }catch(e){fehlschlag(e)}
   },
   tabelle(){
     const zeilen=$('#tafel tbody')
     if(!aktiv)return
     zeilen.querySelector('.summe')?.remove()
     for(const tr of zeilen.querySelectorAll('tr[data-l]')){
       const i=+tr.dataset.l
       tr.cells[0].textContent=liste[i]+' · '+tr.cells[0].textContent
       if(i===5){tr.cells[1].textContent='variable';tr.cells[2].textContent='2'}
       if(i===4)tr.cells[1].textContent='until fade'
     }
     $('#fazit').textContent='Distances are approximate. The active level depends on distance from the plant, viewing angle and canopy size on screen.'
     const m=g.meta
   if(m.bytesKontur)$('#konturhinweis').textContent=m.front.kronen.length?'The impostor checks the shape of the roots, trunk and canopy from the current viewpoint. Select Impostor only to compare.':m.front.bytesPose?'The impostor follows individual fronds in calm weather and storms. Select Impostor only and Precise edges to compare.':'Select Impostor only to compare. Above approximately '+m.kontur[0]+' pixels the shader checks the entire silhouette. The atlas gradually takes over at greater distances.'
     $('#speicher').textContent='144 views at '+m.zellen[0]+'² px · '+(m.bc?'BC7 + 2 × BC5':'RGBA8')+' · '+((m.bytesAtlas+m.bytesFeld+m.bytesKontur+m.front.bytesPose)/1048576).toLocaleString('en-US',{maximumFractionDigits:2})+' MiB'
   },
   bild(kam,X,Y,Z,t,fest,mix,mass,draht){
     if(!aktiv)return
     if(netz!==draht){netz=draht;feld.hidden=$('#grenze').hidden=!netz}
     resize()
     // Calculate world offset, even with exactly vertical view axis
     // maintain the rolling direction of the orbit camera.
     const p=kam.position,x=p.x-X,y=p.y-Y,z=p.z-Z
     view.set(kam.matrixWorldInverse.elements)
     for(let j=0;j<3;j++)view[12+j]=-(view[j]*x+view[4+j]*y+view[8+j]*z)
     const kamera={x,y,z,view,yaw:Math.atan2(-view[2],view[10]),pitch:Math.asin(Math.max(-1,Math.min(1,-view[6]))),
       cut,near:kam.near,far:kam.far,fov:kam.fov}
     try{
       const stand=g.draw(kamera,t,{fest,mix,farben:bunt?.77:0,mass,mesh:netz?+schieber.value/100:0})
       wind.update();return stand
     }catch(e){fehlschlag(e)}
   }
 }
 return api
}
