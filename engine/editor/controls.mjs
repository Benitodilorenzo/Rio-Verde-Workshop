// Same seven sub-plans, different tools for branched
// Wood and rosette shafts. Dependent values are retained when changing.
import {BAUSTEINE} from '../generator/blueprint.mjs'
import {VORLAGEN} from '../generator/templates.mjs'
import {SPREITEN} from '../generator/herb-profiles.mjs'
import {WEDEL} from '../generator/frond-map.mjs'
export function gruppe(v){
 if(!Object.keys(v.plan).length)return 'Reference'
 if(v.gruppe)return v.gruppe
 if(!v.botanik)return 'Studies'
 return v.plan.stamm.trieb==='rohr'?'Palms':'Trees'
}
export function auswahl(){
 const gruppen=new Map()
 for(const [id,v] of Object.entries(VORLAGEN)){
  const g=gruppe(v)
  if(!gruppen.has(g))gruppen.set(g,[])
  gruppen.get(g).push([id,v.name])
 }
 return Array.from(gruppen,([k,v])=>'<optgroup label="'+k+'">'+v.sort((a,b)=>a[1].localeCompare(b[1],'en')).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</optgroup>').join('')
}
const schopf=['sporn','pinsel','kranz']
const innen=['bast','lohe','wurzelkork','faserhaut']
const palmrinden=['perlring','wurzelring','schuppen','kalkring','korb','halm','rauchring','feinnarbe']
const grund={zweiglinie:'original',haltung:'normal',rinde:'klassisch',wuchs:'frei',nische:'frei',sicht:'normal',stuetzen:0,buendel:0,mantel:0,hoehlung:0,luft:0,stacheln:0,schoten:0}
export const wert=(p,n,k)=>p[n][k]??grund[k]??1
export function schalter(p,n){
 const b=BAUSTEINE[n],s=p.stamm,w=p.wurzeln,palme=s.trieb==='rohr'
 if(s.trieb==='staude'){
  const name={wurzeln:'Root base',stamm:'Growth',knubbel:'Flowers and fruit',aeste:'Leaf arrangement',blaetter:'Leaf blade',lianen:'Tendrils and filaments',bewuchs:'Color variation'}[n]
  const frei={wurzeln:['zahl','weite','dicke','schwung'],stamm:['massstab','hoehe','dicke','biegung','spreizung','stauchung','zahl'],knubbel:['menge','groesse','stand'],aeste:['triebe','laenge','steil','dicke'],blaetter:['gross','groesse','breite','flach','farbe'],lianen:['menge','dicke'],bewuchs:['moos']}[n]
  const neu={zahl:n==='stamm'?'Shoot clusters':'Count',stauchung:'Shoot length',triebe:'Leaf count',groesse:n==='knubbel'?'Flower size':'Leaf length',moos:'Tonal variation',menge:'Count',breite:'Leaf width',flach:'Droop'}
  const profil=Object.values(VORLAGEN).find(v=>v.plan.stamm?.aufbau===s.aufbau&&v.plan.blaetter?.form===p.blaetter.form)
  const wahl={},regler={}
  if(n==='knubbel'&&p.knubbel.blume!=='keine')wahl.frucht={...b.wahl.frucht,name:'Color'}
  if(n==='stamm'&&s.aufbau==='scheide')wahl.stellung={name:'Leaf arrangement',werte:{zeile:'Two ranks',spirale:'Spiral'}}
  const typ=s.aufbau
  for(const k of frei){
   if(p[n][k]==null)continue
   if(n==='stamm'){
    if(k==='hoehe'&&['rosette','stiel'].includes(typ)||k==='stauchung'&&!['stock','kletter','scheide'].includes(typ))continue
    if(k==='biegung'&&!['stock','kletter','scheide','horst'].includes(typ)||k==='spreizung'&&!['stock','scheide','horst','polster'].includes(typ)||k==='dicke'&&typ==='polster')continue
   }
   if(n==='aeste'){
    if(k==='laenge'&&!['stock','kletter','scheide','rosette','stiel'].includes(typ))continue
    if(k==='steil'&&['teich','kelch','polster','hang','ranke'].includes(typ))continue
    if(k==='dicke'&&['polster','horst','hang','ranke'].includes(typ))continue
   }
   if(n==='lianen'&&k==='menge'&&typ!=='kletter')continue
   if(n==='blaetter'&&!['groesse'].includes(k)&&(['teich','kelch','polster','hang'].includes(typ)))continue
   if(n==='stamm'&&k==='zahl'&&!['scheide','stock','horst','polster'].includes(typ)||n==='knubbel'&&p.knubbel.blume==='keine')continue
   if(n==='lianen'&&!['kletter','hang','ranke'].includes(typ)||n==='wurzeln'&&['hang','polster'].includes(typ))continue
   const [label,a,z,schritt]=b.regler[k]
   const grenze=profil?.streuung?.[n]?.[k]
   const maxAnzahl=profil?.plan[n]?.[k]??p[n][k]
   const ab=k==='triebe'&&typ==='teich'?3:a
   const bis=k==='menge'&&n==='knubbel'||k==='triebe'||k==='zahl'&&n==='stamm'?Math.max(maxAnzahl,p[n][k],grenze?.[1]??0):z
   if(ab<bis)regler[k]=[neu[k]??label,ab,bis,k==='menge'&&n==='knubbel'?1:schritt]
  }
  return {name,wahl,regler}
 }
 const name=palme?({wurzeln:'Root crown',stamm:'Stems',knubbel:'Fruit and spines',aeste:'Petioles',blaetter:'Fronds',lianen:'Old leaf bases',bewuchs:'Patina'})[n]:b.name
 const titel=palme?({knubbel:{menge:'Fruit clusters',groesse:'Fruit size'},lianen:{menge:'Leaf bases',dicke:'Length',faeden:'Fibers'},aeste:{zahl:'Frond pairs'},blaetter:{groesse:'Leaflet size'},stamm:{stauchung:'Stem length'}}[n]??{}):{}
 const wahl={},regler={}
 for(const [k,q] of Object.entries(b.wahl??{})){
  if(['aufbau','stellung','blume'].includes(k))continue
  if(k==='trieb'||k==='frucht'&&!palme)continue
  if(palme&&['nische','wuchs','sicht','haltung'].includes(k))continue
  const gilt=x=>{
   if(k==='art')return schopf.includes(x)===palme
   if(k==='rinde')return !innen.includes(x)&&(palmrinden.includes(x)===palme||x==='klassisch'&&!palme)
   if(k==='form')return !Object.hasOwn(SPREITEN,x)&&Object.hasOwn(WEDEL,x)===palme
   if(k==='wuchs'&&n==='aeste')return x!=='wedel'
   return true
  }
  const werte=Object.fromEntries(Object.entries(q.werte).filter(([x])=>gilt(x)||x===p[n][k]))
  if(Object.keys(werte).length>1)wahl[k]={name:q.name,werte}
 }
 for(const [k,[t,a,z,schritt]] of Object.entries(b.regler??{})){
  if(['stand','triebe'].includes(k))continue
  if(!palme&&n==='stamm'&&['zahl','stauchung','spreizung','scheide','rot','bauch','bauchlage'].includes(k))continue
  if(palme){
   if(n==='stamm'&&(k==='straenge'||k==='spreizung'&&s.zahl<2||k==='rot'&&!s.scheide||k==='bauchlage'&&!s.bauch))continue
   if(n==='wurzeln'&&(['luft','mantel','hoehlung','stuetzen','buendel'].includes(k)||k==='geflecht'&&w.art!=='sporn'))continue
   if(n==='knubbel'&&(['schoten','loecher'].includes(k)||k==='stacheln'&&w.art!=='sporn'))continue
   if(n==='bewuchs'&&k!=='moos')continue
  }else{
   if(k==='hoehlung'&&!w.mantel||k==='buendel'&&!w.stuetzen)continue
   if(!p.stufen&&!s.haltung&&['luft','stacheln','schoten'].includes(k))continue
  }
  regler[k]=[titel[k]??t,a,z,schritt]
 }
 if(n==='blaetter'&&!palme&&s.haltung==='stabil'&&!['schild','radschild'].includes(p.blaetter.form))
  wahl.zweiglinie={name:'Twig shape',werte:{original:'Original',bogen:'Gentle arc'}}
 return {name,wahl,regler}
}
const liste=(v,e,m)=>v===1?'1 '+e:v+' '+m
export function beschreibung(z,p){
 if(!z)return ''
 if(p.stamm.trieb==='staude')return [liste(z.spreiten,'leaf','leaves'),liste(z.felder,'part','parts')].join(' · ')
 if(p.stamm.trieb==='rohr')return [liste(z.schaefte??p.stamm.zahl,'stem','stems'),liste(z.wedel??z.aeste,'frond','fronds'),liste(z.fruechte??0,'fruit cluster','fruit clusters')].join(' · ')
 return [liste(z.aeste,'branch','branches'),liste(z.bueschel,'leaf cluster','leaf clusters'),liste(z.lianen,'vine','vines'),...z.luft?[liste(z.luft,'aerial root','aerial roots')]:[]].join(' · ')
}
