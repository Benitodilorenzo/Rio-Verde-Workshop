// Large leaf sprites with individually attached leaf stem grow in
// a spiral at the young ends. First we determine the locations,
// then the resolution of each card. The handle remains over all stages.
const {min,max,sin,cos,PI,floor,round}=Math
export function endfaecher(B,L){
 B.erste=B.N.length;B.stuetzen=new Set();B.einzeln=0
 const triebe=B.enden.filter(e=>e.sid!=null)
 const n=min(17,max(3,floor(B.maximum/max(1,triebe.length))))
 let zahl=0
 const groesse=[]
 for(const e of triebe){
  const s=B.F.S[e.sid]
  s.halten=true
  const p=s.a,m=p.length,ph=e.w+B.z(-.27,.28)
  const an=min(n,round(B.z(8,12)*L.dichte)),z=B.z(.885,1.092)
  for(let i=0;i<an;i++){
   const t=i/max(1,an-1),platz=max(0,m-1-i*.338),j=floor(platz)
   const a=ph+i*2.39996323+B.z(-.106,.102)
   const f=(t-.47)**2,lang=B.z(2.412,3.126)*(1-1.11*f)*z*L.groesse*(B.blattform.faktor??1)
   const hell=B.z(.79,1.116)*(1.13-.27*t),u=.081*L.farbe
   const c=[(.677+u)*hell,.832*hell,(.994-u)*hell]
   const aus=B.z(.85,.986)
   const ort=p[j].slice(0,3).map((v,k)=>v+((p[j+1]?.[k]??v)-v)*(platz-j))
   const h=(1.073-.989*t+B.z(-.174,.126))*L.flach
   B.karte(ort,a,h,lang,lang*.726*aus*L.breite,floor(B.r()*3),c,{seg:8,knick:.137+.068*sin(a*7),schild:true,haengen:B.z(.276,.433)+.058*t,roll:B.z(-.468,.483),drill:B.z(-.46,.394),bis:3})
   const q=B.laub.teile.at(-1)
   q.sitzend=true
   q.st[0]=[[0,2,4,6,8],[0,1,2]]
   q.st[1]=[[0,2,4,8],[0,1,2]]
   q.st[2]=[[0,4,8],[0,1,2]]
   q.st[3]=q.st[4]=[[0,4,8],[0,2]]
   groesse.push({q,lang})
   querstiel(B.laub,q,lang)
   zahl++
  }
 }
 // First round the tips of large Spreiten. The middle stalk
 // gets its fixed grid already before the distribution of this rest.
 if(B.budget){
  groesse.sort((a,b)=>b.lang-a.lang)
  const {L,holz}=B.budget
  const frei=L.map((v,l)=>v-max(holz[l],l?[0,.6328,.63922,.60977,.5553][l]*v:0)-B.laub.summe(l)-B.blatt.summe(l)-max(21,.025*v))
  for(let l=0;l<=2;l++)for(const j of [6,4,7,5,3,1,2]){
   for(const {q} of groesse){
    const rows=q.st[l][0]
    if(frei[l]<4||rows.includes(j)||l&&!q.st[l-1][0].includes(j))continue
    rows.push(j);rows.sort((a,b)=>a-b);frei[l]-=4
   }
  }
 }
 B.buescheln=zahl
}


// Long leaf stem in the second cross-section.
// View along the edge of the leaf legible. Use the main vein and stem
// the same cutting and wind phase through all five stages.
function querstiel(g,q,L){
 const b=g.u.length/2,st=[0,1,2],grob=[0,2]
 const t={art:'karte',b,br:3,zeilen:3,feld:q.feld,stiel:q,r:L*.0096,sitzend:true,
  st:[st,st,grob,grob,grob].map(z=>[z,[0,2]])}
 g.a=g.z.slice(3*q.b,3*q.b+3)
 for(let j=0;j<=2;j++){
  const i=q.b+j*6+1
  for(let k=-1;k<=1;k++)g.v(g.p.slice(3*i,3*i+3),g.u[2*i]+k*.0039,g.u[2*i+1],g.c.slice(3*i,3*i+3))
 }
 g.a=null;g.teile.push(t)
}
export function stielsetzen(g,q,l){
 const p=g.formen[l],v=g.fuesse[l],a=q.stiel
 const punkt=i=>p.subarray(3*i,3*i+3)
 const mitte=j=>{
  const b=a.b+2*j*a.br
  return a.st[l][1].includes(1)?punkt(b+1):[0,1,2].map(k=>(p[3*b+k]+p[3*b+6+k])*.5)
 }
 for(let j=0;j<=2;j++){
  const b=a.b+2*j*a.br,u=mitte(max(0,j-1)),z=mitte(min(2,j+1)),m=mitte(j)
  const d=[0,1,2].map(k=>z[k]-u[k]),w=[0,1,2].map(k=>p[3*b+6+k]-p[3*b+k])
  const n=[d[1]*w[2]-d[2]*w[1],d[2]*w[0]-d[0]*w[2],d[0]*w[1]-d[1]*w[0]]
  const r=q.r*(1-.076*j)/(Math.hypot(...n)||1)
  for(let k=0;k<3;k++){
   const h=q.b+3*j+k
   for(let i=0;i<3;i++){p[3*h+i]=m[i]+r*(k-1)*n[i];v[3*h+i]=v[3*a.b+i]}
  }
 }
}

