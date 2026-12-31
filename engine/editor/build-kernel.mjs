// Optional new construction of the WASM core. The delivered version was produced with Zig 0.17.1.
import {spawnSync} from 'node:child_process'
import {renameSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const version='0.17.1'
const quelle=fileURLToPath(new URL('../generator/kernel.cpp',import.meta.url))
const ziel=fileURLToPath(new URL('kernel.wasm',import.meta.url))
const tmp=ziel+'.'+process.pid+'.wasm'
const wege=process.env.ZIG?[[process.env.ZIG]]:[['zig'],['python','-m','ziglang'],['python3','-m','ziglang']]
const rufe=([cmd,...vor],...args)=>spawnSync(cmd,[...vor,...args],{encoding:'utf8',windowsHide:true})
const gefunden=[]
for(const weg of wege){
 const r=rufe(weg,'version')
 if(r.status!==0)continue
 const stand=r.stdout.trim()
 gefunden.push({weg,stand})
 if(stand===version)break
}
const compiler=gefunden.find(v=>v.stand===version)??gefunden[0]
if(!compiler){
 console.error('Zig unavailable. Set ZIG to the executable to rebuild the kernel. Tested with Zig '+version+'.')
 process.exit(1)
}
const {weg,stand}=compiler
if(stand!==version)console.warn('Zig '+stand+' may differ from Zig '+version+'.')
try{
 const r=rufe(weg,'c++','-target','wasm32-wasi','-O3','-msimd128','-mbulk-memory','-s','-fno-exceptions','-ffast-math','-std=c++17','-w',quelle,'-o',tmp)
 if(r.error)throw r.error
 if(r.status!==0)throw Error('Zig '+stand+' could not build the kernel ('+(r.signal??r.status)+').\n'+r.stderr)
 renameSync(tmp,ziel)
 console.log('kernel.wasm built with Zig '+stand)
}finally{
 rmSync(tmp,{force:true})
}

