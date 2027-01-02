// Shared by the editor and embedded verbatim in the scene export.
// Each pair gives start and end in world metres from the LOD 0 envelope.
// A gap between successive pairs is a hold at the intervening level.
export function defaultBands(){
 return [[0,7],[9,22],[24,39],[41,59],[63,93]]
}

export function normalizedBands(bands,legacy=false){
 if(bands===undefined)return defaultBands()
 const old=[[2.6,7.2],[7.2,15],[15,25],[25,38],[42,60.4]]
 if(legacy&&JSON.stringify(bands)===JSON.stringify(old))return defaultBands()
 if(!Array.isArray(bands)||bands.length!==5||bands.some((pair,i)=>
   !Array.isArray(pair)||pair.length!==2||!pair.every(Number.isFinite)||pair[0]<(i?bands[i-1][1]:0)||pair[1]-pair[0]<.09999999))
   throw Error('Each LOD needs a non-overlapping start and a morph of at least 0.1 m.')
 return bands.map(pair=>pair.slice())
}

// Coordinates are in the tree's local frame. Only the resulting gap is
// scaled, so a metre of travel is a metre at every instance size.
export function canopyDistance(boxes,x,y,z,scale=1){
 let best=Infinity
 for(let j=0;j<boxes.length;j+=6){
   const dx=Math.max(0,boxes[j]-x,x-boxes[j+3])
   const dy=Math.max(0,boxes[j+1]-y,y-boxes[j+4])
   const dz=Math.max(0,boxes[j+2]-z,z-boxes[j+5])
   best=Math.min(best,dx*dx+dy*dy+dz*dz)
 }
 return Math.sqrt(best)*scale
}
export function canopyProgress(lo,hi,d){
 if(d<=lo+1e-6)return 0
 if(d>=hi-1e-6)return 1
 return (d-lo)/(hi-lo)
}
export function canopyLevel(bands,d){
 let level=0
 while(level<4&&d>=bands[level][1]-1e-6)level++
 return level
}
