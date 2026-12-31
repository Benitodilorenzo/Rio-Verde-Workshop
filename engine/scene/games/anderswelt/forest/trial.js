// One set of build-time switches for the renderer and all inline workers.
const mode=import.meta.env?.VITE_W14_MODE??(typeof process==='object'?process.env?.VITE_W14_MODE:null)
export const trial=mode!=='runtime'
export const families={understory:mode!=='palms',trees:!['unterwuchs','palms'].includes(mode),palms:mode!=='unterwuchs'}
export const palmTrial=trial&&families.palms
export const allSites=trial&&families.trees&&mode!=='probe'
export const elders=allSites&&mode!=='wald02'
export const trialPalms={
  854436:{palmType:'plume',h:3.85,r:.244},
  3199415:{palmType:'stilts',h:6.5,r:.245},
  37203905:{palmType:'arch',h:10.6,r:.338},
  46487452:{palmType:'plume',h:4.14,r:.275}
}
// No shared random stream. The survey is completed first. A model choice
// must never affect the next position, height, animal or ambient animation.
export function treeForm(v,bank,path){
 if(!trial)return
 const {seed,kind,h,r}=v
 const u=(Math.imul(seed^Math.imul(seed>>>13,0x9e3779b9),0x7feb352d)>>>0)/4294967296
 if(kind===1){
   if(!palmTrial)return
   if(Object.hasOwn(trialPalms,seed))Object.assign(v,trialPalms[seed])
   else if(mode!=='probe'){
     // Keep surveyed heights, including emergent palms. A path is not a
     // growth barrier. It only biases visible palms towards the plume.
     const stilt=h>5.5&&h<11.6&&bank<7&&u<.56
     v.palmType=stilt?'stilts':h<7||u<(path<6?.72:.38)?'plume':h>9&&u>.725?'palm':'arch'
   }
   return
 }
 if(!families.trees)return
 if(seed===22794445)v.habit='moss'
 else if(seed===28099329)v.habit='clasp'
 else if(seed===23560808)v.habit='board'
 else if(allSites){
   const fig=kind===2&&h>12&&r>.74
   v.habit=fig&&u<.049?'curtain':fig&&u<.107?'clasp':fig&&u<.141?'braid':
     fig&&u<.188&&bank<9?'river':fig&&u<.223&&bank>=9?'ember':
     kind===2&&u<.578?'rain':u>.69?'board':'moss'
 }
}
