import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {spawnSync} from 'node:child_process'
import {verbinden} from './integrate.mjs'
import {mitLabor} from '../forest/index.mjs'
import {mitWind} from '../wind/index.mjs'
import {VORLAGEN} from '../engine/generator/templates.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
const es=createRequire(import.meta.url)('../engine/node_modules/esbuild')
const args=process.argv.slice(2)
const target=path.resolve(args.find(x=>!x.startsWith('-'))||'dist')
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
const write=(k,val)=>{const file=path.join(target,k);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,val)}
function attach(dst,copy){
 fs.mkdirSync(dst,{recursive:true})
 for(const name of fs.readdirSync('runtime/Data')){
   const file=path.join(dst,name),src=path.resolve('runtime/Data',name)
   if(fs.existsSync(file)&&fs.statSync(file).ino===fs.statSync(src).ino)continue
   if(fs.existsSync(file)||copy)fs.copyFileSync(src,file)
   else try{fs.linkSync(src,file)}catch{fs.copyFileSync(src,file)}
 }
}
const assetFile = id => ({"kapok":"kapok","wuergfeige":"strangler-fig","mahagoni":"mahogany","paranuss":"brazil-nut","bretter":"buttress-tree","capirona":"capirona","kautschuk":"rubber-tree","gumbolimbo":"gumbo-limbo","jequitiba":"jequitiba","jatoba":"jatoba","buriti":"buriti","socratea":"stilt-palm","huasai":"huasai","cetico":"cetico","acai":"acai","kakao":"cacao","inga":"ice-cream-bean","ameisenbaum":"ant-tree","bambuspalme":"bamboo-palm","wildbanane":"wild-banana","monstera":"monstera","rostrata":"hanging-heliconia","helikonie":"heliconia","blattpfeffer":"mexican-pepperleaf","anthurie":"anthurium","schwertfarn":"sword-fern","einblatt":"peace-lily","mangrovenfarn":"mangrove-fern","taro":"taro","rosettenfarn":"rosette-fern","bahiagras":"bahiagrass","victoria":"amazon-water-lily","boden":"ground"})[id] + ".js"
const forms=JSON.parse(read('runtime/models.json'))
const list=forms.map(({id,h,trieb,aufbau})=>({id,file:assetFile(id),name:VORLAGEN[id].name,h,typ:trieb,form:aufbau}))
const frame=read('runtime/frame.html').split('/*RIO_APP*/')
if(frame.length!==2)throw Error('Runtime not recognized')
if(!args.includes('--ui')){
 const helper=es.buildSync({entryPoints:['build/visibility.js'],loader:{'.wgsl':'text'},format:'iife',globalName:'RioSicht',minify:true,bundle:true,target:'es2022',write:false}).outputFiles[0].text
 let game=read('runtime/scene.js')
 // A catalogue for generator and runtime.
 const zeile=game.match(/^  var Ae = \[\{ id: "kapok".*;$/m)[0]
 game=game.replace(zeile,()=> '  var Ae = '+JSON.stringify(forms)+';')
 game=mitWind(game)
 game=mitLabor(game)
 game=verbinden(game)
 const medien=JSON.parse(read('runtime/media.json'))
 let count=0
 game=game.replace(/PACKED_(\d+)_LEN_(\d+)/g,(m,i,n)=>{let asset=medien[i-1];if(asset?.length!==+n)throw Error('Invalid media data');count++;return asset})
 if(count!==medien.length)throw Error('Incomplete media')
 const engine='function RioStart(){\n'+helper+'\n'+game+'\n}'
 new Function(engine)
 write('Modules/Scene.js',engine)
 if(args.includes('--test')){
  attach(path.resolve('Test/Data'),false)
  for(const [name,lab] of [['Play',false],['Forest-Lab',true]]){
    fs.writeFileSync('Test/'+name+'.html',frame[0]+'window.RIO_LAB='+lab+';\n'+engine.replaceAll('</script','<\\/script')+'\nRioStart()'+frame[1])
  }
 }
 console.log('Shared renderer',engine.length)
}
if(!args.includes('--scene-only')){
 attach(path.join(target,'Data'),true)
 if(!args.includes('--ui')){
   let opts={...process.env,ZIELDATEI:path.join(target,'Modules','Plant.html'),STARTVORLAGE:'kapok',STARTDATEI:path.resolve('runtime/kapok.glb')}
   let p=spawnSync(process.execPath,['editor/build.mjs'],{cwd:'engine',env:opts,stdio:'inherit'})
   if(p.status!==0)throw Error('Editor build failed')
 }
 const doc=read('studio/index.html').replace('/*DATEN*/',()=>JSON.stringify({list,frame,templates:Object.fromEntries(Object.entries(VORLAGEN).map(([id,v])=>[id,v.name])),ground:assetFile("boden")}).replaceAll('</script','<\\/script')).replace('/*APP*/',()=>[read('studio/zip.js'),read('studio/app.js')].join('\n').replaceAll('</script','<\\/script'))
 write('Workshop.html',doc)
 write('START.txt',read('START.txt'))
 const hinweise='engine/scene/engine/licenses'
 write('LICENSES.txt',fs.readdirSync(hinweise).sort().map(f=>f+'\n\n'+read(path.join(hinweise,f))).join('\n\n'))
 console.log('Workshop built in '+target)
}
