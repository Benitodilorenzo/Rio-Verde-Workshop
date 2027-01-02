import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {VORLAGEN, vorlage, maengel} from '../engine/generator/templates.mjs'
import {BAUSTEINE} from '../engine/generator/blueprint.mjs'
import {toEnglish, fromEnglish} from '../engine/editor/blueprints.js'
import {schalter, gruppe} from '../engine/editor/controls.mjs'

const terms = /[äöüÄÖÜß]|\b(?:Werkstatt|Stufe|Stamm|Wurzeln|Aufnahme|Farbe|Boden|Blatt|Art|Dreiecke|Schaft|Rinde|Pflanze|Spiel|Vorlage|Feinheit|Waldlabor|Stelzen|Farn|Anzahl|Knorrig|Aufbau|Dichte|Blick|Schwung|Furchen|Dicke|Knubbel|Spreite|Hoch|Heck|Wasser|Schwarz|Rinde|Ranken|wurzel|und|oder|der|das|wird|aus|mit|bei|unbekannt)\b/u
function check(value) { assert.doesNotMatch(value, terms, value) }
assert.deepEqual(maengel(), [])
let count = 0
for (const [id,v] of Object.entries(VORLAGEN)) {
  for (const phase of ['', ...Object.keys(v.phasen ?? {})]) {
    const m = phase ? v.phasen[phase] : v
    check(m.name)
    check(m.merkmal ?? '')
    check(gruppe(v))
    for (const nr of [0,1,25]) {
      const plan = vorlage(id,nr,phase)
      const json = JSON.stringify(toEnglish(plan))
      assert.equal(JSON.stringify(fromEnglish(JSON.parse(json))),JSON.stringify(plan))
      assert.equal(JSON.stringify(fromEnglish(plan)),JSON.stringify(plan))
      for(const key in BAUSTEINE) {
        const panel = schalter(plan,key)
        check(panel.name ?? '')
        for (const [label] of Object.values(panel.regler ?? {})) check(label)
        for (const {name,werte} of Object.values(panel.wahl ?? {})) {
          check(name)
          for (const label of Object.values(werte)) check(label)
        }
      }
      count++
    }
  }
}
for (const file of ['Workshop.html','Modules/Plant.html']) {
  const page = readFileSync(process.env.RIO_WORKSHOP_DIR ? process.env.RIO_WORKSHOP_DIR+'/'+file : new URL('../dist/'+file,import.meta.url),'utf8')
  assert.match(page, /<html lang="en"/)
  const markup = page.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g,'')
  for (const match of markup.matchAll(/>([^<>]+)<|(?:title|aria-label|alt)="([^"]+)"/g)) check(match[1]??match[2])
}
console.log(count+' blueprint round trips and English control labels verified')
