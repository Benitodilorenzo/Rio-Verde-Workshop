import {VORLAGEN as species} from '../generator/templates.mjs'
import {windlabor} from './wind.js'
import {einzelmodell,pflanzendaten} from '../renderer/single.js'

// The workshop retains a camera and a set of controllers.
// Do not change the blueprint or re-cure the tree.
export function waldansicht(cv,aktualisieren){
 const $=s=>document.querySelector(s),wind=windlabor()
 const flaeche=$('#waldcanvas'),lighting=$('#lighting')
 const info=$('#waldfeld'),schieber=$('#trennung'),teilung=$('#netzanteil')
 const feld=$('#stufenband')
 const req=new URLSearchParams(location.search)
 let g,will=req.get('ansicht')!=='referenz',aktiv=false,fehler='',netz=false,cut=0,webgpu=false
 const liste=['0','1','2','3','4','F']

 function zeigen(){
   aktiv=!!g
   g?.darstellung(will?'regenwald':'referenz')
   flaeche.hidden=!aktiv;wind.aktiv(aktiv)
   if(!aktiv)$('#canopy').hidden=true
   lighting.value=aktiv&&will?'rainforest':'sunlight'
   lighting.disabled=!aktiv
   feld.hidden=$('#grenze').hidden=!aktiv||!netz
   info.hidden=!fehler
   info.textContent=fehler?'Limited preview. Open in a browser with WebGPU to edit foliage, lighting and wind.':''
   cut++
   aktualisieren()
 }
 lighting.onchange=()=>{will=lighting.value==='rainforest';zeigen()}
 const griff=$('#griff'),strich=$('#strich')
 schieber.oninput=()=>{
   const p=100-schieber.value
   teilung.textContent=schieber.value+'%'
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
     if(!webgpu)fehler='Lighting requires WebGPU.'
     zeigen()
   },
   syncMotion:wind.sync,
   packen(netze,p,id){return webgpu?pflanzendaten(netze,p,id):null},
   async laden(modell,laub,rinde){
     if(!modell)return
     fehler=''
     g?.dispose();g=null;aktiv=false
     try{
       const n=laub.height,blatt=laub.width===n?laub:document.createElement('canvas')
       if(blatt!==laub){
         blatt.width=blatt.height=n
         blatt.getContext('2d').drawImage(laub,0,0,n,n,0,0,n,n)
       }
       flaeche.width=cv.width;flaeche.height=cv.height
       g=await einzelmodell(flaeche,{...modell,blatt,rinde},{
         kompression:req.get('bc')!=='0',fehler:fehlschlag,konturen:true
       })
       wind.laden(g.wind,species[modell.id]?.name??'Plant');zeigen()
     }catch(e){fehlschlag(e)}
   },
   tabelle(canopy){
     const zeilen=$('#tafel tbody')
     if(!aktiv)return
     for(const tr of zeilen.querySelectorAll('tr[data-l]')){
       const i=+tr.dataset.l
       tr.cells[0].textContent=liste[i]+' · '+tr.cells[0].textContent
       if(i===5){tr.cells[1].textContent='variable';tr.cells[2].textContent='2'}
       if(i===4)tr.cells[1].textContent='until fade'
       if(canopy)tr.cells[1].textContent=i===5?'from '+canopy.bands[4][1]+' m':(i?canopy.bands[i-1][1]:0)+'–'+canopy.bands[i][1]+' m'
     }
     $('#fazit').textContent=canopy?'Distances include the blend to the next level.':'The distance for each level depends on the camera angle and the size of the plant on screen.'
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
       const stand=g.draw(kamera,t,{fest,mix,farben:0,mass,mesh:netz?+schieber.value/100:0})
       wind.update();return stand
     }catch(e){fehlschlag(e)}
   }
 }
 return api
}
