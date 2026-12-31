// Optional standard glTF rig. All five mesh nodes share the same skin.
// The short loop is also available for the slim WebGPU player.
import {windbindung} from './wind-mesh.mjs'
import {packeNetze} from '../renderer/model.js'
import {leseWind,abspielen} from './wind.mjs'

export function glbWind(J,netze,rig,datei,lege,zu){
 const {nodes,meshes,accessors:acc}=J,start=nodes.length
 const joints=rig.joints,n=joints.length
 const {mesh,masse}=packeNetze(netze.map(a=>({...a,n:a.A.length/29})))
 const codes=windbindung(rig,masse,mesh)
 const inverse=new Float32Array(16*n),ids=[]
 const fl=(array,type,count,attrs={})=>acc.push({bufferView:lege(array),componentType:5126,type,count,...attrs})-1
 const organe=['Base','Trunk','Branch','Shaft','Frond','Twig']
 for(let k=0;k<n;k++){
   const [parent,x,y,z,,typ,nr]=joints[k],p=joints[parent]
   if(parent>k||k&&parent===k||!p)throw Error('Invalid joint hierarchy')
   ids.push(nodes.push({name:k?organe[typ]+'_'+nr+'_'+k:'WindRoot',translation:[x-p[1],y-p[2],z-p[3]]})-1)
   if(k)(nodes[start+parent].children??=[]).push(start+k)
   inverse.set([1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1],16*k)
 }
 J.scenes[0].nodes.push(start)
 J.skins=[{name:'Wind_'+rig.id,skeleton:start,joints:ids,inverseBindMatrices:fl(inverse,'MAT4',n)}]
 let off=0
 for(let l=0;l<meshes.length;l++){
  nodes[l].skin=0
  for(const p of meshes[l].primitives){
    const count=acc[p.attributes.POSITION].count,idx=new Uint16Array(count*4),w=new Uint8Array(count*4)
    for(let i=0;i<count;i++){
     const code=codes[2*off++],a=code&4095,b=(code>>>12)&4095,t=code>>>24
     const j=4*i
     if(!t||a===b||t===255){idx[j]=t===255?b:a;w[j]=255}
     else{idx[j]=a;idx[j+1]=b;w[j]=255-t;w[j+1]=t}
    }
    p.attributes.JOINTS_0=zu(idx,5123,'VEC4',count,false)
    p.attributes.WEIGHTS_0=zu(w,5121,'VEC4',count,true)
  }
 }
 if(!datei)return
 const c=leseWind(rig,datei),count=c.w.hz*c.w.dauer+1
 const times=Float32Array.from({length:count},(_,i)=>i/c.w.hz)
 const input=fl(times,'SCALAR',count,{min:[0],max:[c.w.dauer]})
 const samples=Array.from(times,(_,i)=>abspielen(c,i/c.w.hz,new Float32Array(n*3)))
 const animation={name:'Wind_'+c.w.tempo+'ms_'+c.w.dauer+'s',samplers:[],channels:[]}
 for(let k=1;k<n;k++)if(joints[k][5]){
   const q=new Float32Array(count*4)
   for(let j=0;j<count;j++){
    const a=samples[j],x=a[3*k],y=a[3*k+1],z=a[3*k+2],ang=Math.hypot(x,y,z),s=ang?Math.sin(.5*ang)/ang:.5
    q.set([s*x,s*y,s*z,Math.cos(.5*ang)],4*j)
   }
   const i=animation.samplers.push({input,output:fl(q,'VEC4',count),interpolation:'LINEAR'})-1
   animation.channels.push({sampler:i,target:{node:start+k,path:'rotation'}})
 }
 J.animations=[animation]
}

