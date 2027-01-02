// A 32-bit pair of two articulated numbers and linear weight for the
// Current position and the sliding target. The nets themselves remain identical.
export function windbindung(rig,masse,mesh){
 const J=rig.joints,n=masse.count,raw=new Float32Array(mesh.buffer,mesh.byteOffset,n*15)
 const idx=new Uint32Array(mesh.buffer,mesh.byteOffset+60*n)
 const skin=new Uint32Array(n*2),alle=[],holz=[],linien=new Map()
 const {min,max,abs,round}=Math
 const kind=i=>mesh[i*60+15]
 let schutz=Infinity
 for(let j=1;j<J.length;j++){
  const [a,x,y,z,r,art,nr]=J[j]
  if(!art)continue
  if(art===1||art===3)schutz=min(schutz,J[a][2]+(y-J[a][2])*.15)
  const [,u,v,w]=J[a],dx=x-u,dy=y-v,dz=z-w
  const seg={a,j,u,v,w,dx,dy,dz,nr,art,inv:1/max(.0000001,dx*dx+dy*dy+dz*dz)}
  alle.push(seg)
  if(art!==5&&art!==4)holz.push(seg)
  if(!linien.has(nr))linien.set(nr,[])
  linien.get(nr).push(seg)
 }
 let best,hit,mix
 function finde(x,y,z,parts){
  best=Infinity;hit=null;mix=0
  for(let k=0;k<parts.length;k++){
   const h=parts[k],u=x-h.u,v=y-h.v,w=z-h.w
   const t=min(1,max(0,(h.dx*u+h.dy*v+h.dz*w)*h.inv))
   const a=u-t*h.dx,b=v-t*h.dy,c=w-t*h.dz,d=a*a+b*b+c*c
   if(d<best){best=d;hit=h;mix=t}
  }
 }
 function gewicht(x,y,z,teile){
  if(y<=max(.03,schutz))return 0
  finde(x,y,z,teile)
  if(!hit)return 0
  return (hit.a|(hit.j<<12)|(round(mix*255)<<24))>>>0
 }
 const root=Int32Array.from({length:n},(_,i)=>i)
 function find(i){while(root[i]!==i){root[i]=root[root[i]];i=root[i]}return i}
 function merge(a,b){a=find(a);b=find(b);if(a!==b)root[max(a,b)]=min(a,b)}
 for(let i=0;i<idx.length;i+=3)if(kind(idx[i])!==0){merge(idx[i],idx[i+1]);merge(idx[i],idx[i+2])}
 const key=(x,y,z)=>((round(x*1000)*73856093)^(round(y*1000)*19349663)^(round(z*1000)*83492791))|0
 const extra=[],prev=new Int32Array(n).fill(-1)
 function kanten(count,first){
  const g=new Map(),scale=10/max(2,masse.h)
  const bin=(x,y,z)=>x+512*y+262144*z
  for(let k=0;k<count;k++){
   const i=idx[first+k],j=idx[first+(k%3===2?k-2:k+1)]
   if(kind(i)!==1)continue
   const a=15*i,b=15*j,dx=raw[b]-raw[a],dy=raw[b+1]-raw[a+1],dz=raw[b+2]-raw[a+2]
   const inv=1/(dx*dx+dy*dy+dz*dz)
   if(!Number.isFinite(inv))continue
   const e={i,j,a,dx,dy,dz,inv}
   const l=t=>Math.floor((min(raw[a+t],raw[b+t])-.0002)*scale)
   const h=t=>Math.floor((max(raw[a+t],raw[b+t])+.0002)*scale)
   for(let x=l(0);x<=h(0);x++)for(let y=l(1);y<=h(1);y++)for(let z=l(2);z<=h(2);z++){
    const slot=bin(x,y,z),list=g.get(slot)
    if(list)list.push(e);else g.set(slot,[e])
   }
  }
  return (X,Y,Z)=>{
    const aus=g.get(bin(Math.floor(X*scale),Math.floor(Y*scale),Math.floor(Z*scale)))
    if(!aus)return -1
    let best=4e-8,edge=null,mix
    for(const e of aus){
     const x=X-raw[e.a],y=Y-raw[e.a+1],z=Z-raw[e.a+2]
     const t=(x*e.dx+y*e.dy+z*e.dz)*e.inv
     if(t<0||t>1)continue
     const d=(x-e.dx*t)**2+(y-e.dy*t)**2+(z-e.dz*t)**2
     if(d<best){best=d;edge=e;mix=t}
    }
    if(!edge)return -1
    if(skin[edge.i*2]===skin[edge.j*2])return skin[edge.i*2]
    const slot=n+extra.length/2
    if(slot>=1048576||edge.i>=1048576||edge.j>=1048576)return -1
    extra.push(edge.i|(round(mix*4095)<<20),edge.j)
    return (slot*4096+4095)>>>0
  }
 }
 // Along the details, keep the inner points of the same
 // The anchor is therefore once in the highest
 // Determine resolution and pass over the preserved corners.
 const anker=new Map()
 const hasFronds=alle.some(t=>t.art===4)
 // A botanical shoot has several disconnected mesh components but one
 // branch insertion. Its blades must not bind to a different nearby limb.
 const shootTag=i=>hasFronds||kind(i)!==2?0:mesh[60*i+19]
 const shootId=i=>mesh[60*i+58]+256*mesh[60*i+59]
 let nextShoots=new Map()
 if(!hasFronds){
   const basis=new Map(),ecken=new Map()
   const [length,start]=masse.levels[0]
   for(let q=start;q<start+length;q++){
     const i=idx[q]
     if(kind(i)<2||shootTag(i)>=124)continue
     const f=find(i),b=15*i,h=key(raw[b],raw[b+1],raw[b+2]),w=mesh[i*60+56]
     if(!basis.has(f))basis.set(f,{best:Infinity,ids:new Set()})
     const a=basis.get(f)
     if(w<a.best){a.ids.clear();a.best=w}
     if(w===a.best)a.ids.add(i)
     if(!ecken.has(h))ecken.set(h,f)
     else if(ecken.get(h)!==f)ecken.set(h,-1)
   }
   for(const [f,a] of basis){
     let x=0,y=0,z=0
     for(const i of a.ids){x+=raw[i*15];y+=raw[i*15+1];z+=raw[i*15+2]}
     const m=a.ids.size
     anker.set(f,gewicht(x/m,y/m,z/m,alle))
   }
   for(let i=0;i<n;i++)if(kind(i)>=2&&shootTag(i)<124&&!anker.has(find(i))){
     const k=ecken.get(key(raw[i*15],raw[i*15+1],raw[i*15+2]))
     if(k>=0)anker.set(find(i),anker.get(k))
   }
 }
 let kante=null
 let tiefer=null
 for(let l=4;l>=0;l--){
  const [count,first]=masse.levels[l]
  let lo=n,hi=0
  for(let i=first;i<first+count;i++){lo=min(lo,idx[i]);hi=max(hi,idx[i])}
  const aktuell=new Map(),parts=new Map()
  const shoots=new Map()
  if(!hasFronds)for(let i=lo;i<=hi;i++)if(shootTag(i)===124&&find(i)===i){
   // The near tube begins with a three-vertex ring, distant shoots with
   // the two ends of the same diameter. Bind at their common midpoint.
   const count=l===0?3:2
   let x=0,y=0,z=0
   for(let v=0;v<count;v++){
    const b=15*(i+v)
    x+=raw[b];y+=raw[b+1];z+=raw[b+2]
   }
   shoots.set(shootId(i),gewicht(x/count,y/count,z/count,alle))
  }
  const tagged=i=>shootTag(i)>=124&&shootTag(i)<=126&&shoots.has(shootId(i))
  // A leaf remains connected to its stalk, even if it is
  // The tip may only glide on the same axis.
  for(let i=lo;i<=hi;i++)if(kind(i)&&!tagged(i)){
    const k=find(i),b=i*15
    let a=parts.get(k)
    if(!a){a={i,y:raw[b+1],best:Infinity,n:0,x:0,z:0,sy:0,oben:b,unten:b};parts.set(k,a)}
    if(raw[b+1]>raw[a.oben+1])a.oben=b
    if(raw[b+1]<raw[a.unten+1])a.unten=b
    const wert=kind(i)===1?i:mesh[i*60+56]
    if(wert<a.best){a.n=a.x=a.sy=a.z=0;a.best=wert}
    if(wert===a.best){a.n++;a.x+=raw[b];a.sy+=raw[b+1];a.z+=raw[b+2]}
  }
  // The atlas UVs of separate palm leaflets no longer encode distance
  // along a whole frond. Their organ byte selects the parent frond and the
  // unused patina channel stores the longitudinal attachment on its rib.
  // Derive the petiole boundary once from the first row of each rib.
  const fronds=new Map()
  if(hasFronds&&rig.staemme)for(let i=lo;i<=hi;i++)if(kind(i)===2){
    const tag=mesh[60*i+19]
    if(!tag||tag>=127||mesh[60*i+58]!==0)continue
    const row=fronds.get(tag)??{x:0,y:0,z:0,n:0}
    row.x+=raw[15*i];row.y+=raw[15*i+1];row.z+=raw[15*i+2];row.n++
    fronds.set(tag,row)
  }
  for(const [tag,row] of fronds){
    row.lin=linien.get(rig.staemme+tag)
    if(!row.lin)continue
    finde(row.x/row.n,row.y/row.n,row.z/row.n,row.lin)
    row.start=row.lin.indexOf(hit)+mix
  }
  for(const a of parts.values()){
    const b=a.i*15
    // A short petiole can be closer to the shaft or another frond than
    // to its own rib. Use the same ordinal as the foliage. Neutral (128)
    // is the untagged value on older palm meshes. Root patina is separate.
    if(hasFronds&&kind(a.i)===1&&mesh[a.i*60+19]===0){
      const id=mesh[a.i*60+58]
      if(id>0&&id<=125&&mesh[a.i*60+59]===id){
        const line=linien.get(rig.staemme+id)
        if(line?.[0].art===4){
          a.lin=line;a.frondId=id
          a.petiole=fronds.get(id)
          continue
        }
      }
    }
    const tag=hasFronds&&kind(a.i)===2?mesh[60*a.i+19]:0
    const rib=tag&&fronds.get(tag)
    if(rib?.lin){
      a.lin=rib.lin;a.rib=rib
      continue
    }
    if(anker.has(a.i)){
      a.code=anker.get(a.i)
    }else if(kind(a.i)===1){
      // Geschlossene Stielringe besitzen verschiedene Startwinkel.
      // The center of the component finds its associated thin branch.
      let j=a.i
      while(j<=hi&&find(j)===a.i)j++
      let mid=15*((a.i+j)>>1)
      finde(raw[mid],raw[mid+1],raw[mid+2],alle)
      a.lin=hit?linien.get(hit.nr):null
      if(hit?.art===5&&a.lin){
        // Only guide your own branch along the flexible skeleton.
        // other strand before it, its cross-section remains coherent.
        const first=15*a.i,last=15*(j-1),h=a.lin[0],e=a.lin.at(-1)
        const d0=Math.hypot(raw[first]-h.u,raw[first+1]-h.v,raw[first+2]-h.w)
        const d1=Math.hypot(raw[last]-e.u-e.dx,raw[last+1]-e.v-e.dy,raw[last+2]-e.w-e.dz)
        const len=Math.hypot(raw[first]-raw[last],raw[first+1]-raw[last+1],raw[first+2]-raw[last+2])
        if(max(d0,d1)>.14+.19*len&&best<.012*masse.h){
          a.code=gewicht(raw[first],raw[first+1],raw[first+2],holz)
        }
      }
      if(best>.012*masse.h&&raw[a.oben+1]-raw[a.unten+1]>.32&&a.code===undefined){
        // Interpolate hanging strands between the two suspensions.
        // A dense branch running past the strand must not take him with it.
        const halt=k=>{
          const c=gewicht(raw[k],raw[k+1],raw[k+2],holz)
          return (c>>>24)>127?(c>>>12)&4095:c&4095
        }
        a.von=halt(a.unten);a.bis=halt(a.oben)
      }
    }else{
      finde(a.x/a.n,a.sy/a.n,a.z/a.n,alle)
      a.lin=hit?linien.get(hit.nr):null
      // Only feathered Wedels follow the whole leaf length of an axis.
      // A single leaf tuft rotates closed around its stem.
      if(hit&&hit.art!==4)a.code=gewicht(a.x/a.n,a.sy/a.n,a.z/a.n,a.lin)
      else if(hit&&a.lin&&(tag===127||!tag&&raw[b+5]>.25&&raw[b+6]<.5)){
        // Fruit stands occupy the fourth atlas field and hang on the shaft.
        a.code=gewicht(a.x/a.n,a.sy/a.n,a.z/a.n,holz)
      }else if(hit&&a.lin&&rig.faecher){
        // The wide fan as a whole revolves around the stem.
        // Its radial folds have no common longitudinal axis.
        a.code=gewicht(a.x/a.n,a.sy/a.n,a.z/a.n,a.lin)
      }else if(hit&&a.lin){
        // The transverse lines of a wedel belong each to a common
        // Rib. The UV longitudinal coordinate remains even with simplified
        // Lateral fiddles may not be used in a bow.
        // The next, spatially random joint is pulled.
        a.start=a.lin.indexOf(hit)+mix
        a.v0=Infinity;a.v1=-Infinity
      }
    }
  }
  for(let i=lo;i<=hi;i++)if(kind(i)>=2&&!tagged(i)){
    const a=parts.get(find(i))
    if(a.start===undefined)continue
    a.v0=min(a.v0,raw[15*i+6]);a.v1=max(a.v1,raw[15*i+6])
  }
  for(let i=lo;i<=hi;i++){
    if(tagged(i)){
     const id=shootId(i)
     skin[2*i]=shoots.get(id)
     skin[2*i+1]=nextShoots.get(id)??skin[2*i]
     continue
    }
    const b=i*15,x=raw[b],y=raw[b+1],z=raw[b+2],m=kind(i)
    const teil=m?parts.get(find(i)):null,lin=m?teil.lin??alle:holz
    function binde(x,y,z,v,target=false){
     if(teil?.rib||teil?.petiole){
       const start=(teil.rib??teil.petiole).start
       // Petiole UV v reaches 1 exactly at the first row of the leaf.
       // Beyond it, use the same normalized rib distance as the leaf.
       const coord=teil.petiole?round(max(0,v-1)*255)/255:mesh[i*60+(target?59:58)]/255
       const t=teil.petiole&&v<1?v*start:rig.faecher?start:start+coord*(lin.length-start)
       const k=min(lin.length-1,Math.floor(t)),e=lin[k]
       return (e.a|(e.j<<12)|(round((t-k)*255)<<24))>>>0
     }
     if(y<=max(.03,schutz))return 0
     if(teil?.start!==undefined&&teil.v1-teil.v0>.01){
       const f=min(1,max(0,(v-teil.v0)/(teil.v1-teil.v0)))
       const t=teil.start+f*(lin.length-teil.start)
       const k=min(lin.length-1,Math.floor(t)),e=lin[k]
       return (e.a|(e.j<<12)|(round((t-k)*255)<<24))>>>0
     }
     if(teil?.von!==undefined){
       const t=max(0,min(1,(y-raw[teil.unten+1])/(raw[teil.oben+1]-raw[teil.unten+1])))
       return (teil.von|teil.bis<<12|round(t*255)<<24)>>>0
     }
     return teil?.code??gewicht(x,y,z,lin)
    }
    const code=binde(x,y,z,raw[b+6])
    const k=key(x,y,z)
    prev[i]=aktuell.get(k)??-1;aktuell.set(k,i)
    skin[2*i]=code
    // A fitted cluster carries the identity of the source shoot. Its
    // actual joint is the wind destination of all blades during the fade.
    if(shootTag(i)===123)shoots.set(shootId(i),code)
    let ziel=code
    if(tiefer){
      const X=x+raw[b+7],Y=y+raw[b+8],Z=z+raw[b+9]
      let kosten=Infinity
      const suche=k=>{
       for(let a=tiefer.get(k)??-1;a>=0;a=prev[a]){
        if(kind(a)!==m)continue
        if(teil?.frondId&&mesh[a*60+58]!==teil.frondId)continue
        const t=a*15,d=abs(raw[t]-X)+abs(raw[t+1]-Y)+abs(raw[t+2]-Z)
        if(d>.00026)continue
        const q=d+.0001*(abs(raw[t+5]-raw[b+12])+abs(raw[t+6]-raw[b+13]))+(skin[a*2]===code?0:1e-8)
        if(q<kosten){kosten=q;ziel=skin[2*a]}
       }
      }
      suche(key(X,Y,Z))
      if(kosten===Infinity&&(m>=2||teil?.frondId))for(const u of [-.00034,0,.00034])for(const v of [-.00034,0,.00034])for(const w of [-.00034,0,.00034])suche(key(X+u,Y+v,Z+w))
      if(kosten===Infinity){
       const k=m===1&&!teil?.frondId?kante(X,Y,Z):-1
       if(k>=0)ziel=k
       else if(abs(x-X)+abs(y-Y)+abs(z-Z)>.001)ziel=binde(X,Y,Z,raw[b+13],true)
      }
    }
    skin[2*i+1]=ziel
  }
  if(l)kante=kanten(count,first)
  tiefer=aktuell;nextShoots=shoots
 }
 if(!extra.length)return skin
 const out=new Uint32Array(skin.length+extra.length);out.set(skin);out.set(extra,skin.length);return out
}

