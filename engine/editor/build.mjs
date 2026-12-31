import {texturen} from '../renderer/textures.mjs'
// Builds the workshop as an HTML file. Call: npm run build
// Set SPIEL to override the bundled scene source directory.
import {build} from 'esbuild';import sharp from 'sharp';import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'fs';import {resolve,dirname,basename,join} from 'path';import {fileURLToPath} from 'url'
import {haken} from './hooks.mjs'
const hier=dirname(fileURLToPath(import.meta.url)),wurzel=resolve(hier,'..'),SPIEL=resolve(process.env.SPIEL??join(wurzel,'scene'))
if(!existsSync(join(SPIEL,'games/anderswelt/src/light.js')))throw Error('Game sources not found at '+SPIEL)
const EX=JSON.parse(readFileSync(join(SPIEL,'engine/package.json'),'utf8')).exports
// What pictures the tree materials really need; anything but a tiny replacement image
const gut={'bark_brown_02.jpg':[1024,82],'bark_brown_02_nor_gl.jpg':[1024,84],'tree_bark_03_diff.jpg':[1024,82],'tree_bark_03_nor_gl.jpg':[1024,84],'moss_wood_diff.jpg':[512,80],'mossy_rock_diff.jpg':[512,78],'mud_forest_diff.jpg':[512,78],'forest_ground_04.jpg':[512,78],'forest_leaves_03.jpg':[1024,76],'forest_leaves_03_nor_gl.jpg':[512,80],'rocky_trail_diff.jpg':[256,76],'rocky_trail_nor_gl.jpg':[256,80]}
const bilder={name:'bilder',setup(b){
 b.onResolve({filter:/^@scene\//},a=>({path:join(SPIEL,a.path.slice(7))}))
 b.onResolve({filter:/^@forest\/engine/},a=>{const k='.'+a.path.slice(14);let v=EX[k];if(!v)for(const[m,z]of Object.entries(EX))if(m.includes('*')){const[x,y]=m.split('*');if(k.startsWith(x)&&k.endsWith(y))v=z.replace('*',k.slice(x.length,k.length-y.length))}if(typeof v==='object')v=v.browser??v.default??Object.values(v)[0];return{path:join(SPIEL,'engine',v??k)}})
 b.onResolve({filter:/scans\/.*\.webp$/},a=>existsSync(resolve(dirname(a.importer),a.path))?null:{path:a.path,namespace:'fehlt'});b.onLoad({filter:/.*/,namespace:'fehlt'},()=>({contents:'export default ""'}))
 b.onLoad({filter:/\.(jpg|png|webp)$/},async a=>{const[s,q]=gut[basename(a.path)]??[32,70],png=/png|webp$/.test(a.path),i=sharp(a.path).resize({width:s,kernel:'lanczos3'});return{contents:await(png?i.ensureAlpha().png():i.removeAlpha().jpeg({quality:q})).toBuffer(),loader:'dataurl'}})
 b.onLoad({filter:/\.(wav|mp3|gz)$/},()=>({contents:'export default ""',loader:'js'}))
 b.onResolve({filter:/\?(worker|raw|url|inline)/},a=>({path:a.path,namespace:'leer'}));b.onLoad({filter:/.*/,namespace:'leer'},()=>({contents:'export default class{constructor(){throw Error("Worker unavailable")}}'}))}}
const opt=o=>({bundle:true,format:'iife',minify:true,logLevel:'warning',logLimit:0,metafile:true,absWorkingDir:hier,define:{'import.meta.env':'{}','process.env.NODE_ENV':'"production"'},nodePaths:[join(wurzel,'node_modules')],loader:{'.wgsl':'text','.css':'empty'},target:'es2022',...o})
const A=await build(opt({entryPoints:['app.src.js'],write:false,plugins:[texturen(SPIEL),haken,bilder]}))
const H=await build(opt({entryPoints:['worker.js'],write:false}))
if(process.env.META)writeFileSync(process.env.META,JSON.stringify(A.metafile))
const s=x=>x.replace(/<\/script/g,'<\\/script'),b64=f=>readFileSync(join(hier,f)).toString('base64'),j=x=>s(JSON.stringify(x))
const start=process.env.STARTVORLAGE||'kapok',datei=process.env.STARTDATEI
const startdaten=datei?readFileSync(resolve(datei)).toString('base64'):''
const ziel=process.env.ZIELDATEI?resolve(process.env.ZIELDATEI):join(wurzel,'PlantEditor.html')
const d=`window.STARTVORLAGE=${j(start)};window.STARTBILD="${startdaten}";window.HELFER=${j(H.outputFiles[0].text)};window.KERN="${b64('kernel.wasm')}";window.BILD="data:image/png;base64,${b64('oval-leaves.png')}";`
const h=readFileSync(join(hier,'index.html'),'utf8').replace('/*DATEN*/',()=>d).replace('/*JS*/',()=>s(A.outputFiles[0].text));mkdirSync(dirname(ziel),{recursive:true});writeFileSync(ziel,h);console.log(basename(ziel),(h.length/1e6).toFixed(1),'MB, game sources from',SPIEL)
