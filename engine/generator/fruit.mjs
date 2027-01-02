// Small, stationary organs on the wood. They all share sight,
// Shadow runs and the triangle account with the other branches.
import {haengewurzeln} from './aerial-roots.mjs'
import {Raster} from './grid.mjs'
import {zufall} from './shapes.mjs'
const {cos,sin,PI,min,max,round,hypot,floor,abs,sqrt}=Math,T=2*PI
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f]
const mal=(a,x)=>a.map(v=>v*x)
const kreuz=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const einheit=v=>mal(v,1/(hypot(...v)||1))
const kl=t=>min(1,max(0,t))
const farbe=(x,y,t)=>x.map((a,i)=>a+(y[i]-a)*kl(t))
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const rund=v=>{
 const a=einheit(kreuz(v,abs(v[1])>.86?[1,0,0]:[0,1,0])),b=kreuz(v,a)
 return t=>add(mal(a,cos(t)),b,sin(t))
}
// All spines are also modeled in the middle distance.
// Their broad base is perpendicular to the wood. Density and length vary
// between the groups, large specimens are built first.
function dorn(raster,q,z,st){
 const {p,fuss,n}=q
 const L=z(.024,.061),R=L*z(.354,.596),u=einheit(add(n,[0,1,0],z(-.306,.263)))
 const kreis=rund(n),ph=z(0,T),ton=z(.736,1.133)
 const basis=add(fuss,n,-.0039),spitze=add(p,u,L),farbe0=mal([.545,.446,.338],ton),schwarz=mal([.135,.083,.061],ton)
 raster.flaeche(st,(t,a,l)=>{
  const w=ph+a*T
  const seit=kreis(w)
  const m=add(mal(basis,1-t),spitze,t)
  const r=R*(1-t)*(1.31-.783*t)*(1+.108*sin(2*w+ph)+.041*sin(3*w-1.6*ph))
  const aus=t===1?spitze:add(m,seit,r)
  const normal=t===1?u:einheit(add(seit,u,.283+.781*(1-t)))
  return {p:aus,n:normal,c:farbe(farbe0,schwarz,.172+.903*t+.107*cos(w+ph)),uv:[a,t]}
 },{art:1,hinten:true,rest:fuss})
 return {spitze,r:R,l:L}
}
// The fruit stalk is only almost radially outward.
// the fruit body is below. Ribs and direction of growth remain
// through the five networks.
function frucht(raster,q,z,st,B){
 const {p,fuss,n}=q,M=B.massstab
 const u=einheit([n[0],.25*n[1],n[2]])
 const L=z(.145,.259)/M,R=L*z(.183,.243),stiel=L*z(.133,.195)
 const seite=einheit(kreuz(u,[0,1,0]))
 const basis=add(add(p,u,stiel),[0,1,0],stiel*z(-.24,.11))
 const v=einheit(add(add([0,-1,0],u,z(.371,1.03)),seite,z(-.367,.367)))
 const h=einheit(kreuz(v,seite)),g=einheit(kreuz(v,h))
 const ph=z(0,T),twist=z(-.229,.229),sichel=z(-.122,.158)
 const weg=t=>add(add(basis,v,L*t),seite,R*sichel*sin(t*PI))
 const b=weg(.5),r=B.holz(b,R+.056)
 if(r&&r.d<R*1.098)return
 for(const o of B.fruchtorte)if(o.mitte){
  if(dist(o.mitte,b)<(o.r+R)*1.467||dist(o.spitze,b)<o.r+R||dist(o.mitte,weg(1))<o.r+R)return
 }
 const reif=z(0,1),hell=z(.895,1.032)
 const ton=mal(reif<.237?farbe([.166,.275,.068],[.466,.419,.103],reif*3.86):
    reif<.785?farbe([.277,.065,.132],[.663,.143,.074],(reif-.237)*1.794):
    farbe([.769,.283,.061],[.922,.644,.159],(reif-.785)*4.598),hell)
 const kurz=einheit(add(basis,fuss,-1)),kreis=rund(kurz)
 const leiste=a=>1+.098*cos(10*a)+.028*cos(5*a)-.021*cos(20*a)
 const breite=t=>max(0,sin(PI*t**.861))**.739*(.948+.138*sin(t*PI+.644))*(1-.241*kl((t-.668)*3.1))
 const jahre=z(.137,.39)
 raster.flaeche(st,(t,a,l)=>{
  const s=a*T+ph,w=s+t*twist
  if(t===0)return {p:fuss,n:kurz,c:[.324,.286,.147],uv:[a,-.25]}
  // In the last stage, the first shoulder and foot form
  // together the short stem.
  const i=t*st[l][0]
  if(i<1.01&&l<=2)return {p:add(add(basis,v,.018*L),kreis(s),.155*R),n:kreis(s),c:[.498,.391,.185],uv:[a,-.007]}
  const j=l<=2?(i-1)/(st[l][0]-1):t
  const d=kl(j),e=.003
  const k=leiste(s),breit=breite(d),rad=R*breit*(1+(k-1)*(l===0?1:l===1?.579:.167))
  const quer=add(mal(h,cos(w)),g,sin(w)),bieg=add(mal(g,cos(w)),h,-sin(w))
  const m=weg(d),Q=add(m,quer,rad)
  const dn=R/L*k*(breite(kl(d+e))-breite(kl(d-e)))/(2*e)
  const nr=.36*(leiste(s+e)-leiste(s-e))/(2*e)
  const normal=t===1?v:einheit(add(add(quer,bieg,-nr),v,-dn))
  const glanz=(.82+.142*sin(d*PI)+.086*cos(5*s)+.117*(k-1))*(1-.157*kl((d-.852)*7))
  const c=farbe(mal(ton,glanz),[.323,.191,.063],jahre*kl((d-.91)*12))
  return {p:Q,n:normal,c,uv:[a,d]}
 },{art:2,vorne:true,hinten:true})
 return {spitze:weg(1),achse:v,r:R,l:L,mitte:b,reif}
}
const kosten=(s,doppelt)=>s?(2*s[0]-(doppelt?2:1))*s[1]:0
export function organe(B,platz,holz){
 const k=B.organe
 if(!k||!B.ortstest)return null
 const ras=new Raster(),r=zufall((k.saat^0x745aa1)|0),z=(a,b)=>a+r()*(b-a)
 const haut=B.oberflaeche,G=B.F.o.gabel
 const halt=B.zweig.teile.filter(t=>t.knoten&&B.N[B.N[t.knoten[0]].e]?.fest).length
 // Reserve curvature before optional extra facets on spines. Their number,
 // attachment and minimum profile stay unchanged. One cut through a
 // persistent triangular tube adds twelve triangles.
 const bends=B.zweig.teile.reduce((sum,t)=>sum+(t.knoten&&B.N[B.N[t.knoten[0]].e]?.fest
  ?min(t.e.length-2,max(0,Math.ceil(t.lang/.86)-1)):0),0)
 const curved=12*bends
 const frei=platz.map((a,l)=>max(0,a-max([448,352,215,146,132][l],halt*(l===4?3:6))-(B.bogenkosten?.[l]??0)-[32,18,24,16,10][l]*(B.nischen?.length??0)))
 if(B.luft){
  haengewurzeln(B,holz,platz,ras)
  for(let l=0;l<=4;l++)frei[l]-=ras.kosten[l]
 }
 const sitze=B.fruchtorte=[]
 const triebe=B.aufsaetze??[]
 function wachse(n,typ){
  const exemplare=typ==='frucht',mittel=exemplare?.635:.082
  const st=exemplare?[[12,20],[9,10],[6,7],[5,5],[4,4]]:[[1,7],[1,4],[1,3],[1,3],null]
  if(exemplare){
   for(let l=0;l<=4;l++){
    while(kosten(st[l],true)*n>frei[l]){
     let [y,x]=st[l]
     if(y<=3&&x<=3)break
     if(x>y)x--;else y--
     st[l]=[y,x]
    }
   }
  }else{
   // The smallest spines no longer visible in the last net
   // Slowly, except for its origin in the bark.
   n=min(n,...[0,1,2].map(l=>floor(frei[l]/kosten(st[l],false))))
  }
  const N=haut.length/6,anfang=n
  const ph=z(0,T),f=exemplare?.931:.32
  for(let j=0;j<min(18000,anfang*67+480)&&n>0;j++){
   const h=floor(r()*N)*6,y=haut[h+1]
   if(y<f||y>G*(exemplare?.934:.831))continue
   const p=[haut[h],y,haut[h+2]],u=[haut[h+3],haut[h+4],haut[h+5]]
   const [,x,z0,a]=B.F.mitte(y)
   if(hypot(p[0]-x,p[2]-z0)>1.65*a||abs(u[1])>(exemplare?.318:.393))continue
   if((p[0]-x)*u[0]+(p[2]-z0)*u[2]<.669*a)continue
   if(!exemplare&&r()<.21+.171*sin(y*3.48+ph+p[2]*6.24))continue
   if(sitze.some(o=>dist(o.p,p)<mittel*(exemplare?.781:.77+.232*sin(ph+y*6.4+p[0]*3))))continue
   if(triebe.some(o=>dist(o,p)<(exemplare?.686:.082)))continue
   const tiefe=B.ortstest(p,u)
   if(tiefe==null)continue
   const q={p,n:u,fuss:add(p,u,tiefe),typ}
   const auf=st.map((s,l)=>s&&kosten(s,exemplare)<=frei[l]?s:null)
   if(!auf[0]||exemplare&&!auf[4])break
   // Round profile of large cones. Additional rings preferred in
   // Eye level, without risk of density and without saving on spines.
   if(!exemplare){
    if(frei[0]-7*n-curved>=14&&y<3.51)auf[0]=[2,7]
    else if(frei[0]-7*n-curved>=1)auf[0]=[1,8]
    if(frei[1]-4*n-curved*.32>=1)auf[1]=[1,5]
   }
   for(let l=1;l<5;l++)if(!auf[l-1])auf[l]=null
   if(exemplare&&!auf[4])break
   const form=(exemplare?frucht:dorn)(ras,q,z,auf,B)
   if(!form)continue
   sitze.push({...q,...form,st:auf});n--
   for(let l=0;l<5;l++)frei[l]-=kosten(auf[l],exemplare)
  }
 }
 if(k.schoten)wachse(k.schoten,'frucht')
 if(k.stacheln)wachse(round(579*k.stacheln),'stachel')
 return ras
}

