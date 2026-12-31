// Nested ring and leaf nets. One row and one column will be
// Each cell goes into a cell or at most
// We also copy all the material channels for each target.
const {round,hypot}=Math
const n=29
const norm=a=>{const f=1/(hypot(...a)||1);return a.map(t=>f*t)}
export class Raster{
 constructor(){
  this.felder=Array.from({length:5},()=>({a:[],i:[]}))
  this.kosten=[0,0,0,0,0]
 }
 // The term st[l] is [longitudinal sections, transverse sections].
 // Surface repeats the first column at the UV seam.
 flaeche(st,punkt,{art=1,vorne=false,hinten=false,umgekehrt=false,rest=null,fix=null}={}){
  const wert=(l,j,i)=>{
   const [y,x]=st[l],t=j/y,v=i/x
   const q=punkt(t,v,l,j,i)
   const {p,n:a,c,uv,f=0,k=0}=q
   return [...p,...norm(a),...c,...(uv??[v,t]),f,k,art,p[1]]
  }
  let folge=null
  for(let l=4;l>=0;l--){
   if(!st[l])continue
   const {a,i:I}=this.felder[l],start=I.length
   const [y,x]=st[l],r=Array.from({length:y+1},()=>[])
   const ring=(j,i)=>r[j][i]
   const tri=(a,b,c)=>{if(a!==b&&b!==c&&c!==a)umgekehrt?I.push(a,c,b):I.push(a,b,c)}
   for(let j=0;j<=y;j++)for(let i=0;i<=x;i++){
    const pol=vorne&&j===0||hinten&&j===y
    if(i&&pol){r[j].push(ring(j,0));continue}
    const q=wert(l,j,i)
    let z=q
    if(folge){
     const [Y,X]=st[l+1]
     let J=round(j*Y/y)
     if(fix!=null){
      // The line of the branch hits exactly its line again, also
      // when the two sizes carry different numbers of intermediate rings.
      const k=z=>Math.max(1,Math.min(z-1,round(z*fix)))
      const a=k(y),c=k(Y)
      J=j<=a?round(j*c/a):c+round((j-a)*(Y-c)/(y-a))
     }
     const b=folge[J][round(i*X/x)]*n
     z=this.felder[l+1].a.slice(b,b+15)
    }else if(l<4&&rest){
     const h=typeof rest==='function'?rest(q,l,i,j):rest
     z=q.slice();z.splice(0,3,...h);z[11]=0;z[14]=h[1]
    }
    const idx=a.length/n
    r[j].push(idx)
    a.push(...q,z[0]-q[0],z[1]-q[1],z[2]-q[2],z[12],z[3],z[4],z[5],z[11],z[6],z[7],z[8],z[14],z[9],z[10])
   }
   for(let j=0;j<y;j++)for(let i=0;i<x;i++){
    const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i+1),d=ring(j+1,i)
    tri(a,b,c);tri(a,c,d)
   }
   this.kosten[l]+=(I.length-start)/3
   folge=r
  }
 }
 // For the uniformity of shading these parts remain together
 // with the branches in a drawing call. Also on export a net.
 eintragen(netze,m='bark'){
  for(let l=0;l<5;l++){
   const {a,i}=this.felder[l]
   if(!i.length)continue
   let q=netze.find(t=>t.l===l&&t.m===m)
   if(!q){q={l,m,n:0,t:0,A:new Float32Array(0),I:new Uint32Array(0)};netze.push(q)}
   const A=new Float32Array(q.A.length+a.length),I=new Uint32Array(q.I.length+i.length)
   A.set(q.A);A.set(a,q.A.length)
   I.set(q.I)
   for(let j=0;j<i.length;j++)I[q.I.length+j]=q.n+i[j]
   q.A=A;q.I=I;q.n=A.length/n;q.t=I.length/3
  }
 }
}

