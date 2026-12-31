// The lower 5 bits of the family still belong to the tree. Carry a
// constant treatment per bole above them, never per camera or forest cell.
export const rainTree=16351489
export const ribFamily=32
export const finish={
  rain:1, original:2, knuckle:3, crescent:4, wetRock:5, shade:6, crossing:7,
  curve:8, northEast:9, northWest:10, neck:11, grove:12, rubbed:13, pale:14
}
const selection=new Map([
  [rainTree,finish.rain], [23423138,finish.knuckle], [43022757,finish.crescent],
  // 017 and 021 share the same tree. 046 is the small curved moss tree.
  ...[91704,3327907,35868506,43435767,4062147,22918348,12629810,49864956,31449299]
    .map(seed=>[seed,finish.original]),
  [35037897,finish.wetRock], [12891383,finish.shade], [17663943,finish.crossing],
  [3736328,finish.curve], [50498238,finish.northEast], [13001519,finish.northWest],
  [46799504,finish.neck], [3401331,finish.neck], [6526440,finish.neck],
  [37754585,finish.grove], [17177509,finish.grove],
  [22794445,finish.rubbed], [29503563,finish.rubbed], [33518938,finish.pale]
])
export const finishOf=seed=>selection.get(seed)??0
export const strandOffset=seed=>finishOf(seed)*ribFamily*16

export function attachRainStudy(giant,mix,seed){
  const offset=strandOffset(seed)
  if(!offset)return
  const bole=giant.children.find(o=>o.userData.surface==='bole')
  const strand=bole.geometry.getAttribute('strand')
  for(let k=0;k<strand.count;k++)strand.array[k]+=offset
  if(seed!==rainTree)return
  return ()=>{
    mix.value=mix.value?0:1
    return !!mix.value
  }
}
