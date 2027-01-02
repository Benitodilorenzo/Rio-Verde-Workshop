// Orchestration for workshop and standalone browser module. Per call
// a separate worker pool, re-used in the workshop about all changes.
import {massstab} from './scale.mjs'
const {min,max,round}=Math
const b64=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0))
export const stetig=p=>p.stamm.haltung==='stabil'||massstab(p)!==1||!!p.stufen||p.bewuchs.sicht==='bleibend'||p.stamm.haltung==='frueh'

export function werkzeuge(helferText,kernBytes){
const kerne=max(2,min(10,(navigator.hardwareConcurrency||4)-1)),helfer=[],warten=new Map();let lfd=0
const frei=[],schlange=[];function gib(){while(frei.length&&schlange.length){const h=frei.pop(),q=schlange.shift();q.h=h;warten.set(q.nr,q);h.postMessage({...q.nach,nr:q.nr},q.tr??[])}}
// Only the actually needed helpers wake up. Browsers may do the same
// Run compiled module in multiple workers. For local pages in
// separate processes remain the original bytes as a relapse.
let adresse,modul,roh
function neuerHelfer(){
 const h=new Worker(adresse)
 function entferne(fehler){
  for(const [nr,q] of warten)if(q.h===h){warten.delete(nr);q.nein(fehler)}
  for(const liste of [frei,helfer]){const i=liste.indexOf(h);if(i>=0)liste.splice(i,1)}
  h.terminate();gib()
 }
 h.onmessage=({data:d})=>{
  const q=warten.get(d.nr)
  if(!q||h!==q.h)return
  if(q.start&&d.fehler){entferne(Error(d.fehler));return}
  warten.delete(d.nr);frei.push(h)
  if(d.fehler)q.nein(Error(d.fehler))
  else q.ja(d.a)
  gib()
 }
 h.onerror=e=>entferne(Error(e.message))
 return new Promise((ja,nein)=>{
  const nr=++lfd
  warten.set(nr,{ja,nein,h,start:true});helfer.push(h)
  try{h.postMessage({was:'start',modul,nr})}
  catch{h.postMessage({was:'start',kern:roh,nr})}
 })
}
async function bereit(n){
 if(!adresse){
  adresse=URL.createObjectURL(new Blob([helferText],{type:'text/javascript'}))
  roh=b64(kernBytes).buffer
  modul=await WebAssembly.compile(roh)
 }
 await Promise.all(Array.from({length:max(0,n-helfer.length)},neuerHelfer))
 gib()
}
const auftrag=(nach,tr)=>new Promise((ja,nein)=>{schlange.push({nr:++lfd,nach,ja,nein,tr});gib()})

 async function berechne(p,holz=null,meldung=()=>{},nachschlagen=null){
  meldung(4,'Calculating growth…');await bereit(2);const g=await auftrag({was:'gestalt',plan:p,mitFlaechen:true});let neu=false
  let S,K
  if(g.flaechen){
   meldung(43,'Generating stems and folding leaves…');
   K=g.netz;S=[];neu=true
   holz={form:K.form,text:g.text}
  }else{
  if(holz?.text!==g.text&&nachschlagen){
   const data=await nachschlagen(g.text,kernBytes)
   if(data){const [stufen,form,haut]=data.map(x=>b64(x).buffer);holz={text:g.text,stufen,form,haut};neu=true}
  }
  if(holz?.text!==g.text){neu=true;meldung(6,'Shaping wood…');await bereit(kerne);const n=kerne*2;let da=0;const teile=await Promise.all(Array.from({length:n},(_,k)=>auftrag({was:'teil',text:g.text,k,n}).then(b=>{meldung(6+round(++da/n*56),`Shaping wood… ${round(da/n*100)} %`);return b})))
   meldung(65,'Building detail levels…');holz={text:g.text,...await auftrag({was:'fertig',text:g.text,teile},teile)}}
  meldung(83,'Growing foliage and vines…')
  K=await auftrag({was:'kleid',plan:p,haut:holz.haut,stufen:holz.stufen,separate:!stetig(p)})
  S=[]
  }
  meldung(94)
  if(p.stufen){
   const gesamt=p.stufen.map((ziel,l)=>K.netze.filter(n=>n.l===l).reduce((a,t)=>a+t.t,0))
   // The template budget covers the underlying scaffold. Only the near
   // surface has a bounded extra allowance, charged at its net cost.
   if(K.nearWood)gesamt[0]-=K.nearWood.added-K.nearWood.saved
   if(gesamt.some((v,l)=>v+(l===4?2:0)>Math.round(p.stufen[l]*p.dreiecke/p.stufen[0])))throw Error('A detail level exceeds the triangle budget. Reduce the settings.')
  }

  return {holz,netze:[...S,...K.netze],zahl:K.zahl,saat:{...g.saat,...K.saat},neu}
 }
 function beenden(){
   for(const h of helfer)h.terminate()
   for(const q of [...warten.values(),...schlange])q.nein(new Error('Generation complete'))
   warten.clear();frei.length=0;helfer.length=0;schlange.length=0
   if(adresse)URL.revokeObjectURL(adresse)
   adresse=null
 }
 return {auftrag,bereit,berechne,beenden}
}

