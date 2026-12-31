// Seamless field in meters. Each material will be exactly the two previous places
// The data can be baked without DOM or 3D API.
import {zufall} from './shapes.mjs'
const {abs,floor,min,max,sqrt,round}=Math
const mix=(x,y,t)=>x+(y-x)*t,kl=t=>max(0,min(1,t)),s=t=>t*t*(3-2*t)
const satt=(a,b,t)=>s(kl((t-a)/(b-a))),byte=x=>round(255*kl(x))
export const RINDEN={
 faserhaut:{name:'Aerial root · young bast fibers',hell:[.633,.56,.451],dunkel:[.192,.174,.149],frisch:[.574,.426,.278],fuge:.146,schale:.061,pore:.873,rau:.783,breite:.358,insel:.24,kerben:.542,quer:.676,faser:1.034,sprenkel:.731,seil:1},
 lohe:{name:'Aerial root · gray-brown cork',hell:[.687,.66,.538],dunkel:[.205,.186,.155],frisch:[.488,.428,.341],fuge:.407,schale:.392,pore:.987,rau:.851,breite:.623,insel:.649,kerben:.708,quer:.591,scholle:.267,faser:.393,warze:.492},
 wurzelkork:{name:'Aerial root · dark scales',hell:[.592,.547,.486],dunkel:[.127,.112,.091],frisch:[.411,.32,.231],fuge:.733,schale:.334,pore:.741,rau:.874,breite:.833,insel:.442,kerben:.661,faser:.717,scholle:.59,quer:.461},
 bast:{name:'Leaf base · lengthwise fibers',hell:[.714,.656,.577],dunkel:[.259,.192,.131],frisch:[.663,.412,.311],fuge:.545,schale:.263,pore:.638,rau:.772,breite:.712,insel:.233,kerben:.617,quer:.252,faser:1.021},
 klassisch:{name:'Cloud forest · original'},
 perlring:{name:'Ash gray · narrow leaf scars',hell:[.747,.736,.642],dunkel:[.383,.386,.327],frisch:[.532,.471,.304],fuge:.122,schale:.146,pore:.692,rau:.805,breite:1.415,insel:.254,kerben:.283,gurt:11,quer:.38},
 wurzelring:{name:'Ochre brown · offset scars',hell:[.662,.611,.509],dunkel:[.25,.25,.193],frisch:[.483,.337,.207],fuge:.294,schale:.232,pore:.927,rau:.827,breite:1.944,insel:.288,kerben:.376,gurt:8,quer:.637},
 schuppen:{name:'Silver gray · fibrous scales',hell:[.756,.671,.567],dunkel:[.346,.294,.209],frisch:[.546,.346,.204],fuge:.375,schale:.396,pore:.648,rau:.851,breite:1.825,insel:.195,kerben:.681,gurt:5,quer:.671,faser:.848},
 kalkring:{name:'Chalk gray · smooth stem',hell:[.816,.825,.741],dunkel:[.444,.415,.342],frisch:[.591,.553,.407],fuge:.154,schale:.294,pore:.631,rau:.733,breite:2.17,insel:.214,kerben:.355,gurt:9,quer:.431},
 korb:{name:'Chestnut · broad ring scars',hell:[.608,.508,.439],dunkel:[.292,.216,.142],frisch:[.63,.379,.183],fuge:.53,schale:.315,pore:.584,rau:.864,breite:1.96,insel:.162,kerben:.583,gurt:6,quer:.329,faser:1.146,band:.823},
 halm:{name:'Reed green · dark nodes',hell:[.473,.568,.304],dunkel:[.129,.237,.095],frisch:[.449,.437,.151],fuge:.063,schale:.083,pore:.381,rau:.616,breite:.83,insel:.142,kerben:.273,gurt:10,quer:.187},
 rauchring:{name:'Smoke gray · close rings',hell:[.673,.668,.637],dunkel:[.233,.201,.165],frisch:[.632,.472,.282],fuge:.197,schale:.21,pore:.917,rau:.732,breite:1.614,insel:.273,kerben:.483,gurt:10,quer:.249},
 feinnarbe:{name:'Dove gray · pale leaf scars',hell:[.794,.789,.702],dunkel:[.314,.329,.328],frisch:[.479,.394,.28],fuge:.112,schale:.083,pore:.647,rau:.717,breite:1.43,insel:.39,kerben:.436,gurt:13,quer:.383},
 schildborke:{name:'Gray-brown · long bark plates',hell:[.689,.579,.481],dunkel:[.236,.167,.128],frisch:[.619,.371,.244],fuge:1.175,schale:.307,pore:.399,rau:.904,breite:2.078,insel:.157,kerben:.173,faser:1.217,scholle:.97,leiste:1,rost:.614},
 knotenring:{name:'Silver · node rings',hell:[.866,.846,.771],dunkel:[.436,.423,.361],frisch:[.693,.419,.258],fuge:.157,schale:.287,pore:.843,rau:.738,breite:1.476,insel:.17,kerben:.294,gurt:6,quer:.436,sprenkel:.431},
 perlgrau:{name:'Pearl gray · small lenticels',hell:[.729,.706,.627],dunkel:[.335,.348,.291],frisch:[.628,.563,.493],fuge:.284,schale:.294,pore:.926,rau:.754,breite:1.243,insel:.358,kerben:.598,quer:.787,pustel:13.6},
 kakaobraun:{name:'Umber · fine cracks',hell:[.549,.44,.329],dunkel:[.235,.189,.139],frisch:[.546,.346,.204],fuge:.716,schale:.257,pore:.83,rau:.778,breite:1.376,insel:.552,kerben:.57,faser:.517,quer:.424},
 aue:{name:'Gray-brown · pale lenticels',hell:[.611,.545,.423],dunkel:[.237,.204,.166],frisch:[.498,.391,.261],fuge:.403,schale:.235,pore:.73,rau:.829,breite:1.217,insel:.516,kerben:.226,faser:.419,quer:.864,scholle:.229},
 grauolive:{name:'Slate gray · ring scars',hell:[.687,.631,.569],dunkel:[.292,.294,.256],frisch:[.668,.641,.561],fuge:.63,schale:.512,pore:.564,rau:.761,breite:1.923,insel:.415,kerben:.323,gurt:5,scholle:.416,quer:.579},
 ziegel:{name:'Satin · cinnamon and olive',hell:[.848,.488,.237],dunkel:[.396,.16,.069],frisch:[.553,.631,.361],fuge:.091,schale:.064,pore:.279,rau:.553,breite:2.66,insel:.042,kerben:.168,lack:.911},
 hammer:{name:'Ochre brown · shallow pits',hell:[.748,.606,.421],dunkel:[.375,.345,.317],frisch:[.726,.385,.198],fuge:.244,schale:.28,pore:.639,rau:.641,breite:2.167,insel:.304,kerben:.331,gruben:1},
 schiefer:{name:'Gray-brown · narrow ribs',hell:[.664,.63,.591],dunkel:[.317,.294,.252],frisch:[.515,.489,.432],fuge:.433,schale:.358,pore:.581,rau:.81,breite:2.129,insel:.42,kerben:.461,faser:.834,quer:.527},
 marmor:{name:'Chalk white · leaf scars',hell:[.896,.858,.798],dunkel:[.391,.397,.365],frisch:[.568,.647,.491],fuge:.066,schale:.148,pore:.692,rau:.721,breite:1.425,insel:.415,kerben:.277,gurt:8,warze:1,sprenkel:.915},
 asche:{name:'Ash gray · pale pores',hell:[.741,.675,.566],dunkel:[.338,.314,.273],frisch:[.727,.714,.667],fuge:.235,schale:.436,pore:.595,rau:.723,breite:1.534,insel:.284,kerben:.542,quer:.934},
 kork:{name:'Brown cork',hell:[.568,.471,.406],dunkel:[.215,.159,.133],frisch:[.709,.478,.264],fuge:1.083,schale:.121,pore:.343,rau:.911,breite:1.415,insel:.389,kerben:.179,faser:1.062,leiste:1,scholle:1},
 rotgrund:{name:'Dark gray · red fissures',hell:[.595,.548,.512],dunkel:[.274,.244,.203],frisch:[.661,.321,.2],fuge:1.062,schale:.079,pore:.411,rau:.964,breite:2.012,insel:.167,kerben:.352,faser:1.335,leiste:1,rost:.731},
 braungrau:{name:'Brown-gray · rough plates',hell:[.581,.513,.45],dunkel:[.195,.172,.151],frisch:[.568,.518,.45],fuge:.737,schale:.61,pore:.76,rau:.873,breite:2.33,insel:.325,kerben:.254,faser:.808},
 perle:{name:'Pearl gray · fine scars',hell:[.706,.658,.598],dunkel:[.29,.257,.244],frisch:[.48,.395,.298],fuge:.286,schale:.405,pore:.63,rau:.693,breite:2.18,insel:.533,kerben:.548},
 papier:{name:'Copper red · papery bark',hell:[.737,.376,.232],dunkel:[.317,.147,.089],frisch:[.443,.518,.219],fuge:.209,schale:.921,pore:.606,rau:.614,breite:1.52,insel:.152,kerben:.735,papier:1},
 leisten:{name:'Reddish brown · vertical ridges',hell:[.572,.44,.397],dunkel:[.26,.211,.183],frisch:[.468,.396,.324],fuge:1.051,schale:.251,pore:.715,rau:.863,breite:1.795,insel:.259,kerben:.26,faser:1.275,leiste:1},
 kalk:{name:'Chalk gray · lichen patches',hell:[.765,.722,.628],dunkel:[.344,.337,.289],frisch:[.624,.655,.566],fuge:.214,schale:.13,pore:.66,rau:.816,breite:2.74,insel:.74,kerben:.226},
 sehnig:{name:'Dove gray · fused bark',hell:[.754,.725,.696],dunkel:[.377,.345,.317],frisch:[.801,.735,.612],fuge:.151,schale:.085,pore:.776,rau:.617,breite:1.513,insel:.234,kerben:.246,faser:.571,quer:.586,seil:1},
 alabaster:{name:'Alabaster · horizontal pores',hell:[.744,.732,.698],dunkel:[.376,.362,.31],frisch:[.691,.704,.659],fuge:.195,schale:.136,pore:.822,rau:.648,breite:2.33,insel:.319,kerben:.94,faser:.266},
 silber:{name:'Silver gray · smooth bark',hell:[.60,.582,.527],dunkel:[.286,.314,.251],frisch:[.47,.509,.414],fuge:.28,schale:.05,pore:.73,rau:.72,breite:2.24},
 kupfer:{name:'Copper · peeling bark',hell:[.681,.366,.251],dunkel:[.305,.146,.11],frisch:[.597,.562,.341],fuge:.43,schale:.92,pore:.39,rau:.50,breite:1.75},
 grob:{name:'Deep brown · deep furrows',hell:[.562,.46,.384],dunkel:[.213,.16,.122],frisch:[.55,.492,.373],fuge:1.39,schale:.32,pore:.418,rau:.893,breite:1.406,scholle:1,leiste:1,kerben:.426,faser:1.059,insel:.289},
 grau:{name:'Gray-green · fine scales',hell:[.53,.527,.439],dunkel:[.237,.252,.189],frisch:[.619,.544,.392],fuge:.55,schale:.55,pore:.41,rau:.73,breite:1.88}
}
function feld(saat){
 const r=zufall(saat),W=1024,T=new Float32Array(W*W)
 for(let i=0;i<T.length;i++)T[i]=r()*2-1
 return (u,v,n,m,d)=>{
  const x=u*n,y=v*m,i=floor(x),j=floor(y),t=s(x-i),a=s(y-j)
  const x0=((i%n+n)%n+d*47)&1023,x1=(((i+1)%n+n)%n+d*47)&1023
  const y0=(((j%m+m)%m+d*89)&1023)*W,y1=((((j+1)%m+m)%m+d*89)&1023)*W
  return mix(mix(T[y0+x0],T[y0+x1],t),mix(T[y1+x0],T[y1+x1],t),a)
 }
}
// Small spikes between the modelled cones.
// Create the metric grid. The starting rings, tips and flanks
// In Albedo, height and roughness remain the same as cover.
function ansaetze(N,saat,p){
 const n=Math.max(7,round(p.breite*p.pustel)),H=new Float32Array(N*N)
 const r=zufall((saat^0x5ca7a9)|0)
 for(let k=0;k<n*n;k++){
  const u=(k%n-.21+1.42*r())*N/n,v=(floor(k/n)-.22+1.44*r())*N/n
  const staerke=.776+.239*Math.cos(12.566*v/N+6.283*u/N)+.167*Math.sin(25.133*u/N+12.566*v/N)
  const rad=N/n*(.208+.193*r())*(.65+.49*staerke),q=.818+.472*r(),d=.738+.409*r()
  if(r()>.967*staerke+.126)continue
  const phase=6.283185*r(),schief=r()*.509-.264
  const s=Math.ceil(rad*1.95)
  for(let y=floor(v)-s;y<=v+s;y++)for(let x=floor(u)-s;x<=u+s;x++){
   const b=(y-v)/rad,a=(x-u)*q/rad+schief*b
   const winkel=Math.atan2(a,b)
   const t=sqrt(a*a+b*b)*(1+.086*Math.sin(4*winkel+phase)+.122*Math.cos(3*winkel-phase))
   if(t>1.19)continue
   const i=(x&(N-1))+N*(y&(N-1))
   const h=d*max(0,1-t)**1.128-.117*satt(.198,0,abs(t-.939))
   H[i]=h>0?max(H[i],h):H[i]||h
  }
 }
 return H
}
// Height profile, albedo, occlusion and roughness from the same structure.
// The derivative is continued over the tile boundary. Do not bake any light into the color image.
export function rindenbild(art,saat,N=1024) {
 const p=RINDEN[art];if(!p?.hell)throw Error('No bark profile for '+art)
 if(![256,512,1024,2048].includes(N))throw Error('Invalid tile size')
 const f=feld(saat|0),A=new Uint8Array(N*N*4),M=new Uint8Array(A.length),H=new Float32Array(N*N)
 const {fuge,schale,pore,hell,dunkel,frisch}=p
 const obj=p.pustel?ansaetze(N,saat,p):null
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=(x+.5)/N,v=(y+.5)/N,i=x+y*N,j=4*i
  const broad=f(u,v,4,3,1),shade=f(u,v,9,7,2),vein=f(u,v,21,5,3),grain=f(u,v,79,56,4)
  const a=u+broad*.022+shade*.009+vein*.004+grain*.0015,b=v+f(u,v,8,7,5)*.014+grain*.003
  const fibre=f(a,b,144,28,6),tooth=f(a,b,392,144,7),dust=f(u,v,873,842,8),grit=f(a,b,359,375,9)
  const long=f(a,b,27,6,10),split=f(a,b,48,13,11),thread=f(a,b,102,24,12)
  const furche=satt(.56,.92,1-abs(long+.28*split+.086*thread))*
       satt(.10,.74,split*.67+shade*.27+.38)*fuge
  const haar=satt(.78,.97,1-abs(thread+.27*fibre))*satt(.11,.75,split+.29)*fuge
  const patch=f(a,b,13,9,13)+.4*f(a,b,33,24,14)+.18*grain+.073*grit+.035*dust
  const haut=satt(.20,.26,patch)*schale,lip=(1-satt(.008,.066,abs(patch-.215)))*schale
  const pilz=.59*f(a,b,18,19,15)+.37*f(a,b,38,47,16)+.23*grain+.13*grit+.073*dust
  const kalk=satt(.43,.58,pilz),saum=satt(.067,.009,abs(pilz-.435))
  const fleck=satt(.38,.57,-pilz-.24*shade)
  const poren=f(a,b,93,322,17)+.18*grit+.18*shade
  const auge=satt(.78,.96,poren)*pore,rand=satt(.71,.91,poren+.092)*pore-auge
  const d=.12*shade+.118*broad+.074*vein+.058*long+.059*fibre+.032*tooth+.079*grain+.05*grit+.048*dust
  const insel=p.insel?satt(.376,.53,f(a,b,6,6,18)+.236*pilz+.145*grain+.084*grit)*p.insel:0
  const querriss=p.kerben?f(a,b,29,116,19)+.13*tooth+.08*grit+.18*shade:0
  const narbe=p.kerben?satt(.814,1.005,querriss)*p.kerben:0
  const ring=p.kerben?satt(.123,.028,abs(querriss-.831))*p.kerben:0
  const sehne=p.faser?p.faser*f(a,b,37,4,20):0
  const schicht=p.papier?satt(.012,.148,.41-abs(patch-.512))*satt(-.45,.52,grain*.192+shade+.457):0
  const saumrand=p.papier?satt(.025,.003,abs(patch-.356)+.007*dust)+.68*lip:0
  const abstand=p.papier?patch-.391-.35*pilz-.046*thread:0
  const papierfalz=p.papier?satt(-.041,.057,abstand)*satt(.317,.061,abstand)*satt(-.118,.421,shade+.38*long+.166):0
  const schattenfalz=p.papier?satt(.011,-.081,abstand)*satt(-.224,-.078,abstand)*satt(-.118,.421,shade+.38*long+.166):0
  const rinne=p.leiste?satt(.29,.012,abs(f(a,b,24,3,21)+.154*split+.097*fibre+.081*grit))*satt(-.74,-.172,long+.28*shade):0
  const stufe=p.gurt?v*p.gurt+.025*broad+.027*vein+.061*f(u,v,5,p.gurt,22)+.014*grit:0
  const pf=p.gurt?stufe-floor(stufe):0
  const leisten=p.band?p.band*satt(.146,.031,abs(pf-.304))*(.882+.145*tooth+.106*grit):0
  const spur=p.gurt?satt(.074,.006,abs(pf-.343))*(.694+.227*grain)+leisten*.641:0
  const wulst=p.gurt?satt(.127,.01,abs(pf-.411))*(.772+.124*grain):0
  const quaste=p.warze?satt(.809,.966,f(a,b,78,87,23)+grit*.174+.126*grain):0
  const punkt=p.sprenkel?satt(.563,.853,f(a,b,187,172,30)+.186*grit+.178*grain+.064*shade):0
  const lager=p.sprenkel?satt(.302,.833,f(a,b,55,49,31)+.071*grain+.081*tooth):0
  const sprenkel=p.sprenkel?min(1,p.sprenkel*punkt*(.539+.782*lager)+.326*lager):0
  const poreHell=p.quer?satt(.791,.976,f(a,b,73,307,24)+.156*grain+.119*grit)*p.quer:0
  const bruch=p.scholle?satt(.273,.043,abs(f(a,b,16,6,25)+.36*split+.086*thread+.06*grit))*satt(-.39,.239,long+.38*vein):0
  // Thin skins dissolve in long drawn, sideways expiring
  // Fields. Old edges, young skin and deeper hollows each have
  // its own height profile and thus a different shine.
  const band=p.lack?f(a,b,13,3,26)+.387*f(a,b,34,8,27)+.206*long+.129*grain+.073*grit:0
  const glanz=p.lack?satt(.407,.471,band)*p.lack:0
  const bleich=p.lack?satt(.071,.018,abs(band-.406))*.72+lip:0
  const rinne2=p.lack?satt(.028,.004,abs(band-.328))*.863:0
  const wabe=p.gruben?f(a,b,19,17,28)+.165*f(a,b,41,37,29)+.075*grain+.034*grit:0
  const mulde=p.gruben?satt(.453,.54,wabe)*p.gruben:0
  const naht=p.gruben?satt(.099,.012,abs(wabe-.457)):0
  // Bounds of thin, irregularly converging longitudinal fibres.
  // Contour deepens on both flanks of a twisted strand.
  const rinne3=p.seil?f(a,b,13,3,33)+.188*long+.073*split+.061*fibre+.036*grit:0
  const kordel=p.seil?satt(.171,.021,abs(rinne3))*satt(-.126,.54,f(a,b,7,5,34)+.264+.073*grain):0
  const draht=p.seil?satt(.057,.009,abs(abs(rinne3)-.119))*satt(.02,.457,f(a,b,7,5,34)+.264+.051*grain):0
  const licht=kl(.59+d-.24*fleck+sehne*.089)
  const knopf=obj?.[i]??0,stachel=knopf?satt(.074,.593,knopf+grit*.062):0
  for(let k=0;k<3;k++){
   let c=mix(dunkel[k],hell[k],licht)
   c=mix(c,frisch[k]*(.94+d*.34),haut*.91)
   c=mix(c,[.67,.66,.59][k]*(1+.12*grain),kalk*.68)
   c=c*(1-.38*furche-.24*haar-.31*auge-.13*saum-.20*lip)+.125*rand+.024*tooth+.033*dust+.018*grit
   if(p.insel)c=mix(c,[.279,.326,.298][k]+.107*shade+.083*grit+.052*dust+.087*kalk,insel*.831)
   if(p.kerben)c=c*(1-.41*narbe)+.09*ring
   if(p.papier)c=mix(c,[.729,.496,.318][k]+.083*tooth+.12*grain,schicht*.66)*(1-.421*schattenfalz)+.073*saumrand+.058*papierfalz
   if(p.seil)c=mix(c,[.652,.487,.311][k]+.115*shade+.098*grit,kordel*.447)*(1-.271*draht)
   if(p.leiste)c=c*(1-.541*rinne)
   if(p.gurt)c=c*(1-.361*spur)+wulst*(.078+.063*(p.band??0))
   if(p.warze)c=c*(1-.723*quaste)
   if(sprenkel)c*=1-.76*sprenkel
   if(p.quer)c=mix(c,[.872,.814,.714][k],poreHell*.819)
   if(p.scholle)c=c*(1-.574*bruch*p.scholle)
   if(p.lack){
    c=mix(c,[.827,.483,.212][k]*(.871+broad*.158+d*.312),satt(.296,.681,-band)*.815)
    c=mix(c,frisch[k]*(.858+.21*shade+.127*vein),glanz)
    c=mix(c,[.814,.679,.498][k]*(1+.045*grain),bleich*.606)
    c*=1-.287*rinne2
   }
   if(p.gruben)c=mix(c,frisch[k]*(.85+.22*shade+.17*tooth),mulde*.726)*(1-.296*naht)
   if(p.rost)c=mix(c,frisch[k]*(.764+d*.2),p.rost*rinne*(1-.631*furche))
   if(knopf)c=mix(c,[.212,.139,.105][k]+.086*grain,.944*stachel)+.041*satt(.06,.269,knopf)*(1-stachel)-.41*max(0,-knopf)
   A[j+k]=byte(c)
  }
  const h=1.5*long+.55*vein+.41*fibre+.30*grain+.17*tooth+.14*grit+.12*dust
     -3.8*furche-1.6*haar-.92*auge+.68*rand+1.6*lip-1.32*haut+.37*kalk+1.178*sehne-1.21*narbe+.679*ring+.15*insel+1.91*saumrand+.284*schicht-5.978*rinne-1.784*spur+2.196*wulst-.893*quaste+.382*poreHell-5.216*bruch*(p.scholle??1)-2.084*mulde+1.285*naht+.627*bleich-.369*glanz-.813*rinne2-.628*sprenkel+3.517*papierfalz-1.855*schattenfalz+3.475*kordel-.781*draht
  H[i]=h+12.961*knopf;A[j+3]=byte(.5+h/14+.647*knopf)
  M[j+2]=byte(.97-.235*furche-.13*haar-.25*auge-.06*saum-.11*lip-.25*narbe-.381*rinne-.177*spur-.226*quaste-.324*bruch*(p.scholle??1)-.161*naht-.091*mulde-.183*rinne2-.151*sprenkel-.274*schattenfalz-.147*stachel-.143*draht+min(0,knopf))
  M[j+3]=byte(p.rau+d*.155+.086*kalk+.08*fleck-.09*haut+.052*grain+.033*dust+.105*insel+.14*schicht+.09*rinne+.063*naht+.087*mulde-.098*glanz+.057*bleich+.083*papierfalz)
 }
 const coeff=N/(2000*p.breite),mask=N-1
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const j=4*(x+y*N),dx=(H[(x-1&mask)+y*N]-H[(x+1&mask)+y*N])*coeff
  const dy=(H[x+(y-1&mask)*N]-H[x+(y+1&mask)*N])*coeff
  const q=.5/sqrt(1+dx*dx+dy*dy)
  M[j]=byte(.5+dx*q);M[j+1]=byte(.5+dy*q)
 }
 return {farbe:A,relief:M,n:N,breite:p.breite}
}
