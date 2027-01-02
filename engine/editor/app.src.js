import {toEnglish, fromEnglish, fieldLabel} from './blueprints.js'
import {ready as rioReady,block as rioBlock} from './output.js'
import {canopyPanel} from './canopy-panel.js'
import {freeFlight} from './free-flight.js'
import {canopyModel,restoredCanopy} from '../renderer/canopy.js'
import {waldansicht} from './forest.js'
import {canopyFormat,waldformat} from '../renderer/format.js'
import * as T from 'three/webgpu'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {makeMaterials,U} from '@scene/games/anderswelt/src/light.js'
import {initTerrain,trees,hill,ground,path,shore,creek,sample} from '@scene/games/anderswelt/src/terrain.ts'
import {prepareIrradiance} from '@scene/games/anderswelt/src/probes.js'
import {useAlignedPlantNormals} from '@scene/games/anderswelt/src/pack.js'
import {solarVector,keyHeight} from '@scene/games/anderswelt/src/daylight.ts'
import {Geometry} from '@scene/games/anderswelt/src/mesh.js'
import {uniform,texture3D,texture,uv} from 'three/tsl'
import {createRenderer} from '@forest/engine/web'
import {BAUSTEINE,riese} from '../generator/blueprint.mjs'
import {VORLAGEN,vorlage,gueltigeNummer,MAX_NR} from '../generator/templates.mjs'
import {teich} from './water.mjs'
import {durchblick} from './transparency.mjs'
import {faeden} from './threads.mjs'
import {saeulen} from './pillars.mjs'
import {anfahrt,bahn,hindernisse} from './camera-path.mjs'
import {schalter,wert,auswahl} from './controls.mjs'
import {kuppel,RINGE} from './dome.mjs'
import {umriss} from './outline.mjs'
import {rindenmaterial} from './bark.mjs'
import {FORMEN} from '../generator/foliage.mjs'
import {druckeLaub,blattbilder} from '../generator/atlas.mjs'
import {stetig,werkzeuge} from '../generator/production.mjs'
import {schreibe,lies,png,fernwerte} from '../generator/glb.mjs'
import {massstab,sichtweiten} from '../generator/scale.mjs'
import {BREIT,streckung} from '../generator/pack.mjs'
const $=s=>document.querySelector(s),cv=$('canvas'),{min,max,hypot,cos,sin,atan2,PI,log,round,floor,random}=Math,sm=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
let M=1,FernSkala=1,GRENZEN=[7.2,15,25,38],WEIT=70,WEG=WEIT-7.2,BILD0=WEIT-28,BILD1=WEIT-9.6,NAME=['Closest','Close','Medium','Distant','Far','Impostor'],VON=[2.6,7.2,15,25,38,70]
globalThis.NEU=uniform(1);globalThis.NUR=1
globalThis.KAL={holz:uniform(new T.Vector3(1.32,1.26,1.19)),moos:uniform(new T.Vector3(.285,.375,.165)),lehm:uniform(new T.Vector3(.33,.24,.16)),menge:uniform(1)}
const W=uniform(0);globalThis.GLEITEND=['bark','log','lamina']
let r,m,mF,X=0,Y=0,Z=0,steht=false,fest=null,netzan=false,lupe=false,gross='ganz',plan=riese(),baum=null,form3d,wind0=5
// ----------- Computing in the background -------
const {bereit,auftrag,berechne}=werkzeuge(window.HELFER,window.KERN)
let rindenkarte=null
let mR=null,rk=null,hautKey='',aktivesHolz=null
let mZ=null,mH=null,wk=null,faserKey='',aktiveFaser=null
// The thin roots and green sheaths must not be horizontal
// A small, re-
// used pair of pigment and relief cards in the stem material.
async function faser(p){
 const wurzeln=p.wurzeln,jung=wurzeln.luft>0
 if(!stetig(p)&&!jung&&!p.knubbel.stacheln&&!p.knubbel.schoten){
  mM.ursprungAst.canopyBase=mM.bark
  mM.ursprungAst.userData.viewVeil=mM.bark.userData.viewVeil
  mM.ursprungAst.maskNode=mM.bark.maskNode
  mM.ursprungAst.canopyFar.maskNode=mM.bark.canopyFar.maskNode
  return {bark:mM.ursprungAst,fangAst:mM.fangAst}
 }
 if(!jung&&(!p.stamm.trieb||p.stamm.trieb==='holz'))return mM
 const art=jung?'faserhaut':wurzeln.art==='sporn'?(wurzeln.buendel?'wurzelkork':'lohe'):'bast'
 if(!wk)wk=rindenmaterial()
 const key=art+'/'+wurzeln.saat
 if(key!==faserKey){
  const karte=await auftrag({was:'rinde',art,saat:wurzeln.saat,n:512})
  wk.lade(karte);faserKey=key
 }
 wk.stelle(p)
 if(!(jung?mH:mZ)){
  globalThis.MORPH=W
  try{
   const material=await makeMaterials(false,wk,jung);material.bark.canopyBase=mM.bark
   if(jung)mH=material;else mZ=material
  }finally{globalThis.MORPH=null}
 }
 return jung?mH:mZ
}
async function holzmaterial(p){
 aktiveFaser=await faser(p)
 const art=p.stamm.rinde??'klassisch'
 if(art==='klassisch')return mF
 const key=art+'/'+p.stamm.saat
 if(!rk)rk=rindenmaterial()
 if(key!==hautKey){
  const daten=await auftrag({was:'rinde',art,saat:p.stamm.saat,n:1024})
  rindenkarte=daten;rk.lade(daten);hautKey=key
 }
 rk.stelle(p)
 if(!mR){
  globalThis.MORPH=W;globalThis.FORM=formF
  try{mR=await makeMaterials(false,rk);mR.bole.canopyBase=mF.bole}finally{globalThis.MORPH=globalThis.FORM=null}
 }
 return mR
}
let holz=null,laeuft=false,nochmal=false,zuletztGebaut
async function wachse(){if(laeuft){nochmal=true;return}laeuft=true;sperre(true);const p=structuredClone(plan),t0=performance.now();fremdblatt=null;try{
  const ergebnis=await berechne(p,holz,(prozent,text)=>{
    $('#fortschritt').value=prozent;if(text)sage(text)
  },window.nachschlagen)
  holz=ergebnis.holz
  aktivesHolz=await holzmaterial(p);await zeige(ergebnis.netze,holz.form,p);baum.zeit=(performance.now()-t0)/1000;baum.zahl=ergebnis.zahl;baum.saat=ergebnis.saat;baum.neu=ergebnis.neu;melde()
 }catch(e){if(zuletztGebaut&&!nochmal){({plan,art,nummer,bearbeitet,phase}=JSON.parse(zuletztGebaut));if(verlauf.at(-1)===zuletztGebaut)verlauf.pop();$('#zurueck').disabled=!verlauf.length;regler()}console.error(e);sage('Something went wrong. '+String(e.message??e).slice(0,160),true)}finally{laeuft=false;sperre(false);if(nochmal){nochmal=false;wachse()}}}
let messageTimer
function sage(text,error=false){
 const el=$('#stand')
 clearTimeout(messageTimer)
 el.textContent=text
 el.classList.toggle('fehler',error)
 if(text&&!error&&!gesperrt)messageTimer=setTimeout(()=>sage(''),4200)
}
// ---------- Bild ----------
const sz=new T.Scene(),insel=new T.Group(),baumG=new T.Group();sz.add(insel);insel.add(baumG)
const kam=new T.PerspectiveCamera(50,1,.053,1120);kam.layers.enable(1)
const st=new OrbitControls(kam,cv);Object.assign(st,{enableDamping:true,dampingFactor:.09,minDistance:1.3,maxDistance:140,enablePan:false,zoomSpeed:1.8,autoRotateSpeed:1.1})
const blick={ganz:{z:5.6,d:21,h:1.8,f:50},auge:{z:1.45,d:4.8,h:1.65,f:55},unten:{z:8.6,d:6.4,h:1.6,f:80},oben:{z:6,d:3.74,h:19.2,f:61}},bodenweg=()=>hypot(kam.position.x-X,kam.position.z-Z)
function weg(){
 const h=baum?.fern?max(AUGE,(baum.fern.oben+baum.fern.unten)*.5):Infinity
 const y=max(0,kam.position.y-Y-h),r=bodenweg()
 return y?hypot(r,y):r
}
let erst=true
// On a full passage the position is at any time
// independent of the frame rate. In case of an operation, the camera remains
// at the current location, the next open view becomes a new starting angle.
let fahrt=null
// The angle is measured from the eye of the lowest range.
// Distance and angle can be drawn independently of each other.
// the vertical section remains the last direction of the sky.
const neigung=$('#neigung'),flugknopf=$('#fernflug')
let flug=null,luft=false
function himmel(){
 const a=atan2(kam.position.z-Z,kam.position.x-X)
 return {a,h:atan2(max(0,kam.position.y-Y-AUGE),bodenweg())}
}
function hang(h,d,a=himmel().a){
 const mitte=(baum.fern.oben+baum.fern.unten)*.5
 const delta=max(0,mitte-AUGE),s=sin(h),c=cos(h)
 const l=d*s>delta*c?delta*s+Math.sqrt(max(0,d*d-(delta*c)**2)):d/max(.00001,c)
 const r=max(l*c,.000001*max(1,l))
 kam.position.set(X+cos(a)*r,Y+AUGE+s*l,Z+sin(a)*r)
 st.target.set(X,Y+mitte,Z)
}
function obenBleiben(){
 luft=true;gross='ganz'
 document.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed','false'))
}
function flugEnde(){
 if(!flug)return
 flug=null;flugknopf.setAttribute('aria-pressed','false');flugknopf.textContent='Flyover'
}
function kuppelStart(grad=0,bewegt=false){
 if(!baum||gesperrt)return
 fahrtEnde()
 st.autoRotate=false;$('#dreh').setAttribute('aria-pressed','false')
 const daempfen=st.enableDamping;st.enableDamping=false;st.update();st.enableDamping=daempfen
 // With a large display, the automatic can continue to choose Net 4.
 // A level recorded for the test remains active in flight.
 lupe=true;$('#lupe').setAttribute('aria-pressed','true')
 obenBleiben()
 const d=76*FernSkala,{a}=himmel()
 hang(grad*PI/180,d,a)
 kam.fov=sichtfeld(d)
 if(bewegt){
  flug={t:0,a,d}
  flugknopf.textContent='Stop';flugknopf.setAttribute('aria-pressed','true')
 }
}
function fliege(dt){
 if(!flug)return
 flug.t+=dt
 const u=min(1,flug.t/26)
 const h=(.5-.5*cos(2*PI*u))*PI*.5
 hang(h,flug.d,flug.a+2*PI*u)
 if(u>=1)flugEnde()
}
function sichtfeld(d){
 const {oben,breite}=baum.fern
 const winkel=himmel().h
 const quer=breite/max(.25,kam.aspect),hoch=Math.hypot(.535*oben*cos(winkel),breite*sin(winkel))
 const klein=1.19*max(quer,hoch)
 return 2*Math.atan(klein/max(.01,d))*180/PI
}
flugknopf.onclick=()=>flug?flugEnde():kuppelStart(0,true)
neigung.oninput=()=>{
 if(!baum||gesperrt)return
 fahrtEnde()
 obenBleiben()
 hang(neigung.value*PI/180,weg())
}

function fahrtAnzeige(){
 const taste=$('#fahrt')
 taste.textContent=fahrt?(fahrt.pause?'Resume':'Pause'):'Approach'
 taste.setAttribute('aria-pressed',String(!!fahrt&&!fahrt.pause))
 taste.title=fahrt?(fahrt.pause?'Resume approach':'Pause here'):'Approach the model from this angle'
 $('#grad').textContent=fahrt?(1+fahrt.index)+' / 8':''
}
function fahrtEnde(){
 flugEnde()
 if(!fahrt)return
 st.enableDamping=fahrt.daempfen
 fahrt=null
 fahrtAnzeige()
}
function sperrstellen(){return plan.stamm.trieb==='staude'?[]:hindernisse(baum.teile,baum.fern.oben,M,[X,Y,Z])}
function startFahrt(){
 flugEnde();luft=false
 if(fahrt){fahrt.pause=!fahrt.pause;fahrtAnzeige();return}
 if(!baum||gesperrt)return
 st.autoRotate=false;$('#dreh').setAttribute('aria-pressed','false')
 lupe=false;$('#lupe').setAttribute('aria-pressed','false')
 fest=null;$('#stufe').value=''
 const pa=[]
 for(const t of baum.teile)if(t.l===4){
  const q=t.o.geometry.attributes.position
  for(let j=0;j<q.count;j++)pa.push(q.getX(j)-X,q.getY(j)-Y,q.getZ(j)-Z)
 }
 const daempfen=st.enableDamping
 st.enableDamping=false;st.update()
 fahrt={daempfen,winkel:atan2(kam.position.z-Z,kam.position.x-X),frei:bahn(plan,sperrstellen()),punkte:new Float32Array(pa),index:0,t:0,pause:false}
 document.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed','false'))
 fahrtAnzeige()
}
function fahre(dt){
 if(!fahrt)return
 const g=fahrt
 const zeit=13.7
 if(!g.pause)g.t+=max(0,dt)
 if(g.t>=zeit){
  if(g.index===7){fahrtEnde();return}
  g.t-=zeit;g.index++;fahrtAnzeige()
 }
 const q=anfahrt(g.punkte,plan,baum.fern.oben,kam.aspect,g.frei,g.winkel+g.index*PI/4,min(1,g.t/(zeit-.73)))
 st.target.set(X,Y+q.hoch,Z);kam.position.set(X+q.d*cos(q.winkel),Y+q.aug,Z+q.d*sin(q.winkel))
 return q.fov
}
// Keep an expanded group in view, including the foliage choices when they fit.
const inspector=$('#inspector')
inspector.addEventListener('click',e=>{
 const panel=e.target.closest('summary')?.parentElement
 if(!panel||panel.open||e.defaultPrevented)return
 requestAnimationFrame(()=>{
   if(!panel.open)return
   const section=panel.id==='canopy-settings'?$('#canopy'):panel
   const target=section.offsetHeight<=inspector.clientHeight?section:panel
   target.scrollIntoView({block:target.offsetHeight>inspector.clientHeight?'start':'nearest'})
 })
})
const cameraMenu=$('#camera-menu')
document.addEventListener('pointerdown',e=>{if(!cameraMenu.contains(e.target))cameraMenu.open=false})
document.addEventListener('focusin',e=>{if(!cameraMenu.contains(e.target))cameraMenu.open=false})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   if(cameraMenu.open){cameraMenu.open=false;cameraMenu.querySelector('summary').focus()}
   fahrtEnde()
   st.autoRotate=false;$('#dreh').setAttribute('aria-pressed','false')
 }
})
$('#fahrt').onclick=startFahrt
st.addEventListener('start',fahrtEnde)
for(const x of ['#lupe','#dreh','#stufe','#weit']){
 const b=$(x)
 for(const e of ['pointerdown','keydown','input'])b.addEventListener(e,()=>{
  if(x==='#stufe'&&flug)return
  fahrtEnde()
 })
}
function stelle(k){
 fahrtEnde();luft=false
 gross=k
 const b=blick[k],w=erst?atan2(U.sun.value.z,U.sun.value.x)+.75:atan2(kam.position.z-Z,kam.position.x-X)
 erst=false
 let d=b.d*M*(k==='ganz'&&kam.aspect<.9?1.4:1),hoehe=b.z*M,h=min(b.h,b.h*M*(k==='ganz'?1.91:1.04))
 if(baum?.fern&&FERN.stetig.value){
  const {oben,breite}=baum.fern
  if(k==='ganz'){
   const tang=Math.tan(b.f*PI/360)
   d=min(119,max(.60*oben/tang,1.14*breite/(max(.26,kam.aspect)*tang))+breite*.19)
   if(plan.stamm.trieb==='staude'){
     const teller=plan.stamm.aufbau==='teich'
     h=teller?d*.528+1.5*M:Math.min(d*.67,Math.max(h,.537*oben+breite*.375))
     d=Math.max(d,1.45*breite)
    }
    hoehe=h+d*Math.tan(.5*(Math.atan2(oben-h,d)+Math.atan2(-h,d)))
  }else if(plan.stamm.trieb==='staude'){
    const teller=plan.stamm.aufbau==='teich'
    d=Math.max(d,breite*(k==='auge'?1.06:1.324));h=teller?2.45*M:(k==='auge'?.61*oben:1.25*M);hoehe=oben*(teller?.43:.575)
   }else if(k==='unten')hoehe=oben*.54
 }
 if(k==='oben'&&baum?.fern){
  const {oben,breite}=baum.fern
  hoehe=oben*.456
  d=min(1.886*M,.271*breite)
  h=max(1.08*oben,oben*.79+1.23*breite/(Math.tan(b.f*PI/360)*min(1,kam.aspect)))
 }
 st.target.set(X,Y+hoehe,Z);kam.position.set(X+cos(w)*d,Y+h,Z+sin(w)*d)
 document.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===k))
}
function abstand(d){fahrtEnde();if(baum&&(luft||himmel().h>.12&&gross==='ganz'&&plan.stamm.trieb!=='staude')){const {a,h}=himmel();obenBleiben();hang(h,d,a);return}if(gross==='oben'||gross!=='ganz'&&d>12*FernSkala)stelle('ganz');const w=atan2(kam.position.z-Z,kam.position.x-X);kam.position.set(X+cos(w)*d,Y+(plan.stamm.trieb==='staude'?kam.position.y-Y:min(kam.position.y-Y,max(min(1.7,1.7*M),d*.6))),Z+sin(w)*d)}
const FELDER=[['position',3,0],['normal',3,3],['tint',3,6],['uv',2,9],['flex',1,11],['patina',1,12],['strand',1,13],['rise',1,14],['zielA',4,15],['zielB',4,19],['zielC',4,23],['zielD',2,27]]
let formF=null,wasserspiegel
let incomingCanopy=null
const flight=freeFlight(cv,kam,st,()=>{fahrtEnde();luft=false;lupe=false;$('#lupe').setAttribute('aria-pressed','false')})
function publishModel(){
 const model=canopies.current
 if(!model||!wald.aktiv)return
 rioReady(model,model.blatt,aktivesHolz===mF?null:rindenkarte,{name:VORLAGEN[art]?.name??'Draft',nummer,phase,bearbeitet:true,fern:sichtweiten(model.plan).f,geladen:!!fremdblatt})
}
const canopies=canopyPanel(async settings=>{
 if(gesperrt||!canopies.current)return
 const prev=canopies.current,w=wald.gpu?.wind
 sperre(true);sage('Growing foliage…')
 try{
   await new Promise(resolve=>setTimeout(resolve,30))
   const model=canopyModel(prev.source,settings)
   for(const k of ['split','trunk','leaves'])model.controls[k]=prev.controls[k]
   model.windclip=w?.speichern()
   await wald.laden(model,model.blatt,aktivesHolz===mF?null:rindenkarte)
   if(!wald.aktiv)throw Error(wald.fehler)
   const next=wald.gpu.wind
   if(w&&next){
     if(w.modus==='stille')next.stille()
     if(w.modus==='original')next.original()
     if(w.modus==='simulation')next.simulation(w.werte)
     if(w.modus==='aufnahme')next.suche(w.zeit)
     next.pause(w.pausiert);next.regen=w.regen
     wald.syncMotion()
   }
   canopies.show(model);tafel();publishModel()
   sage('')
 }catch(e){sage(e.message,true);throw e}finally{sperre(false)}
},()=>{tafel();publishModel()})
async function zeige(netze,form,p,st=streckung(p),fern=null,windclip=null,restore=null){
 flight.stop()
 fest3=form;formF.streck.value=st
 let modell
 const blattKey=[p.blaetter.form,p.blaetter.saat,p.bewuchs.nische,p.bewuchs.saat].join('/')
 if(fremdblatt||blattKey!==laubjetzt){laubjetzt=fremdblatt?'datei':blattKey;globalThis.LAUBNEU?.()}
 if(p.stamm.trieb!=='staude'&&r.backend.isWebGPUBackend){
   const image=globalThis.LAUBTEX.image
   const blatt=document.createElement('canvas')
   blatt.width=blatt.height=image.height
   blatt.getContext('2d').drawImage(image,0,0)
   const source={netze,plan:p,id:art,blatt}
   const prefs=canopies.settings(JSON.stringify([art,phase,nummer,p]),restore?restoredCanopy(restore):incomingCanopy)
   incomingCanopy=null
   sage('Growing foliage…')
   modell=canopyModel(source,prefs)
   // The fallback editor uses world coordinates in place. Keep generator
   // inputs local and immutable for mode switches and model export.
   netze=netze.map(g=>({...g,A:g.A.slice()}))
 }else{
   incomingCanopy=null
   modell=wald.packen(netze,p,art)
 }
 if(modell)modell.windclip=windclip
 const zuvor=M,wechsel=sichtweiten(p)
 M=massstab(p);FernSkala=wechsel.f
 GRENZEN=wechsel.grenzen;VON=wechsel.von;WEIT=VON[5];BILD0=wechsel.bild[0];BILD1=wechsel.bild[1]
 formF.masse.value=M;FERN.weite.value=FernSkala
 stufeMass(p)
 const alt=baum,b={teile:[],t:[0,0,0,0,0],art:{}};
 for(const n of netze){const A=n.A;for(let i=0;i<A.length;i+=BREIT){
   // Move position and destination to world origin in the same accuracy.
   if(stetig(p))for(let j=0;j<3;j++){
    const a=i+j,b=a+15,ursprung=j===0?X:j===1?Y:Z
    const ziel=Math.fround(ursprung+Math.fround(A[a]+A[b]))
    A[a]+=ursprung;A[b]=ziel-A[a]
   }else{A[i]+=X;A[i+1]+=Y;A[i+2]+=Z}
  }
  const buf=new T.InterleavedBuffer(A,BREIT),g=new T.BufferGeometry();for(const[k,w,o]of FELDER)g.setAttribute(k,new T.InterleavedBufferAttribute(buf,w,o));if(n.m==='spray'||n.m==='lamina'){g.setAttribute('fold',new T.BufferAttribute(new Float32Array(4*n.n),4));g.setAttribute('crownCorner',new T.BufferAttribute(new Float32Array(4*n.n),4));g.userData.fold=n.m}
  g.setIndex(new T.BufferAttribute(n.I,1));g.computeBoundingSphere();const o=new T.Mesh(g,n.m==='bole'?aktivesHolz.bole:n.m==='bark'?aktiveFaser.bark:m[n.m]);o.userData.surface=n.m;o.userData.form=n.m==='bole'?1:0;o.visible=false;baumG.add(o);b.teile.push({o,l:n.l});b.t[n.l]+=n.t;(b.art[n.m]??=[0,0,0,0,0])[n.l]=n.t}
 form3d.image.data.set(new Uint8Array(form));form3d.needsUpdate=true
 if(alt)for(const t of alt.teile){baumG.remove(t.o);t.o.geometry.dispose()}baum=b;const war=FERN.stetig.value;FERN.stetig.value=stetig(p)?1:0;fange(fern);FERN.kuppel.wasser(wasserspiegel(p,M,b.fern.oben))
 if((!alt&&stetig(p))||war!==FERN.stetig.value||M!==zuvor||gross==='oben'||gross==='ganz'&&alt?.kennung!==art&&stetig(p))stelle(gross)
 b.kennung=art
 canopies.show(modell)
 if(modell){
  sage('Finishing preview…')
  await wald.laden(modell,modell.blatt??globalThis.LAUBTEX.image,aktivesHolz===mF?null:rindenkarte)
  rioReady(modell,modell.blatt??globalThis.LAUBTEX.image,aktivesHolz===mF?null:rindenkarte,{name:VORLAGEN[art]?.name??'Draft',nummer,phase,bearbeitet,fern:wechsel.f,geladen:!!fremdblatt})
 }
 m.changeAt=(m.changeAt??0)+1}
// ------------- Telephotograph from the last network, reference with eight unaltered images ----------
let ZELLE=320
const BILDHOEHE=448,DREHZAHL=32,FERN={kuppel:kuppel(),oben:uniform(new T.Vector3(0,1,0)),stand:uniform(58),blattwert:uniform(0),auge:uniform(1.7),raster:uniform(new T.Vector2(8,1)),lichtskala:uniform(1),streulicht:uniform(.14),farbgang:uniform(new T.Vector4()),ruecken:uniform(new T.Vector3(1,1,1)),weite:uniform(1),saeulen:saeulen(),durchblick:durchblick(),faeden:faeden(),umriss:umriss(),stetig:uniform(0),schattenAus:uniform(0),paar:uniform(new T.Vector4(0,1,0,1)),modus:uniform(0),tiefe:uniform(20),sonne:uniform(.85),dichte:uniform(.5),streu:uniform(.5),kante:uniform(new T.Vector2(.25,.75)),krone:uniform(new T.Vector3()),radius:uniform(new T.Vector3(1,1,1)),rechts:uniform(new T.Vector3()),vorn:uniform(new T.Vector3()),hell:uniform(new T.Vector3(1,1,1)),fuss:uniform(new T.Vector3())},fernziel=()=>{const t=new T.RenderTarget(8*ZELLE,ZELLE,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.UnsignedByteType,depthBuffer:true,samples:4});t.texture.anisotropy=4;return t}
let zwischenziel=null,filter=null
function vierfach(){
 if(!zwischenziel){
  zwischenziel=new T.RenderTarget(16*ZELLE,2*ZELLE,{generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:T.UnsignedByteType,depthBuffer:true,samples:0})
  const m=new T.NodeMaterial()
  m.fragmentNode=texture(zwischenziel.texture,uv()).level(0)
  m.blending=T.NoBlending;m.depthTest=false;m.depthWrite=false
  filter=new T.QuadMesh(m)
 }
 if(zwischenziel.height!==2*ZELLE)zwischenziel.setSize(16*ZELLE,2*ZELLE)
 return zwischenziel
}
const zielF=fernziel(),zielN=fernziel();FERN.farbe=zielF.texture;FERN.richtung=zielN.texture;globalThis.FANG=FERN
const fangS=new T.Scene(),fangK=new T.PerspectiveCamera(20,1,20,130);fangK.layers.enable(1);let fernO=null,glBlende=null
let FERNAB=58,AUGE=1.7
function stufeMass(p){
 D0=2*min(1,M)
 st.minDistance=1.3*min(1,M)
 kam.near=.053*min(1,M)
 FERNAB=58*FernSkala;AUGE=min(1.7,M*1.7);FERN.stand.value=FERNAB;FERN.auge.value=AUGE
 const form=FORMEN[p.blaetter.form]
 FERN.dichte.value=(form?.durchlass??.5)/M
 FERN.streu.value=form?.streu??.5
 FERN.ruecken.value.fromArray(form?.unterseite??[1,1,1])
 // With broken fiedrons, the pixel emits much more light
 // Differently oriented surfaces than closed Spreiten.
 FERN.streulicht.value=form?.streulicht??(form?.fiedern?(form.riss?-.178:form.endpaar?.006:form.lagen===1?(form.fall>.5?.06:.137):.038):form?.faecher?-.102:.044)
 // Correction of the mean value of illuminated and shaded surfaces.
 // The first two values relate to red and blue, while the other
 // the local sound value and scattered light in the counter-light.
 FERN.farbgang.value.fromArray(form?.farbgang??(
  form?.fiedern?[form.endpaar?1.062:form.lagen===1?1.028:1.013,form.lagen===1?1.516:1.356,form.riss?.312:.218,form.riss?.048:.081]:
  form?.faecher?[1.019,1.183,.286,.094]:[1.055,1.062,.225,.094]))
 FERN.lichtskala.value=1/min(1,M)
}
function fange(fern=null){
 // The original grid remains for the giant and his photographs.
 // Old files do not yet know the optional entry image.
 FERN.blattwert.value=fern?(fern.blattwert??0):FERN.stetig.value
 const anzahl=fern?.anzahl??(FERN.stetig.value?DREHZAHL:8)
 ZELLE=fern?.hoehe??(anzahl===8?320:BILDHOEHE)
 for(const rt of [zielF,zielN])if(rt.height!==ZELLE)rt.setSize(8*ZELLE,ZELLE)
 const spalten=anzahl===8?8:16,zeilenzahl=anzahl/spalten
 const dx=ZELLE*8/spalten,dy=ZELLE/zeilenzahl
 FERN.raster.value.set(spalten,zeilenzahl)
 const pKraut=plan.stamm.trieb==='staude',teile=baum.teile.filter(t=>t.l===4);let R=0,weit=0,hoch=0,S=[0,0,0,0,0,0,0];for(const t of teile){const q=t.o.geometry.attributes.position,laub=t.o.userData.surface==='spray';for(let i=0;i<q.count;i++){const x=q.getX(i)-X,y=q.getY(i)-Y,z=q.getZ(i)-Z;weit=max(weit,x*x+z*z);for(let a=0;a<anzahl;a++){const c=cos(a*PI*2/anzahl),s=sin(a*PI*2/anzahl),f=FERNAB/(FERNAB-x*c-z*s);R=max(R,Math.abs(x*s-z*c)*f);hoch=max(hoch,AUGE+(y-AUGE)*f)}if(laub&&y>(pKraut?.04:2)*M){S[0]++;[x,y,z].forEach((v,j)=>{S[1+j]+=v;S[4+j]+=v*v})}}}
 const mi=[1,2,3].map(j=>S[j]/max(1,S[0]));FERN.krone.value.set(...mi);FERN.radius.value.set(...[4,5,6].map((j,i)=>max(.8*M,2.0*Math.sqrt(max(.01*M*M,S[j]/max(1,S[0])-mi[i]**2)))))
 FERN.tiefe.value=max(20*M,2.04*Math.sqrt(weit));const w=R*1.015,u=-.3*M,o=hoch+.15*M,alt=teile.map(t=>[t.o.material,t.o.visible]),wind=U.wind.value,gleit=W.value,gang=U.walker.value.clone(),bereich=U.forestRange.value;U.wind.value=0;W.value=0;if(FERN.stetig.value)U.forestRange.value=900
 if(FERN.stetig.value)FERN.umriss.messe(teile,X,Y,Z,w,u,o,FERNAB,AUGE,anzahl)
 FERN.saeulen.messe(teile,plan,X,Y,Z,w,u,o,FERNAB,AUGE,anzahl)
 const fein=FERN.faeden.messe(teile,plan,X,Y,Z,w,u,o,FERNAB,AUGE,anzahl)
 if(m.fernbild.alphaToCoverage!==fein){
  m.fernbild.alphaToCoverage=fein
  m.fernbild.alphaTest=fein?0:.42
  m.fernbild.needsUpdate=true
 }
 const wiederherstellen=FERN.faeden.ohneLinien()
 try{
 FERN.durchblick.messe(teile,plan,X,Y,Z,w,u,o,FERNAB,AUGE,anzahl)
 if(fern){
  for(const [ziel,feld] of [[zielF,fern[0]],[zielN,fern[1]]]){
   const tex=new T.DataTexture(feld,8*ZELLE,ZELLE,T.RGBAFormat,T.UnsignedByteType)
   tex.needsUpdate=true
   r.initRenderTarget(ziel)
   r.copyTextureToTexture(tex,ziel.texture)
   tex.dispose()
  }
  U.wind.value=wind;W.value=gleit;U.forestRange.value=bereich
 }else{
 for(const t of teile){t.o.material=t.o.userData.surface==='bole'?aktivesHolz.fangHolz:t.o.userData.surface==='bark'?aktiveFaser.fangAst:mM.fangLaub;t.o.visible=true;t.o.frustumCulled=false;fangS.add(t.o)}
 {const n=20*FernSkala,k=n/FERNAB;fangK.coordinateSystem=r.coordinateSystem;fangK._reversedDepth=!!r.reversedDepthBuffer;fangK.projectionMatrix.makePerspective(-w*k,w*k,(o-AUGE)*k,(u-AUGE)*k,n,130,fangK.coordinateSystem,fangK.reversedDepth);fangK.projectionMatrixInverse.copy(fangK.projectionMatrix).invert()}const farbe=new T.Color(),a0=r.getClearAlpha();r.getClearColor(farbe);const ac=r.autoClear;r.setClearColor(0,0);r.autoClear=false
 // Each adjacent pair of pixels is individually reduced before reduction
 // shaded. Color and direction remain premultiplied.
 // Image retains proportional coverage to the alpha-kant.
 const gl=r.backend.gl
 const maxKante=r.backend.device?.limits?.maxTextureDimension2D??(gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):4096)
 const ss=anzahl>8&&maxKante>=16*ZELLE?2:1
 for(const[ziel,mo]of[[zielF,0],[zielN,1]]){
  const z=ss===2?vierfach():ziel
  FERN.modus.value=mo;r.setRenderTarget(z);z.viewport.set(0,0,8*ZELLE*ss,ZELLE*ss);z.scissorTest=false;r.clear();for(let i=0;i<anzahl;i++){const a=i*PI*2/anzahl;fangK.position.set(X+cos(a)*FERNAB,Y+AUGE,Z+sin(a)*FERNAB);fangK.lookAt(X,Y+AUGE,Z);FERN.fuss.value.set(X,Y,Z);FERN.vorn.value.set(cos(a),0,sin(a));FERN.rechts.value.set(sin(a),0,-cos(a));fangK.updateMatrixWorld();U.walker.value.set(fangK.position.x,Y,fangK.position.z);const fx=i%spalten*dx,fy=floor(i/spalten)*dy;z.viewport.set(ss*fx,ss*fy,ss*dx,ss*dy);z.scissor.set(ss*fx,ss*fy,ss*dx,ss*dy);z.scissorTest=true;r.render(fangS,fangK)}
  if(ss===2){
   ziel.viewport.set(0,0,8*ZELLE,ZELLE)
   ziel.scissor.set(0,0,8*ZELLE,ZELLE);ziel.scissorTest=false
   r.setRenderTarget(ziel);r.clear();filter.render(r)
  }
 }
 r.setRenderTarget(null);r.setClearColor(farbe,a0);r.autoClear=ac;U.wind.value=wind;U.forestRange.value=bereich;W.value=gleit;U.walker.value.copy(gang);teile.forEach((t,i)=>{t.o.material=alt[i][0];t.o.visible=alt[i][1];t.o.frustumCulled=true;baumG.add(t.o)})
 }
 }finally{wiederherstellen()}
 // The same fifth grid level as on the horizon, including all
 // Lianen. The dome can also be built from older GLB files.
 FERN.fuss.value.set(X,Y,Z)
 baum.aufnahme=()=>FERN.kuppel.aufnehmen({r,F:FERN,U,gleit:W,teile,gruppe:baumG,szene:fangS,kam:fangK,
  material:t=>t.userData.surface==='bole'?aktivesHolz.fangHolz:t.userData.surface==='bark'?aktiveFaser.fangAst:mM.fangLaub,
  fuss:FERN.fuss.value,w,u,o,D:FERNAB,A:AUGE,M})
 if(m.aufstieg&&m.aufstieg.alphaToCoverage!==fein){
  m.aufstieg.alphaToCoverage=fein;m.aufstieg.alphaTest=fein?0:.42;m.aufstieg.needsUpdate=true
 }
 // four crossed surfaces, eight triangles; each shows its own view from the front and behind
 const p=[],n=[],e=[],zz=[],t=[],I=[];for(let k=0;k<4;k++){const a=k*PI/4,nx=cos(a),nz=sin(a),rx=nz,rz=-nx,b=p.length/3;for(const[s,h]of[[0,0],[1,0],[0,1],[1,1]]){const d=(2*s-1)*w;p.push(X+rx*d,Y+(h?o:u),Z+rz*d);n.push(0,1,0);t.push(1,1,1);e.push(nx,nz,s,h);zz.push(k,k%2)}I.push(b,b+1,b+2,b+2,b+1,b+3)}
 if(FERN.kuppel.webgl){
  // Double index ring for two completely consecutive groups.
  // In addition, there is a pair of large triangles for the short
  // Netblende. The unused indices are outside the DrawRange.
  I.push(...I)
  const b=p.length/3
  for(const [s,h] of [[0,0],[2,0],[0,2]]){
   p.push(X,Y+u+h*(o-u),Z+(1-2*s)*w)
   n.push(0,1,0);t.push(1,1,1);e.push(1,0,s,h);zz.push(4,0)
  }
  I.push(b,b+1,b+2,b,b+1,b+2)
 }
 const g=new T.BufferGeometry();for(const[k,v,d]of[['position',p,3],['normal',n,3],['tint',t,3],['ebene',e,4],['zaehlung',zz,2]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(v),d));g.setIndex(I);g.computeBoundingSphere();if(fernO){fernO.geometry.dispose();fernO.geometry=g}else{fernO=new T.Mesh(g,m.fernbild);fernO.renderOrder=3;fernO.userData.surface='fern';insel.add(fernO)}FERN.fuss.value.set(X,Y,Z);baum.fern={breite:w,unten:u,oben:o,aufnahmeabstand:FERNAB,augenhoehe:AUGE,tiefe:FERN.tiefe.value,ansichten:anzahl,...(anzahl===8?{}:{spalten,zeilen:zeilenzahl,bildhoehe:ZELLE,...(FERN.blattwert.value?{blattwert:1}:{})}),krone:FERN.krone.value.toArray(),radius:FERN.radius.value.toArray(),dichte:FERN.dichte.value}}
let laubjetzt='ei0',fest3=null,fremdblatt=null
const txt=n=>round(n).toLocaleString('en-US')
const anfrage=new URLSearchParams(location.search),start=anfrage.get('vorlage')??window.STARTVORLAGE
let art=Object.hasOwn(VORLAGEN,start)?start:'riese',nummer=Number(anfrage.get('nr')),bearbeitet=false,gesperrt=false
if(!gueltigeNummer(nummer))nummer=0
const bekanntePhase=(id,v)=>v&&Object.hasOwn(VORLAGEN[id]?.phasen??{},v)?v:''
let phase=bekanntePhase(art,anfrage.get('phase'))
plan=vorlage(art,nummer,phase)
if([.024,.036,.048].includes(+anfrage.get('feinheit')))plan.feinheit=+anfrage.get('feinheit')
const wald=waldansicht(cv,()=>{letzt='';if(baum?.fern)tafel()})
function tafel(){
 const levels=canopies.current?.masse.levels.map(l=>l[0]/3)??baum.t
 const far=FERN.stetig.value?BILD1:WEG
 const rows=Array.from(levels).slice(0,5).map((count,i)=>{
   const a=i?GRENZEN[i-1]:0,b=i<4?GRENZEN[i]:far
   return `<tr data-l="${i}"><td>${NAME[i]}</td><td>${a.toLocaleString('en-US')}–${b.toLocaleString('en-US')} m</td><td>${txt(count)}</td></tr>`
 })
 $('#tafel tbody').innerHTML=rows.join('')+`<tr data-l="5"><td>Impostor</td><td>from ${far.toLocaleString('en-US')} m</td><td>8</td></tr>`
 $('#fazit').textContent='Distances include the blend to the next level.'
 wald.tabelle(canopies.current?.canopy)
 letzt=''
}
function melde(){zuletztGebaut=zustand();tafel();sage('')}
let D0=2
let D1=130
const reg=$('#weit')
function windweite(){
 const g=wald.aktiv?wald.gpu:null,b=g?.meta.wedelbreite
 if(!b||!(g.wind?.modus==='aufnahme'||g.wind?.modus==='simulation'))return 130
 // Expect a fixed standard lens so that the magnifier can be used
 // do not move when zooming. Reserve behind the last net.
 const f=$('#waldcanvas').height/(2*Math.tan(25*PI/180))
 const pixel=min(32,5/(.22*min(1.25,g.wind.werte.tempo/24)))
 return min(1000,max(130,Math.ceil(1.12*b*f/pixel/10)*10))
}
reg.oninput=()=>abstand(D0*(D1/D0)**(reg.value/1000))
const triangleCount=$('#triangle-count')
let lastTriangles
function showDistance(distance,level,impostor,triangles){
 // The submitted plant ranges can change even when displayed metres
 // stay the same, especially during the Hybrid shoot handoff.
 if(triangles!==lastTriangles){
   triangleCount.textContent=txt(triangles)
   lastTriangles=triangles
 }
 const value=distance<10?distance.toFixed(distance<1?2:1):round(distance)
 const key=[level,impostor,value].join('|')
 if(key===letzt)return
 letzt=key
 $('#m').textContent=value+' m'
 document.querySelectorAll('#tafel tr[data-l]').forEach(row=>{
   const index=Number(row.dataset.l)
   row.classList.toggle('jetzt',index===level||(impostor&&index===5))
 })
}
let letzt='',letzteZeit=0;const nurdrei=new Map()
function ordne(){r?.setSize(cv.clientWidth,cv.clientHeight,false);kam.aspect=cv.clientWidth/max(1,cv.clientHeight);kam.updateProjectionMatrix()}
addEventListener('resize',ordne)
let rioPause=false
addEventListener('message',e=>{if(e.source===parent&&e.data?.rio==='pause')rioPause=!!e.data.value})
function lauf(z){requestAnimationFrame(lauf);if(!steht||rioPause)return;const dt=min(.05,(z-letzteZeit)/1000);letzteZeit=z;if(!pruef.halt)U.t.value+=dt
 flight.tick(dt,Y)
 fliege(dt)
 const objektiv=fahre(dt)
 // Build the second dome only at the first comparison.
 if(baum?.aufnahme&&!wald.aktiv&&gesperrt)return
 if(baum?.aufnahme&&!wald.aktiv){
   baum.aufnahme();baum.aufnahme=null
   FERN.kuppel.wasser(wasserspiegel(plan,M,baum.fern.oben))
 }
 const d3=kam.position.distanceTo(st.target)
 D1=max(windweite(),(canopies.current?.canopy.bands[4][1]??0)+20)
 // Keep an eye on the simulation until the user zooms back.
 st.maxDistance=max(D1+10,min(1050,d3))
 st.maxPolarAngle=Math.acos(max(-1,min(1,(.35*min(1,M)-(st.target.y-Y))/d3)));if(!flight.active)st.update();const d=weg();FERN.kuppel.abstand.value=d;reg.value=1000*log(max(D0,min(D1,d))/D0)/log(D1/D0)
 // Reserve the fine depth resolution for the lower edge of the leaf.
 // Outside the plant, the close limit can grow at a distance.
 if(baum?.fern&&(wald.aktiv||FERN.kuppel.grenzeLaub.value>-1e5)){
  const frei=d-1.6*max(baum.fern.breite,baum.fern.oben)
  kam.near=max(.053*min(1,M),min(1.25,frei*.063))
 }
 const grad=round(himmel().h*180/PI)
 if(+neigung.value!==grad)neigung.value=grad
 if($('#winkel').textContent!==grad+'°')$('#winkel').textContent=grad+'°'
 const f=blick[gross].f,ff=lupe&&d3>15*FernSkala?luft||grad>6?sichtfeld(d3):2*Math.atan((FERN.stetig.value?.601*baum.fern.oben:8.4)/d3)*180/PI:f;if(objektiv)kam.fov=objektiv;else kam.fov+=(ff-kam.fov)*.18;if(pruef.fov)kam.fov=pruef.fov;kam.updateProjectionMatrix();kam.updateMatrixWorld()
 if(baum&&wald.aktiv){
  const festwert=pruef.bild?5:pruef.l??fest
  const stand=wald.bild(kam,X,Y,Z,U.t.value,festwert,pruef.w??0,d>7&&!!pruef.mass,netzan)
  if(stand){
   canopies.frame(stand)
   showDistance(d,stand.stufe,stand.fernanteil>0,stand.dreiecke)
   window.bilder=(window.bilder??0)+1
   return
  }
 }
 U.walker.value.set(kam.position.x,Y,kam.position.z);U.brush.value.copy(U.walker.value);for(const q of[m,mF,mM,mR,mZ,mH])if(q)q.bladeEye.value.copy(kam.position)
 // Only two numbers per tree: which level, and how far it has already slipped. The rest is done by the graphics card.
 let l=0;while(l<4&&d>=GRENZEN[l])l++;let w=l<4?sm(VON[l],GRENZEN[l],d):0;if(fest!=null){l=min(4,fest);w=0}if(pruef.l!=null){l=pruef.l;w=pruef.w}W.value=w;pruef.pf.visible=d>7&&(pruef.mass??!FERN.stetig.value);let k=0
 // The forward distance of the telescopic panel has the same scale as
 // their mixing range. Thus the two additional triangles belong
 // Even with small perennials, only to the last grid level.
 const nurbild=fest===5||pruef.bild;U.forestRange.value=nurbild?0:fest!=null||pruef.l!=null?900:WEIT;const netzda=!nurbild&&(fest!=null||pruef.l!=null||d<(FERN.stetig.value?BILD1:WEG+8)),bildda=nurbild||fest==null&&pruef.l==null&&d>BILD0-FernSkala;if(baum)for(const t of baum.teile)t.o.visible=t.l===l&&netzda;if(fernO)fernO.visible=!!bildda
 if(baum&&bildda){
  const k=FERN.kuppel.stelle(kam,FERN.fuss.value,d,2*d3*Math.tan(kam.fov*PI/360)/cv.height,FERN.stetig.value,netzda)
  fernO.material=k===0?m.fernbild:k===1?m.kuppel:m.aufstieg||m.fernbild
  fernO.geometry.setDrawRange(0,24)
 }else FERN.kuppel.dosierung.value=0
 if(baum&&bildda&&FERN.stetig.value&&fernO.material===m.kuppel){
  if(netzda)fernO.geometry.setDrawRange(0,6)
 }else if(baum&&bildda&&FERN.stetig.value){
  const n=baum.fern.ansichten,rund=(atan2(kam.position.z-Z,kam.position.x-X)*n/(2*PI)+n)%n,j=floor(rund)
  FERN.umriss.stelle(j)
  FERN.durchblick.stelle(rund)
  FERN.faeden.stelle(rund,2*d3*Math.tan(kam.fov*PI/360)/cv.height,r.backend.isWebGPUBackend)
  FERN.saeulen.stelle(rund,d,kam.position.y-Y)
  FERN.paar.value.set(j,(j+1)%n,sm(.10,.90,rund-j),baum.fern.breite)
  // Only submit the active board when showing. The two neighboring views
  // are in the same colour atlas. For this five places are available in the branch budget.
  fernO.geometry.setDrawRange(netzda?(j%4)*6:0,netzda?6:24)
 }
 if(baum&&bildda&&FERN.kuppel.webgl){
  const neigung=FERN.kuppel.dosierung.value,g=fernO.geometry
  if(neigung>0&&neigung<1){
   const neu=FERN.stetig.value,einzeln=neu&&netzda
   const beginn=einzeln?48:6*(neu?FERN.paar.value.x%4:(FERN.kuppel.rand.value.z+1)%4)
   const unten=einzeln?3:neu?6:18,gesamt=einzeln?6:24
   if(g.groups[0]?.start!==beginn||g.groups[0]?.count!==unten){
    g.clearGroups()
    g.addGroup(beginn,unten,0)
    g.addGroup(beginn+unten,gesamt-unten,1)
   }
   g.setDrawRange(beginn,gesamt)
   fernO.material=glBlende??=[m.fernbild,m.kuppel]
  }
 }
 if(baum)k=(netzda?baum.t[l]:0)+(bildda&&fernO?fernO.geometry.drawRange.count/3:0);const im=nurbild?1:fest!=null||pruef.l!=null?0:sm(BILD0,BILD1,d);FERN.schattenAus.value=0;if(im>=1)l=5
 // The last deciduous stage with all shoots is sufficient for the scattered light.
 // The sun sees the same leaves regardless of the position of the
 // Your wind movement continues with the current time.
 // The remaining surfaces continue to cast their own near shadow.
 const t=U.t.value
 const wind=U.wind.value
 // Shadows and illuminated surfaces always use the same wind intensity.
 // Even in the fifth stage, leaves move until the mixture
 // with the dormant telephoto is advanced far enough.
 const an=!!(baum&&FERN.stetig.value),fern=an&&l>=4&&d>=54*FernSkala
 if(an)U.wind.value=wind*(1-sm(32*FernSkala,54*FernSkala,d))
 if(pruef.schatten!==0||pruef.eins){
  // In the single copy, the light window remains on the tree.
  // neither shadows nor the grid of the sun map with the eye.
  // Keep the dormant shadow at the end of the wind.
  // After that, the telephoto only needs the visible panel.
  if(!fern||!baum.licht||baum.licht.distanceToSquared(U.sun.value)>.000001){
   const fix=an&&netzda&&l<4
   if(!an)U.t.value=wind0-=.00002
   if(fern)U.wind.value=0
   if(an){
    baum.licht=fern?U.sun.value.clone():null
    if(!baum.sonnenort)baum.sonnenort={position:new T.Vector3(X,Y+baum.fern.oben*.384,Z)}
    for(const {o,l:i} of baum.teile)if(fern||fix&&o.userData.surface==='spray')o.visible=i===4
   }
   m.sunCache(r,insel,an?baum.sonnenort:kam,m,false)
   if(an)for(const {o,l:i} of baum.teile)o.visible=netzda&&l===i
   U.t.value=t
   if(fern)U.wind.value=wind*(1-sm(32*FernSkala,54*FernSkala,d))
  }
 }
 for(const o of baumG.children)if(!o.userData.draht){let q=nurdrei.get(o);if(netzan&&o.visible){if(!q){const g=new T.BufferGeometry();q=new T.Mesh(o.geometry,new T.MeshBasicMaterial({color:0xf4f1d8,wireframe:true,side:T.DoubleSide}));q.userData.draht=1;nurdrei.set(o,q)}if(q.parent!==sz)sz.add(q);q.visible=true}else if(q)q.visible=false}
 for(const[o,q]of nurdrei)if(!o.parent){sz.remove(q);nurdrei.delete(o)}
 r.render(sz,kam)
 U.wind.value=wind
 showDistance(d,l,false,k)
 window.bilder=(window.bilder??0)+1}
// ---------- Regler ----------
const zahl=(v,s)=>(v??1).toLocaleString('en-US',{maximumFractionDigits:s<.01?3:s<.1?2:1}),leer=riese();let verlauf=[],pause
const zustand=()=>JSON.stringify({plan,art,nummer,bearbeitet,phase})
function merk(){verlauf.push(zustand());if(verlauf.length>40)verlauf.shift();$('#zurueck').disabled=false}
const saatzahl=()=>1+floor(random()*2147483000)
function wuerfle(n,auch){plan[n].saat=saatzahl();if(auch){const B=schalter(plan,n);for(const[k,[,a,b,s]]of Object.entries(B.regler??{})){if(leer[n][k]==null)continue;const u=leer[n][k]??1,q=(random()+random()+random())/3*2-1,v=u+(q<0?u-a:b-u)*q*(q<0?1:1)*.95;plan[n][k]=+(round(v/s)*s).toFixed(2)}for(const[k,w]of Object.entries(B.wahl??{}))if(leer[n][k]!=null)plan[n][k]=Object.keys(w.werte)[floor(random()*Object.keys(w.werte).length)]}}
function anzeige(){
 const v=VORLAGEN[art]
 $('#vorlage').value=art;$('#botanik').textContent=v?.botanik??''
 $('#merkmal').textContent=v?.phasen?.[phase]?.merkmal??v?.merkmal??''
 const w=$('#phase')
 w.parentElement.hidden=!v?.phasen
 if(v?.phasen){
  w.replaceChildren(new Option(v.hauptphase??'Mature',''))
  for(const [k,d] of Object.entries(v.phasen))w.append(new Option(d.name,k))
  w.value=phase
 }
 $('#nr').value=nummer
 $('#standart').textContent=bearbeitet?'Custom shape':nummer?'Variant '+nummer:'Base model'
 $('#standard').hidden=!bearbeitet&&!nummer
 for(const k of ['#nr','#varlesen','#geschwister','#standard'])$(k).disabled=!v
 $('#budget').max=plan.stufen?.[0]??60000
 $('#budget').min=min(20000,plan.stufen?.[0]??20000)
 $('#budget').step=plan.stufen?1:1000
 $('#budget').disabled=$('#budget').min===$('#budget').max
 $('#budget').closest('label').hidden=$('#budget').disabled
 $('#feinheit').closest('label').hidden=!!plan.stamm.trieb&&plan.stamm.trieb!=='holz'
 $('#mass').setAttribute('aria-pressed',String(pruef.mass??!stetig(plan)))
 $('#vorlage').classList.toggle('lang',(v?.name.length??0)>20)
 document.title=(v?.name??'Custom design')+' · Plant editor'
}
function sperre(wert){
 gesperrt=wert;rioBlock(wert)
 const a=$('aside');a.inert=wert;a.classList.toggle('rechnet',wert)
 $('#fortschritt').classList.toggle('an',wert)
 $('#fahrt').disabled=wert;flugknopf.disabled=wert;neigung.disabled=wert
 if(wert){fahrtEnde();$('#fortschritt').removeAttribute('value')}
 else if($('#stand').textContent&&!$('#stand').classList.contains('fehler'))sage($('#stand').textContent)
 a.setAttribute('aria-busy',String(wert))
}
function geaendert(){bearbeitet=true;anzeige()}
function regler(){anzeige();const h=$('#bausteine');h.innerHTML='';for(const n of Object.keys(BAUSTEINE)){const B=schalter(plan,n);if(!Object.keys(B.wahl??{}).length&&!Object.keys(B.regler??{}).length)continue;const d=document.createElement('details');d.dataset.n=n;d.open=offen.has(n);d.ontoggle=()=>d.open?offen.add(n):offen.delete(n);
  d.innerHTML=`<summary><span>${B.name}</span><button type="button" title="Randomize this component and keep the others">Randomize</button></summary><div class="feld"></div>`;d.querySelector('button').onclick=e=>{e.preventDefault();merk();plan[n].saat=saatzahl();geaendert();wachse()};const f=d.querySelector('.feld')
  for(const[k,w]of Object.entries(B.wahl??{})){const l=document.createElement('label');l.className='wahl';l.innerHTML=`<span>${w.name}</span><select>${Object.entries(w.werte).map(([a,b])=>`<option value="${a}"${wert(plan,n,k)===a?' selected':''}>${b}</option>`).join('')}</select>`;l.querySelector('select').onchange=e=>{merk();plan[n][k]=e.target.value;bearbeitet=true;regler();wachse()};f.append(l)}
  for(const[k,[t,a,b,s]]of Object.entries(B.regler??{})){const l=document.createElement('label');l.innerHTML=`<span>${t}</span><input type="range" min="${a}" max="${b}" step="${s}" value="${wert(plan,n,k)}"><output>${zahl(wert(plan,n,k),s)}</output>`;const i=l.querySelector('input');let vor;i.onpointerdown=i.onkeydown=()=>vor??=zustand();i.oninput=()=>{l.querySelector('output').textContent=zahl(+i.value,s)};i.onchange=()=>{if(vor){verlauf.push(vor);$('#zurueck').disabled=false;vor=null}plan[n][k]=+i.value;geaendert();if(['mantel','stuetzen','zahl','scheide','bauch'].includes(k))regler();clearTimeout(pause);wachse()};f.append(l)}
  h.append(d)}$('#feinheit').value=plan.feinheit;$('#budget').value=plan.dreiecke;$('#budgetwert').textContent=txt(plan.dreiecke)}
const offen=new Set()
$('#ganzneu').onclick=()=>{
 merk();art='';nummer=0;phase='';bearbeitet=true;plan={...riese(),feinheit:plan.feinheit}
 // Free wood shape without inappropriate shaft or wedel parameters.
 plan.stamm.haltung='stabil';plan.stamm.rinde='grau'
 plan.lianen.wuchs='haftend';plan.bewuchs.sicht='bleibend';plan.bewuchs.nische='stamm'
 for(const n in BAUSTEINE)wuerfle(n,true)
 plan.lianen.menge=min(.47,plan.lianen.menge)
 plan.bewuchs.farne=min(1,plan.bewuchs.farne)
 regler();wachse()
}
function nimm(id,nr=0,groesse=''){
 if(!Object.hasOwn(VORLAGEN,id)||!gueltigeNummer(nr))return sage('Enter a whole number from 0 to '+MAX_NR.toLocaleString('en-US')+'.',true)
 const p=vorlage(id,nr,groesse)
 merk();art=id;nummer=nr;phase=groesse;bearbeitet=false;plan=p
 regler();return wachse()
}
$('#phase').onchange=e=>nimm(art,nummer,e.target.value)
$('#geschwister').onclick=()=>nimm(art,nummer<MAX_NR?nummer+1:1,phase)
$('#standard').onclick=()=>nimm(art,0,phase)
$('#varlesen').onclick=()=>nimm(art,$('#nr').valueAsNumber,phase)
$('#nr').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#varlesen').click()}}
$('#vorlage').innerHTML='<option disabled hidden value="">Custom design</option>'+auswahl();$('#vorlage').value=art;$('#vorlage').onchange=e=>nimm(e.target.value)
$('#zurueck').onclick=()=>{const v=verlauf.pop();if(v){({plan,art,nummer,bearbeitet,phase}=JSON.parse(v));regler();wachse()}$('#zurueck').disabled=!verlauf.length}
$('#feinheit').onchange=e=>{merk();plan.feinheit=+e.target.value;wachse()}
$('#budget').oninput=e=>$('#budgetwert').textContent=txt(+e.target.value);$('#budget').onchange=e=>{merk();plan.dreiecke=+e.target.value;geaendert();wachse()}
$('#kopieren').onclick=async()=>{const t=JSON.stringify({...toEnglish(plan),canopy:canopies.snapshot()});$('#planfeld').value=t;$('#planfeld').select();try{await navigator.clipboard.writeText(t);sage('Blueprint copied')}catch{sage('Blueprint selected. Copy the text from the field.')}}
// ---------- Tree as file ---------
async function lesebild(z){const w=8*ZELLE,h=ZELLE,d=await r.readRenderTargetPixelsAsync(z,0,0,w,h),a=new Uint8Array(d.buffer,d.byteOffset,d.byteLength),q=new Uint8Array(4*w*h),zeile=a.length>=4*w*h?a.length/h|0:4*w,um=!r.backend.isWebGPUBackend;for(let y=0;y<h;y++)q.set(a.subarray((um?h-1-y:y)*zeile,(um?h-1-y:y)*zeile+4*w),y*4*w);return png(q,w,h)}
async function datei(){
 const model=canopies.current
 if(model){
   const {blatt,vor}=await blattbilder(model.blatt)
   const wind=wald.gpu?.wind,settings=canopies.snapshot()
   return schreibe({netze:model.netze,canopySource:model.source,rig:$('#windhaut').checked?wind?.rig:undefined,
     form:new Uint8Array(fest3),bilder:{vorschau:vor,blattbild:blatt},name:VORLAGEN[art]?.name??'Tree',
     angaben:{canopy:settings,wind:wind?.speichern()??undefined,vorlage:art,variante:nummer,phase,bearbeitet,bauplan:model.plan,
       abstaende:settings.bands.slice(0,4).map(b=>b[1]),gleiten:settings.bands.map(b=>b[0]),dreiecke:[...model.masse.levels.map(l=>l[0]/3),2],wald:canopyFormat(settings.bands),
       fernbild:{ab:settings.bands[4][1],mischung:settings.bands[4],kuppel:{quelle:'Mesh 4',ringe:RINGE,ansichten:144}},
       formbild:{massstab:M,groesse:[112,128,112],hoehe:[-.3,6.6],halbeBreite:'1.5+2.65*exp(-max(y,0)/0.75)',streckung:streckung(model.plan)}}})
 }
 const netze=baum.teile.map(({o,l})=>{const A=o.geometry.attributes.position.data.array.slice();for(let i=0;i<A.length;i+=BREIT){A[i]-=X;A[i+1]-=Y;A[i+2]-=Z}return{m:o.userData.surface,l,A,I:o.geometry.index.array}})
 const {blatt,vor}=await blattbilder(globalThis.LAUBTEX.image)
 return schreibe({netze,rig:$('#windhaut').checked?wald.gpu?.wind?.rig:undefined,form:new Uint8Array(fest3),bilder:{vorschau:vor,blattbild:blatt,fern_farbe:await lesebild(zielF),fern_richtung:await lesebild(zielN)},name:VORLAGEN[art]?.name??'Tree',angaben:{wind:wald.gpu?.wind?.speichern()??undefined,vorlage:art,variante:nummer,...(phase?{phase}:{}),bearbeitet,bauplan:plan,abstaende:GRENZEN,gleiten:VON,dreiecke:[...baum.t,8],wald:waldformat,fernbild:{...baum.fern,kuppel:{quelle:'Mesh 4',ringe:RINGE,zellgroesse:FERN.kuppel.pixel,ansichten:FERN.kuppel.anzahl},ab:stetig(plan)?BILD1:WEG,...(stetig(plan)?{mischung:[BILD0,BILD1],winkelfolge:'Adjacent views'}:{})},formbild:{...(M!==1?{massstab:M}:{}),groesse:[112,128,112],hoehe:[-.3,6.6],halbeBreite:'1.5+2.65*exp(-max(y,0)/0.75)',streckung:streckung(plan)}}})}
const kennung=()=>{let h=0;for(const c of JSON.stringify(plan))h=h*31+c.charCodeAt(0)|0;return(h>>>0).toString(36).slice(0,5)}
$('#speichern').onclick=async e=>{const b=e.target;if(!baum||gesperrt)return;b.disabled=true;sperre(true);sage('Saving model…');try{const d=await datei(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d],{type:'model/gltf-binary'}));a.download=`Plant-${(VORLAGEN[art]?.name??'custom').replace(/[^a-zA-Z0-9]+/g,'-')}${phase?'-juvenile':''}-${nummer}-${kennung()}.glb`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);sage('Model saved')}catch(x){console.error(x);sage('Unable to save file. '+x.message,true)}b.disabled=false;sperre(false)}
async function oeffne(roh,eintrag=true){const t0=performance.now(),D=await lies(roh)
 if(eintrag)merk();const n=riese(),q=D.angaben.bauplan;for(const k in n)if(typeof n[k]==='object')Object.assign(n[k],q[k]);else n[k]=q[k]??n[k];if(Array.isArray(q.stufen))n.stufen=q.stufen.slice()
 art=Object.hasOwn(VORLAGEN,D.angaben.vorlage)?D.angaben.vorlage:''
 phase=bekanntePhase(art,D.angaben.phase)
 nummer=gueltigeNummer(D.angaben.variante)?D.angaben.variante:0;bearbeitet=D.angaben.bearbeitet??!art
 $('#vorlage').value=art;plan=n;regler();const bb=D.canopySource?.blatt??D.bild('blattbild');fremdblatt=bb?await createImageBitmap(new Blob([bb],{type:'image/png'}),{premultiplyAlpha:'none'}):null;holz=null;aktivesHolz=await holzmaterial(plan)
 const h=D.angaben.fernbild?.bildhoehe??320
 if(![320,384,448,512].includes(h))throw Error('Unknown impostor resolution')
 const fern=stetig(plan)?await Promise.all(['fern_farbe','fern_richtung'].map(k=>fernwerte(D.bild(k),8*h,h,!r.backend.isWebGPUBackend))):null
 if(fern){
  const n=D.angaben.fernbild?.ansichten??8
  if(![8,16,32].includes(n))throw Error('Unknown impostor layout')
  fern.anzahl=n;fern.hoehe=h;fern.blattwert=D.angaben.fernbild?.blattwert===1?1:0
 }
 await zeige(D.canopySource?.netze??D.netze,D.form,plan,D.angaben.formbild?.streckung??1,fern?.every(Boolean)?fern:null,D.angaben.wind,D.angaben.canopy);baum.zeit=(performance.now()-t0)/1000;baum.zahl=null;melde()}
$('#oeffnen').onclick=()=>$('#dateifeld').click();$('#dateifeld').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||gesperrt)return;sperre(true);sage('Opening model…');try{await oeffne(await f.arrayBuffer())}catch(x){console.error(x);sage('Unable to open the file. '+x.message,true)}finally{sperre(false)}}
function ausPlan(q){
 if(!q||typeof q!=='object'||!Object.keys(BAUSTEINE).some(n=>q[n]))throw Error('Missing components.')
 const p=riese()
 for(const [n,b] of Object.entries(BAUSTEINE)){
  const teil=q[n]??{}
  if(typeof teil!=='object'||Array.isArray(teil))throw Error('Invalid component '+b.name)
  for(const [k,v] of Object.entries(teil)){
   if(k==='saat'){
    if(!Number.isSafeInteger(v)||v< -2147483648||v>2147483648)throw Error('Check seed for '+b.name+'.')
   }else if(Object.hasOwn(b.regler??{},k)){
    const [,a,z,s]=b.regler[k]
    if(!Number.isFinite(v)||v<a||v>z||s===1&&!Number.isInteger(v))throw Error('Check value for '+b.name+' / '+fieldLabel(k)+'.')
   }else if(!Object.hasOwn(b.wahl?.[k]?.werte??{},v))throw Error('Invalid selection for '+b.name+' / '+fieldLabel(k))
   p[n][k]=v
  }
 }
 if(q.feinheit!=null){
  if(![.024,.036,.048].includes(q.feinheit))throw Error('Unknown precision.')
  p.feinheit=q.feinheit
 }
 if(q.stufen!=null){
  if(!Array.isArray(q.stufen)||q.stufen.length!==5||q.stufen.some((w,i,s)=>!Number.isSafeInteger(w)||w<=0||i>0&&s[i-1]<=w))throw Error('Five decreasing LOD budgets are required.')
  p.stufen=q.stufen.slice()
 }
 if(q.dreiecke!=null){
  if(!Number.isInteger(q.dreiecke)||q.dreiecke<(p.stufen?1:1000)||q.dreiecke>min(60000,p.stufen?.[0]??60000))throw Error('Check triangle budget.')
  p.dreiecke=q.dreiecke
 }
 return p
}
$('#laden').onclick=()=>{
 try{
  const spec=JSON.parse($('#planfeld').value)
  const p=ausPlan(fromEnglish(spec))
  incomingCanopy=spec.canopy?restoredCanopy(spec.canopy):null
  merk()
  const passt=(id,n,g)=>{
   if(!Object.hasOwn(VORLAGEN,id))return false
   const x=vorlage(id,n,g);x.feinheit=p.feinheit
   return JSON.stringify(p)===JSON.stringify(x)
  }
  if(!passt(art,nummer,phase)){
   art='';nummer=0;phase=''
   suche:for(const [id,v] of Object.entries(VORLAGEN)){
    for(const g of ['',...Object.keys(v.phasen??{})])if(passt(id,0,g)){
     art=id;phase=g;break suche
    }
   }
  }
  bearbeitet=!art;plan=p;regler();wachse()
 }catch(e){sage('Could not load blueprint. '+e.message,true)}
}
document.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>stelle(x.dataset.b))
const schalt=(id,f)=>{const b=$(id);b.onclick=()=>b.setAttribute('aria-pressed',f())}
schalt('#mass',()=>pruef.mass=!(pruef.mass??(!wald.aktiv&&!stetig(plan))))
schalt('#dreh',()=>st.autoRotate=!st.autoRotate);schalt('#netz',()=>netzan=!netzan);schalt('#lupe',()=>lupe=!lupe);$('#stufe').onchange=e=>fest=e.target.value===''?null:+e.target.value
const bild=u=>new Promise((j,n)=>{const i=new Image;i.onload=()=>j(i);i.onerror=n;i.src=u}),b64=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0))
let mM
async function los(){sperre(true);const nav=navigator.gpu?await navigator.gpu.requestAdapter().catch(()=>null):null
 regler();initTerrain();const bl=await bild(window.BILD)
 globalThis.LAUBBILD=(p,c)=>druckeLaub(p,c,plan,bl,fremdblatt)
 let bp=-1e9;for(let i=2;i<18;i++)for(let j=2;j<18;j++){const x=i*25+12.5,z=j*25+12.5,s=min(sample(path,x,z),9)+min(sample(shore,x,z),25)*.5+min(sample(creek,x,z),9)-Math.abs(hill(x,z)-3);if(s>bp){bp=s;X=x;Z=z}}Y=hill(X,Z);ground.fill(Y)
 r=await createRenderer(cv,{antialias:true,forceWebGL:!nav||/gl/.test(location.hash)});{const dv=r.backend.device;if(dv&&r.backend.isWebGPUBackend){const um=()=>{if(window.__um)return;window.__um=1;location.hash='gl';location.reload()};if(!/nofall/.test(location.hash)){dv.addEventListener('uncapturederror',e=>{console.error(e.error.message);um()});dv.lost.then(i=>i.reason!=='destroyed'&&um())}}}
 wald.start(r.backend.isWebGPUBackend)

 r.setPixelRatio(min(devicePixelRatio,1.5));r.setClearColor(0xb9cdd0,1);useAlignedPlantNormals(r.backend.isWebGPUBackend===true);prepareIrradiance();ordne();trees.length=0
 sage('Preparing preview…');await new Promise(q=>setTimeout(q,30))
 form3d=new T.Data3DTexture(new Uint8Array(112*128*112*4).fill(127),112,128,112);form3d.format=T.RGBAFormat;form3d.minFilter=form3d.magFilter=T.LinearFilter;form3d.wrapS=form3d.wrapT=form3d.wrapR=T.ClampToEdgeWrapping;form3d.needsUpdate=true
 const F=formF={masse:uniform(1),streck:uniform(1),holen:c=>texture3D(form3d,c).level(0),fuss:uniform(new T.Vector3(X,Y,Z)),an:uniform(1)}
 await FERN.kuppel.initialisiere(r,anfrage.get("bc")!=="0")
 globalThis.FORM=null;globalThis.MORPH=null;m=await makeMaterials(false);globalThis.MORPH=W;mM=await makeMaterials(false);globalThis.FORM=F;mF=await makeMaterials(false);globalThis.FORM=globalThis.MORPH=null
 m.log=m.light=mF.bole;m.bark=mM.bark;m.spray=mM.spray;m.lamina=mM.lamina;m.shareIdenticalShadows=()=>true
 const uhr=560;U.rain.value=0;U.humidity.value=.637;U.mist.value=0;U.day.value=1;U.wind.value=1;solarVector(uhr,U.sun.value);U.keyHeight.value=keyHeight(uhr);U.reflection.value=0;U.t.value=10;U.forestRange.value=WEIT
 {const l=new Geometry(),feld=(x0,z0,n,s)=>{const b=l.f.length;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*s,z=z0+j*s,g=.065*sin(x*5.77+z*13.7)+.031*sin(z*1.12+x*.02);l.v([x,Y,z],[0,0,.8*(.92+g)],0,0,0)}for(let j=0;j<n;j++)for(let i=0;i<n;i++)l.grid(b+j*(n+1)+i,n+1)}
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)i||j?feld(X-25+i*50,Z-25+j*50,5,10):feld(X-25,Z-25,50,1);const o=l.mesh(m.ground,'surface');o.geometry.setAttribute('bed',new T.BufferAttribute(new Float32Array(l.p.length),3));o.userData.surface='ground';insel.add(o)}
 wasserspiegel=teich(sz,U,X,Y,Z)
 const sky=new T.Mesh(new T.SphereGeometry(805,36,22),m.sky);sky.position.set(X,0,Z);sky.renderOrder=10;sky.frustumCulled=false;sz.add(sky)
 const pf=new T.Mesh(new T.CylinderGeometry(.17,.17,1.73,20),new T.MeshBasicMaterial({color:0xc2512a}));pf.position.set(X+1.9,Y+.865,Z+2.5);sz.add(pf);pruef.pf=pf
 await bereit(2)
 kam.position.set(X+10,Y+2,Z+7);stelle('ganz');steht=true
 if(window.STARTBILD&&art===window.STARTVORLAGE&&!nummer&&!phase&&!anfrage.has('feinheit')){
  sperre(true);sage('Opening base model…')
  try{await oeffne(b64(window.STARTBILD),false)}
  catch(e){console.warn('Could not open the initial model. Generating it now.',e);await wachse()}
  finally{sperre(false)}
 }else await wachse()
 window.STARTBILD='';window.fertig=true
 if(baum&&anfrage.has('kuppel'))kuppelStart(max(0,min(90,+anfrage.get('kuppel')||0)),anfrage.get('kuppel')==='flug')
}
window.pruef={canopies,wald,kuppelStart,hang,himmel,weg,sperrstellen,get phase(){return phase},get nummer(){return nummer},get art(){return art},get gesperrt(){return gesperrt},shader:o=>r.debug.getShaderAsync(sz,kam,o),nimm,VORLAGEN,lauf,datei,oeffne,FERN,U,m:()=>m,st,kam,ort:()=>[X,Y,Z],get plan(){return plan},set plan(p){plan=p;regler()},wachse,stelle,abstand,W,dreh:w=>{const q=bodenweg();kam.position.x=X+cos(w)*q;kam.position.z=Z+sin(w)*q},get baum(){return baum},r:()=>r,alle:async()=>{const o={};for(const t of baum.teile){const k=t.o.material.name;if(o[k]!=null)continue;const c=await r.debug.getShaderAsync(sz,kam,t.o);o[k]=(c.fragmentShader.match(/uniform[^;]*sampler\w*/g)||[]).length+(c.fragmentShader.includes('sampler3D')?' with 3D':'')}return o}}
requestAnimationFrame(lauf);los().catch(e=>{sperre(false);console.error('ERROR '+e.stack);sage('The 3D view could not start. Open the workshop in a current version of Chrome or Edge.',true);window.fertig=true})

