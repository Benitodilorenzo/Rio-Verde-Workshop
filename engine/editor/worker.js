// Helper: calculates in the background. Either a portion of the wood surface (WebAssembly) or construction plan and vegetation.
import {gestalt,kleid} from '../generator/blueprint.mjs'
import {ausfuehren} from '../generator/surfaces.mjs'
import {rindenbild} from '../generator/bark-profiles.mjs'
import {kern} from '../generator/kernel-runner.mjs'
import {stamm,gewaechs} from '../generator/pack.mjs'
import {finishNearWood} from '../generator/near-wood.mjs'
let modul=null
const T=new TextEncoder
self.onmessage=async({data:q})=>{try{let a,G,tr=[]
 if(q.was==='start'){modul=q.modul??await WebAssembly.compile(q.kern);a=1}
 else if(q.was==='rinde'){a=rindenbild(q.art,q.saat,q.n);tr=[a.farbe.buffer,a.relief.buffer]}
 else if(q.was==='gestalt'||q.was==='flaechen'){
  const m={}
  G=gestalt(q.plan,m)
  a={text:G.text,saat:m,flaechen:!!G.B.flaechen}
  if(q.was==='flaechen'||a.flaechen&&q.mitFlaechen){
   const b=ausfuehren(G)
   tr=[b.form,...b.netze.flatMap(n=>[n.A.buffer,n.I.buffer])]
   if(q.was==='flaechen')a=b
   else a.netz=b
  }
 }
 else if(q.was==='teil'){a=(await kern(modul,['e','t','teil',''+q.k,''+q.n],{e:T.encode(q.text)}))('t');tr=[a]}
 else if(q.was==='fertig'){const ein={e:T.encode(q.text)};q.teile.forEach((b,i)=>ein['t.t'+i]=new Uint8Array(b));const d=await kern(modul,['e','t','fertig',''+q.teile.length],ein);a={stufen:d('t.stufen'),form:d('t.form'),haut:d('t.haut')};tr=Object.values(a)}
 else if(q.was==='kleid'){
   const m={}
   G=gestalt(q.plan,{})
   const S=q.stufen?stamm(q.stufen,q.plan.bewuchs.moos,Math.max(1,q.plan.stamm.hoehe)):null
   const geometry=q.separate?null:S
   kleid(q.plan,G,new Float32Array(q.haut),m,geometry)
   const netze=[...(S??[]),...gewaechs(G.B,q.plan.dreiecke,geometry,S)]
   const zahl={luft:G.B.haengewurzeln?.length??0,lianen:G.B.zweig.teile.filter(t=>t.liane).length,
     bueschel:G.B.buescheln,aeste:G.F.S.filter(s=>s.ast).length}
   a={netze,saat:m,zahl,nearWood:finishNearWood(netze)}
   tr=netze.flatMap(n=>[n.A.buffer,n.I.buffer])
 }
 else if(q.was==='stamm'){a=stamm(q.stufen,q.moos,q.streck);tr=a.flatMap(n=>[n.A.buffer,n.I.buffer])}
 postMessage({nr:q.nr,a},tr)}catch(e){postMessage({nr:q.nr,fehler:String(e?.stack??e)})}}
