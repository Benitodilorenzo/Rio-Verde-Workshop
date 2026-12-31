import {dice,hill,tau} from './terrain.ts'
import {drift,mid,times} from './mesh.js'

const {sin,cos,min,max,PI,hypot,atan2}=Math

// The patch owns a tree by its trunk. Its last shoots can already be in
// the next patch. Survey the actual sockets once, in the same coordinates
// as tipSprig, and leave room for the fork, blade, and maximum wind.
export function rimExtents(hubs,trestles){
  const bounds=new Map()
  for(const [key,trees] of hubs){
    let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity
    for(const tree of trees)for(const site of trestles.get(tree.seed)??[]){
      if(!site.rims)continue
      for(const {root,arc,tip} of site.rims){
        x=min(x,root[0],arc[0],tip[0]);X=max(X,root[0],arc[0],tip[0])
        z=min(z,root[2],arc[2],tip[2]);Z=max(Z,root[2],arc[2],tip[2])
      }
    }
    if(x!==Infinity)bounds.set(key,{x:x-1.65,z:z-1.65,X:X+1.65,Z:Z+1.65})
  }
  return bounds
}

export const rimFadeEnd=15.48
// Only a delivery already inside the reveal band needs a time ramp.
// The upper part of the small-plant class is free (next class at .34).
// A span covers real rim leaves and their stalks, never a contact plant.
export function settleRims(batch,age){
  if(!batch.rimSpans)return
  const attr=batch.parts[1]
  const mask=Math.round(2048*max(0,1-age/.38))
  if(batch.rimMask===mask||!(mask||batch.rimMask))return
  batch.rimMask=mask
  const a=batch.rimSpans
  for(let k=0;k<a.length;k+=2){
    for(let i=4*a[k]+3;i<4*a[k+1];i+=4)attr.array[i]=8192+mask
    attr.addUpdateRange(a[k]*4,(a[k+1]-a[k])*4)
  }
  attr.needsUpdate=true
}

export function patchDistance(d,b,x,z,range){
  if(!b)return d
  const near=hypot(max(0,b.x-x,x-b.X),max(0,b.z-z,z-b.Z))
  // Keep the entire reveal interval inside the resident envelope, even
  // on the diagonal. Ground LOD and substitution still use the tile edge.
  return min(d,near+range-rimFadeEnd-.35)
}

// Initial survey, after the species-specific bend / veteran warp. Select
// real woody sockets and their displaced outer shoots, never a camera-facing
// ring. Re-use two of the three high nursery twigs at each eligible socket.
// The tree, its random sequence, contact shoots and the far mesh stay fixed.
export function rimSites(g,first,tree,sites){
  if(!g||!sites?.length||tree.kind===1)return
  const free=sites.filter(({base,size})=>size>=1&&base[1]-hill(base[0],base[2])>4.18)
  if(!free.length)return
  const {p,uv,pieces}=g
  const count=min(24,free.length*3)
  const bins=new Array(count)
  const spin=(tree.seed%271)/271
  for(let i=first;i<pieces.length;i++){
    const [,base,n,m,len,kind]=pieces[i]
    if(kind!=='spray'||n!==2||len<.46||uv[base*2]<.75)continue
    const a=3*base,b=a+6*(m+1),d=m*3
    const y=(p[b+1]+p[b+d+1])*.5
    if(y-tree.y>14.1||y-tree.y<3.65)continue
    const x=(p[b]+p[b+d])*.5-tree.x,z=(p[b+2]+p[b+d+2])*.5-tree.z
    const r=hypot(x,z)
    const outward=x*(x+tree.x-(p[a]+p[a+d])*.5)+z*(z+tree.z-(p[a+2]+p[a+d+2])*.5)
    if(r<.85||outward<-.08||r>10.9)continue
    const slot=Math.floor(count*(atan2(z,x)/tau+spin+1))%count
    // Prefer a lower skirt, broken by a few exposed, sun-facing leaders.
    const height=y-tree.y
    const score=r+.39*len-height*(slot%4===0?-.26:.63)+.25*sin((i-first)*3.76+spin)
    if(bins[slot]&&bins[slot].score>=score)continue
    if(y-hill(tree.x+x,tree.z+z)<3.62)continue
    bins[slot]={score,base,m}
  }
  let next=0
  for(const entry of bins){
    if(!entry)continue
    const {base,m}=entry
    const centre=row=>{
      const a=3*(base+(m+1)*row),b=a+3*m
      return [(p[a]+p[b])*.5,(p[a+1]+p[b+1])*.5,(p[a+2]+p[b+2])*.5]
    }
    const root=centre(0),arc=centre(1),tip=centre(2)
    if(root[1]-hill(root[0],root[2])<3.35||arc[1]-hill(arc[0],arc[2])<3.46)continue
    const style=(uv[base*2]>.875?1:0)+(uv[base*2+1]<.5?2:0)
    const site=free[next++%free.length]
    ;(site.rims??=[]).push({root,arc,tip,style})
  }
}

// The petiole moves with its wood. Each tip has its own
// wind weight, natural curl, angle and age. Reuse the game's two-sided
// cuticle, rib lighting, wind field and stable distance coverage.
function blade(g,base,a,L,style,fresh,fall,drag,r){
  const narrow=style===2, wax=style===1
  const pale=fresh&&r()<.63
  const aged=!fresh&&r()<.057
  const color=pale?[.283,.429,.117]:aged?[.28,.302,.095]:
    wax?[.161,.35,.137]:narrow?[.205,.371,.097]:style===3?[.249,.363,.087]:[.176,.352,.104]
  const tint=times(color,.8+.32*r()),pitch=(pale?.12:-.18)+r()*.56-fall
  const w=L*(narrow?.132:wax?.233:style===3?.276:.198)*(.81+.36*r())
  const curl=(narrow?.089:.122)+.172*r(),spin=(r()-.5)*.51,roll=(r()-.5)*1.41
  const shoulder=.68+.46*r(),twist=r()-.5,flutter=.129+.24*r()
  // The rib separates two shoulders. Narrow shoots taper earlier, while
  // a young expanding leaf remains cupped and angled toward the sky.
  // Only the shoulders need three vertices. A single shared vertex at
  // either end removes four subpixel triangles without losing the rib.
  const rows=L<.205?3:4,root=g.f.length
  g.reduce(rows-1,2,L,'leafTip')
  for(let j=0;j<=rows;j++){
    const t=j/rows,u=t**shoulder,edge=sin(PI*u)
    const front=a+spin*t
    const c=drift(base,front,t*L,L*(pitch*t+curl*sin(PI*t)-.086*t**4))
    if(!j||j===rows){
      const end=g.v(c,times(tint,j?1.13:.81),.5,t,drag+flutter*t)
      if(j)g.i.push(end-3,end-2,end,end-2,end-1,end)
      else g.i.push(root+1,root,root+2,root+2,root,root+3)
      continue
    }
    const b=w*(.008+max(0,edge)**(narrow?.85:.66)*(1.26-.47*t))
    const turn=roll*(1.15-t)+twist*t
    for(let s=-1;s<=1;s++){
      const side=s*b*(1+.11*twist*s)
      const lift=side*turn+Math.abs(side)*(pale?.46:.23-.39*t)
      const point=drift(c,front+PI/2,side,lift)
      const i=g.v(point,times(tint,(.77+.34*t)*(s?.94+.079*s:1.089)),
        .5+.5*s,t,drag+flutter*t*(.83+.17*t+.1*s))
      if(j+1<rows&&s<1)g.grid(i,3)
    }
  }
}

function stem(g,points,width,flex){
  const from=g.f.length,n=points.length-1
  g.branch(points,[width,width*.82,width*.55],[.211,.181,.076],n,3,.68)
  for(let j=0;j<=n;j++)for(let s=0;s<4;s++)g.f[from+4*j+s]=flex[j]
  // These short stems fade with their own leaves. Retain the joint rings
  // in the short interval between the strip LOD and complete fade-out.
  const piece=g.pieces.at(-1)
  piece[5]='summit'
  piece[7]={low:g.i.slice(piece[0]),end:g.i.length}
}

export function tipSprig(g,{root,arc,tip,style},seed){
  const r=dice(seed),a=atan2(tip[2]-arc[2],tip[0]-arc[0])
  const distance=hypot(tip[0]-root[0],tip[2]-root[2])
  const scale=min(1.19,.67+.32*distance)
  const L=scale*(style===1?.298:style===3?.215:.253)*(.86+.31*r())
  const hand=r()<.5?1:-1,rise=r()<.27
  const main=[root,mid(root,arc,.63),arc],flex=[0,.014,.043]
  const end=drift(tip,a+hand*.38,L*(.33+.67*r()),L*(rise?.35:-.65))
  const n=4+Math.floor(3*r())
  for(let j=1;j<=n;j++){
    const u=j/n
    main.push(drift(mid(arc,end,u),a+PI/2,hand*.119*sin(4*u)*scale,(rise?.096:-.08)*sin(PI*u)))
    flex.push(.043+.189*u*u)
  }
  stem(g,main,.0166*scale,flex)
  for(let j=1;j<=n;j++){
    const side=hand*(j%2?1:-1)
    const turn=a+side*(.56+.71*r())
    blade(g,main[2+j],turn,L*(.78+.38*r()),style,j===n,rise?.08:.36,flex[2+j],r)
  }
  blade(g,main.at(-1),a-.24*hand,L*.81,style,true,rise?0:.46,flex.at(-1),r)
  // Stagger the fork relative to the original print and let it hang below
  // the silhouette. No repeated fan, cross card or detached petiole.
  const k=3+Math.floor(2*r()),joint=main[k],side=a+hand*(.68+.54*r())
  const q=drift(joint,side,L*.67,L*(r()-.63))
  const tip2=drift(q,side+.32*hand,L*.57,L*(-.2-.57*r()))
  stem(g,[joint,q,tip2],.0124*scale,[flex[k],.17,.23])
  blade(g,q,side+hand*1.04,L*.97,style,false,.35,.17,r)
  blade(g,tip2,side-hand*.68,L*.92,style,false,.68,.23,r)
  blade(g,tip2,side+hand*.41,L*.76,style,false,.47,.23,r)
  blade(g,joint,side+hand*.28,L*.96,style,false,.7,flex[k],r)
  blade(g,q,side-hand*.61,L*.84,style,false,.52,.17,r)
  if(distance>1.12&&r()<.78){
    const j=n+1,back=a-hand*(.59+.42*r())
    const b=drift(main[j],back,L*.58,-.38*L)
    const c=drift(b,back-.32*hand,L*.54,-.54*L)
    stem(g,[main[j],b,c],.012*scale,[flex[j],.215,.262])
    blade(g,b,back+.98*hand,L*.98,style,false,.56,.215,r)
    blade(g,b,back-1.11*hand,L*.93,style,false,.78,.215,r)
    blade(g,c,back-.47*hand,L*.72,style,true,.51,.262,r)
  }
  // An older leaf drugs across the group at the bend. Its axis cuts
  // across the plane of the younger leaves along the outside edge.
  if(!rise)blade(g,arc,a-hand*(1.21+.53*r()),L*1.22,style,false,.92,flex[2],r)
}
