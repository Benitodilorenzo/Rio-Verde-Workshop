// Construction plan of a tree: seven blocks, each with its own controls and its own starting number.
// If you re-cure just one block, all the others will keep exactly as they were.
import {kraut} from './herbs.mjs'
import {SPREITEN,BLUETEN,TRIEBE} from './herb-profiles.mjs'
import {schopf} from './palms.mjs'
import {verteileStelzen} from './root-space.mjs'
import {Flaechen} from './surfaces.mjs'
import {WEDEL} from './frond-map.mjs'
import {narben} from './scars.mjs'
import {FORMEN} from './foliage.mjs'
import {endfaecher} from './phyllotaxis.mjs'
import {FAeCHER,faecher,pfeiler,mantel} from './fans.mjs'
import {KRONEN,leitaeste} from './crown-shapes.mjs'
import {gemeinsameRinde} from './anchors.mjs'
import {aufsitzer,anliegend} from './contact.mjs'
import {freiraum,resolveOverlaps} from './clearance.mjs'
import {taperBranches} from './branch-taper.mjs'
import {platten,schirm,verteilung,holzrahmen} from './habit.mjs'
import {RINDEN} from './bark-profiles.mjs'
import {Fuss,zufall,richtungen} from './shapes.mjs'
import {Baum,STUFEN} from './crown.mjs'
const {cos,sin,PI,hypot,atan2,sqrt,abs,min,max,floor,round,exp}=Math,tau=2*PI,mix=(a,b,t)=>a+(b-a)*t
const sm=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
export const BAUSTEINE={
 wurzeln:{name:'Roots',wahl:{art:{name:'Type',werte:{sporn:'Open stilt roots',pinsel:'Short aerial root clusters',kranz:'Dense root crown',schwung:'Curved',bretter:'Tall buttresses',platten:'Radial buttresses',tafeln:'Rounded buttresses',netz:'Fused climbing roots',saeulen:'Columns and ribs',kehle:'Fluted roots',flach:'Shallow roots',rund:'Rounded root collar',sanft:'Subtle flare',saum:'Broad riverbank roots',flossen:'Narrow fins',stelzen:'Stilts',geflecht:'Interwoven'}}},regler:{luft:['Young aerial roots',0,22,1],mantel:['Root mantle',0,1.5,.05],hoehlung:['Hollow core',0,1.2,.05],stuetzen:['Prop roots',0,6,1],buendel:['Companion roots',0,4,1],geflecht:['Fine roots',0,1.8,.05],zahl:['Count',3,11,1],hoehe:['Altitude',.4,1.6,.05],weite:['Spread',.5,1.5,.05],dicke:['Thickness',.5,1.6,.05],schwung:['Curvature',0,1.8,.05]}},
 stamm:{name:'Trunk',wahl:{aufbau:{name:'Shoot structure',werte:TRIEBE},stellung:{name:'Arrangement',werte:{zeile:'Two ranks',paar:'Opposite',spirale:'Spiral'}},trieb:{name:'Structure',werte:{staude:'Herbaceous shoot',holz:'Woody trunk',rohr:'Stem with terminal rosette'}},haltung:{name:'Shape preservation',werte:{normal:'Standard',frueh:'Preserve stem early',stabil:'Preserve roots and stem'}},rinde:{name:'Bark',werte:Object.fromEntries(Object.entries(RINDEN).map(([k,v])=>[k,v.name]))}},regler:{zahl:['Stems per clump',1,9,1],stauchung:['Compression',.08,1.3,.01],spreizung:['Splay',.5,2,.05],scheide:['Crownshaft',0,2,.05],rot:['Red sheath pigment',0,1,.05],bauch:['Bulge',0,1.4,.05],bauchlage:['Bulge height',.1,.92,.01],massstab:['Scale',.005,1.8,.005],furchen:['Furrows',0,1.6,.05],relief:['Bark relief',.25,2,.05],dicke:['Thickness',.45,1.5,.05],hoehe:['Altitude',.7,1.6,.05],biegung:['Bend',0,2.5,.1],straenge:['Fused strands',0,3,.1]}},
 knubbel:{name:'Burls and fruit',wahl:{blume:{name:'Inflorescence',werte:BLUETEN},frucht:{name:'Fruit color',werte:{rosa:'Pink',flieder:'Lilac',gold:'Golden yellow',blau:'Blue-black',schwarz:'Black',rost:'Russet',kupfer:'Orange',hell:'Green',dunkel:'Dark brown',karmin:'Crimson'}}},regler:{stand:['Flower stalk length',.05,11,.05],stacheln:['Spine density',0,1.8,.05],schoten:['Trunk fruit',0,18,1],menge:['Amount',0,3,.1],groesse:['Size',.4,2,.05],loecher:['Knotholes',0,5,1]}},
 aeste:{name:'Branches',wahl:{wuchs:{name:'Branching',werte:{frei:'Free',wedel:'Frond crown',schirm:'Umbrella crown',...Object.fromEntries(Object.entries(KRONEN).map(([k,v])=>[k,v.name]))}}},regler:{triebe:['Leaves per shoot',2,48,1],zahl:['Count',2,8,1],laenge:['Length',.6,1.5,.05],steil:['Upward angle',0,2,.05],knorrig:['Gnarliness',0,2,.05],dicke:['Thickness',.6,1.5,.05]}},
 blaetter:{name:'Crown and leaves',wahl:{form:{name:'Leaf shape',werte:{...Object.fromEntries(Object.entries(SPREITEN).map(([k,v])=>[k,v.name])),...Object.fromEntries(Object.entries(WEDEL).map(([k,v])=>[k,v.name])),schraeg:'Angled leaflet pairs',radschild:'Deeply lobed shield',herzzahn:'Toothed heart',traeufel:'Long drip tip',ei:'Ovate',schmal:'Narrow willow leaf',gross:'Large fig leaf',fieder:'Pinnate',hand:'Palmately divided',elliptisch:'Long and pointed',leder:'Leathery oval',herzoval:'Broad with basal veins',doppelt:'Bipinnate',zwilling:'Two leaflets',sieben:'Odd-pinnate',gezahnt:'Finely toothed',schild:'Lobed shield',weidenblatt:'Narrow serrated leaf',paarig:'Winged rachis',queradern:'Leathery with cross veins',drei:'Three leaflets',gegen:'Opposite leaf pairs',versetzt:'Staggered leaflets',rau:'Rough leaves with axillary fruit'}}},regler:{breite:['Crown width',.6,1.5,.05],flach:['Crown height',.5,1.8,.05],dichte:['Density',.4,1.6,.05],groesse:['Cluster size',.7,1.4,.05],farbe:['Hue',-1,1,.05]}},
 lianen:{name:'Vines and tendrils',wahl:{wuchs:{name:'Path',werte:{frei:'Hanging and climbing',haftend:'Clinging with arching branches'}}},regler:{menge:['vines',0,2,.05],dicke:['Thickness',.6,1.8,.05],faeden:['Trailing strands',0,2,.05]}},
 bewuchs:{name:'Epiphytes',wahl:{nische:{name:'Location',werte:{frei:'Trunk and crown',fuss:'Root collar',stamm:'Lower trunk hollows'}},sicht:{name:'Epiphyte visibility',werte:{normal:'Close range',bleibend:'Through impostor level'}}},regler:{farne:['Ferns and bromeliads',0,2,.1],baerte:['Hanging moss',0,2,.1],moos:['Moss on bark',0,1.6,.05]}},
}
// The released cloud forest giant. The starting numbers are exactly the conditions with which it originated.
export const riese=()=>({
 wurzeln:{saat:0,art:'schwung',zahl:7,hoehe:1,weite:1,dicke:1,schwung:1},stamm:{saat:0,dicke:1,hoehe:1,biegung:1,straenge:1},knubbel:{saat:0,menge:1,groesse:1,loecher:2},
 aeste:{saat:0,zahl:5,laenge:1,steil:1,knorrig:1,dicke:1},blaetter:{saat:0,form:'ei',breite:1,flach:1,dichte:1,groesse:1,farbe:0},lianen:{saat:0,menge:1,dicke:1,faeden:1},bewuchs:{saat:0,farne:1,baerte:1,moos:1},
 dreiecke:40000,feinheit:.036})
export const ANFANG={stamm:7,wurzeln:-631835663,knubbel:-816997660,straenge:1457911029,aeste:52,blaetter:596370313,bewuchs:1811442333,lianen:-744704162}
// Step 1: trunk, roots, branches. Result is the body list for the core
export function geruest(p,merke){
 const W0=p.wurzeln,S=p.stamm,K=p.knubbel,A=p.aeste,yG=6.5*S.hoehe,F=new Fuss(7,{gabel:yG,top:20,h:p.feinheit}),B=new Baum(F,7)
 const budget=verteilung(p)
 B.massstab=S.massstab??1
 F.bodenhalt=S.haltung==='stabil'
 if(budget){F.seed=S.saat;F.o.verzug=.032;B.budget=budget;B.maximum=min(800,max(8,floor(min(budget.L[4]*.158,budget.L[0]*(FORMEN[p.blaetter.form]?.anteil??.0197)))))}
 const saat=(o,n)=>{if(merke)merke[n]=o.r.s;const s=p[n]?.saat||(n==='straenge'?S.saat&&S.saat*31+7:0)||ANFANG[n];if(s)o.r=zufall(s|0)}
 if(S.trieb==='rohr'||S.trieb==='staude'){
  const o=B.flaechen=new Flaechen(p,B)
  if(S.trieb==='staude')kraut(o)
  else schopf(o)
  return {F,B,budget,saat}
 }
 const m=(n,k)=>round(n*k)
 // Stamm
 saat(F,'stamm');const art=W0.art,R=.66*S.dicke*(FAeCHER[art]?.schaft??(art==='stelzen'?.72:art==='geflecht'?.82:1));F.stamm(R,{fuss:art==='schwung'?1.78:art==='stelzen'?.82:art==='platten'?1.16:FAeCHER[art]?1.19:1.3,abfall:.85,bogen:.16*S.biegung,neig:.07*S.biegung,furche:.022*(S.furchen??1)})
 // Wurzeln
 saat(F,'wurzeln');const n=W0.zahl,dk=W0.dicke*(.4+.6*S.dicke),Q=richtungen(F,n,.42),gr=Q.map((_,i)=>[.95,.35,.75,.15,1,.5,.6][i%7]*F.z(.85,1.05))
 if(art==='schwung'){
  Q.forEach((w,i)=>{F.rippen.push([w,R*mix(.20,.42,gr[i]),F.z(.24,.34),F.z(5,10)]);if(F.r()<.7)F.rippen.push([w+F.z(.3,.5),R*F.z(.06,.16),F.z(.10,.16),F.z(3,9)])})
  Q.forEach((w,i)=>{const g=gr[i],P=F.grat({w,h:mix(1.0,2.3,g)*W0.hoehe,weit:mix(.75,1.15,g)*W0.weite,lang:mix(2.4,4.4,g)*W0.weite,dick:mix(.13,.23,g)*dk,schwung:F.z(.5,.95)*W0.schwung,gabel:3,k:.34,furche:.020,wulst:.22,bauch:.86,wand:2,ruhig:.45});
   for(let q=0;q<1+2*g;q++){const p=P[10+floor(F.r()*(P.length*.55-10))],s=p[3]*F.z(.5,.8),a=F.z(0,tau);F.K.push([p[0]+cos(a)*p[3]*.6,p[1]+p[3]*F.z(-.6,.3),p[2]+sin(a)*p[3]*.6,F.z(.9,1.4),F.z(.8,1.1),F.z(.9,1.4),s,s*1.1,.16])}})
  for(let i=0;i<n;i++){const w=Q[i],v=i?Q[i]-Q[i-1]:Q[0]+tau-Q[n-1];F.grat({w:w-v*F.z(.38,.62),h:F.z(.5,1.2)*W0.hoehe,weit:F.z(.45,.75)*W0.weite,lang:F.z(1.3,2.6)*W0.weite,dick:F.z(.07,.115)*dk,schwung:F.z(.8,1.5)*W0.schwung,gabel:2,k:.20,furche:.018,wulst:.35,wand:2})}}
 else if(art==='platten')platten(F,W0,Q,R,dk)
 else if(FAeCHER[art])faecher(F,W0,Q,R,dk)
 else if(art==='bretter'){
  for(const w of Q)F.rippen.push([w,R*F.z(.12,.3),F.z(.2,.3),9]);for(const w of Q)F.grat({w,h:F.z(1.7,2.9)*W0.hoehe,weit:F.z(.95,1.35)*W0.weite,lang:F.z(3.2,5.0)*W0.weite,dick:F.z(.080,.115)*dk,schwung:F.z(.22,.6)*W0.schwung,gabel:3,k:.20,furche:.012,wulst:.18})}
 else if(art==='stelzen'){const z=round(n*2.2),ab=F.S.length;for(let i=0;i<z;i++){const h=mix(.6,2.9,(i*(F.bodenhalt?.72361:.618)+F.r()*.2)%1)*W0.hoehe;F.stelze({w:i*2.4+F.z(-.4,.4),h,weit:(h*F.z(.42,.68)+.2)*W0.weite,dick:F.z(.055,.10)*(1+.12*h)*dk,k:.15,teilen:.55})}
  if(F.bodenhalt)verteileStelzen(F,ab,W0)
 }
 else{const H=R*1.10;for(const w of Q)F.rippen.push([w,R*F.z(.1,.3),F.z(.2,.35),F.z(4,9)]);
  for(let i=0;i<n*2.4;i++){const g=F.r();F.kletterer({w:i/(n*2.4)*tau+F.z(-.15,.15),von:F.z(3.4,yG*.95)*min(1,W0.hoehe),dick:mix(.05,.15,g*g)*dk,dreh:(i%2?1:-1)*F.z(.15,1.5)*W0.schwung,welle:F.z(.05,.16),k:F.z(.05,.10),tief:F.z(.25,.55),wulst:F.z(.25,.5),auslauf:F.z(.9,2.8)*W0.weite,huelle:H*F.z(.9,1.08),furche:.012})}
  Q.forEach((w,i)=>F.grat({w,h:mix(.5,1.2,gr[i])*W0.hoehe,weit:F.z(.55,.95)*W0.weite,lang:mix(1.8,4,gr[i])*W0.weite,dick:mix(.08,.15,gr[i])*dk,schwung:F.z(.5,1)*W0.schwung,gabel:3,k:.13,furche:.014,wulst:.25}))}
 // Knubbel and branch holes
 saat(F,'knubbel');for(let i=0;i<m(16,K.menge);i++)F.knollen({w:F.z(0,tau),y:F.z(.6,3.2),gross:F.z(.08,.24)*K.groesse*(.4+.6*S.dicke),zahl:2+floor(F.r()*7),runzel:.25})
 if(!F.bodenhalt)for(let i=0;i<K.loecher;i++){if(i<2)F.astloch(i?{w:Q[1%n]+.4,y:2.6,gross:.10}:{w:Q[4%n]+.4,y:1.9,gross:.14});else F.astloch({w:F.z(0,tau),y:F.z(1.3,4.2),gross:F.z(.07,.15)})}
 // twisted ropes, braided over the roots
 saat(F,'straenge');for(let i=0;i<m(7,S.straenge);i++)F.kletterer({w:F.z(0,tau),von:min(yG-.3,F.z(3.2,6.2)),dick:F.z(.028,.062),dreh:F.z(-1.5,1.5),welle:F.z(.06,.2),k:.03,tief:F.z(.1,.35),wulst:.35,auslauf:F.z(.8,2.4)})
 F.geflecht(round(30*(.3+.7*S.straenge)*(W0.geflecht??1)),{dick:[.018,.05],lang:[.9,2.8]})
 F.ende=yG+.1
 // Branches
 saat(B,'aeste');const fuss=F.S.length,na=A.zahl,a0=B.z(0,tau),ad=A.dicke*(.35+.65*S.dicke)
 if(A.wuchs==='schirm')schirm(B,F,A,yG,ad,a0)
 else if(KRONEN[A.wuchs])leitaeste(B,F,A,yG,ad,a0)
 else for(let i=0;i<na;i++){const tief=i%5===1?1.7:i%5===3?1.0:0,w=a0+i*tau/na+B.z(-.3,.3),y=yG-B.z(.2,.6)-tief,q=F.mitte(y),r=q[3],d=(tief?B.z(.20,.27):B.z(.27,.40))*ad*sqrt(5/max(5,na)),e=r-d*.8;const s=[q[1]+cos(w)*e*.75,y,q[2]+sin(w)*e*.75],v=[s[0],y-1.15,s[2],d*.55],v2=[q[1]+cos(w)*e*.72,y-.55,q[2]+sin(w)*e*.72,d*.95];B.ast({p:s,dir:w,auf:(tief?B.z(.35,.6):B.z(.75,1.2))*A.steil,lang:(tief?B.z(3.8,4.8):B.z(4.8,6.4))*A.laenge,dick:d,ende:.06,k:.35,kragen:.45,knorrig:.95*A.knorrig,vor:[v,v2],ziel:(tief?.18:B.z(.25,.55))*A.steil})}
 for(let i=fuss;i<F.S.length;i++)F.S[i].ast=true
 if(B.kronendach)freiraum(B,F)
 if(W0.stuetzen){F.r=zufall((W0.saat^0x738cf)|0);pfeiler(B,F,W0)}
 if(W0.mantel){F.r=zufall((W0.saat^0x49171)|0);mantel(F,W0)}
 taperBranches(F,B)
 resolveOverlaps(B,F)
 if(F.bodenhalt)narben(F,K)
 return {F,B,budget,saat}
}
export function gestalt(p,merke){
 const {F,B,budget,saat}=geruest(p,merke),L=p.blaetter
 if(B.flaechen){
  B.stabil=true
  const stand=Object.fromEntries(Object.keys(BAUSTEINE).map(n=>[n,p[n].saat]))
  if(merke)Object.assign(merke,stand)
  return {F,B,saatstand:stand,text:JSON.stringify(p)}
 }
 // Crown and foliage
 saat(B,'blaetter')
 const profil=FORMEN[L.form];B.blattform=profil
 if(L.zweiglinie==='bogen')B.zweiglinie=L.zweiglinie
 if(profil?.schild)endfaecher(B,L)
 else{B.krone({breit:[1.15*L.breite,1.85*L.breite],flach:.62*L.flach,dichte:.92*L.dichte/L.breite**1.2});B.zweige()
  // A tuft can carry a second side branch.
  // Space for the actual branch structure, tendrils and root crown
  // This does not need to remove later stages of shoots.
  let laenge=L.groesse
  if(budget&&F.bodenhalt&&p.lianen.wuchs==='haftend'){
   const weit=budget.L[4],m=p.lianen.menge,bogen=round(m*5),ranken=round(m*6)
   const anzahl=B.zweig.teile.filter(t=>t.knoten&&B.N[B.N[t.knoten[0]].e]?.fest).length
   const halter=min(round(weit*.0246),anzahl)
   const wichtig=3*halter+84*bogen+106*Math.ceil(bogen*.5)+69*ranken+79*p.bewuchs.farne+((p.wurzeln.luft??0)*9)
   const alt=B.maximum
   B.maximum=min(alt,max(floor(alt*.765),floor((.531*weit-wichtig)/2.64)))
   laenge*=min(1.091,(alt/B.maximum)**.329)
  }
  const f=L.farbe;B.beblaettern({gross:[1.1*laenge,1.65*laenge],abstand:.44/sqrt(L.dichte)*L.groesse,ton:[.74*(1+.45*max(0,f)-.2*max(0,-f)),.86*(1+.08*f),.80*(1-.3*f)]})}
 B.merke=merke
 for(const q of B.zweig.teile)if(q.knoten?.some(k=>B.stuetzen.has(k)))q.halten=1
 const T=p.dreiecke/40000,st=budget&&p.stamm.haltung==='stabil'?holzrahmen(B,p.bewuchs.farne):budget?.holz??[19000,8800,5600,3400,1700].map(x=>round(x*T))
 // The core prioritizes thinning of the final branches on the fourth
 // internal goal. With a measurement mark on the second network this step is
 // before the middle net. The mark does not cost any graphic surfaces.
 B.sicht=p.bewuchs.sicht;B.stabil=p.stamm.haltung==='stabil'
 B.schaft=B.stabil||p.stamm.haltung==='frueh'
 F.astschutz=B.stabil
 const ziele=!budget&&B.stabil?[19000,15500,9230,5380,2790].map(x=>round(x*T)):st.slice()
 if(B.stabil&&p.lianen.wuchs==='haftend'&&p.bewuchs.sicht==='bleibend'){
  // Free arches and their stems do not give a leaf group at 25 meters
  // more price. For this, outside the close area a little less wood in
  // In the absence of any other space, there is little division.
  const n=round(p.lianen.menge*5),x=round(p.lianen.menge*6)
  const maxB=budget?.L??[40000,25000,14500,8660,5260].map(x=>round(x*T))
  const traeger=B.zweig.teile.filter(t=>t.knoten&&B.N[B.N[t.knoten[0]].e]?.fest).length
  for(const l of [2,3,4]){
   const roh=maxB[l]-B.laub.summe(l)-B.blatt.summe(l)
   const versorgung=(l===4?3:6)*traeger
   const aufwuchs=round([0,0,170,114,77][l]*p.bewuchs.farne)
   const w=(p.wurzeln.luft??0)*[0,0,27,15,9][l]
   const ranken=n*84+Math.ceil(n/2)*115+x*[0,0,212,162,81][l]
   const rahmen=roh-w-versorgung-aufwuchs-ranken-8
   if(n>0)ziele[l]=max(floor(maxB[l]*(F.mantelachse?.625:.477)),min(ziele[l],rahmen))
  }
  if(B.budget)B.budget.holz=ziele
 }
 if(p.stamm.haltung==='frueh')ziele.splice(2,0,st[1])
 // Free building plans can also work with a fixed root.
 // is set only after the scaffolding, so that its shape remains identical.
 if(B.stabil&&!budget)B.budget={L:[40000,25000,14500,8660,5260].map(x=>round(x*T)),holz:ziele,bleibend:B.sicht==='bleibend'}
 // Different JS runs differ in trigonometric
 // Functions in the last place. The smoothing values for new building blocks
 // are therefore already rounded to nanometers before the core.
 if(F.abzweigung||B.stabil)for(const s of F.S)for(const k of ['k','furche','wulst'])s[k]=+s[k].toFixed(9)
 return{F,B,text:`ziele ${ziele.length+1} ${round(40500*T)} ${ziele.join(' ')}\n`+(B.stabil?'formschutz\n':'')+F.text()}}
// Step 2: Everything that sits or depends on the finished wood
export function kleid(p,{F,B},haut,merke,holz){const saat=n=>{if(merke)merke[n]=B.r.s;const s=p[n].saat||ANFANG[n];if(s)B.r=zufall(s|0)},V=p.bewuchs,G=p.lianen,N=k=>x=>round(x*k)
 B.oberflaeche=haut;B.H=null;const D=F.o.gabel/6.5
 if(p.wurzeln.luft)B.luft={saat:p.wurzeln.saat,zahl:p.wurzeln.luft}
 if(B.luft||p.knubbel.stacheln||p.knubbel.schoten)B.organe=p.knubbel
 if(holz&&(B.organe||G.wuchs==='haftend'&&G.menge>.09||V.nische&&V.nische!=='frei'&&V.farne))B.ortstest=gemeinsameRinde(B,holz)
 saat('bewuchs');const A=F.S.filter(s=>s.ast&&s.a[0][3]>.09*min(1,p.stamm.dicke)).sort((x,y)=>y.a[0][3]-x.a[0][3])
 if(B.budget||V.nische&&V.nische!=='frei')aufsitzer(B,F,A,V)
 else {
 for(let i=0;i<round(26*V.farne);i++){const s=A[i%min(A.length,11)],q=s.a[floor(B.z(.08,.85)*s.a.length)],w=B.z(0,tau);if(i%5===2||i%5===4)B.bromelie([q[0]+cos(w)*q[3]*.4,q[1]+q[3]*.8,q[2]+sin(w)*q[3]*.4],0,B.z(.38,.68));else B.farn([q[0]+cos(w)*q[3]*.6,q[1]+q[3]*.65,q[2]+sin(w)*q[3]*.6],w,B.z(.55,1.05),7,1.6)}
 for(let i=0;i<round(9*V.farne);i++){const w=B.z(0,tau),y=[.75,1.2,1.75,2.2,2.7,3.3,4.0,4.6,5.3][i%9]*D+floor(i/9)*.25,q=F.aussen(w,y);if(i%9===5||i%9===7)B.bromelie([q[0],q[1],q[2]],0,B.z(.35,.5));else B.farn([q[0]-cos(w)*.03,q[1],q[2]-sin(w)*.03],w,B.z(.35,.7),7,.75)}
 }
 B.baerte(round(190*V.baerte),[.25,.95])
 saat('lianen');B.ld=G.dicke;if(G.wuchs==='haftend'){anliegend(B,F,G);return B}B.lianen(N(G.menge),N(G.faeden));B.mehrlianen(N(G.menge),N(G.faeden));return B}
