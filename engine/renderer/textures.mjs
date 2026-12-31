// The forest laboratory and the standalone module use the same sources.
import {join} from 'node:path'
import sharp from 'sharp'
export const namen=['forest_ground_04','forest_leaves_03','mud_forest_diff','mossy_rock_diff','rocky_trail_diff','forest_leaves_03_nor_gl','rocky_trail_nor_gl','moss_wood_diff','tree_bark_03_nor_gl','bark_brown_02','bark_brown_02_nor_gl']
export async function bilder(assets){
 return Promise.all(namen.map(async name=>(await sharp(join(assets,name+'.jpg')).resize(1024,1024).jpeg({quality:92}).toBuffer()).toString('base64')))
}
export const texturen=spiel=>({name:'waldtexturen',setup(b){
 b.onResolve({filter:/^waldtexturen:boden$/},()=>({path:'boden',namespace:'waldtexturen'}))
 b.onLoad({filter:/.*/,namespace:'waldtexturen'},async()=>({
   contents:'export default '+JSON.stringify(await bilder(join(spiel,'games/anderswelt/assets')))
 }))
}})

