import {STANDARD} from './crown.js'
export const waldformat={version:1,dreiecke:2,quelle:4,ansichten:144,schwellePx:STANDARD[0],band:STANDARD[1],kosten:STANDARD[2]}


// An edited canopy carries a distance profile. Do not advertise a second
// screen-space threshold to GLB readers.
export function canopyFormat(bands){
 const {version,dreiecke,quelle,ansichten}=waldformat
 return {version,dreiecke,quelle,ansichten,metric:'nearest-lod0-bounds-metres',bands}
}
