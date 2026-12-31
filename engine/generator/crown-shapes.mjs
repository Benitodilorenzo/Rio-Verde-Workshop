// The architecture of the crown. The space for every lead is before growth
// The outer branches show in their own light sectors.
// Inside, few steeper branches close the crown above the trunk.
const {sin,cos,min,max,sqrt,PI}=Math,tau=2*PI
export const KRONEN={
 schiefdach:{name:'High, flat tiers',innen:2,hoehe:5.72,woelbung:.058,hub:1.817,lage:1.325,
  aussen:[.815,.431,5.475,.281],mitte:[1.311,.796,5.782,.26],streu:.183,versatz:.338},
 quirl:{name:'Crown whorls',innen:1,hoehe:6.183,woelbung:.107,hub:2.294,lage:1.094,tiefe:0,
  aussen:[.632,.917,4.611,.124],mitte:[1.432,1.24,4.765,.147],streu:.143,versatz:.156,quirl:3,ende:.06},
 schale:{name:'Wide branching bowl',innen:2,hoehe:6.023,woelbung:.058,hub:2.03,lage:1.273,
  aussen:[.639,.362,6.17,.339],mitte:[1.317,.922,5.714,.394],streu:.197,versatz:.257},
 kranz:{name:'Low branch whorl',innen:1,hoehe:6.496,woelbung:.088,hub:.326,lage:.381,kranz:true,
  aussen:[.725,.389,4.326,.203],mitte:[1.408,1.157,5.925,.188],streu:.203,versatz:.302,ende:.039},
 kegel:{name:'Tiered cone',innen:1,hoehe:6.11,woelbung:.158,hub:2.49,lage:1.04,
  aussen:[.716,.477,4.72,.224],mitte:[1.452,1.016,6.422,.311],streu:.18,versatz:.243,staffel:true},
 spindel:{name:'Tall narrow crown',innen:2,hoehe:7.55,woelbung:.166,hub:3.71,lage:1.397,
  aussen:[.911,.731,4.683,.192],mitte:[1.407,1.174,7.08,.235],streu:.117,versatz:.164,staffel:true},
 flotte:{name:'Uneven upper branches',innen:1,hoehe:6.34,woelbung:.043,hub:2.305,lage:.856,
  aussen:[.88,.257,6.377,.342],mitte:[1.308,.45,6.661,.308],streu:.258,versatz:.398},
 nest:{name:'Outward forks',innen:2,hoehe:5.74,woelbung:.076,hub:2.305,lage:1.021,
  aussen:[.799,.336,5.614,.323],mitte:[1.15,.823,6.587,.319],streu:.294,versatz:.423},
 endschirm:{name:'Tiered sprays',innen:1,hoehe:5.45,woelbung:.039,hub:2.571,lage:.61,tiefe:0,
  aussen:[.752,.715,4.125,.177],mitte:[1.487,1.321,4.285,.205],streu:.113,versatz:.286,staffel:true,ende:.077},
 faecher:{name:'Low broad forks',innen:1,hoehe:5.236,woelbung:.078,hub:1.05,lage:1.635,
  aussen:[.656,.389,6.014,.308],mitte:[1.29,.818,5.541,.277],streu:.235,versatz:.367},
 schleppend:{name:'Drooping tips',seiten:2,innen:2,hoehe:7.613,woelbung:.044,hub:1.651,lage:1.241,
  aussen:[1.179,.58,5.839,.258],mitte:[1.373,1.144,6.86,.241],streu:.274,versatz:.284},
 wolke:{name:'High umbrella crown',innen:2,hoehe:5.49,woelbung:.071,hub:1.018,lage:.846,
  aussen:[.876,.334,5.91,.307],mitte:[1.327,.709,6.157,.279],streu:.114,versatz:.155},
 dach:{name:'Low arching canopy',innen:2,hoehe:5.09,woelbung:.058,hub:1.591,lage:1.48,
  aussen:[.47,.182,7.218,.391],mitte:[1.18,.74,5.97,.377],streu:.13,versatz:.214},
 kuppel:{name:'Closed dome',innen:2,hoehe:6.11,woelbung:.102,hub:1.37,lage:.813,
  aussen:[.868,.471,5.78,.292],mitte:[1.36,.926,6.39,.309],streu:.187,versatz:.241},
 becher:{name:'Open cup',innen:1,hoehe:6.84,woelbung:.066,hub:1.55,lage:.992,
  aussen:[1.075,.65,6.09,.336],mitte:[1.389,.72,6.74,.328],streu:.255,versatz:.384},
 steil:{name:'High crown base',innen:2,hoehe:5.04,woelbung:.099,hub:1.14,lage:.48,
  aussen:[.852,.579,4.677,.262],mitte:[1.361,.895,5.061,.267],streu:.207,versatz:.308},
 gabel:{name:'Forked round crown',innen:2,hoehe:5.7,woelbung:.067,hub:1.55,lage:.71,
  aussen:[.78,.41,4.76,.238],mitte:[1.34,.854,6.12,.373],streu:.18,versatz:.35},
 bogen:{name:'Spreading arches',innen:2,hoehe:4.8,woelbung:.051,hub:1.51,lage:1.09,
  aussen:[.42,.226,6.4,.336],mitte:[1.28,.732,5.48,.324],streu:.23,versatz:.29},
 etagen:{name:'Offset tiers',innen:1,hoehe:6.42,woelbung:.068,hub:2.79,lage:.705,
  aussen:[.68,.37,5.7,.308],mitte:[1.46,1.08,6.56,.36],streu:.17,versatz:.294,staffel:true}
}
export function leitaeste(B,F,A,yG,ad,a0){
 const P=KRONEN[A.wuchs],n=A.zahl,m=min(P.innen,max(1,n-2)),z=n-m
 const lage=B.z(-1,1)*P.versatz,kraft=B.z(.96,1.048)
 B.kronendach={tiefe:P.tiefe??1,seiten:P.seiten,y:min(17.65,yG+P.hoehe*A.steil*kraft),kuppel:P.woelbung,drall:lage}
 const arr=[]
 F.abzweigung=true
 for(let i=0;i<n;i++){
  const innen=i>=z,j=i-z,st=innen?1:P.staffel?(i%2?.54:0)+.42*i/z:(.72+i*.618034)%1
  const w=a0+(innen?j*tau/m+PI/z+(z%2&&m>1?(j?-.565:.435)*PI/z:0):P.quirl?(i%P.quirl+.5*Math.floor(i/P.quirl))*tau/P.quirl:i*tau/z)+B.z(-P.streu,P.streu)
  const h=P.quirl&&!innen?Math.floor(i/P.quirl)/max(1,Math.ceil(z/P.quirl)-1):st
  const dist=innen?.152+j*.244:(P.kranz?P.lage:max(P.lage,m>1?1.17:.825))+P.hub*(1-h)
  const y=max(yG*.43,yG-dist+B.z(-.139,.139)),q=F.mitte(y)
  const [basis,ziel,laenge,staerke]=innen?P.mitte:P.aussen
  const rad=min(.735*q[3],staerke*ad*B.z(.89,1.12)*sqrt(6/max(5,n)))
  const e=(q[3]-.78*rad)*.836
  const an=(h,r,d)=>{const a=F.mitte(h);return [a[1]+cos(w)*e*r,h,a[2]+sin(w)*e*r,d*rad]}
  const p=an(y,1,1).slice(0,3)
  const vor=[an(y-1.08,.38,.53),an(y-.609,.62,.856),an(y-.245,.88,1.025)]
  const steil=A.steil*(1+(P.quirl?.53:.29)*(h-.6))
  const lang=laenge*A.laenge*(1+lage*.51*cos(w-a0))*B.z(.899,1.086)*(innen?1-.081*j:1.051-.086*st)
  arr.push({p,dir:w,auf:min(1.49,basis*steil+B.z(-.123,.123)),lang,
   dick:rad,ende:P.ende??.054,k:rad*.926,kragen:.355,vor,knorrig:A.knorrig*.919,
   ziel:min(1.36,ziel*steil+B.z(-.095,.095))})
 }
 for(const arm of arr)B.ast(arm)
}
