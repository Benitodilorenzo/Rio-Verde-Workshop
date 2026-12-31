import {Geometry,times} from './mesh.js'
import {tau,hill,smooth} from './terrain.ts'
const {cos:C,sin:S}=Math
// One survey, in original seed order, for the surface and the submerged view.
export const victoriaSites=[
    [261.22, 296.56, 0.77, 1],
    [262.34, 295.4, 0.69, 0],
    [263.54, 295.11, 0.53, 0],
    [260.4, 294.6, 0.47, 0],
    [263.4, 296.8, 0.57, 1],
    [264.7, 296.2, 0.72, 0],
    [215.6, 297, 0.68, 0],
    [217, 296, 0.5, 1],
    [216, 295, 0.29, 0],
    [210, 293, 0.44, 0],
    [354, 242, 0.52, 1],
    [390, 258, 0.58, 1],
    [349, 294, 0.43, 0],
  ]

// The floating plate is ribbed, with an asymmetric, folded rim. The underground
// of the rolled edge and the stem join the same moving surface.
function leaf(g,R,index,r){
  const phase=r()*tau, rays=19+Math.floor(10*r()), n=rays*5
  const height=R*(.049+r()*.046)
  const trunk=[.138+r()*.072,.31+r()*.091,.137-r()*.061]
  const deform=r()*.097
  const profile=[[.0007,-.018],[.098,.004],[.196,.006],[.33,.006],[.5,.008],[.67,.008],[.762,.007],[.863,.006],[.928,.005],[.981,.007],[.997,.013],[1.0,.38],[.994,.84],[.987,.97],[.992,1],[1,.986],[1.01,.79],[1.012,.27],[1.003,-1.24]]
  g.footing=[]
  const rows=profile.length
  g.rows=rows
  for(let i=0;i<=n;i++){
    const a=phase+i*tau/n, u=i/5, k=i%n
    let lip=0
    const reach=R*(.995+.023*C(5*a+phase)+.013*C(11*a)+.007*S(29*a)-deform*S(a)**2)
    const drop=i%5===0?.34:.084
    const irregular=Math.abs(C(7*a+.741*phase))
    const bite=(1-smooth(0,4,Math.min(k,n-k)))
    const elevation=(height*.65+height*(.278+.071*C(8*a)+.07*S(25*a)+drop*.203))*(1-bite*.79)
    for(let j=0;j<rows;j++){
      const [radius,bump]=profile[j]
      const v=radius*reach*(1-bite*.07)
      const burst=radius*.0075*S(3*a+phase)+.0068*S(8*a)*radius+.006*C(5*a)*radius
      const vein=(i%5===0?1:.13)*.0088*S(radius*3.1)
      const rise=burst+vein+.0037*irregular*radius+.0017*S(42*a)*radius**2
      const y=j<11?bump+rise:rise+elevation*bump
      if(j<=10)lip=y
      g.footing.push(lip)
      const density=.835+.109*S(a*7)+.073*C(17*a+phase)
      let col=times(trunk,density*(j===0?.44:1))
      if(j>=10)col=times(j>=15?[.242,.062,.032]:j>11?[.395,.119,.052]:[.361,.193,.054],density*(1.12-.46*irregular))
      const idx=g.v([v*C(a),y,v*S(a)],col,u,radius,j<10?0:j<13?.67:bump>.964?1:.841)
      if(i<n&&j<rows-1)g.grid(idx,rows)
      if(i===0)g.seams.push([idx,idx+n*rows])
    }
  }
}
export function victoriaPlate(x,z,r,j,random){
  const pad=new Geometry()
  const stem=new Geometry()
  leaf(pad,r,j,random)
  const shade=[.196,.178,.057]
  const height=Math.max(.31,-hill(x,z))
  stem.branch([[0,-.008,0],[.041,-.158,-.037],[-.053,-.384,-.137],[.126,-height-.18,-.21]],[.018,.014,.011,.012],shade,16,6,.83)
  return {pad,stem,height}
}
