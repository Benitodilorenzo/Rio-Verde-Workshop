// Common wind movement of forest and game. The poses and weights
// come from the generator, not from the solver's own replicas.
import {winddaten} from '../engine/renderer/wind.js'

export function feld(dateien,buf,B,q,entpacken) {
  const rigs=[], kraut=[]
  let modus=0,alt=0,bytes=0,clipBytes=0
  const label=['aus','wind','sturm']
  function setze(typ){
    if(typ==null)return label[modus]
    const v=typ===true||typ==='an'?1:typeof typ==='number'?typ:label.indexOf(typ)
    if(v!==0&&v!==1&&v!==2)throw new Error('Unknown wind mode')
    modus=v
    return label[modus]
  }
  window.rioWind=setze
  const liste=[]
  return {
    get aktiv(){return modus},
    get stats(){return {arten:liste.slice(),bytes,clipBytes,modus:label[modus]}},
    async binden(a,mesh){
      const eintrag=dateien[a.id]
      delete dateien[a.id]
      const records=typeof eintrag==='string'?JSON.parse(new TextDecoder().decode(await entpacken(eintrag))):eintrag
      const rig=records?.[0]?.rig
      if(records&&(!rig||records.length!==4))throw Error('Incomplete wind recording for '+a.id)
      if(rig){
        for(const clip of records)for(const text of [clip.daten,clip.front]){
          if(text)clipBytes+=text.length/4*3-(text.endsWith('==')?2:text.endsWith('=')?1:0)
        }
      }
      // Only the separate laboratory culler requires an additional
      // In the game, the movements there are not queried.
      const bindung=winddaten(rig,mesh,{...a,bo:false},buf,B,q,records)
      if(rig){
        rigs.push(bindung)
        liste.push(a.id)
        a.rioPalme=bindung.palme
      }else if(!a.schwimmt)kraut.push(bindung.buffer)
      bytes+=bindung.bytes
      return bindung
    },
    aktualisieren(zeit) {
      if(!modus&&!alt)return
      if(modus!==alt){
        const flag=Float32Array.of(modus)
        for(const buffer of kraut)q.writeBuffer(buffer,12,flag)
      }
      for(const r of rigs)r.bild(zeit,modus,modus,true)
      alt=modus
    }
  }
}