import {tau,up,plus,sk,sum,norm,ebene,bogen,kreuz,farbe,atlas,kl,s,mischen as mix} from './surfaces.mjs'
const {cos,sin,PI,abs,max,min,sqrt,pow,round,hypot,floor}=Math
const dicht=[[2,2],[3,2],[4,2],[5,4],[7,4],[9,6],[12,8],[16,10]]
// Long more points at the strongly curved tip. Number of
// Cross-sections are determined by the folding of the Spreit.
const rundrand=[[2,2],[4,2],[6,2],[9,3],[12,4],[16,5],[22,7],[30,9]]
const klein=[[2,1],[3,2],[4,2],[5,2],[7,4],[9,6]]
const rohr=[[2,3],[3,4],[4,5],[6,7],[9,9],[13,13]]
const gelb=[.927,.566,.083],rot=[.841,.057,.043],gruen=[.346,.466,.13],elfenbein=[.835,.843,.658]
const farben={blau:[.448,.097,.574],schwarz:[.296,.077,.156],rost:[.644,.159,.05],kupfer:[.962,.307,.063],hell:elfenbein,dunkel:[.415,.189,.072],karmin:rot,rosa:[.843,.062,.395],flieder:[.678,.337,.671],gold:gelb}
const helix=2.39996323
export function blueten(o,spitzen){
 const k=o.p.knubbel,z=o.quellen.knubbel,f=k.blume
 if(!f||f==='keine'||!k.menge||!spitzen.length)return
 const c=farben[k.frucht]??rot
 const ph=z(0,tau),n=round(k.menge)
 function stab(P,a,h,r,elter,ort=1,kurve=null,netz=null){
  const fn=kurve??(t=>plus(P,a,h*t))
  return o.rohr('Blütenstiel','bark',netz??[[1,3],[2,4],[3,4],[6,6],[9,7]],.776,fn,t=>r*(1-.374*t),gruen,{artnr:5,elter,ort})
 }
 function kern(P,a,l,r,c,e,opt={}){
  const {profil,netz=rohr,wert=1.271,ort=1,...rest}=opt
  return o.rohr('Blütenmitte','spray',netz,wert,t=>plus(P,a,l*t),t=>t===1?0:r*(profil?profil(t):(.71+.352*sin(PI*t))*sqrt(max(0,1-t**6))),
   (t,w)=>sk(typeof c==='function'?c(t,w):c,.783+.194*t+.12*sin(7*w+13*t)),{artnr:0,hinten:true,elter:e,ort,koordinate:(t,x)=>atlas(3,x,t),...rest})
 }
 function lappen(P,d,v,L,B,ton,e,opt={}){
  const {bogen=0,falte=.28,rand=.011,dreh=0,netz=dicht,wert=2,ort=1,rund=.714,spitz=0,lippe=0,optional}=opt
  const normal=norm(kreuz(v,d)),seit=norm(kreuz(d,normal))
  const lage=(t,u)=>{
   if(opt.saum)t=.143*t+.857*(.5-.5*cos(PI*t))
   const x=u*2-1,g=t===1?0:sin(PI*t),a=g**rund*(1+spitz*(.5-t)),q=t*dreh
   const w=x*B*a*(1+rand*sin(16*t+x*2)),gurt=(x*x*falte+rand*sin(21*x+t*16)*t)*B*a
   const r=plus(P,d,L*t+lippe*a*abs(x)**2)
   return plus(plus(r,seit,w*cos(q)-gurt*sin(q)),normal,L*Pfeil(t)+w*sin(q)+gurt*cos(q))
  }
  function Pfeil(t){return typeof bogen==='function'?bogen(t):bogen*t*t}
  const hell=(t,x)=>sk(typeof ton==='function'?ton(t,x):ton,.736+.29*t+.138*abs(2*x-1))
  return o.blatt('Hochblatt',netz,wert,lage,hell,{elter:e,ort,ansatz:P,vorne:true,hinten:true,wind:.046,feld:2,koordinate:(t,x)=>atlas(2,t===0||t===1?.5:x,t),optional})
 }
 for(let i=0;i<n;i++){
  const {P,stock:e,ort=1}=spitzen[i%spitzen.length]
  const w=ph+helix*i+z(-.247,.247),v=ebene(w),u=ebene(w+PI/2),L=k.groesse*z(.871,1.083),l=k.stand*z(.908,1.062)
  const winkel=max(.52,1.49-i*.279+z(-.241,.1)),d=ebene(w,winkel)
  const mitHaken=f==='kette'||f==='knospe'||f==='huelse'
  const faden=mitHaken?bogen(P,t=>ebene(w,1.1-2.67*s(t*1.23)),l):null
  const q=stab(P,f==='kelch'?ebene(w,.06):d,f==='kelch'?.216*l:l,(mitHaken?.124:.071)*L,e,ort,faden,mitHaken?[[5,3],[7,4],[9,5],[13,7]]:null)
  const K=q.achse(1)
  if(f==='kolben'||f==='aehre'){
   const a=ebene(w,f==='kolben'?1.113:1.313)
   kern(K,a,L,.125*L,f==='aehre'?elfenbein:(t,w)=>sk(k.frucht==='schwarz'?[.243,.086,.159]:k.frucht==='hell'?farbe([.372,.241,.124],[.497,.442,.316],s(t*1.63)):farbe(gelb,c,.61),.763+.099*sin(16*w+58*t)+.104*cos(18*w-51*t)),q,{profil:t=>(.716+.284*sin(PI*t))*(1-s((t-.85)/.15)),rippen:(t,x)=>1+.046*cos(x*9+t*42)})
   if(f==='kolben'){
    const schmal=k.frucht==='schwarz',hell=k.frucht==='hell'
    const B=(schmal?.298:hell?.597:.381)*L,ac=ebene(w+PI,schmal?.726:1.226)
    const ton=(t,x)=>sk(farbe(schmal?[.257,.36,.115]:[.275,.388,.133],schmal?[.429,.374,.199]:c,s(t*3.93)),(.743+.078*cos(21*x+t*2)+.087*sin(7*t+2*x))*(hell?.643+.096*cos(17*x+t*.77)-.158*(1-t):1))
    lappen(K,ac,sk(u,-1),(schmal?1.103:2.012)*L,B,ton,q,{rund:.73,falte:hell?.776:.938,bogen:t=>-.208*t+.141*sin(PI*t),spitz:.31,rand:.05,wert:4.617})
   }
  }else if(f==='lippen'){
   for(let j=0;j<2;j++){
    const farbeL=(t,x)=>sk(farbe([.111,.016,.045],farbe(c,[.518,.117,.086],.35),s(t*1.66+.163)),.427+.071*sin(8*t+2*x)+.172*abs(x-.5)+.058*cos(26*x+3*t))
    lappen(K,ebene(w+PI*j,.876),sk(u,j?-1:1),(.874-.081*j)*L,.86*L,farbeL,q,{rund:.538,saum:true,falte:.591,rand:.048,bogen:t=>.118*sin(4*t)*t-.126*t,dreh:.131,wert:9.51})
   }
   for(let j=0;j<7;j++){
    const t=ebene(w+j*helix,z(.703,1.52))
    kern(K,t,L*z(.511,.763),.108*L,j%4?farbe(sk(c,.34),[.212,.016,.106],.773):sk(elfenbein,.377),q,{wert:.263})
   }
  }else if(f==='pinsel'){
   kern(K,up,.458*L,.273*L,c,q)
   for(let j=0;j<76;j++){
    const a=ebene(j*helix+w,z(-.222,1.571)),g=sk(c,z(.88,1.29))
    kern(K,a,z(.596,1.228)*L,.017*L,t=>farbe(g,[.928,.372,.315],t**7),q,{wert:.037,netz:[[1,3],[2,3],[3,3]],profil:t=>1-.49*t,optional:{wert:z(.12,.77)}})
   }
  }else if(f==='kerze'||f==='sichel'||f==='kette'){
   const h=f==='kette',breit=f==='kerze',n=h?9:breit?6:5
   const lang=L*(h?4.391:breit?2.846:2.101)
   const fn=t=>plus(plus(K,up,(h?-1:1)*lang*t),v,L*(.149*sin(3*t)+.079*t))
   const r=stab(K,up,lang,.111*L,q,1,fn,rohr)
   for(let j=0;j<n;j++){
    const a=w+PI*j+z(-.129,.129),u=ebene(a+PI/2),t=j/(n-1),d=ebene(a,h?-.826:.273+.533*t)
    const b=L*(1-.311*t),tone=(x,y)=>farbe(farbe(c,gelb,s((x-.678)*4.782)),gruen,s((x-.889)*10)+s((abs(y-.5)-.34)*7)*.53)
    lappen(fn(t),d,u,b*(h?1.128:1.728),b*(breit?.429:h?.465:.268),tone,r,{ort:t,bogen:h?.289:.228,falte:h?.758:1.02,rund:.586,spitz:1.163,dreh:z(-.317,.217),wert:1.86})
   }
  }else if(f==='knospe'){
   const a=sk(up,-1)
   kern(K,a,2.104*L,.592*L,t=>farbe([.449,.061,.163],[.271,.03,.098],t),q,{profil:t=>sin(PI*t)**.676*(1.217-.637*t),rippen:(t,w)=>1+.072*cos(w*5),wert:3.72})
   for(let j=0;j<6;j++){
    const w=helix*j,ac=ebene(w,-.39)
    lappen(K,ac,ebene(w+PI/2),L*1.085,.56*L,c,q,{rund:.52,bogen:.496,falte:.673})
   }
   for(let j=0;j<9;j++)kern(K,ebene(j*.526,-.965),1.17*L,.077*L,[.855,.58,.366],q,{netz:[[1,3],[2,3],[3,4],[5,6]],wert:.427})
  }else if(f==='stern'||f==='kelch'||f==='rose'||f==='stempel'){
   const stern=f==='stern',kelch=f==='kelch',lotus=f==='stempel',m=kelch?3:stern?14:lotus?18:24
   for(let j=0;j<m;j++){
    const a=ph+j*helix,t=j/m
    if(stern){
     // The outer hilts cover the shaft.
     // stand tighter and direct the view to the pale single flowers.
     const r=j<3?.69+j*.083:.96+.04*(j-3)/(m-4)
     const b=L*(1.964-1.189*t)*(.97+.084*sin(4.1*a))
     const ton=(u,x)=>{
      const mitte=1-abs(2*x-1)
      const glanz=.384+.079*sin(7.5*a-1.7*u)+.038*sin(x*17+2.6*u)+.046*mitte
      const grund=j<3?[.153,.173,.042]:[.402,.052,.025]
      return sk(farbe(grund,farbe(c,[.632,.159,.079],.19+.129*cos(a)),s((u+.016)*1.853)),glanz*(.714+.472*u))
     }
     lappen(q.achse(r),ebene(a,.513+t*.788+.149*sin(3*a)),ebene(a+PI/2),b,b*(j<3?.163:.249),ton,q,{ort:r,rund:.72,spitz:.413,bogen:u=>-.312*u*u+.058*sin(PI*u),falte:.677,dreh:.227*cos(a),netz:klein,wert:1.985})
    }else{
     const d=ebene(a,.21+t*(kelch?.671:1.034)),b=L*1.476*(1-.309*t)
     const ton=lotus?x=>farbe(elfenbein,[.863,.294,.468],x**1.61):c
     lappen(K,d,ebene(a+PI/2),b,b*.31,ton,q,{rund:.577,spitz:-.379,bogen:.186,falte:.377,netz:klein,wert:1.481})
    }
   }
   if(lotus||!kelch){
    kern(K,up,L*(stern?.725:.62),L*(stern?.122:.324),gelb,q,{profil:t=>(.41+.66*t**.75)*(1-s((t-.771)/.229)),wert:1.384})
    for(let j=0;j<(stern?5:12);j++)kern(K,ebene(j*helix,stern?1.083:.868),L*(stern?.765:.59),L*(stern?.137:.067),stern?sk(elfenbein,.513):gelb,q,{netz:[[1,3],[2,4],[4,5]],wert:.22,optional:{wert:.17}})
   }
  }else if(f==='trichter'||f==='schuh'){
   const schuh=f==='schuh'
   // The two broad petals stand in front of the narrower sepals.
   // The upper sepalum forms the roof over the bag in the women's shoe.
   for(let j=0;j<5;j++){
    const seit=j===1||j===4,dach=j===0
    const a=seit?(j===1?1:-1)*(schuh?1.427:1.324):tau*j/5
    const richt=plus(plus(sk(up,cos(a)),u,sin(a)),v,seit?.159:-.159)
    const quer=plus(sk(u,cos(a)),up,-sin(a))
    const veilchen=(t,x)=>{
     const g=abs(2*x-1),kante=s((g-.72)*3.56)
     const schwung=sin(21*x+1.57*t)+.46*cos(44*x-2.6*t)
     const licht=.385+.035*cos(4.31*t+.94*x)+.021*schwung+.086*kante
     const bluete=schuh?farbe(c,[.422,.183,.614],.544):farbe(c,[.426,.189,.632],.723)
     const ton=farbe([.72,.448,.576],bluete,s(.18+1.267*t+.213*g))
     return sk(farbe(ton,[.69,.421,.672],kante*.28+.058*cos(28*x+3*t)),licht*(seit?1:.927))
    }
    const l=schuh?(seit?1.913:dach?1.131:.727):(seit?1.584:dach?1.369:1.286)
    const b=schuh?(seit?.878:dach?.639:.362):(seit?.742:dach?.395:.328)
    lappen(K,richt,quer,L*l,L*b,veilchen,q,{rund:seit?.479:.648,spitz:seit?-.603:-.231,bogen:schuh&&dach?-.437:seit?-.036:.038,falte:seit?.228:.273,rand:schuh?.032:.059,dreh:.104*sin(2*a),saum:true,netz:rundrand,wert:seit?7.31:dach?4.7:2.86})
   }
   if(schuh){
    // Open lip. The lowered front edge shows the inside,
    // At the back, the wall passes into the short flower column.
    const lage=(t,x)=>{
     const a=tau*x,k=cos(a),y=.5-.5*cos(PI*t)
     const b=.21*t+.79*y,rand=(1-b)**3
     const r=t===1?0:L*(.336+.132*sin(PI*b)-.336*b**3)**.789*(.951+.057*cos(3*a+1.1*b)+.026*cos(8*a-b))
     const h=L*(-.105-1.024*b+rand*(.059*cos(3*a)-.228*k)+.027*sin(3*a)*sin(PI*b))
     return plus(plus(plus(K,u,r*sin(a)),v,L*(.379+.172*sin(PI*b))+r*k*.927),up,h)
    }
    const farbeL=(t,x)=>{
     const z=.31+.626*s(t*4.4+.158*cos(x*38)),saum=(1-t)**9
     const ton=farbe([.536,.206,.349],[.237,.015,.168],z)
     return sk(farbe(ton,[.596,.302,.451],saum*.67),.646+.063*sin(x*49+t)+.091*cos(x*27+t*4))
    }
    o.blatt('Taschenlippe',[[3,6],[4,8],[6,10],[9,16],[13,22]],7.81,lage,farbeL,{feld:2,elter:q,hinten:true,wind:0})
    kern(K,ebene(w,-.715),.427*L,.162*L,[.213,.045,.126],q)
    kern(K,ebene(w,-.067),.471*L,.122*L,[.478,.327,.16],q)
   }else{
    // Open funnel. The sides roll in on the column and
    // open to the wide, falsified lower lip. The free hem
    // keep as a whole cross line, even at the last grid level.
    const lage=(t,x)=>{
     if(!t)return K
     const z=2*x-1,g=abs(z),f=s((t-.35)/.65)
     const a=z*(2.477-1.47*f),w=.347*sin(t*PI*.91)+.586*f
     const rand=f*(.052*sin(16*z+1.8*t)+.029*cos(27*z-2*t)+.024*sin(31*t+7*z))
     const h=-.123*t-w*cos(a)*(.926-.296*f)-.635*f+rand
     const vor=.961*sin(1.727*t)-.354*f*g**1.722+rand*.842
     return plus(plus(plus(K,v,L*vor),up,L*h),u,L*w*sin(a))
    }
    const ton=(t,x)=>{
     const z=abs(x*2-1),falt=.073*cos(34*x+5*t)+.038*sin(12*x-3*t)
     const hals=farbe([.553,.294,.035],[.738,.568,.516],s(t*1.93+z-.176))
     const f=farbe(hals,[.189,.012,.124],s((t-.369-.112*z+falt)*2.864))
     return sk(farbe(f,[.572,.208,.509],.499*(t**11+z**9)),.596+falt)
    }
    o.blatt('Trichterlippe',[[3,4],[4,6],[6,8],[8,12],[11,16],[14,20]],10.86,lage,ton,{feld:2,elter:q,ansatz:K,vorne:true,wind:.018,koordinate:(t,x)=>atlas(2,t?x:.5,t)})
    kern(K,ebene(w,.171),.574*L,.12*L,sk(elfenbein,.383),q)
   }
  }else if(f==='huelse'){
   o.rohr('Gliederhülse','spray',[[11,4],[15,5],[19,6],[24,8],[29,10]],5.84,t=>plus(plus(K,up,-t*L*5.86),u,L*.288*sin(t*PI)),t=>L*.454*(1-.292*cos(t*PI*12))*(1-s((t-.945)/.055)),(t,w)=>sk([.271,.16,.062],.834+.26*sin(t*38)+.153*cos(w*3+t*11)),{artnr:0,seite:u,elter:q,ort:1,hinten:true,koordinate:(t,x)=>atlas(3,x,t),rippen:(t,x)=>1+.52*cos(2*x)})
  }else if(f==='rispe'){
   for(let j=0;j<2;j++)kern(K,ebene(w+j*PI,1.024),L*1.468,L*.034,[.295,.362,.115],q,{netz:[[5,3],[9,4],[16,5],[23,6]],rippen:(t,x)=>1+.32*cos(x*2+37*t)})
  }
 }
}