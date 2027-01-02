// The scaffold, attachment points, wind skeleton and distant meshes
// already exist. Refine only the surface of the closest wood here.
const W=29, TAU=2*Math.PI
const {abs,sin,cos,hypot,min,max}=Math
const pos=(A,i)=>[A[i*W],A[i*W+1],A[i*W+2]]
const sub=(a,b)=>a.map((v,k)=>v-b[k])
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const norm=a=>hypot(...a)
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const direction=a=>{const h=norm(a)||1;return a.map(x=>x/h)}
const key=(a,b,n)=>min(a,b)*n+max(a,b)

// The intermediate rings of a load-bearing twig include extra samples
// where a line crosses a diagonal. A plain average biases the centre.
// Solve P(angle) = centre + X cos(angle) + Y sin(angle) at three rails.
function fit(A,row,span){
 const best=t=>row.reduce((a,b)=>abs(A[b*W+9]-t*span)<abs(A[a*W+9]-t*span)?b:a)
 const [i,j,k]=[0,1/3,2/3].map(best),p=pos(A,i)
 const a=TAU*A[j*W+9]/span,b=TAU*A[k*W+9]/span
 const x=cos(a)-1,y=sin(a),z=cos(b)-1,w=sin(b),det=x*w-y*z
 if(abs(det)<1e-4)return
 const u=sub(pos(A,j),p),v=sub(pos(A,k),p)
 const X=u.map((q,h)=>(q*w-v[h]*y)/det),Y=v.map((q,h)=>(q*x-u[h]*z)/det)
 const c=sub(p,X),r=norm(X)
 if(!(r>1e-6))return
 const radial=t=>X.map((q,h)=>q*cos(TAU*t)+Y[h]*sin(TAU*t))
 return {c,r,radial}
}

function roundTubes(g,limit){
 const {A,I,n}=g,rows=new Array(n),tubes=[]
 let tube
 for(let i=0;i<n;i++){
   const a=i*W
   if(A[a+13]!==14)continue
   const u=A[a+9],v=A[a+10]
   if(!u&&!v){tube={rings:new Map(),span:0};tubes.push(tube)}
   if(!tube)continue
   if(!tube.rings.has(v))tube.rings.set(v,[])
   tube.rings.get(v).push(i)
   tube.span=max(tube.span,u)
 }
 if(!tubes.length)return 0
 const smooth=A.slice()
 for(const {rings,span} of tubes){
   if(!(span>0))continue
   const lines=[...rings.entries()].sort((a,b)=>a[0]-b[0]).map(([,row])=>fit(A,row,span))
   if(lines.some(r=>!r))continue
   const sorted=[...rings.keys()].sort((a,b)=>a-b)
   for(const [j,v] of sorted.entries()){
     const ring=lines[j],prev=lines[max(0,j-1)],next=lines[min(j+1,lines.length-1)]
     const tangent=sub(next.c,prev.c),slope=min(.25,max(0,(prev.r-next.r)/(norm(tangent)||1)))
     const axis=direction(tangent)
     for(const i of rings.get(v)){
       const t=A[i*W+9]/span
       rows[i]={ring,t}
       // Radial normals across the UV seam, independent of the number
       // of triangles on either side of a ring or of its LOD 1 target.
       const d=direction(ring.radial(t))
       smooth.set(direction(d.map((q,k)=>q+axis[k]*slope)),i*W+3)
     }
   }
 }
 const edges=new Map()
 for(let i=0;i<I.length;i++){
   const a=I[i],b=I[i%3===2?i-2:i+1],u=rows[a],v=rows[b]
   if(!u||!v)continue
   const gap=abs(u.t-v.t)
   if(gap<=.173||gap>.501)continue
   const id=key(a,b,n),edge=edges.get(id)
   if(edge){edge.cost++;continue}
   const r=(u.ring.r+v.ring.r)*.5
   edges.set(id,{a,b,cost:1,error:r*(1-cos(Math.PI*gap))})
 }
 // Split the worst chord errors first. Every triangle sharing the edge
 // uses the same new vertex, including the long diagonals of twisted tubes.
 const extra=[]
 let added=0
 for(const e of [...edges.values()].sort((a,b)=>b.error-a.error)){
   if(added+e.cost>limit)continue
   const {a,b}=e,u=rows[a],v=rows[b],t=(u.t+v.t)*.5
   const x=u.ring.radial(t),y=v.ring.radial(t)
   const h=a*W,j=b*W,out=Array.from({length:W},(_,k)=>(A[h+k]+A[j+k])*.5)
   const normal=direction(x.map((q,k)=>q+y[k]))
   for(let k=0;k<3;k++){
     // At full morph this corner lies at the exact midpoint of the
     // original target edge. Interpolate all target attributes linearly.
     const p=(u.ring.c[k]+x[k]+v.ring.c[k]+y[k])*.5
     out[15+k]+=out[k]-p
     out[k]=p;out[3+k]=normal[k]
   }
   out[14]=out[1]
   e.index=n+extra.length
   extra.push(out);added+=e.cost
 }
 const vertices=new Float32Array(A.length+extra.length*W)
 vertices.set(smooth)
 extra.forEach((v,i)=>vertices.set(v,(n+i)*W))
 const index=new Uint32Array(I.length+3*added)
 let offset=0
 const face=(a,b,c)=>{index[offset++]=a;index[offset++]=b;index[offset++]=c}
 const middle=(a,b)=>edges.get(key(a,b,n))?.index
 for(let i=0;i<I.length;i+=3){
   let a=I[i],b=I[i+1],c=I[i+2]
   let x=middle(a,b),y=middle(b,c),z=middle(c,a)
   if(!x&&!y&&!z){face(a,b,c);continue}
   if(x&&y&&z){face(a,x,z);face(x,b,y);face(y,c,z);face(x,y,z);continue}
   // Rotate to put a split first and an unsplit edge last.
   while(!x||z){[a,b,c]=[b,c,a];[x,y,z]=[y,z,x]}
   if(y){face(a,x,c);face(x,b,y);face(x,y,c)}
   else{face(a,x,c);face(x,b,c)}
 }
 if(offset!==index.length)throw Error('Incomplete branch subdivision')
 Object.assign(g,{A:vertices,I:index,n:vertices.length/W,t:index.length/3})
 return added
}

// Take back at most 1.5% of the scaffold. Both endpoints must already
// collapse to exactly the same LOD 1 position. Protect boundaries, creases,
// the root flare, thin triangles, and the whole one-ring around each edit.
function saveFlatWood(g,budget){
 const {A,I,n}=g,limit=min(budget,Math.floor(g.t*.015))
 if(limit<2)return 0
 const links=Array.from({length:n},()=>new Set()),faces=Array.from({length:n},()=>[])
 const hits=new Map(),options=[]
 for(let i=0;i<I.length;i++){
   const a=I[i],b=I[i%3===2?i-2:i+1],id=key(a,b,n)
   hits.set(id,(hits.get(id)||0)+1)
   links[a].add(b);links[b].add(a);faces[a].push(i-i%3)
 }
 for(let a=0;a<n;a++){
   const h=a*W
   if(A[h+1]<.85||[...links[a]].some(b=>hits.get(key(a,b,n))!==2))continue
   for(const b of links[a]){
     const j=b*W
     if(A[h+13]!==A[j+13]||[0,1,2].some(k=>abs(A[h+k]+A[h+15+k]-A[j+k]-A[j+15+k])>2e-6))continue
     const p=pos(A,a),d=sub(pos(A,b),p),length=norm(d)
     if(length>.12||[...links[a]].filter(k=>links[b].has(k)).length!==2)continue
     if([0,1,2].reduce((s,k)=>s+A[h+3+k]*A[j+3+k],0)<.97)continue
     let error=0
     for(const i of faces[a]){
       const [x,y]=[I[i],I[i+1],I[i+2]].filter(t=>t!==a)
       const u=sub(pos(A,x),p),v=sub(pos(A,y),p),before=cross(u,v)
       error=max(error,abs(dot(direction(before),d)))
       if(x===b||y===b)continue
       const after=cross(sub(u,d),sub(v,d))
       if(dot(before,after)<.15*dot(before,before)||dot(direction(before),direction(after))<.972){error=1;break}
     }
     if(error<.005)options.push({a,b,cost:error+.01*length})
   }
 }
 const remap=Uint32Array.from(links,(_,i)=>i),locked=new Set()
 let saved=0
 for(const {a,b} of options.sort((x,y)=>x.cost-y.cost)){
   if(saved+2>limit)break
   if(locked.has(a)||locked.has(b))continue
   remap[a]=b;saved+=2
   for(const i of links[a])locked.add(i)
   for(const i of links[b])locked.add(i)
 }
 if(!saved)return 0
 const indices=[],numbers=new Map(),vertices=new Float32Array((n-saved/2)*W)
 for(let i=0;i<n;i++)if(remap[i]===i){
   vertices.set(A.subarray(i*W,i*W+W),numbers.size*W);numbers.set(i,numbers.size)
 }
 for(let i=0;i<I.length;i+=3){
   const a=remap[I[i]],b=remap[I[i+1]],c=remap[I[i+2]]
   if(a!==b&&b!==c&&a!==c)indices.push(numbers.get(a),numbers.get(b),numbers.get(c))
 }
 if(indices.length!==I.length-saved*3)return 0
 Object.assign(g,{A:vertices,I:Uint32Array.from(indices),n:numbers.size,t:indices.length/3})
 return saved
}

export function finishNearWood(meshes){
 const near=meshes.filter(g=>g.l===0)
 const twigs=near.find(g=>g.m==='bark'),trunk=near.find(g=>g.m==='bole')
 const total=near.reduce((s,g)=>s+g.t,0)
 const limit=max(0,min(6500,Math.floor(total*.25),300000-total))
 const added=twigs&&limit?roundTubes(twigs,limit):0
 const saved=added&&trunk?saveFlatWood(trunk,added):0
 return {added,saved}
}
