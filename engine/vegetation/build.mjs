import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
import {texturen} from '../renderer/textures.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
for(const [entry,name] of [['index','Vegetation'],['culling','Culling']]){
 await build({entryPoints:[resolve(root,'vegetation',entry+'.js')],outfile:resolve(root,name+'.mjs'),
  bundle:true,format:'esm',target:'es2022',minify:true,loader:{'.wgsl':'text'},
  plugins:[texturen(resolve(process.env.SPIEL??resolve(root,'scene')))]})
}
