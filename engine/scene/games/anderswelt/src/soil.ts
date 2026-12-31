// Sparse measured relief. Coordinates match the exact diagonal and spacing
// used by forest.ts. Outside a stamp the original island height still applies.
export type SoilPatch = { n:number, bed:Float32Array, height:Float32Array }
export const soilGrid = new Map<number,SoilPatch>()
export const soilKey=(a:number,b:number)=>a+b*512
export function terrainLift(x:number,z:number){
  const u=Math.floor(x),v=Math.floor(z),t=soilGrid.get(soilKey(u,v))
  if(!t)return 0
  const p=(x-u)*t.n,q=(z-v)*t.n
  const a=p|0,b=q|0,f=p-a,g=q-b,row=t.n+1,i=a+b*row,h=t.height
  const right=h[i+1],bottom=h[i+row]
  return f+g<=1 ? h[i]+f*(right-h[i])+g*(bottom-h[i]) :
    h[i+row+1]*(f+g-1)+right*(1-g)+bottom*(1-f)
}
export function litterBed(x:number,z:number){
  const u=Math.floor(x),v=Math.floor(z),t=soilGrid.get(soilKey(u,v))
  if(!t)return [0,0,0]
  const i=3*(Math.round((x-u)*t.n)+Math.round((z-v)*t.n)*(t.n+1))
  return [t.bed[i],t.bed[i+1],t.bed[i+2]]
}
