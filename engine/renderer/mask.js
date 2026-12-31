// Ranking for the overlap of local gaps and accumulations.
// Chance belongs only to texture, the seed sequence of the world remains untouched.
export function maske(){
 const S=64,N=S*S,D=new Float64Array(N),on=new Uint8Array(N),rank=new Uint8Array(N)
 const kernel=[]
 for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)
  kernel.push([i,j,Math.exp(-(i*i+j*j)/4.5)])
 function change(k,value){
  on[k]=value
  const x=k%S,y=k>>6
  for(const [i,j,w] of kernel)D[((x+i)&63)+S*((y+j)&63)]+=value?w:-w
 }
 function extrem(v){
  let a=v?-1:Infinity,k=-1
  for(let i=0;i<N;i++)if(on[i]===v&&(v?D[i]>a:D[i]<a)){k=i;a=D[i]}
  return k
 }
 let state=4312
 for(let i=0;i<N/8;){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  const k=state>>>20
  if(!on[k]){change(k,1);i++}
 }
 for(let i=0;i<N;i++){
  const k=extrem(1);change(k,0)
  const l=extrem(0);change(l,1)
  if(k===l)break
 }
 const start=on.slice(),d=D.slice()
 for(let i=N/8-1;i>=0;i--){
  const k=extrem(1);rank[k]=i>>4;change(k,0)
 }
 D.set(d);on.set(start)
 for(let i=N/8;i<N;i++){
  const k=extrem(0);rank[k]=i>>4;change(k,1)
 }
 return rank
}
