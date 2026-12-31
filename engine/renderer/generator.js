// Public browser API. The same workers, start sequences, textures
// and nets like when generating in the workshop, without operating elements.
import {windskelett} from '../generator/wind.mjs'
import {werkzeuge} from '../generator/production.mjs'
import {vorlage,VORLAGEN} from '../generator/templates.mjs'
import {druckeLaub,blattbilder} from '../generator/atlas.mjs'
import {schreibe} from '../generator/glb.mjs'
import {massstab,sichtweiten} from '../generator/scale.mjs'
import {streckung} from '../generator/pack.mjs'
import {pflanzendaten} from './single.js'
import {waldformat} from './format.js'
import {ringe} from './impostor.js'
import {helfer,kern,blatt} from 'waldtexturen:generator'

export async function erzeuge(id,nr=0,{phase='',fortschritt=()=>{},bauplan}={}){
 const vor=vorlage(id,nr,phase)
 const p=bauplan?structuredClone(bauplan):vor
 const pool=werkzeuge(helfer,kern)
 try{
   const {netze,holz,saat,zahl}=await pool.berechne(p,null,fortschritt)
   const m=pflanzendaten(netze,p,id)
   const art=p.stamm.rinde
   if(art&&art!=='klassisch')m.rinde=await pool.auftrag({was:'rinde',art,saat:p.stamm.saat,n:1024})
   m.blatt=document.createElement('canvas')
   m.blatt.width=m.blatt.height=1536
   const i=new Image()
   i.src='data:image/png;base64,'+blatt
   await i.decode()
   druckeLaub(m.blatt.getContext('2d'),768,p,i)
   fortschritt(100,'Ready')
   return {...m,rig:windskelett(p),netze,form:holz.form,saat,zahl,nr,phase,bearbeitet:!!bauplan}
 }finally{pool.beenden()}
}

// Do not double the routinely generated atlas on the GPU in GLB.
// The workshop also complements the previous views when opening.
export async function alsGLB({id,nr,phase,bearbeitet,netze,form,plan,blatt,masse,windclip,rig,mitSkelett=false}){
 const bilder=await blattbilder(blatt),d=sichtweiten(plan)
 return schreibe({netze,rig:mitSkelett?(rig??windskelett(plan)):undefined,form:new Uint8Array(form),bilder:{vorschau:bilder.vor,blattbild:bilder.blatt},name:VORLAGEN[id].name,
   angaben:{wind:windclip,vorlage:id,variante:nr,phase,bearbeitet,bauplan:plan,abstaende:d.grenzen,gleiten:d.von,
     dreiecke:[...masse.levels.map(l=>l[0]/3),2],wald:waldformat,
     fernbild:{ab:d.bild[1],mischung:d.bild,kuppel:{quelle:'Netz 4',ringe,ansichten:144}},
     formbild:{massstab:massstab(plan),groesse:[112,128,112],hoehe:[-.3,6.6],halbeBreite:'1.5+2.65*exp(-max(y,0)/0.75)',streckung:streckung(plan)}}})
}

