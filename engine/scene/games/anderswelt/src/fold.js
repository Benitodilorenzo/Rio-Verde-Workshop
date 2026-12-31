// Complete the morph before even the closest edge of a strip is
// eligible for the reduced index range. Both distances are in metres.
export const foldStart=10.4,foldEnd=13.1
// Constrain fine samples to the actual triangles of the next mesh while
// walking away. All displacements are local. Retained samples never move.
// Two adjacent triangles have to use the same diagonal as Geometry.grid.
export function bladeRows(n) {
  // Preserve all established anchors. Broad leaves bend sharply
  // just beyond the petiole and along the last span toward the tip.
  if(n===16||n===21)return [0,1,Math.round(n*.25),Math.round(n*.5),Math.round(n*.75),n-1,n]
  if(n<=4)return Array.from({length:n+1},(_,i)=>i)
  return [0,Math.round(n*.25),Math.round(n*.5),Math.round(n*.75),n]
}

const edge=[0,2], ribs=[0,1,2], tips=[0,3]
export function leafShape(seg,sides,kind,size=0) {
  // A leafTip has single endpoints and seg three-vertex interior rows.
  if(kind==='leafTip')return [bladeRows(seg-1),[0,2]]
  if(kind==='blade'){
    // Keep both margins. Bell-shaped leaves need a middle row even
    // when the plant itself is only a few pixels wide.
    return [sides===2?bladeRows(seg):[0,Math.round(seg*.5),seg],[0,sides]]
  }
  // Keep the central vein on the large sprays that form the skyline.
  // Use the very same samples for the morph and the reduced index list.
  if(kind==='spray'&&seg===2)return [edge,sides===1?[0,1]:edge]
  if(kind==='spray')return [tips,size>=1.8?ribs:edge]
  if(kind==='frond')return [[0,3,6],ribs]
  if(kind==='lobes')return [bladeRows(seg),sides===2?ribs:[0,sides/2,sides]]
  return null
}

function onto(shape,p,start,n,rows,cols,scale){
  for(let i=1;i<rows.length;i++){
    const top=rows[i-1],bottom=rows[i]
    for(let j=1;j<cols.length;j++){
      const left=cols[j-1], right=cols[j]
      const a=3*(start+top*n+left),b=a+(right-left)*3,c=a+(bottom-top)*n*3,d=c+b-a
      for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
        if((x===left||x===right)&&(y===top||y===bottom))continue
        const u=(x-left)/(right-left),v=(y-top)/(bottom-top)
        const side=1-u-v, i=start+y*n+x
        for(let l=0;l<3;l++){
          const q=side>=0 ? p[a+l]*side+p[b+l]*u+p[c+l]*v
                         : p[d+l]*-side+p[c+l]*(1-u)+p[b+l]*(1-v)
          shape[4*i+l]=Math.max(-32767,Math.min(32767,Math.round((q-p[i*3+l])*scale)))
        }
      }
    }
  }
}

// A twisted 2 x 1 shoot cannot flatten onto a single diagonal with
// interpolation alone. At full retreat both vertices of the middle row
// must coincide with the *same* two corners as the first row. The same
// rule removes the middle column of a 2 x 2 blade. No alternate diagonal.
// The signed fourth word is unused on permanent crown meshes. Its sign
// distinguishes a sliding row from a sliding column, its magnitude carries
// the relative pigment. All three channels share the same scale on a shoot.
function cornerFold(g,part,shape,corner,normal) {
  const {p,uv,c}=g,[,start,,sides]=part,stride=sides+1
  for(let j=0;j<=2;j++)for(let k=0;k<=sides;k++){
    if(j!==1&&(k===0||k===sides))continue
    const i=start+j*stride+k,a=start+(j===2?2*stride:0)+(k===sides?sides:0)
    for(let d=0;d<3;d++){
      const gap=p[a*3+d]-p[i*3+d]
      if(Math.abs(gap)>=3.999){
        // Rare very long shoots stay intact. Never clamp a branch to
        // a different position in order to fit the packed format.
        shape.fill(0,4*start,4*(start+3*stride))
        corner.fill(0,4*start,4*(start+3*stride))
        part[10]=true
        return
      }
      shape[i*4+d]=Math.round(gap*(32767/4))
      corner[i*4+d]=Math.round(Math.max(-1,Math.min(1,normal[3*a+d]))*127)
    }
    shape[4*i+3]=(j===1?1:-1)*Math.round(16383.5*c[3*a+1]/c[3*i+1])
    corner[i*4+3]=127*Math.sign(uv[a*2]-uv[i*2])
  }
}

export function leafFold(g,key,corner,normal) {
  const shape=new Int16Array(g.f.length*4)
  const p=g.p
  for(const part of g.pieces){
    const [,first,seg,sides,size,kind]=part
    if(corner&&kind==='spray'&&seg===2){
      cornerFold(g,part,shape,corner,normal)
      continue
    }
    const grid=leafShape(seg,sides,kind,size)
    if(!grid)continue
    onto(shape,p,kind==='leafTip'?first+1:first,sides+1,grid[0],grid[1],key==='spray'?8191:16383)
  }
  // The fourth channel is a draw-distance category, never an elevation.
  // Empty slots are permanent, hand-planted or crown meshes. Every vertex
  // of a nursery plant shares the same membership, including its petioles.
  if(g.patch)for(let i=3;i<shape.length;i+=4)shape[i]=8192
  if(g.contacts)for(let k=0;k<g.contacts.length;k+=4){
    const size=g.contacts[k+3]
    const band=size>=.726?24575:size>=.325?16384:8192
    for(let i=g.contacts[k];i<g.contacts[k+1];i++)shape[4*i+3]=band
  }
  return shape
}
