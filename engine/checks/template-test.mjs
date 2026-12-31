import {ok,deepStrictEqual as gleich,throws} from 'node:assert'
import {VORLAGEN,vorlage,maengel,MAX_NR} from '../generator/templates.mjs'
import {BAUSTEINE} from '../generator/blueprint.mjs'
import {schalter} from '../editor/controls.mjs'
import {sichtweiten} from '../generator/scale.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
const json=JSON.stringify,urtext=json(VORLAGEN)
const atlas=JSON.parse(readFileSync(new URL('atlas-species.json',import.meta.url)))
const keys=Object.keys(BAUSTEINE)
gleich(keys.length,7)
gleich(maengel(),[])
gleich(Object.values(VORLAGEN).filter(v=>v.botanik).map(v=>v.botanik).sort(),atlas.map(v=>v.n).sort())
const n=+(process.argv[2]||1024)
ok(Number.isSafeInteger(n)&&n>=4)
const daten=[]
for(const [id,v] of Object.entries(VORLAGEN)){
 if(id==='riese')continue
 for(const phase of ['',...Object.keys(v.phasen??{})]){
  const standard=vorlage(id,0,phase),gesehen=new Set(),gestalt=new Set()
  for(const z of [-1,Math.PI,MAX_NR+1,null,NaN])throws(()=>vorlage(id,z,phase))
  const intervalle=sichtweiten(standard)
  for(let i=0;i<n;i++){
   const nr=i===n-1?MAX_NR:i,q=vorlage(id,nr,phase)
   gleich(json(q),json(vorlage(id,nr,phase)))
   const folge=keys.map(k=>q[k].saat)
   gleich(new Set(folge).size,keys.length)
   ok(folge.every(x=>Number.isSafeInteger(x)&&x>0&&x<=MAX_NR))
   ok(!gesehen.has(folge.join('/')))
   gesehen.add(folge.join('/'))
   gleich(sichtweiten(q),intervalle)
   ok(intervalle.bild[0]-intervalle.f>intervalle.grenzen[3])
   ok(intervalle.bild[1]>intervalle.bild[0])
   gleich(q.stufen,standard.stufen)
   for(const k of keys){
    for(const feld of Object.keys(BAUSTEINE[k].wahl??{}))gleich(q[k][feld],standard[k][feld])
    if(nr){
     ok(q[k].saat!==standard[k].saat)
     for(const [f,[a,b]] of Object.entries({...v.streuung?.[k],...v.phasen?.[phase]?.streuung?.[k]})){
      ok(q[k][f]>=a&&q[k][f]<=b,id+' '+phase+' '+k+'.'+f+' außerhalb des Korridors')
     }
    }
    if(i<3||nr===MAX_NR)for(const [f,[l,a,b]] of Object.entries(schalter(q,k).regler)){
     if(q[k][f]!=null)ok(q[k][f]>=a&&q[k][f]<=b,id+' '+phase+' '+k+'.'+f+' außerhalb der Einstellung')
    }
    delete q[k].saat
   }
   gestalt.add(json(q))
  }
  daten.push({id,phase,plaene:gesehen.size,parameter:gestalt.size})
  console.log(v.name,phase ? v.phasen[phase].name : '',gesehen.size,gestalt.size)
 }
}
gleich(json(VORLAGEN),urtext)
const d=join('results',process.env.AUSGABE||'checks')
mkdirSync(d,{recursive:true})
writeFileSync(join(d,'templates.json'),json(daten,null,2))
console.log(atlas.length,'species,',daten.length,'templates including growth stages and studies,',daten.length*n,'seed sequences')
