
// A stem with a final rosette can be individually or in a nest
// All wedels, leaf sheaths and stilts use the same guide axis.
// Curve parameters t run from the attachment to the tip of the organ.
import {tau,up,kl,s,dist,sk,norm,plus,sum,kreuz,ebene,bogen,tangente,farbe,mischen} from './surfaces.mjs'
import {WEDEL} from './frond-map.mjs'
import {Wurzelraum} from './root-space.mjs'
const {abs,min,max,cos,sin,PI,floor,round,hypot,sqrt,exp,atan2}=Math
const finger=[[2,3],[3,3],[4,4],[6,5],[8,6],[12,7],[17,9],[23,12],[32,15]]
const nass=[[4,6],[6,7],[9,9],[12,11],[16,12],[23,15],[32,18],[45,22],[72,28]]
const wedel=[[4,2],[6,2],[8,4],[12,4],[14,6],[18,8],[23,10],[28,14],[32,18],[45,20]]
const fan=[[2,6],[2,8],[3,10],[4,13],[5,18],[6,22],[8,30],[10,36],[14,50],[17,66]]
const stiel=[[2,3],[3,3],[4,4],[5,5],[7,6],[9,8],[12,10],[16,14]]
const dichtesRohr=[[6,4],[7,4],[9,5],[11,7],[15,8],[21,11],[29,14]]
const trichter=[[8,5],[10,6],[12,7],[14,9],[17,13],[25,16],[36,19]]
const blattfuss=[[3,4],[4,5],[5,7],[7,10],[10,14],[14,20],[17,28]]
const kleinrohr=[[1,3],[2,3],[3,4],[4,5],[6,6],[8,7]]
const kraus=[[2,3],[3,3],[4,4],[6,5],[9,7],[14,8],[19,10],[24,14]]
const haupt=[[7,8],[9,10],[12,13],[18,16],[22,20],[30,22],[40,24],[56,26],[88,28],[128,32]]
const erde=[.439,.329,.218],braun=[.341,.224,.117],silber=[.775,.753,.603]
const pfad=(f,r,n=32)=>Array.from({length:n+1},(_,i)=>[...f(i/n),typeof r==='function'?r(i/n):r])
const zehe=(p,a,l,t)=>[p[0]+l*t*cos(a),p[1]*(1-t)**1.51-.138*t,p[2]+l*t*sin(a)]
function stuetzring(o,h,raum){
 const {wurzeln:W,knubbel:K,bewuchs:V}=o.p
 const z=o.quellen.wurzeln,k=o.quellen.knubbel,A=h.achse,R=h.r,H=h.fuss
 const hoch=W.art==='sporn',pinsel=W.art==='pinsel',dicht=W.buendel>0
 const n=round(W.zahl*(pinsel?2.03:dicht?1.47:hoch?1.22:1)*(.51+.49*h.faktor))
 const x0=z(0,tau),strecke=hoch?H*(dicht?.492:.562):pinsel?.482:.484
 const anzahl=h.j&&!hoch?min(n,pinsel?10:4):n
 for(let j=0;j<anzahl;j++){
  const w=x0+tau*(j+z(-.152,.152))/anzahl
  const pro=(j*.61803398875+.112)%1,dreh=z(-.313,.313)*W.schwung
  const y=hoch?H*(.672+.409*pro):pinsel?H*(.46+.653*pro):H*z(.553,1.08)
  const ortschaft=kl((y-h.start)/(h.holz-h.start)),p=A(ortschaft)
  const l=strecke*W.weite*z(.9,1.158)*(.662+.479*pro)*h.faktor+R*.6
  // The basic shape of the cone is preserved.
  // on the strength of a shaft and age of individual root.
  const dick=(hoch?(dicht?.307:.343):pinsel?.197:.216)*R*W.dicke*z(.83,1.12)*(hoch?.82+.31*pro:1)
  const ende=z(.129,.256),a=ebene(w),u=ebene(w+PI*.5)
  const knick=z(.067,.181)*W.schwung,phase=z(0,tau),liegend=!hoch&&!pinsel
  const fuss=plus(p,a,(hoch?.256:.069)*R)
  const entwurf=(f,bieg,tief)=>t=>{
   const lauf=t*(1+.066*sin(t*PI+phase)*sin(t*PI))
   const r=liegend?l*t:l*(.831*lauf+.169*s(lauf)+.052*(1-exp(-t*18))*(1-t))
   const bogen=hoch?l*W.schwung*(dicht?.038:.081)*sin(PI*t):0
   const x=(r+.124*R*sin(PI*t)+knick*R*sin(14*t+phase)*sin(PI*t)+bogen*(.44+cos(4.5*t+phase)))*f
   const z=l*(dreh*.268+.013*sin(9*t+phase)*W.schwung)*sin(t*PI)*s(3.13*t)+x*bieg+bogen*.68*sin(6.7*t+phase)
   const y=fuss[1]*(1-t)**(liegend?2.45:hoch?.853:.96)-ende*tief*(.69*t+.31*t*t)
   return [fuss[0]+x*a[0]+z*u[0],y,fuss[2]+x*a[2]+z*u[2]]
  }
  const grunddicke=t=>dick*(1.02+(hoch?.62:.399)*exp(-12*t)-.328*t+.058*sin(t*20+phase)+.029*cos(39*t+phase)+.203*s((t-.81)*6)+(hoch?.18*exp(-((t-.09)**2)/.006):0))
  function* moeglich(){
   const delta=tau/anzahl
   yield {achse:entwurf(1,0,1),dicke:grunddicke}
   for(const [f,tief,r] of [[1,1,1],[1.157,.97,.99],[.82,1.116,1],[1.19,.86,.906],[.72,1.274,.944],[.596,1.35,.927]])for(const a of [0,.119,-.119,.235,-.235,.397,-.397]){
    if(a===0&&f===1)continue
    yield {achse:entwurf(f,delta*a,tief),dicke:t=>grunddicke(t)*(1-(1-r)*s(5*t))}
   }
  }
  const {achse:richtung,dicke:breite}=raum.waehle(h,null,moeglich())
  // Same basic tint at the base as on the shaft. Age, soil moisture
  // and longitudinal fibers only use on the exposed root.
  const ansatz=sk(silber,h.ton*(.917+.084*s(ortschaft*6)))
  const ton=sk(pinsel?farbe([.49,.328,.271],[.815,.26,.127],s((pro-.413)*2.1)):hoch?dicht?[.432,.395,.346]:farbe([.48,.446,.357],[.725,.707,.612],pro):[.515,.434,.33],z(.875,1.124))
  const grund=(t,w)=>{
   const teint=.998+.065*sin(5*w+phase)+.073*sin(15*t+phase)+.074*cos(w*2)
   const alter=farbe(sk(ton,teint),[.328,.302,.227],s(t**3)*.7)
   return farbe(ansatz,alter,s((t-.064)*3.58))
  }
  const q=o.rohr('Stützwurzel','bark',hoch?trichter:pinsel?finger:kleinrohr,hoch?4.493:pinsel?.792:.382,richtung,breite,grund,{
   phase,neigung:z(-.6,.6),rippen:(t,w)=>1+(.064*sin(4*w+1.54*t+phase)+.046*cos(3*w-5*t))*sin(PI*t),patina:(t,w)=>V.moos*(.426+.31*sin(3*w+phase)+.35*t),artnr:11,wurzel:true,elter:h.stamm,ort:ortschaft
  })
  raum.belege(h,null,q)
  o.B.F.S.push({art:0,stelze:1,a:pfad(richtung,breite),wurzel:q})
  if((hoch||pinsel)&&W.geflecht>0&&z()<W.geflecht){
   const b=pinsel?z(.391,.576):z(.548,.795),e=richtung(b),seite=z()>.5?1:-1
   const dx=z(.254,.576)*(hoch?1:.45),beta=z(.423,.947)
   const dicke=t=>breite(b)*(.837-.358*t)
   function* zehen(){
    for(const f of [1,1.324,.74,1.63])for(const a of [beta,-beta,.358,-.358,1.157,-1.157,.112,-.112]){
     yield {achse:t=>zehe(e,w+seite*a,dx*f,t),dicke}
    }
   }
   raum.seiten.push(()=>{
    const seite=raum.waehle(h,q,zehen())
    if(!seite)return
    q.ring=b
    const ast=o.rohr('Wurzelgabel','bark',finger,.751,seite.achse,dicke,(t,g)=>grund(.676+.324*t,g),{artnr:11,wurzel:true,elter:q,ort:b})
    raum.belege(h,q,ast)
   })
  }
  // Small bumps and blunt spines are connected to their root.
  // They also remain roughly in the same place of the root curve.
  if(hoch&&K.stacheln>0)for(let l=0;l<round(55*K.stacheln);l++){
   const t=k(.089,.872),ort=richtung(t),d=tangente(richtung,t),s=norm(kreuz(d,k(.2,.8)>.5?a:u))
   const w=k(-PI,PI),v=plus(sk(s,cos(w)),kreuz(s,d),sin(w))
   // The base is only little in the wood, so that the cone also
   // remains visible and anchored in a rough cross-section.
   const a0=plus(ort,v,breite(t)*.69),wuchs=norm(plus(v,up,k(-.53,.135)))
   const lang=k(.013,.041),b=plus(plus(ort,v,breite(t)*.983),wuchs,lang)
   const optional={wert:lang*.741}
   o.rohr('Wurzelstachel','bark',[[1,3],[1,4],[2,4],[2,6]],.087,u=>sum(a0,b,u),u=>(1-u)*lang*.56,u=>farbe(sk(ton,.488),[.794,.706,.478],u),{artnr:13,hinten:true,optional,elter:q,ort:t})
  }
 }
}
function schacht(o,j,n,w){
 const {stamm:S,wurzeln:W,bewuchs:V}=o.p,z=o.quellen.stamm,g=o.quellen.bewuchs
 const faktor=j?z(.59,.927):1,neigung=j?z(.52,1.21):n>1?z(.016,.259):0
 const H=8.77*S.hoehe*(S.stauchung??1)*faktor
 const fuss=min(H*.685,(W.art==='sporn'?2.15:W.art==='pinsel'?.526:.19)*W.hoehe*(.629+.371*faktor))
 const start=W.art==='sporn'?fuss*.521:-.231
 const scheide=min(.31*H,S.scheide*faktor),holz=H-scheide
 const R=.179*S.dicke*min(1.19,.783+.217*faktor)
 const phase=z(0,tau),bieg=z(.13,.41)*S.biegung*min(1,H/4),sturz=z(-.41,.84)*S.biegung
 const weg=j?R*max(2.94,1.243/max(.174,sin(PI/max(2,n-1))))*max(1.038,S.spreizung):0,aus=j?neigung*S.spreizung*min(2,H*.217):0
 const radial=ebene(w),quer=ebene(w+PI*.5),drall=z(-.31,.31)
 const mitte=y=>{
  const t=kl((y-start)/(H-start)),q=s(t)
  const r=weg+aus*(.23*t+.77*s(t*1.35))+(sturz*.21*q+bieg*(sin(t*3.23+phase)*t+q*.17))*(j?.31:1)
  const v=drall*bieg*t+.147*bieg*sin(t*5.73)*t
  return [r*radial[0]+v*quer[0],y,r*radial[2]+v*quer[2]]
 }
 const achse=t=>mitte(mischen(start,holz,t))
 const ton=g(.944,1.09),spur=g(0,tau),riff=S.furchen
 const dicke=t=>{
  const unten=exp(-t*18),wulst=S.bauch*exp(-(((t-S.bauchlage)*4.7)**2))
  const a=1-.112*t+.15*s((t-.842)*6.32)+wulst+.021*sin(t*17+phase)+.016*cos(t*9-phase)
  const b=W.art==='sporn'?Math.pow(s(t*min(36,(holz-start)/(.205*fuss))),.41):1+.412*unten
  return R*a*b
 }
 const stamm=o.rohr('Schaft','bole',n>3?dichtesRohr:haupt,min(28,1.14*H*sqrt(R/.138)*(j?.67:1)+1.62),achse,dicke,
  (t,w)=>sk(silber,ton*(.917+.084*s(t*6))*(.991+.021*sin(w*3+t*2.7+phase))),{
   vorne:W.art==='sporn',ring:W.art==='sporn'?min(.311,.127*fuss/(holz-start)):null,rippen:(t,w)=>1+riff*(.02*sin(w*3+phase)+.014*sin(w*5-t*3.8)),
   patina:(t,w)=>V.moos*(.075+.264*sin(t*17+spur)*sin(w+spur)+.521*exp(-t*11)),
   // In a nest, the scars follow the respective shaft.
   // The same height of growth does not mean the same age for two shoots.
   koordinate:(t,x)=>{
    const y=mischen(start,holz,t)
    if(n===1)return [x,y]
    const b=y*(1.015+.086*cos(phase)+.084*(1-faktor))+.592*j+.184*spur
    const weg=b*(S.massstab??1)
    return [x,weg+.011*sin(6.23*weg+phase)+.019*sin(2.36*weg+spur)]
   },phase
  })
 const schaft={ton,faktor,H,fuss,holz,start,r:R,j,w,achse,dicke,mitte,stamm}
 o.staemme.push(schaft)
 const F=o.B.F
 if(!j){
  F.R=R;F.o.gabel=H
  F.mitte=y=>{const [x,,z]=mitte(y);return [y,x,z,dicke(kl((y-start)/(holz-start)))]}
 }else F.S.push({pfeiler:true,art:0,a:pfad(t=>mitte(H*(1-t)-.195*t),R)})
 // Coloured crown shaft. The bottom sheath includes the last
 // Scar ring, the bud area is completely closed.
 const z0=holz-min(R*.42,.087);schaft.z0=z0
 const gruen=farbe([.334,.521,.169],[.553,.332,.216],S.rot)
 const grund=scheide>0?gruen:[.422,.354,.192]
 const r0=dicke(1)
 const fn=t=>mitte(mischen(z0,H+.39*R,t))
 schaft.herz=o.rohr('Kronenschaft','bark',n>3?kraus:nass,.984+scheide*1.37,fn,
   t=>r0*(1.07+.117*sin(t*PI)-.18*t)*(1-s((t-.84)/.16)),(t,a)=>{
    const reife=s(t*5)
    return sk(farbe([.492,.393,.203],grund,.28+.72*reife),.921+.126*sin(t*PI)+.061*sin(a*7+t)+.073*cos(3*a+phase))
   },{hinten:true,elter:stamm,ort:1,artnr:5,phase})
 return schaft
}

function kranz(o,h){
 const {aeste:A,blaetter:L,stamm:S}=o.p,F=WEDEL[L.form],g=o.quellen.aeste,z=o.quellen.blaetter
 const f=h.faktor
 const N=max(4,round(A.zahl*2*L.dichte*(.736+.264*f))),ph=g(0,tau),M=o.B.massstab
 const fasan=!!F.faecher,hoehe=h.H
 const kompakt=o.B.budget.L[4]<1740&&S.zahl>1
 // The almost straight section of a fan stem comes in the
 // the broadest view with the direct connection of both approaches.
 const stab=kompakt||fasan&&o.B.budget.L[4]<1000
 const klein=kompakt||S.zahl>2
 const bogenlaenge=3.884*A.laenge*(.67+.33*f)*L.groesse
 
 // From spear to lower, older waders. A small deviation
 // from the Golden Angle keeps adjacent vintages apart.
 for(let j=0;j<N;j++){
  const alter=(j+.26)/(N-.43),intensitaet=s(alter),jung=s(1-alter*5)
  const w=ph+j*2.39996323+g(-.108,.108)
  const fuss=hoehe-min(.343*hoehe,h.r*(.03+1.93*alter)+(kompakt?min(3.25,.39*hoehe)*alter**1.38:0))
  const altwedel=s((alter-.748)*4.34)
  const hang=fasan?.265+.362*altwedel:1
  const anstieg=min(1.526,1.467-(fasan?1.33:1.426)*alter+.398*(A.steil-1)+g(-.095,.095))
  const nieder=min(2.404,(.319+1.582*Math.pow(alter,.686))*hang*A.knorrig*g(.924,1.168)/L.flach)
  const drall=g(-.163,.183),welle=g(-.041,.039),k=g(0,tau)
  const richtung=t=>ebene(w+drall*t*t,anstieg-nieder*t**1.153+welle*sin(t*9+k))
  let laenge=bogenlaenge*(1-.277*jung+.049*sin(PI*alter))*g(.906,1.087)
  const start=h.mitte(fuss)
  // Older outer wedels must swing above the ground.
  let bahn=bogen(start,richtung,laenge)
  if(bahn(1)[1]<.294){
   laenge*=max(.16,(fuss-.316)/(fuss-bahn(1)[1]))
   bahn=bogen(start,richtung,laenge)
  }
  const blattab=fasan?g(.46,.578):g(.122,.213)
  const blattLaenge=(1-blattab)*laenge
  const hell=z(.81,1.12)*(1-.166*intensitaet)
  const dreher=z(-.207,.207),auf=z(-.083,.113),wellig=z(0,tau)
  const gruen=farbe([.141,.272,.093],[.273,.426,.094],.5+.5*L.farbe)
  const sommer=farbe(gruen,[.386,.481,.132],.71*jung)
  const c=sk(fasan?farbe(sommer,[.398,.257,.131],.729*altwedel**2):F.endpaar?farbe(sommer,[.097,.231,.118],.312):sommer,hell)
  const feder=z(.845,1.086)*(.379+.621*(1-jung))*F.b*L.breite*laenge*.242
  const stielton=farbe([.697,.546,.262],[.411,.592,.169],1-alter)
  const achse=t=>bahn(t*blattab)
  const R=min(.061,h.r*.34)*A.dicke
  const radius=t=>kompakt&&t===1?0:R*(1.15-.697*t+.29*exp(-16*t))
  // Continue the petiole beneath the first pinnae, or into the fan's
  // central fold. The leaf still starts at its original wind attachment.
  // A shared cross-section there prevents the coarse tube from cutting
  // across the curve when a ring disappears in the next mesh.
  const reach=min(fasan?.23:.19,max(.082,R*8/blattLaenge))
  const joint=kompakt?.5:fasan?.78:.64
  const progress=t=>kl((t-joint)/(1-joint))
  let midrib
  const axis=t=>t<=joint?achse(t/joint):midrib(reach*progress(t),.5)
  const section=t=>{
   const u=min(1,t/joint)
   const base=R*(1.15-.697*u+.29*exp(-16*u))
   return base*(1-.18*s(u))*(1-progress(t))**1.18
  }
  const grade=kompakt?kleinrohr:stab?kleinrohr.slice(1):stiel
  // The spare patina channel stores the one-based frond ID. Neutral
  // (128 after packing) stays untagged for other organs and older meshes.
  const frond=o.frondCount=(o.frondCount??0)+1
  const st=o.rohr('Blattstiel','bark',grade,kompakt?.85:klein?.62:1.415,axis,section,
    (t,a)=>sk(farbe(stielton,c,.8*s((t-.37)/.63)),(.648+.336*t+.107*cos(a))*(.87+.13*hell)),{
     hinten:true,ring:kompakt?null:joint,artnr:5,elter:fuss>=h.z0?h.herz:h.stamm,ort:fuss>=h.z0?(fuss-h.z0)/(h.H+.39*h.r-h.z0):(fuss-h.start)/(h.holz-h.start),seite:ebene(w+PI*.5),
     patina:frond<=125?frond*2/255-1:0,
     koordinate:(t,x)=>[x,min(1,t/joint)+reach*progress(t)],
     neigung:dreher,rippen:(t,a)=>1+.189*cos(2*a)+.117*sin(a)*t})
  if(kompakt){
   // The smallest clumping palms may have just one triangular cone
   // per distant stalk. Its tip must meet the first row of the leaf.
   const point=st.fn
   st.fn=(t,x,l,j)=>{
    if(l==null)return point(t,x)
    const n=st.st[l][0],k=round(joint*n)
    if(n===1&&j===1)return {...point(1,x),p:achse(1),uv:[x,1]}
    return point(j<=k?joint*j/k:mischen(joint,1,(j-k)/(n-k)),x)
   }
  }
  o.B.F.S.push({ast:true,art:0,elter:-1,a:pfad(achse,radius,14),stiel:st})
  const winkel=fasan?z(1.42,1.956)*L.breite:0
  for(let l=0;l<F.lagen;l++){
   const rollen=(l?.792:-.344)*(F.lagen-1)+dreher
   const nick=F.fall*z(.83,1.132)
   const farbwert=sk(c,l?1.082:1)
   const breite=feder*z(.858,1.094)*(l?.897:1)
   const cache=new Map()
   const lage=(t,x)=>{
    let q=cache.get(t)
    if(!q){
     const u=mischen(blattab,1,t),d=richtung(u)
     const a=norm(kreuz(d,up)),b=kreuz(a,d),schr=rollen+auf*t+.098*sin(t*6+wellig)*s(t*4)
     const seit=plus(sk(a,cos(schr)),b,sin(schr))
     const hoch=norm(kreuz(seit,d))
     const ach=bahn(u),wuchs=kompakt?.63+.37*sin(PI*t):.203+.797*sin(PI*(.03+.965*t**.79))**.561
     q={seit,hoch,d,ach,r:breite*wuchs};cache.set(t,q)
    }
    const {seit,hoch,d,ach,r}=q,a=2*x-1,f=abs(a)
    if(fasan){
     // Costapalmat. The side folds go off at the end of the stem.
     // A longer middle keel reaches into the compartments.
     const e=winkel*a,welle=.056*sin(a*2.83*PI+wellig*t-.44)*(.4+.6*t)+.021*sin(a*4.43*PI+wellig+t*1.75)
     const bogen=blattLaenge*(.00004+.99996*t)*(.864-.22*f**3+.021*sin(a*12+wellig)*t*t)
     const x=plus(plus(ach,seit,sin(e)*bogen),d,(cos(e)-1)*bogen-.142*blattLaenge*t*f)
     return plus(x,hoch,bogen*(welle-.282*f**1.43+.146*(1-f)**4*(1-.643*t))-blattLaenge*nick*t**3*(.19+.45*f))
    }
    const fall=nick*f**1.924*(kompakt?.76:1)
    const los=.073*sin(t*14.72+wellig+a*1.78)*f+.059*sin(t*36.2+wellig)*f
    const k=plus(ach,seit,r*(.5*a)*(1-.368*fall+.033*sin(t*21)*f))
    const y=plus(k,hoch,r*(.126*f*abs(a)-.596*fall+(los+.075*sin(t*10)*f)*(kompakt?.229:1)))
    return plus(y,d,.039*r*f*sin(20*t+3*a))
   }
   if(!l)midrib=lage
   const ton=(t,x)=>sk(farbwert,(.892+.193*t+.028*sin(PI*x))*(1-.056*abs(x-.5)))
   const folge=fasan?fan:kompakt?[[3,2],[4,2],[6,2],[8,2],[10,2],[12,2],[14,2],[14,4],[18,4]]:wedel
   o.blatt(fasan?'Fächer':'Fieder',folge,(fasan?12.42:6.16)*(l?.799:1)*(.493+.507*f)*(.726+.274*laenge/4)*(kompakt?.697+.97*alter:1),lage,ton,{
    feld:F.lagen===2?l:(j+h.j)%3,wind:(t,x)=>min(1.45,.42*blattLaenge)*t**1.27*(.897+.152*abs(2*x-1)),
    elter:st,ort:joint,ansatz:achse(1),blatt:true
   })
  }
 }
}
const FRUCHT={
 blau:[.136,.081,.166],kupfer:[.893,.424,.06],karmin:[.596,.118,.049],
 hell:[.294,.386,.137],dunkel:[.207,.138,.101],schwarz:[.063,.047,.061],rost:[.566,.25,.096]
}
function fruechte(o,h){
 const K=o.p.knubbel,z=o.quellen.knubbel
 if(!K.menge||!K.frucht||h.j&&h.faktor<.8)return
 // Blossoms appear first on the two oldest stalks.
 if(o.p.stamm.zahl>4&&o.B.budget.L[4]<1440&&
    o.staemme.filter(k=>k.faktor>h.faktor).length>=2)return
 const N=round(K.menge),platz=o.B.budget.L[4],w0=z(0,tau)
 for(let j=0;j<N;j++){
  const a=w0+j*tau/N+z(-.153,.211),x=h.mitte(h.holz-.314*h.r-j*.27*h.r)
  const L=K.groesse*z(.787,1.129),wert=z(.858,1.191),v=ebene(a),quer=ebene(a+PI*.5)
  const radius=min(.052,.15*h.r),t0=h.r*1.22+.346*L
  const rot=K.frucht==='schwarz'?[.81,.269,.047]:[.508,.43,.164]
  const traeger=t=>plus(plus(x,v,t0*t),up,L*(.216*t-.269*t*t))
  const st=o.rohr('Fruchtstiel','bark',platz<1440?kleinrohr:stiel,.761,traeger,t=>radius*(1.1-.37*t),rot,{artnr:5,elter:h.stamm,ort:(x[1]-h.start)/(h.holz-h.start)})
  const mitte=traeger(1),farbe0=sk(FRUCHT[K.frucht],wert)
  const rund=platz>1490?3:2
  for(let g=0;g<rund;g++){
   const w=PI*g/rund+a+.54,r=ebene(w),k=ebene(w+PI*.5)
   const weit=L*z(.248,.567),lang=L*z(.624,.939)
   const auf=z(-.109,.114),licht=z(.824,1.123)
   const feld=(t,u)=>{
    const x=plus(plus(mitte,v,.11*L*t),up,-lang*t)
    const p=plus(x,r,(u-.5)*weit)
    return plus(p,k,auf*t*L+.138*L*abs(u-.5)*sin(t*PI))
   }
   o.blatt('Fruchtstand',[[2,2],[3,2],[4,2],[6,4],[9,6],[12,8]],.821,feld,(t,x)=>sk(farbe0,licht*(1.114-.164*t)),{feld:3,elter:st,ort:1,ansatz:mitte,wind:.078})
  }
 }
}
// After the waste of a weddle, a short, fibrous
// The distances follow the same vintages as the schopf.
function reste(o,h){
 const {lianen:L,stamm:S}=o.p,z=o.quellen.lianen
 const n=round(13*L.menge*h.faktor),ph=z(0,tau)
 const kurz=o.B.budget.L[4]<1110
 const kragen=kurz?[[2,3],...blattfuss]:blattfuss
 for(let j=0;j<n;j++){
  const w=ph+j*2.39996+z(-.142,.142),d=ebene(w),u=ebene(w+PI*.5)
  const cp=1-h.r*(.713+j*.393)/h.holz
  const p=h.achse(cp),r=h.dicke(cp),l=r*z(1.76,3.669)*L.dicke
  const schief=z(-.46,.8),c=sk(braun,z(.764,1.173))
  // The lower leaf base is wide and covers the shaft.
  // dry rest pinches away sideways and ends in a frayed,
  // The rough shape also closes the fracture surface.
  const kurve=t=>{
   const a=plus(plus(p,d,r*(.447+.738*s(t*1.319))+l*.232*t),u,r*t*t*schief*.67)
   return plus(a,up,l*t*(.827-.31*t+schief*.347-.063*s(3*t-1.6)))
  }
  const optional={wert:l+.31}
  const matte=(t,a)=>sk(farbe(c,[.747,.586,.324],.497*s(t)),.912+.146*sin(9*a+w)+.084*cos(5*a-2*t))
  const q=o.rohr('Blattfuß','bark',kragen,kurz?1.236:.674,kurve,t=>r*(.554-.323*t)*(1-s((t-.674)/.326)),matte,{
   artnr:6,seite:u,neigung:schief*.268,hinten:true,rippen:(t,a)=>(.843-.374*cos(2*a))*(1+.085*sin(9*a+w)*s(t*4)),optional,elter:h.stamm,ort:cp
  })
  for(let i=0;i<round(L.faeden*4);i++){
   const ansatz=z(.435,.723)
   // The fiber bundle hangs even with a very coarse leaf base
   // always at the same closed cross-section.
   if(kurz)q.ring??=ansatz
   const h=q.ring??ansatz,a=kurve(h),b=z(-.226,.226),e=z(.273,.975),f=z(.14,.37)*l
   // The torn fiber bends continuously under its weight.
   const achse=t=>plus(plus(plus(a,u,b*t+.021*sin(t*PI)*sin(t*5+w)),d,f*t*(1.9-.9*t)),up,l*t*(.183-t*e))
   o.rohr('Faser','bark',[[4,3],[5,3],[7,4]],.168,achse,t=>.021*(1-t)**.737,sk(c,z(.91,1.36)),{artnr:6,hinten:true,hangend:true,elter:q,ort:h,optional:kurz?{wert:.026+.059*l}:optional})
  }
 }
}
export function schopf(o){
 const S=o.p.stamm,z=o.quellen.stamm,ph=z(0,tau)
 if(!WEDEL[o.p.blaetter.form])throw Error('Choose a pinnate or fan-shaped frond.')
 for(let j=0;j<S.zahl;j++){
  const w=ph+(j-1)*tau/max(1,S.zahl-1)*(S.zahl===3?.732:1)+z(-.142,.142)
  schacht(o,j,S.zahl,w)
 }
 const raum=new Wurzelraum(o)
 for(const h of o.staemme){
  stuetzring(o,h,raum);kranz(o,h);reste(o,h);fruechte(o,h)
 }
 for(const seite of raum.seiten)seite()
}

