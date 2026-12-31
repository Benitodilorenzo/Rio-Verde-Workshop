import {windwerte,windphysik,windAufnahme,abspielen,pose,verpackeWind,leseWind} from '../generator/wind.mjs'
import {kronenpunkte,windspur,abtasten} from './front.js'
import {bewegungsraum} from '../vegetation/bounds.js'
import {windbindung} from '../generator/wind-mesh.mjs'

// The workshop integrates time steps only in the simulation.
// two angular samples are read and the joint transformations are built up.
function spieler(rig,pal){
 let modus='original',werte=windwerte(),clip=null,sim=null,zeit=0,live=0,pause=false,schritt=0,alt=null
 const winkel=new Float32Array(3*rig.joints.length)
 const laden=(q)=>{clip=q;modus='aufnahme';zeit=0;pause=false;alt=null;return q}
 const api={
   rig,palette:pal,regen:false,get modus(){return modus},get werte(){return {...werte}},get clip(){return clip},
   get pausiert(){return pause},get zeit(){return zeit},
   simulation(w={}){
     werte=windwerte({...werte,...w})
     const neu=windphysik(rig,werte)
     if(modus==='simulation'){neu.x.set(sim.x);neu.v.set(sim.v)}
     else{zeit=live=schritt=0;alt=null}
     sim=neu;modus='simulation';pause=false
   },
   aufnehmen(w={}){werte=windwerte({...werte,...w});return laden(windAufnahme(rig,werte))},
   abspielen(){if(!clip)throw Error('Record wind first');werte=clip.w;modus='aufnahme';pause=false;alt=null;zeit=0},
   original(){modus='original';pause=false;zeit=0;alt=null},
   stille(){modus='stille';pause=false;zeit=0;alt=null},
   pause(an=true){pause=an;alt=null},
   suche(t){if(!Number.isFinite(t)||!clip)return;werte=clip.w;zeit=Math.max(0,Math.min(clip.w.dauer,t));modus='aufnahme';pause=true;alt=null},
   speichern(){return clip?verpackeWind(rig,clip):null},
   laden(datei){const c=leseWind(rig,datei);werte=c.w;return laden(c)},
   bild(t){
     let dt=pause||alt===null?0:Math.min(.2,Math.max(0,t-alt));alt=t
     if(modus==='simulation'){
       live+=dt
       while(schritt+sim.dt<=live+1e-8){sim.step(schritt);schritt+=sim.dt}
       zeit=schritt;pose(rig,sim.x,pal)
     }else if(modus==='aufnahme'){
       if(!pause)zeit=(zeit+dt)%clip.w.dauer
       pose(rig,abspielen(clip,zeit,winkel),pal)
     }else pose(rig,winkel.fill(0),pal)
   }
 }
 api.bild(0)
 return api
}
export function winddaten(rig,raw,a,buf,B,q,zwei){
 const leer=new Float32Array(64)
 if(!rig)return {buffer:buf(leer,B.STORAGE),skin:buf(new Uint32Array(2),B.STORAGE),bytes:264}
 const n=rig.joints.length,anz=zwei?2:1,skin=windbindung(rig,a,raw)
 if(a.bo&&zwei)a.huelle=bewegungsraum(a,raw,skin,rig)
 // Head data, two possible pallets, resting points. Only the pallets change.
 const head=56
 const daten=new Float32Array(head+(8*anz+4)*n)
 const paletten=Array.from({length:anz},(_,i)=>daten.subarray(head+i*n*8,head+(i+1)*n*8))
 const offset=head+8*anz*n
 rig.joints.forEach((v,i)=>{daten.set(v.slice(1,4),offset+i*4)})
 const buffer=buf(daten,B.STORAGE),gewichte=buf(skin,B.STORAGE)
 const solo=zwei?null:spieler(rig,paletten[0])
 const src=zwei?zwei.map(f=>{
   const clip=leseWind(rig,f)
   clip.front=f.front?new Float32Array(Uint8Array.from(atob(f.front),x=>x.charCodeAt(0)).buffer):windspur(rig,a.h,clip)
   return clip
 }):null
 const palme=rig.joints.some(t=>t[5]===4)
 const lese=kronenpunkte(rig,a.h,palme)
 let bisher=-8,letzteZeit=-1,letzterClip=null,letzterSatz=-1,nahZuvor=false
 const winkel=new Float32Array(n*3)
 function bild(time,an,nah=1,voll=true){
   const satz=!solo&&an===2&&src.length>=4?2:0
   const code=solo?{original:0,stille:-1,simulation:1,aufnahme:1}[solo.modus]:an?2:0
   if(code<=0&&code===bisher)return false
   const neu=bisher!==code
   if(solo){solo.bild(time);time=solo.zeit}
   if(!neu&&code>0&&letzterSatz===satz&&(!voll||nahZuvor)&&time===letzteZeit&&daten[3]===nah&&letzterClip===solo?.clip)return false
   letzterClip=solo?.clip;letzterSatz=satz;nahZuvor=voll
   bisher=code;letzteZeit=time
   daten[0]=code;daten[1]=n;daten[2]=time;daten[3]=nah
   if(code>0){
     const w=solo?solo.werte:src[satz].w,rad=w.richtung*Math.PI/180
     daten[4]=Math.cos(rad);daten[5]=Math.sin(rad)
     daten[6]=w.blatt*Math.min(1.55,Math.sqrt(w.tempo/12));daten[7]=w.boeen
     daten[8]=2*Math.PI*((time%w.dauer)/w.dauer)
     daten[9]=Math.round(w.dauer*(1.55+.035*w.tempo))
     daten[10]=Math.round(w.dauer*(3.46+.061*w.tempo))
     daten[11]=palme?1:0
     daten.set([a.h,w.tempo,a.rad,palme?1:0],12)
   }
   if(code===1)lese(paletten[0],daten,16)
   if(code===2)for(let k=0;k<2;k++){
     const c=src[satz+k]
     abtasten(c.front,time,daten,16+20*k)
     if(voll)pose(rig,abspielen(c,time,winkel),paletten[k])
   }
   q.writeBuffer(buffer,0,daten,0,code>0?(voll?offset:head):4)
   return true
 }
 return {buffer,poseDaten:zwei?daten:null,skin:gewichte,solo,bild,palme,bytes:daten.byteLength+skin.byteLength}
}

