// Starts the core (kernel.wasm) in the browser like in node, without a real file system.
// kernel(module,["e","t","part","0","1"],{e:text}) returns a function that outputs output files by name.
// Files only in memory to keep the core unchanged
export async function kern(modul,args,ein){const D=new Map(Object.entries(ein).map(([k,v])=>[k,{b:v,n:v.length}])),F=[null,null,null,{ordner:1}],E=new TextEncoder,arg=['kern',...args].map(a=>E.encode(a+'\0'));let I,mel='';const v=()=>new DataView(I.exports.memory.buffer),u=()=>new Uint8Array(I.exports.memory.buffer)
 const w={args_sizes_get:(a,b)=>{v().setUint32(a,arg.length,true);v().setUint32(b,arg.reduce((s,x)=>s+x.length,0),true);return 0},args_get:(a,b)=>{for(const x of arg){v().setUint32(a,b,true);u().set(x,b);a+=4;b+=x.length}return 0},
  fd_prestat_get:(f,p)=>{if(f!==3)return 8;v().setUint32(p,0,true);v().setUint32(p+4,1,true);return 0},fd_prestat_dir_name:(f,p)=>{u()[p]=47;return 0},
  fd_fdstat_get:(f,p)=>{u().fill(0,p,p+24);u()[p]=f===3?3:f<3?2:4;v().setBigUint64(p+8,~0n,true);v().setBigUint64(p+16,~0n,true);return 0},fd_fdstat_set_flags:()=>0,
  path_open:(d,df,p,l,of,r1,r2,fl,aus)=>{const n=new TextDecoder().decode(u().slice(p,p+l));let f=D.get(n);if(!f){if(!(of&1))return 44;f={b:new Uint8Array(1<<16),n:0};D.set(n,f)}if(of&8)f.n=0;F.push({f,o:0});v().setUint32(aus,F.length-1,true);return 0},
  fd_read:(d,p,n,aus)=>{const q=F[d];let s=0;for(let i=0;i<n;i++){const a=v().getUint32(p+8*i,true),l=v().getUint32(p+8*i+4,true),m=Math.min(l,q.f.n-q.o);u().set(q.f.b.subarray(q.o,q.o+m),a);q.o+=m;s+=m;if(m<l)break}v().setUint32(aus,s,true);return 0},
  fd_write:(d,p,n,aus)=>{let s=0;for(let i=0;i<n;i++){const a=v().getUint32(p+8*i,true),l=v().getUint32(p+8*i+4,true),x=u().subarray(a,a+l);if(d<3)mel+=new TextDecoder().decode(x.slice());else{const q=F[d],e=q.o+l;if(e>q.f.b.length){const b=new Uint8Array(Math.max(e,q.f.b.length*2));b.set(q.f.b.subarray(0,q.f.n));q.f.b=b}q.f.b.set(x,q.o);q.o=e;q.f.n=Math.max(q.f.n,e)}s+=l}v().setUint32(aus,s,true);return 0},
  fd_seek:(d,o,w,aus)=>{const q=F[d];if(!q?.f)return 29;q.o=Number(o)+(w===1?q.o:w===2?q.f.n:0);v().setBigUint64(aus,BigInt(q.o),true);return 0},fd_close:d=>{F[d]=null;return 0},proc_exit:c=>{throw{ende:c}}}
 I=await WebAssembly.instantiate(modul,{wasi_snapshot_preview1:w});try{I.exports._start()}catch(e){if(e?.ende!==0&&e?.ende!==undefined||e?.ende===undefined)throw new Error('Compute kernel: '+(e.ende??e.message)+' '+mel)}
 if(globalThis.kernprotokoll)globalThis.kernprotokoll(mel)
 return n=>{const f=D.get(n);return f?f.b.slice(0,f.n).buffer:null}}
