import {rootWood,rootFloor} from './hollow.js'
import {protectedFloor,bounds,court,edge,gradeSite,inStone,nave,ridgeShape,columnField,shelfHeight,steps,fade,walls,well} from './land.js'
const {abs,min,max,hypot}=Math
export let ridge=[]
let intersects
export function resetSite(){
 intersects=undefined
 ridge=[]
}
export function prepareSite(hill,ground,n){
 gradeSite(ground,n)
 ridge=ridgeShape(hill)
 intersects=columnField(ridge)
}
const sampleDisc=(x,z,r,y,top)=>{
 if(intersects(x,z,y,top))return true
 if(intersects(x+r,z,y,top)||intersects(x-r,z,y,top)||intersects(x,z+r,y,top)||intersects(x,z-r,y,top))return true
 const d=.7071*r
 return intersects(x+d,z+d,y,top)||intersects(x+d,z-d,y,top)||intersects(x-d,z+d,y,top)||intersects(x-d,z-d,y,top)
}
export function siteBlock(x,z,hill){
 if(!intersects||!bounds(x,z))return false
 if(inStone(x,z,.29)||rootWood(x,z))return true
 const y=max(hill(x,z),steps(x,z)?shelfHeight(x,z):0,-1.24)
 return sampleDisc(x,z,.326,y+.035,y+1.93)
}
export function siteLens(x,y,z,hill){
 if(!intersects||!bounds(x,z))return false
 if(z<86&&rootWood(x,z,.14,y-hill(x,z)))return true
 if(sampleDisc(x,z,.129,y-.12,y+.12))return true
 if(!court(x,z))return false
 const h=y-hill(x,z)-.12
 if(h<1.17&&inStone(x,z,.137))return true
 for(const [a,b,c,d,w,u,v]of walls){
  if(x<min(a,c)-w-.13||x>max(a,c)+w+.13||z<min(b,d)-w-.13||z>max(b,d)+w+.13)continue
  if(h<max(u,v)+.22)return true
 }
 return false
}
// Reject plants only inside the stone. Preserve ground litter, salients and
// the dense off-trail approach; lower eye-height shoots within the sightline.
export function plantRoom(s){
 const x=s[0],z=s[2]
 if(!intersects||!bounds(x,z))return true
 if(rootFloor(x,z)||rootWood(x,z,.08))return false
 if(intersects(x,z,s[1],s[1]+.5)||steps(x,z)||inStone(x,z,.04))return false
 if(court(x,z)){
  if(protectedFloor(x,z))return false
  const aisle=abs(x-76.6)<1.49&&z>90&&z<103
  const pfarr=abs(x-88.1)<3.15&&z>95&&z<101
  const opening=edge(x,z,17)
  const height=aisle?.135:pfarr?.32:nave(x,z)?.34:.17+fade(.44,2.6,opening)*.97
  if(s[4]===7&&s[3]>height)return false
  s[3]=min(s[3],height)
 }else if(x>=92&&x<=108&&z>=103&&z<124){
  const maxH=.24+fade(.24,1.56,edge(x,z,7,20))*3.8
  if(s[4]===7&&s[3]>maxH)return false
  s[3]=min(s[3],maxH)
 }
 return true
}
export function keepBoulder({x,z,r}){
 if(x<39||x>132||z<68||z>155)return true
 return !(rootFloor(x,z)||rootWood(x,z,r)||court(x,z)||edge(x,z)<r*1.25+.92||intersects?.(x,z,-10,40))
}
export const wellDistance=(x,z)=>hypot(x-well[0],z-well[1])
