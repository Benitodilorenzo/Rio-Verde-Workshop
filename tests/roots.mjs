const assetFile = id => ({"kapok":"kapok","wuergfeige":"strangler-fig","mahagoni":"mahogany","paranuss":"brazil-nut","bretter":"buttress-tree","capirona":"capirona","kautschuk":"rubber-tree","gumbolimbo":"gumbo-limbo","jequitiba":"jequitiba","jatoba":"jatoba","buriti":"buriti","socratea":"stilt-palm","huasai":"huasai","cetico":"cetico","acai":"acai","kakao":"cacao","inga":"ice-cream-bean","ameisenbaum":"ant-tree","bambuspalme":"bamboo-palm","wildbanane":"wild-banana","monstera":"monstera","rostrata":"hanging-heliconia","helikonie":"heliconia","blattpfeffer":"mexican-pepperleaf","anthurie":"anthurium","schwertfarn":"sword-fern","einblatt":"peace-lily","mangrovenfarn":"mangrove-fern","taro":"taro","rosettenfarn":"rosette-fern","bahiagras":"bahiagrass","victoria":"amazon-water-lily","boden":"ground"})[id] + ".js"
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { VORLAGEN, vorlage } from '../engine/generator/templates.mjs'
import { geruest } from '../engine/generator/blueprint.mjs'
import { packeNetze } from '../engine/renderer/model.js'

const basis = name => readFileSync(new URL('../runtime/' + name, import.meta.url), 'utf8')
const modelle = JSON.parse(basis('models.json'))
const rollen = new Map([['Stützwurzel',1],['Wurzelgabel',1],['Wurzelstachel',3],
  ['Wurzelfaser',2],['Rhizom',2],['Haftwurzel',2]])
let proben=0
// A closed petiole ends in one vertex instead of an open ring. Following
// organs can therefore move in the vertex buffer, and the budget allocator
// can refine a root ring. Match the actual root endpoints, including their
// material and organ codes, against the stock model at every detail level.
function checkPalmRoots(f,netze,mesh,a,start,wo){
  const index=new Uint32Array(start.buffer,start.byteOffset+60*a.count)
  const key=(data,i)=>data.subarray(60*i,60*i+12).toString('hex')+'/'+data[60*i+15]+'/'+data[60*i+19]
  const data=Buffer.from(mesh.buffer,mesh.byteOffset,mesh.byteLength)
  for(const [l,[count,first]] of a.levels.entries()){
    const stock=new Set()
    for(const i of index.subarray(first,first+count)){
      if(start[60*i+15]===1&&start[60*i+19])stock.add(key(start,i))
    }
    const offset=netze.filter(t=>t.l<l||t.l===l&&t.m==='bole').reduce((s,t)=>s+t.n,0)
    for(const q of f.jobs)if(rollen.has(q.art)){
      for(const i of [q.erster[l],q.letzter[l]-1]){
        assert.ok(stock.has(key(data,offset+i)),wo+' displaced '+q.art+' at LOD '+l)
      }
    }
  }
}
for (const id of Object.keys(VORLAGEN)) {
  const typ=vorlage(id).stamm.trieb
  if (!['rohr','staude'].includes(typ)) continue
  for (const nr of typ==='rohr'?[0,1,2]:[0]) {
    const p=vorlage(id,nr)
    const f=geruest(p).B.flaechen
    const netze=f.baue()
    const {mesh,masse}=packeNetze(netze)
    const wo=id+' / '+nr
    for (const q of f.jobs) {
      if(q.wurzel) assert.equal(rollen.get(q.art),1,wo)
      if(!rollen.has(q.art)) continue
      assert.equal(q.material,'bark',wo)
      for(let l=0;l<5;l++) {
        const n=netze.find(t=>t.l===l&&t.m==='bark')
        const start=netze.filter(t=>t.l<l||t.l===l&&t.m==='bole').reduce((s,t)=>s+t.n,0)
        assert.ok(q.letzter[l]>q.erster[l]&&q.letzter[l]<=n.n,wo)
        for(let i=q.erster[l];i<q.letzter[l];i++){
          const offset=(start+i)*60
          assert.equal(mesh[offset+15],1,wo)
          assert.equal(mesh[offset+19],rollen.get(q.art),wo+' '+q.art)
        }
      }
      if(q.wurzel) {
        let y=Infinity
        for(let i=0;i<=64;i++){
          let h=q.achse(i/64)[1]
          assert.ok(h<=y+.0001,wo+' Wurzel steigt')
          y=h
        }
        assert.ok(y<0,wo+' root ends above ground')
      }
    }
    for (const [l,[count]] of masse.levels.entries()) {
      if(p.stufen)assert.ok(count/3+(l===4?2:0)<=Math.round(p.stufen[l]*p.dreiecke/p.stufen[0]),wo+' Budget '+l)
    }
    const a=nr===0&&modelle.find(x=>x.id===id)
    if(a){
      const start=gunzipSync(Buffer.from(basis('Data/'+assetFile(id)).match(/"mesh":"([^"]+)"/)[1],'base64'))
      if(typ==='rohr')checkPalmRoots(f,netze,mesh,a,start,wo)
      else{
        assert.deepEqual(masse.levels,a.levels,wo)
        for(let i=0;i<masse.count;i++){
          const b=60*i
          assert.equal(start[b+15],mesh[b+15],wo)
          if(mesh[b+15]===1)assert.equal(start[b+19],mesh[b+19],wo+' Kennung')
        }
      }
    }
    proben++
  }
}
console.log(proben+' base models and variants verified')
