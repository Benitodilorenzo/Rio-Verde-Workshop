// Preserve the 6,024 identities, tree order and random streams. Only sites
// within the new rock, masonry or the narrow walking clearance move.
export const transplants = new Map([
 [987517,[55.5,109]],
 [1749291,[100.4,121.86]],
 [2992910,[99.15,89.77]],
 [3098457,[94.03,89]],
 [3415098,[67.1,123.52]],
 [4176872,[99.77,105.29]],
 [6159320,[115.92,69.83]],
 [6306168,[111.4,97.36]],
 [6627398,[94.34,122.1]],
 [6700822,[96.5,123.42]],
 [7283625,[62.69,123.56]],
 [7526842,[109.28,119.87]],
 [7857250,[69.62,86.64]],
 [8049988,[116.06,113.41]],
 [8183069,[89.86,125.31]],
 [8568545,[121.04,78.46]],
 [9353264,[65.95,109.87]],
 [9467989,[110.04,99.19]],
 [10156339,[109.18,97]],
 [10743731,[72.68,107.4]],
 [11234754,[74.68,109.85]],
 [11276055,[108.25,134.11]],
 [11491738,[57.68,121.57]],
 [12368237,[96.69,96.45]],
 [14694860,[113.97,107.6]],
 [14892187,[65.95,93.94]],
 [15254718,[112.17,118.93]],
 [15956835,[86.36,127.57]],
 [16099094,[113.35,102.23]],
 [16268887,[96.55,93.74]],
 [16466214,[62.96,125.76]],
 [17875037,[53.44,104.66]],
 [19109478,[87.36,105.61]],
 [19311394,[83.18,83.36]],
 [20224605,[95.41,98.72]],
 [23840737,[87.63,83.79]],
 [24198679,[78.2,109.9]],
 [24896207,[61.67,109.53]],
 [25735994,[80.1,125.66]],
 [25965444,[111.45,123.03]],
 [27672552,[110.58,117.39]],
 [28090151,[109.72,74.89]],
 [28617886,[75.55,122.61]],
 [29664178,[98.83,103.03]],
 [29934929,[89.32,128.58]],
 [30150612,[86.6,125]],
 [32743397,[74.5,112.11]],
 [32959080,[107.52,121.95]],
 [35290292,[94.58,129.25]],
 [35519742,[68.91,121.58]],
 [35987820,[78.12,113.19]],
 [36465076,[114.25,114.81]],
 [36749594,[94.08,93.37]],
 [37263562,[97.74,108.34]],
 [38250197,[63.77,111.52]],
 [42334407,[92.88,119.45]],
 [42449132,[98.44,125.73]],
 [43697340,[111.88,115.27]],
 [43825832,[78.22,123.26]],
 [45156642,[111.89,131.27]],
 [46202934,[100.43,95.45]],
 [46258002,[65.04,123.65]],
 [47542922,[56.17,106.31]],
 [47698948,[110.14,94.66]],
 [48098191,[98.2,98.11]],
 [49034347,[112.53,87.53]],
 [49607972,[58.43,108.86]],
 [50167830,[97.8,105.07]],
 // The mother tree occupies a single new footprint behind the rose.
 [37135070,[67.6,74.8]],
 [51893294,[65,75.63]],
 [17806202,[82.82,77.56]],
 [22028082,[80.11,71.97]],
 [31407998,[71.35,69.90]],
 [1886961,[86.16,85.93]],
 [39893059,[69.34,76.56]],
 [40985241,[68.63,71.37]],
 [42687760,[86.77,76.49]],
 [46225879,[84.45,74.3]],
 [52306304,[103.04,107.84]]
])

// The two bare stems flanking the west wall (sighted from the nave
// entrance), and the opposite return. B15 is never part of random scatter.
// Preserve the census identity so the worker, roots and the distant forest
// all render the same tree. The broad toes clear the route to the hollow.
export const chapelElders=new Map([
 [32972847,['flute',12.46,71.16,98.96]],
 [4585293, ['bower',10.63,69.13,94.39]],
 [14759106,['bower',10.07,83.99,93.04]],
 [50883714,['flute',12.86,85.03,90.17]]
])
export function groveTree(habit,seed,x,z,h){
 const flute=habit==='flute',r=h*(flute?.105:.091)*(1+.085*Math.sin(seed*1.73))
 return {x,z,h,r,habit,kind:flute?2:0}
}
// Never change the survey used to shape the surrounding forest. Add
// only the short shoulder under each new bole before the soil is graded.
export function elderFootings(root,footprint){
 for(const [seed,[habit,h,x,z]] of chapelElders){
  const {r}=groveTree(habit,seed,x,z,h),radius=r*1.08
  footprint(x,z,radius,(i,d)=>{
   const u=Math.min(1,d/radius)
   root[i]=Math.max(root[i],.712*(1-u*u*(3-2*u)))
  })
 }
}
// The island scatter consumes a variable number of random values per
// accepted cluster. Survey it against the original trunks and filter only
// after generation, otherwise a single moved tree can alter distant forests.
const originals=new WeakMap()
export function relocate(trees){
 for(const tree of trees){
  const elder=chapelElders.get(tree.seed)
  if(elder){
   const [habit,h,x,z]=elder
   originals.set(tree,{...tree})
   Object.assign(tree,groveTree(habit,tree.seed,x,z,h))
   continue
  }
  const site=transplants.get(tree.seed)
  if(site){
   originals.set(tree,{...tree})
   tree.x=site[0];tree.z=site[1]
  }
 }
}
export const surveyTrees=trees=>trees.map(t=>originals.get(t)??t)
