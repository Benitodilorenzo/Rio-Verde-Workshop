import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
import {texturen} from './textures.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const b64=name=>readFileSync(resolve(root,'editor',name)).toString('base64')
const worker=await build({entryPoints:[resolve(root,'editor/worker.js')],bundle:true,format:'iife',target:'es2022',minify:true,write:false})
const eingebettet={name:'einbettung',setup(b){
 b.onResolve({filter:/^waldtexturen:generator$/},()=>({path:'generator',namespace:'generator'}))
 b.onLoad({filter:/.*/,namespace:'generator'},()=>({contents:'export const helfer='+JSON.stringify(worker.outputFiles[0].text)+',kern="'+b64('kernel.wasm')+'",blatt="'+b64('oval-leaves.png')+'"'}))
}}
await build({entryPoints:[resolve(root,'renderer/module.js')],outfile:resolve(root,'ForestRenderer.mjs'),
 bundle:true,format:'esm',target:'es2022',minify:true,loader:{'.wgsl':'text'},
 plugins:[eingebettet,texturen(resolve(process.env.SPIEL??resolve(root,'scene')))]})

