const assetFile = id => ({"kapok":"kapok","wuergfeige":"strangler-fig","mahagoni":"mahogany","paranuss":"brazil-nut","bretter":"buttress-tree","capirona":"capirona","kautschuk":"rubber-tree","gumbolimbo":"gumbo-limbo","jequitiba":"jequitiba","jatoba":"jatoba","buriti":"buriti","socratea":"stilt-palm","huasai":"huasai","cetico":"cetico","acai":"acai","kakao":"cacao","inga":"ice-cream-bean","ameisenbaum":"ant-tree","bambuspalme":"bamboo-palm","wildbanane":"wild-banana","monstera":"monstera","rostrata":"hanging-heliconia","helikonie":"heliconia","blattpfeffer":"mexican-pepperleaf","anthurie":"anthurium","schwertfarn":"sword-fern","einblatt":"peace-lily","mangrovenfarn":"mangrove-fern","taro":"taro","rosettenfarn":"rosette-fern","bahiagras":"bahiagrass","victoria":"amazon-water-lily","boden":"ground"})[id] + ".js"
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = process.env.RIO_WORKSHOP_DIR || join(root, 'dist')
const models = JSON.parse(readFileSync(join(root, 'runtime/models.json'), 'utf8'))
const ids = models.map(model => model.id)
assert.equal(ids.length, 32, 'Check initial collection')
assert.equal(new Set(ids).size, ids.length, 'Duplicate model ID')
const files = ['Workshop.html', 'START.txt', 'LICENSES.txt', 'Modules/Plant.html', 'Modules/Scene.js']
const data = [...ids, 'boden'].map(id => 'Data/' + assetFile(id))
const actual = readdirSync(out, { recursive: true })
  .filter(f => statSync(join(out, f)).isFile())
  .map(f => f.replaceAll('\\', '/')).sort()
assert.deepEqual(actual, [...files, ...data].sort(), 'Check workshop files')
for (const file of actual) assert.ok(statSync(join(out, file)).size > 0, file)
for (const file of data) {
  const src = readFileSync(join(root, 'runtime', file))
  assert.ok(src.equals(readFileSync(join(out, file))), 'Data mismatch in ' + file)
}
const html = readFileSync(join(out, 'Workshop.html'), 'utf8')
for (const file of files.filter(f => f.startsWith('Modules/'))) assert.ok(html.includes(file), file)
for (const id of ids) assert.ok(html.includes(JSON.stringify(id)), id)
const notices = readFileSync(join(out, 'LICENSES.txt'), 'utf8')
for (const name of readdirSync(join(root, 'engine/scene/engine/licenses'))) {
  assert.ok(notices.includes(name), name)
}
console.log('Workshop verified · ' + actual.length + ' files · ' + ids.length + ' models and ground')
