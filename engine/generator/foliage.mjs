// Draws three deciduous branches in the encoding of the game: R = brightness and age, G and B = slope of the leaf, Alpha = outline.
import {gewebe} from './tissue.mjs'
import {SPREITEN} from './herb-profiles.mjs'
import {krautbild} from './herb-map.mjs'
import {WEDEL,fiederbild} from './frond-map.mjs'
import {zufall} from './shapes.mjs'
const {cos,sin,PI,min,max,abs,floor}=Math,mix=(a,b,t)=>a+(b-a)*t,by=v=>max(0,min(255,Math.round(v))),rgb=(a,b,c)=>`rgb(${by(a)},${by(b)},${by(c)})`
// Leaf length, width per length, leaves per branch, hangings, pairs of leaves
export const FORMEN={
 ...WEDEL,...SPREITEN,
 schraeg:{streulicht:-0.095,farbgang:[1.036,1.115,0.243,.094],laenge:.169,l:1.953,b:[.355,.402,.362],n:.447,h:.153,ader:[10,1.131,.633,.788,.056,0,.209],spindel:[3,7,0],wechsel:.157},
 radschild:{streulicht:.502,farbgang:[1.121,1.216,.446,.093],eigenfarbe:[.649,.738,1.036],unterseite:[1.49,1.191,1.817],durchlass:.129,streu:.19,schild:[7,9,.392,.641],anteil:.0214,faktor:.505},
 herzzahn:{streulicht:-0.145,farbgang:[1.048,1.124,0.277,.094],laenge:.109,etagen:9,l:1.349,b:[.809,.737,.686],n:.713,h:.124,ader:[8,.92,.544,.836,.254,1,.181],zahn:14},
 traeufel:{streulicht:.349,farbgang:[1.032,1.079,.209,.128],eigenfarbe:[.77,.877,.834],jugend:.094,laenge:.166,etagen:7,l:1.725,b:[.333,.402,.344],n:.553,h:.364,ader:[11,1.144,.649,.718,.061,0,.218],welle:7,fall:.487},
 drei:{streulicht:-0.053,farbgang:[1.035,1.155,0.258,.094],l:1.974,b:[.359,.411,.365],n:.55,h:.361,ader:[14,1.174,.721,.829,.064,0,.147],dreier:true},
 gegen:{streulicht:-0.082,farbgang:[1.011,1.16,0.241,.094],l:1.077,b:[.474,.461,.423],n:.941,h:.057,ader:[9,1.184,.736,.899,.085,0,.267],gegen:true},
 versetzt:{streulicht:-0.162,farbgang:[1.021,1.139,0.261,.094],laenge:.166,l:1.927,b:[.402,.375,.385],n:.437,h:.124,ader:[9,.95,.622,.873,.057,0,.194],spindel:[4,5,1],fluegel:true,wechsel:.444},
 rau:{streulicht:-0.016,farbgang:[1.039,1.108,0.258,.094],laenge:.114,l:1.4,b:[.483,.426,.46],n:.731,h:.127,ader:[11,1.217,.652,.797,.119,0,.173],achsel:.174},
 schild:{streulicht:.082,farbgang:[1.12,1.083,.326,.114],eigenfarbe:[.705,.774,1.164],unterseite:[1.607,1.235,1.954],durchlass:.113,streu:.231,schild:[7,10,.378,.417]},
 weidenblatt:{streulicht:.263,farbgang:[1.092,1.354,.148,.167],durchlass:.092,streu:.253,biegsam:.784,anteil:.0329,besatz:1.55,l:1.924,b:[.144,.156,.132],n:1.273,h:.485,ader:[10,.898,.855,.891,.074,0,.149],zahn:23,fall:.646},
 paarig:{streulicht:0.122,farbgang:[1.022,1.133,0.28,.093],durchlass:.279,streu:.325,etagen:11,besatzZweig:3,anteil:.0261,laenge:.194,l:2.021,b:[.467,.473,.431],n:.418,h:.263,ader:[9,1.116,.713,.81,.047,0,.192],spindel:[4,6,0],fluegel:true},
 queradern:{streulicht:-0.073,farbgang:[1.038,1.103,0.253,.094],laenge:.113,l:1.431,b:[.44,.392,.486],n:.636,h:.195,ader:[32,.973,.532,.912,.092,0,.224],welle:9},
 doppelt:{streulicht:-0.021,farbgang:[1.04,1.09,0.282,.094],eigenfarbe:[.67,.784,.923],durchlass:.392,streu:.333,laenge:.168,l:1.986,b:[.61,.71,.646],n:.391,h:.228,rippen:[5,7,9,13]},
 zwilling:{streulicht:0.084,farbgang:[1.038,1.089,0.247,.094],eigenfarbe:[.937,.896,.887],durchlass:.441,streu:.414,laenge:.158,etagen:11,besatzZweig:4,l:1.395,b:[.42,.451,.411],n:.631,h:.098,ader:[7,1.14,.677,.857,.068,0,.224],paar:true},
 sieben:{streulicht:0.23,farbgang:[1.041,1.174,0.28,.094],l:1.835,b:[.515,.483,.44],n:.448,h:.175,ader:[6,1.02,.715,.844,.062,0,.171],spindel:[2,4,1]},
 gezahnt:{streulicht:0.089,farbgang:[1.028,1.062,0.236,.094],laenge:.103,etagen:11,l:.841,b:[.456,.485,.512],n:1.177,h:.105,ader:[10,.968,.665,.885,.076,0,.182],zahn:14},
 elliptisch:{streulicht:-0.027,farbgang:[1.039,1.121,0.259,.094],laenge:.113,l:1.415,b:[.402,.444,.358],n:.695,h:.225,ader:[10,.949,.718,.792,.084,0,.148]},
 leder:{streulicht:0.041,farbgang:[1.04,1.089,0.266,.094],etagen:10,laenge:.104,l:.957,b:[.576,.62,.472],n:.989,h:.098,ader:[7,1.039,.592,.886,.146,1,.273]},
 herzoval:{streulicht:-0.033,farbgang:[1.036,1.138,0.274,.094],etagen:9,laenge:.104,l:1.375,b:[.723,.658,.577],n:.608,h:.209,ader:[6,.904,.546,.813,.174,1,.285]},
 ei:{streulicht:0.157,farbgang:[1.043,1.071,0.269,.094],laenge:.109,etagen:11,l:1,b:[.44,.52,.33],n:1,h:0,p:0},schmal:{streulicht:0.057,farbgang:[1.024,1.11,0.272,.094],durchlass:.196,streu:.327,l:1.30,b:[.17,.20,.14],n:1.25,h:.35,p:0},gross:{streulicht:0.005,farbgang:[1.032,1.101,0.246,.094],etagen:9,laenge:.111,l:1.55,b:[.58,.66,.48],n:.36,h:.12,p:0},hand:{streulicht:-0.019,farbgang:[1.038,1.09,0.251,.094],etagen:9,laenge:.158,besatzZweig:3,l:1.62,b:[.225,.25,.205],n:.59,h:.13,p:0,finger:true},fieder:{l:1.9,b:[.30,.36,.26],n:.27,h:.18,p:8}}
export function laubbild(p,H,art='ei',saat=1,record=null){const F=FORMEN[art],r=zufall(saat|0),z=(a,b)=>a+(b-a)*r()
 if(F?.kraut)return krautbild(p,H,F,saat)
 if(F?.fiedern||F?.faecher)return fiederbild(p,H,F,saat)
 function flaeche(x,y,a,L,B,ton,hell){p.save();p.translate(x,y);p.rotate(a);const dr=z(-.1,.1)*L,roll=(r()-.53)*1.48,pitch=(r()-.5)*1.01,co=cos(a),si=-sin(a),l0=(100+70*ton+22*r())*(.72+.28*hell)
  for(const s of[-1,1]){const kr=.54*roll-s*(.21+.114*r()),nx=128+111*(kr*-si+pitch*co),ny=128+111*(kr*co+pitch*si),li=l0-17*s+roll*20,g=p.createLinearGradient(0,0,L,0);for(const[t,k,d]of[[0,.68,-10],[.52,1,0],[1,1.14,14]])g.addColorStop(t,rgb(li*k,nx+d*co,ny+d*si));p.beginPath();p.moveTo(0,0);p.bezierCurveTo(L*.16,s*B*.62,L*.55,s*B*.60+dr*.4,L*.84,s*B*.12+dr);p.lineTo(L,dr*1.3);p.bezierCurveTo(L*.6,dr*.5,L*.3,0,0,0);p.closePath();p.fillStyle=g;p.fill()
   if(L>22){p.lineWidth=max(.6,L*.006);p.strokeStyle=rgb(li+18,nx,ny);p.beginPath();for(let i=1;i<6;i++){const t=i/6.5;p.moveTo(L*t,dr*t*.6);p.bezierCurveTo(L*(t+.04),s*B*.14,L*(t+.08),s*B*.24,L*(t+.12),s*B*.31*(1-1.2*abs(t-.30)))}p.stroke()}}
  p.strokeStyle=rgb(l0+38,133,133);p.lineWidth=max(1,L*.017);p.beginPath();p.moveTo(0,0);p.bezierCurveTo(L*.3,0,L*.6,dr*.5,L*.96,dr*1.25);p.stroke();p.restore()}
 // Narrow, lanceolate partials. Each half carries its own
 // Transverse gradients. Veins end at the outline and also change the inclination.
 let blattNr=0
 function lanzette(x,y,w,L,B,ton,hell){
  const r=zufall((saat^Math.imul(++blattNr,40571))|0)
  const drall=(r()-.5)*.177,knick=(r()-.5)*.96,sturz=(r()-.5)*1.03
  const pfeil=r()*.092+.046,seit=r()*.162-.081
  const co=cos(w),si=-sin(w),m=t=>L*(drall*t*t+seit*.22*sin(PI*t))
  const breite=t=>B*.51*max(0,sin(PI*(t**1.16)))**.79*(1-.64*max(0,(t-.77)/.23))
  const farbe=(glanz,rippe,g)=>rgb(glanz,128+103*(-si*rippe+co*g),128+103*(co*rippe+si*g))
  const li=(71+ton*67+40*r())*(.36+.64*hell)
  p.save();p.translate(x,y);p.rotate(w)
  p.lineWidth=max(.78,.013*L);p.strokeStyle=farbe(99,0,0)
  p.beginPath();p.moveTo(0,0);p.lineTo(pfeil*L,0);p.stroke()
  p.translate(pfeil*L,0);p.scale(1-pfeil,1)
  for(const s of [-1,1]){
   const falte=knick-s*(.188+r()*.208),f=li-s*19+knick*23+sturz*19
   const rand=t=>m(t)+s*breite(t)*(1+s*seit)
   p.save();p.beginPath();p.moveTo(0,0)
   for(let j=1;j<=19;j++){const t=j/19;p.lineTo(t*L,rand(t))}
   for(let j=18;j>=0;j--){const t=j/19;p.lineTo(t*L,m(t)-s*.32)}
   p.closePath()
   const g=p.createLinearGradient(0,0,L,0)
   for(const [t,h,k] of [[0,.667,-.11],[.28,.94,.096],[.61,1.024,.045],[.86,1.16,-.121],[1,1.181,-.21]])g.addColorStop(t,farbe(f*h,falte+s*(.06-t*.128),sturz+k))
   p.fillStyle=g;p.fill();p.clip()
   const kanten=p.createLinearGradient(0,0,0,s*.48*B)
   kanten.addColorStop(0,farbe(f,knick,sturz));kanten.addColorStop(1,farbe(f*.8,falte-s*.21,sturz+.07))
   p.globalAlpha=.35;p.fillStyle=kanten;p.fillRect(0,-L,L,2*L)
   p.globalAlpha=.83
   for(let j=1;j<10;j++){
    const t=j*.081+.013*r(),l=.124+r()*.071
    p.lineWidth=max(.43,L*.006);p.strokeStyle=farbe(f*(1.12+.05*r()),falte+s*.087,sturz-.041)
    p.beginPath();p.moveTo(L*t,m(t))
    p.bezierCurveTo(L*(t+l*.33),m(t)+s*breite(t)*.43,L*(t+l*.79),rand(t+l)*.93,L*(t+l),rand(t+l))
    p.stroke()
   }
   p.restore()
  }
  p.strokeStyle=farbe(li*1.22,knick,sturz+.014);p.lineWidth=max(.6,.011*L)
  p.beginPath();p.moveTo(0,0);for(let i=1;i<=15;i++)p.lineTo(L*i/16,m(i/16));p.stroke()
  p.restore()
 }
 // Closed side nerves. Profile, uneven leaf sides, inclination and
 // Light masks share the same edge curve in the unit leaf length.
 function spreite(x,y,w,L,B,ton,hell,haken=0){
  const [paare,power,rund,spitze,stil,basis,glanz]=F.ader
  const rr=zufall((saat^Math.imul(++blattNr,40571))|0),rnd=(a,b)=>a+(b-a)*rr()
  const drall=rnd(-.147,.134)-.162*haken,bogen=rnd(-.034,.046)+.049*haken,schief=rnd(-.081,.084)+.105*haken
  const roll=rnd(-.445,.418),sturz=rnd(-.516,.514),co=cos(w),si=-sin(w)
  const blass=ton>.83,li=(86+ton*75+rnd(-19,13))*(.531+.469*hell)
  const farbe=(gl,r,g)=>rgb(gl,128+106*(co*g-si*r),128+106*(co*r+si*g))
  const m=t=>L*(drall*t*t+bogen*sin(PI*t)),start=stil*rnd(.861,1.082)
  const breite=t=>B*.51*max(0,sin(PI*t**power))**rund*(1-.739*max(0,(t-spitze)/(1-spitze))**1.3)
  p.save();p.translate(x,y);p.rotate(w);p.lineCap='round'
  p.lineWidth=max(.81,L*.016);p.strokeStyle=farbe(93+ton*38,roll*.53,sturz)
  p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(start*L*.47,-drall*.183*L,start*L,0);p.stroke()
  p.translate(start*L,0);p.scale(1-start,1)
  const n=paare+Math.round(rnd(-1,1))
  for(const s of [-1,1]){
   const rand=t=>m(t)+s*breite(t)*(1+s*schief+.027*sin(t*16+roll)+(F.welle?.038*sin(F.welle*2*PI*t+schief):0)+(F.zahn?.054*((F.zahn*t)%1-.316):0))
   const licht=li-19*s+roll*23+sturz*17,knick=roll-s*rnd(.21,.335)
   p.save();p.beginPath();p.moveTo(0,0)
   const schnitte=F.zahn?3*F.zahn:27;for(let j=1;j<=schnitte;j++)p.lineTo(j*L/schnitte,rand(j/schnitte))
   for(let j=26;j>=0;j--)p.lineTo(j*L/27,m(j/27)-s*.402)
   p.closePath()
   const g=p.createLinearGradient(0,0,L,0)
   for(const [t,h,k]of[[0,.669,.064],[.22,.85,.012],[.52,1.062,-.04],[.83,1.119,.062],[1,1.183,-.24]])g.addColorStop(t,farbe(licht*h,knick+s*(.067-.11*t),sturz+k))
   p.fillStyle=g;p.fill();p.clip()
   const g2=p.createLinearGradient(0,0,0,s*.542*B)
   for(const [t,h,k]of[[0,1.139,.042],[.093,.912,.102],[.58,1.097,-.12],[1,.797,-.345]])g2.addColorStop(t,farbe(licht*h,knick+s*k,sturz+.06*k))
   p.globalAlpha=.387+glanz;p.fillStyle=g2;p.fillRect(0,-L,L,2*L)
   p.globalAlpha=.65;p.lineWidth=max(.33,.0068*L);p.strokeStyle=farbe(licht+21,knick-s*.074,sturz+.095)
   p.beginPath()
   for(let j=0;j<n;j++){
    const t=.054+.805*((j+.18*rr())/n),u=min(.974,t+(1-.46*t)*(.192+((!j&&basis)?.197:0)))
    const v=t+(u-t)*.675,fin=t+(u-t)*.69
    p.moveTo(L*t,m(t))
    p.bezierCurveTo(L*(t+.078),m(t)+s*breite(t)*.43,L*v,rand(v)*.932+.068*m(v),L*u,rand(u)*.856+.144*m(u))
    p.quadraticCurveTo(L*(u+.015),m(u)+(rand(u)-m(u))*.819,L*(u+.017),m(u)+(rand(u)-m(u))*.726)
    if(L>56){p.moveTo(L*v,m(v)+s*breite(v)*.806);p.lineTo(L*fin,m(fin)+s*breite(fin)*.92)}
   }
   p.stroke()
   p.globalAlpha=.545;p.strokeStyle=farbe(licht+(blass?9:17),knick-s*.127,sturz+.048)
   p.lineWidth=max(.38,.006*L);p.beginPath()
   for(let j=0;j<=24;j++)p.lineTo(j*L/24,rand(j/24))
   p.stroke();p.restore()
  }
  for(const t0 of [0,.38,.72]){
   p.strokeStyle=farbe(li+40,roll*.66,sturz-.014)
   p.lineWidth=max(.52,L*.016*(1-.84*t0));p.beginPath()
   for(let j=0;j<=8;j++){const t=t0+j/8*min(.381,.982-t0);p.lineTo(L*t,m(t))}
   p.stroke()
  }
  p.restore()
 }
 function blatt(x,y,a,L,b,ton,hell){
  if(F.dreier){
   const f=z(.236,.326),ax=a+z(-.091,.161),u=x+L*f*cos(ax),v=y+L*f*sin(ax),d=z(.617,.788)
   p.strokeStyle=rgb(89+ton*25,135,118);p.lineWidth=max(.88,L*.016)
   p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
   for(const s of [-1,0,1]){
    const len=L*(1.027-f)*(s?z(.734,.897):z(.947,1.05))
    spreite(u,v,ax+s*d+z(-.079,.077),len,b*len,ton,hell*z(.943,1.07),s*.32)
   }
   return
  }
  if(F.achsel&&r()<F.achsel){
   const rad=L*z(.053,.081),u=x+cos(a)*rad*.91,v=y+sin(a)*rad*.91
   const g=p.createRadialGradient(u-.37*rad,v-.35*rad,.03*rad,u,v,rad)
   for(const [t,h,dx,dy] of [[0,193,-.29,-.22],[.55,132,.16,.03],[1,79,.46,.281]])g.addColorStop(t,rgb(h,128+127*dx,128+127*dy))
   p.fillStyle=g;p.beginPath();p.arc(u,v,rad,0,2*PI);p.fill()
   p.fillStyle=rgb(69,133,146);p.beginPath();p.arc(u+.46*rad,v+.13*rad,.17*rad,0,2*PI);p.fill()
  }
  if(F.paar){
   const f=z(.212,.314),ax=a+z(-.105,.105)
   const u=x+L*f*cos(ax),v=y+L*f*sin(ax),d=z(.31,.437)
   p.strokeStyle=rgb(76+ton*23,128,128);p.lineWidth=max(.95,L*.018)
   p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
   for(const s of [-1,1]){
    const len=L*(1.025-f)*z(.919,1.056)
    spreite(u,v,ax+s*d,len,b*len,ton,hell*z(.95,1.04),s)
   }
   return
  }
  if(F.rippen||F.spindel){
   const [von,bis,letztes,z2]=F.rippen??F.spindel,n=von+floor(r()*(bis-von+1))
   const kurve=z(-.31,.31),e=F.rippen?.937:letztes?.735:.98
   const achse=(i,j)=>(.129+e*i/(j+.143)*.895),wert=t=>[x+L*t*cos(a+kurve*t*.47),y+L*t*sin(a+kurve*t*.47)]
   p.save();p.lineCap='round';p.strokeStyle=rgb(87+38*ton,124,134);p.lineWidth=max(.85,.011*L)
   p.beginPath();p.moveTo(x,y)
   for(let j=1;j<=12;j++)p.lineTo(...wert(achse(n*j/12,n)))
   p.stroke()
   for(let i=1;i<=n;i++){
    const u=i/n,t=achse(i,n),[X,Y]=wert(t)
    if(F.fluegel){
     const u0=i===1?.121:achse(i-1,n),A=wert(u0),C=wert(.5*(u0+t)),k=L*.053*(.46+.54*u)
     p.fillStyle=rgb(95+ton*37,117,131);p.beginPath();p.moveTo(...A)
     p.quadraticCurveTo(C[0]+sin(a)*k,C[1]-cos(a)*k,X,Y)
     p.quadraticCurveTo(C[0]-sin(a)*k,C[1]+cos(a)*k,...A);p.fill()
    }
    for(const s of [-1,1]){
     const w=a+kurve*t+s*(F.rippen?1.241-.337*u+z(-.098,.091):1.23-.39*u+z(-.114,.161))
     if(!F.rippen){
      const l=F.fluegel?L*z(.31,.398)*(.623+.603*u):L*z(.36,.466)*(1-.61*abs(.48-u))
      const ort=F.wechsel&&i>1&&s>0?wert(achse(i-F.wechsel,n)):[X,Y]
      spreite(ort[0],ort[1],w,l,l*b,ton,hell*z(.879,1.069),s*.27)
      continue
     }
     const l=b*.645*L*(1-.828*(u-.42)**2)*z(.862,1.077),m=letztes+floor(r()*(z2-letztes+1))
     const co=cos(w),si=sin(w),m0=ton*93+58+41*r(),bogen=z(-.156,.128)
     p.strokeStyle=rgb(m0*.787,126,126);p.lineWidth=max(.61,.0068*L)
     p.beginPath();p.moveTo(X,Y);p.quadraticCurveTo(X+co*l*.5-si*l*bogen,Y+si*l*.5+co*l*bogen,X+co*l,Y+si*l);p.stroke()
     for(const seit of [-1,1]){
      const neig=z(-.358,.289)-seit*.17
      p.fillStyle=rgb((m0+19*seit)*(.49+.51*hell),128+100*(si*neig+co*.109),128+100*(co*neig-si*.109))
      p.beginPath()
      for(let j=0;j<m;j++){
       const q=.11+.866*(j+(seit===1?.176:0))/(m-.51),o=2*bogen*q*(1-q)
       const xx=X+l*(co*q-si*o),yy=Y+l*(si*q+co*o)
       const v=w+(1.16-q*.269)*seit,dx=cos(v),dy=sin(v)
       const len=l*z(.204,.285)*(1-.46*abs(2*q-1)**2)
       const B=min(l*.593/m,len*.232)
       p.moveTo(xx,yy)
       p.bezierCurveTo(xx-.668*dy*B,yy+.668*dx*B,xx+dx*len*.823-dy*B,yy+dy*len*.823+dx*B,xx+dx*len,yy+dy*len)
       p.bezierCurveTo(xx+dx*len*.75+dy*B*.916,yy+dy*len*.75-dx*B*.916,xx+dx*len*.13+dy*B*.83,yy+dy*len*.13-dx*B*.83,xx,yy)
      }
      p.fill()
     }
    }
   }
   if(!F.rippen&&letztes)spreite(...wert(achse(n,n)),a+kurve,.379*L,.379*L*b,ton,hell)
   p.restore()
   return
  }
  if(F.ader)return spreite(x,y,a,L,L*b,ton,hell)
  if(F.finger){
   const länge=L*z(.26,.39),ende=a+z(-.12,.12),u=x+cos(ende)*länge,v=y+sin(ende)*länge
   const n=r()<.37?5:7,delta=z(1.347,1.72),richtung=ende+z(-.19,.19)
   p.strokeStyle=rgb(76+ton*14,126,126);p.lineWidth=max(.95,L*.012)
   p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+.5*länge*cos(a),y+.5*länge*sin(a),u,v);p.stroke()
   for(let j=0;j<n;j++){
    const i=2*j/(n-1)-1,w=richtung+i*delta+z(-.059,.059)
    const l=L*z(.644,.781)*(1-.365*abs(i)**1.62)
    lanzette(u,v,w,l,l*b*z(.836,1.05),ton,hell*z(.88,1.09))
    // Same random sequence for the positions of all subsequent pages.
    for(let k=0;k<6;k++)r()
   }
   return
  }
  if(!F.p)return flaeche(x,y,a,L,L*b,ton,hell);const kr=z(-.25,.25),n=F.p;let X=x,Y=y,A=a;p.strokeStyle=rgb(70,126,126);p.lineWidth=max(1.2,L*.014);p.lineCap='round';p.beginPath();p.moveTo(x,y);const Q=[];for(let i=1;i<=n;i++){A+=kr/n;X+=cos(A)*L/n;Y+=sin(A)*L/n;p.lineTo(X,Y);Q.push([X,Y,A,i/n])}p.stroke();for(const[u,v,w,t]of Q){const l=L*.36*(1-.45*abs(t-.45)*1.4);if(t>.14)for(const s of[-1,1])flaeche(u,v,w+s*z(.85,1.1),l,l*b,ton,hell)}flaeche(X,Y,A,L*.30,L*.30*b,ton,hell)}
 // A single contiguous shield with radial main veins.
 // The stem ends in the center. The leaf lobes have a common
 // Skin and different deep, rounded incisions.
 function schild(k){
  const [von,bis,rad,grund]=F.schild,N=von+floor(r()*(bis-von+1))
  const mitte=0,h=H*(.962-rad),w0=-PI*.5+z(-.244,.241)
  const ax=0
  p.save();p.lineCap='round'
  for(const [w,d,o] of [[.025,95,0],[.016,139,0],[.006,183,-.004]]){
   p.strokeStyle=rgb(d+10*k,125+d*.085,107);p.lineWidth=H*w;p.beginPath()
   p.moveTo(H*o,0);p.quadraticCurveTo(ax+H*o,-h*.35,mitte,-h);p.stroke()
  }
  p.translate(mitte,-h)
  const K=Array.from({length:N},(_,j)=>{
   const a=w0+(j+z(-.124,.124))*2*PI/N
   return {a,r:H*rad*z(.791,1.00)*(1-.183*(1+sin(a))),b:H*rad*(grund+z(-.077,.091))*(1-.18*(1+sin(a))),licht:z(.76,1.16),seite:z(-.13,.13),ende:z(-.12,.13)}
  })
  const ort=(a,r)=>[cos(a)*r*1.185,sin(a)*r]
  const gl=94+k*12,breit=min(1,max(0,(grund-.414)*6.37))
  for(let j=0;j<N;j++){
   const {a,r:l,b,licht,seite,ende}=K[j],A=ort(a,l)
   for(const s of [-1,1]){
    const q=K[(j+s+N)%N],weg=(q.a-a+PI*3)%(PI*2)-PI
    const w=a+weg*.5,tal=min(.81*min(q.r,l),s>0?b:q.b),wurzel=ort(w,tal)
    const punkt=(t,u)=>ort(a+u*weg*.491*(1+s*seite)+seite*t*(1-t),t*l)
    const v=p.createLinearGradient(0,0,...A),knick=z(.228,.466),neig=s*knick
    const farbe=(l,d=0)=>rgb(l*licht,128-92*(sin(a)*neig+cos(a)*d),128+92*(cos(a)*neig-sin(a)*d))
    for(const [t,h,k] of [[0,1.16,.27],[.19,.938,.14],[.58,1.025,-.07],[.87,1.159,.12],[1,1.05,.31]])v.addColorStop(t,farbe((gl+9*s)*h,k))
    p.save();p.beginPath();p.moveTo(0,0);p.lineTo(...A)
    // From the top to the common valley. Small, irregular
    // Waves at the edge run out to zero at both ends.
    const lang=tal/l,bauch=.693+breit*.165,T=punkt(max(.625,lang+.108),bauch+.087)
    const bogen=(A,B,C,D,ab)=>{
     for(let j=1;j<=24;j++){
      const u=j/24,f=1-u,d=sin((u+ab)*19+ende*10)*.008+sin((u+ab)*37+seite*8)*.005
      const x=k=>A[k]*f*f*f+3*B[k]*f*f*u+3*C[k]*f*u*u+D[k]*u*u*u
      const m=d*sin(u*PI)*l*s
      p.lineTo(x(0)-m*sin(a),x(1)+m*cos(a))
     }
    }
    bogen(A,punkt(.991+.014*breit,.323+ende),punkt(.94+.031*breit,bauch+.047+ende),T,0)
    bogen(T,punkt(lang+(1-lang)*.309,bauch+.187),punkt(lang+.078,.781+.119*breit),wurzel,1)
    p.lineTo(0,0);p.closePath()
    p.fillStyle=v;p.fill();p.lineWidth=max(.78,H*.0015);p.strokeStyle=v;p.stroke();p.clip()
    const quer=p.createLinearGradient(0,0,-sin(a)*s*l*.318,cos(a)*s*l*.318)
    for(const [t,h,k] of [[0,1.06,.08],[.17,.71,.499],[.444,1.09,-.235],[.739,.738,-.431],[1,.606,.34]])quer.addColorStop(t,farbe((gl+9*s)*h,k))
    p.fillStyle=quer;p.globalAlpha=.417;p.fillRect(-H,-H,2*H,2*H)
    for(let i=1;i<12;i++){
     const t=.148+.065*i+z(-.019,.015),ax=punkt(t,0),u=punkt(t+.133,1.14)
     p.strokeStyle=farbe(gl+42,.148);p.lineWidth=max(.61,H*(.0028-.0015*t));p.globalAlpha=.711
     p.beginPath();p.moveTo(...ax);p.quadraticCurveTo(...punkt(t+.064,.53),...u);p.stroke()
     p.globalAlpha=.48;p.lineWidth=max(.53,.00115*H)
     for(const m of [.18,.377,.622,.81]){p.beginPath();p.moveTo(...punkt(t+.122*m,m));p.quadraticCurveTo(...punkt(t+.122*m+.039,m+.087),...punkt(t+.122*m+.074,m+.049));p.stroke()}
     p.globalAlpha=.22;p.lineWidth=max(.58,H*.009);p.strokeStyle=farbe(gl-24,-.348);p.beginPath();p.moveTo(...punkt(t-.021,0));p.quadraticCurveTo(...punkt(t+.045,.53),...punkt(t+.121,1));p.stroke()
    }
    p.restore()
   }
   for(let j=0;j<12;j++){
    const u=j/12;p.lineWidth=max(.8,H*.008*(1-u*.896));p.strokeStyle=rgb(gl+63-19*u,133,118)
    p.beginPath();p.moveTo(...ort(a,l*u));p.lineTo(...ort(a,l*(u+.084)));p.stroke()
   }
  }
  p.fillStyle=rgb(208,125,124);p.beginPath();p.arc(0,0,H*.0087,0,2*PI);p.fill()
  p.restore()
 }
 // A drive consists of an irregularly curved guide drive,
 // alternating lateral axes and visible leaf groups.
 // of a composite sheet remain one unit.
 // single seeds for leaf details do not affect the axes.
 function zweig(x0,y0,k){
  p.save();p.beginPath();p.rect(x0+3,y0+3,H-6,H-6);p.clip();p.clearRect(x0,y0,H,H)
  p.translate(x0+H/2,y0+H-6)
  if(F.schild){schild(k);p.restore();gewebe(p,x0,y0,H,saat+92387*k,1.14);return}
  const einzeln=!(F.finger||F.spindel||F.rippen||F.dreier||F.paar||F.p)
  const breit=F.b[k],nadel=breit<.225&&einzeln
  const rr=zufall((saat^Math.imul(k+17,786433))|0),rnd=(a,b)=>a+(b-a)*rr()
  const achsen=[],laub=[],zahl=F.etagen??(einzeln?(nadel?12:10):9)
  const ph=rnd(0,2*PI),M=zahl+[0,-1,1][k],stark=F.l>1.515
  const L0=F.laenge??(einzeln?min(.129,.095*F.l**.677):F.finger?.165:F.paar?.137:F.dreier?.164:.196)
  const abstand=F.besatzZweig??(einzeln?(nadel?7:4):F.finger?2:F.paar||F.dreier?3:2)
  const ende=1-min(.248,L0*1.135+.021)
  const arm=(x,y,u,v,d,d1,ton)=>achsen.push([x,y,u,v,d,d1,ton])
  function ansatz(x,y,a,l,oben,dick){
   const f=.84+.26*rr(),w=a+(F.h??0)*cos(a)*(.79+.56*rr()),g=l*f*H
   // The entire leaf must be in its printing surface, including a
   // Split tip. The length of the stem is taken into account at the edge.
   const b=F.finger?.72:F.spindel||F.rippen||F.dreier?.5:F.paar?.54:breit*.53
   const faktor=F.finger?.453:F.spindel||F.rippen?.736:.811
   const richt=(x,d,b)=>d>0?(b-x)/d:d<0?(-b-x)/d:1e6
   const beschr=H*.477
   const raum=min(richt(x,cos(w),H*.481),richt(y+H*.487,sin(w),H*.477),
    richt(x,cos(w)*faktor+Math.sign(x)*b,beschr),richt(y+H*.487,sin(w)*faktor+Math.sign(y+H*.487)*b,H*.478))
   const L=min(g,raum)
   if(L<g*.584)return
   const hell=oben?rnd(.45,.98):min(1,rnd(.03,.789)-y/H*.113)
   laub.push({x,y,w,L,hell,h:rnd(.76,1.21),gewicht:rnd(0,.92)+(oben?.31:0)-y/H*.46+dick})
  }
  function seite(x,y,a,l,dicke,j,num){
   const neig=rnd(-.39,.334),n=max(2,num),d0=H*rnd(.00252,.00439),lage=rr()>.48?1:-1
   const kurz=L0*rnd(.876,1.082)
   for(let i=1;i<=n;i++){
    const t=i/n,w=a+neig*t+.071*sin(t*9+j)
    const v=l*H/n,x1=x+cos(w)*v,y1=y+sin(w)*v
    if(abs(x1)>.41*H||y1<-.916*H)break
    const d=d0*(1-.724*t)
    arm(x,y,x1,y1,d+d0*.662/n,d,rnd(48,79))
    const s=lage*(i%2?1:-1),L=kurz*(1.053-.176*t)
    const pos=rnd(.086,.311),u=x1+(x-x1)*pos,b=y1+(y-y1)*pos
    if(F.gegen||einzeln&&rr()<.758){
     const dir=rnd(.61,1.14)+.226*(1-t)
     for(const q of [-1,1])if(F.gegen||rr()>(F.luecke??.149))ansatz(u,b,w+q*dir+rnd(-.163,.153),L,i===n,dicke)
    }else if(rr()>(F.luecke??.079))ansatz(u,b,w+s*rnd(.622,1.157),L,i===n,dicke)
    if(i===n)ansatz(x1,y1,w+rnd(-.248,.218),L*rnd(.905,1.113),true,dicke+.118)
    x=x1;y=y1
   }
  }
  let x=0,y=0,d=H*.0081
  for(let i=1;i<=M;i++){
   const t=i===M?1:(i+rnd(-.158,.205))/M
   const x1=H*(.047*(sin(t*5.61+ph)-sin(ph))+.014*(sin(t*13.9+ph)-sin(ph)))+.011*H*t*(1-k)
   const y1=-H*(.096+(ende-.096)*t),d1=H*(.00133+.00551*(1-t))
   arm(x,y,x1,y1,d,d1,rnd(37,71));d=d1
   const f=rnd(.69,.98),u=x+(x1-x)*f,v=y+(y1-y)*f,s=(i+k)%2?-1:1
   const kraft=(.57+.43*sin(t*PI)**.87)*(1-.16*t)
   const laenge=min(rnd(.331,.478)*kraft*(stark?.906:1),.447-s*u/H)
   const a=-PI/2+s*(1.347-.491*t+rnd(-.306,.337))
   seite(u,v,a,laenge,0,i,abstand)
   if(i%4===(k+2)%4&&i<M)seite(x,y,-PI/2-s*rnd(.718,1.024),laenge*rnd(.681,.859),-.153,i+M,max(2,abstand-1))
   x=x1;y=y1
  }
  for(const a of [-1,1,0])ansatz(x,y,-PI/2+a*rnd(.48,.842),L0*rnd(.832,1.014),true,.49)
  // With a narrow-running stem, the connection also remains in the
  // Schattenkarte geschlossen.
  p.lineCap='round'
  for(const [x,y,u,v,d,e,h] of achsen){
   const a=Math.atan2(v-y,u-x),q=sin(a),z=cos(a)
   p.fillStyle=rgb(h,122,127);p.strokeStyle=rgb(h+23,118,136);p.lineWidth=.69
   p.beginPath();p.moveTo(x-q*d,y+z*d);p.lineTo(u-q*e,v+z*e);p.lineTo(u+q*e,v-z*e);p.lineTo(x+q*d,y-z*d);p.closePath();p.fill();p.stroke()
  }
  laub.sort((a,b)=>a.gewicht-b.gewicht)
  // Individual blades use the same painter and seed sequence as whole sprays.
  for(const {x,y,w,L,hell,h} of laub){
   const original=p
   if(record)p=record(k,x+H/2,y+H-6,w,L,breit,x,y)
   blatt(x,y,w,L,breit,hell,h)
   if(record)p.restore()
   p=original
  }
  p.restore()
 }
 p.save();p.lineJoin='round';zweig(0,0,0);zweig(H,0,1);zweig(0,H,2);p.restore()}
