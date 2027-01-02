const H=768,stride=29,clip=x=>Math.max(0,Math.min(1,x))
// Transverse strip of a Cecropia petiole. The secondary surface samples
// a 0.0039-wide interval along the midrib of its blade.
export const edgeStrip=c=>c.cols===2&&Math.abs(c.A[stride*c.base+9]-c.A[stride*(c.base+1)+9])<.005
function parts({A,I}){
 const cards=[],etc=[]
 for(let i=0;i<I.length;){
  const base=I[i],cols=I[i+1]-base
  let end=i,max=base
  do{for(let k=0;k<3;k++)max=Math.max(max,I[end++])}while(end<I.length&&I[end]<=max)
  const n=max-base+1,rows=n/cols,u=A[base*29+9],v=A[base*29+10]
  const k=Math.round((u-.0025)*4)+(v<.5?2:0)
  const item={A,I,base,cols,rows,n,i,end,k}
  if(k>=0&&k<3&&Math.abs(u-.0025-.25*(k%2))<.0001&&Math.abs(v-(k<2?.505:.005))<.0001&&rows>=2&&cols>=2)cards.push(item)
  else etc.push(item)
  i=end
 }
 return {cards,etc}
}
// Interpolate on the actual two triangles of each cell, not a bounding plane.
function at(card,x,y,out){
 const {A,base,cols,rows}=card
 const a=clip((x/H-.01)/.98)*(cols-1),b=clip((.99-y/H)/.98)*(rows-1)
 const i=Math.min(cols-2,Math.floor(a)),j=Math.min(rows-2,Math.floor(b))
 let u=a-i,v=b-j,P=base+j*cols+i,Q=P+1,R=P+cols
 if(u+v>1){P=R+1;u=1-u;v=1-v;const tmp=Q;Q=R;R=tmp}
 for(let k=0;k<12;k++)out[k]=(1-u-v)*A[P*stride+k]+u*A[Q*stride+k]+v*A[R*stride+k]
 return out
}
function target(A,i,to){
 for(let j=0;j<3;j++){
  A[i+15+j]=to[j]-A[i+j];A[i+19+j]=to[3+j];A[i+23+j]=to[6+j]
 }
 A[i+22]=to[11];A[i+26]=to[1];A[i+27]=A[i+9];A[i+28]=A[i+10]
}
function atlasUv(A,i,axis){
 for(const j of [9,27]){A[i+j]+=axis?.5:0;A[i+j+1]=.5+.5*A[i+j+1]}
}
function hash(n){let a=Math.imul(n^93777,0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296}

// On sprays the two patina components are available for the source shoot
// index. The organ byte distinguishes a basal ring, lateral twig and blade.
export function markShoot(A,i,id,tag){
 if(id>=65536)throw Error('Too many independent shoots')
 A[i+12]=(id&255)*2/255-1
 A[i+18]=(id>>>8)*2/255-1
 A[i+13]=128+tag
}
export {parts,at,target,hash,atlasUv}
