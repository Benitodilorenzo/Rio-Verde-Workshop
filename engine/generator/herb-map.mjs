// In R are brightness and maturity, in GB the local leaf inclination.
// Alpha cuts real gaps into the same four fields for all levels.
import {polster} from './moss.mjs'
import {strom} from './surfaces.mjs'
import {fiederwedel} from './fern-map.mjs'
const {min,max,sin,cos,PI,abs,round,pow}=Math
const wert=x=>round(min(255,max(0,x)))
const ton=(v,x=0,y=0)=>'rgb('+wert(v)+','+wert(128+x*110)+','+wert(128+y*110)+')'
function pigment(p,x,y,H,z,feld){
 const k=z(0,6),n=feld>1?1.9:4.7
 for(let j=0;j<H;j++)for(let l=0;l<H;l++){
  const i=((y+j)*2*H+x+l)*4
  if(!p[i+3])continue
  const w=l/H,t=j/H
  const g=sin(28*w+sin(25*t+k))*sin(k+t*19)+.68*sin(64*t-21*w)*cos(w*117+t*33)
  const q=n*g+z(-5.3,5.3)
  p[i]+=q;p[i+1]+=z(-3,3)+q*.32;p[i+2]+=z(-3,3)
 }

}
function wege(c,g,z,F,feld){
 const strich=(w,farbe,fn)=>{
  c.beginPath();fn();c.strokeStyle=farbe;c.lineWidth=max(.54/g,w);c.stroke()
 }
 const blume=feld===2,detail=feld===3,gerade=F.parallel
 const n=blume?17:detail?8:F.adern||16
 const knick=blume?.076:detail?.051:.172
 const m=c.createLinearGradient(0,0,1,.05)
 for(const [x,a,k] of [[0,127,-.12],[.19,146,-.071],[.475,123,-knick],[.498,165,-.219],[.502,171,.23],[.53,144,knick],[.82,152,.049],[1,133,-.118]])m.addColorStop(x,ton(a,k,.048*sin(PI*x)))
 c.fillStyle=m;c.fillRect(-.01,-.01,1.02,1.02)
 if(!detail&&!blume&&F.rund){
  c.fillStyle=ton(135);c.fillRect(0,0,1,1)
  for(let i=0;i<n;i++){
   const a=i*PI*2/n+z(-.04,.04)
   c.save();c.translate(.5,.5);c.rotate(a)
   strich(.0038,ton(167,.155),()=>{c.moveTo(0,0);c.lineTo(.5,0)})
   for(let j=1;j<11;j++)for(const r of [-1,1]){
    const x=j*.043,v=x*PI/n*r
    strich(.0019,ton(z(142,166),.136*r),()=>{c.moveTo(x,0);c.quadraticCurveTo(x+.016,v*.724,x+.041,v)})
   }
   c.restore()
  }
  return
 }
 c.lineCap='round'
 if(gerade&&!blume&&!detail&&F.b<.22||blume||detail){
  const k=blume?39:gerade??27
  for(let i=0;i<k;i++){
   const x=(i+.5)/k+d()
   function d(){return z(-.28,.28)/k}
   strich(z(.001,.004),ton(z(121,172),z(-.16,.16)),()=>{c.moveTo(x,.008);c.bezierCurveTo(x+d(),.28,x+d(),.79,x,.993)})
  }
  return
 }
 for(const v of [-1,1]){
  const X=t=>.5+.499*t*v
  for(let i=0;i<n;i++){
   const p=(i+z(.32,.68))/n
   const x=.5+v*.003
   const dy=gerade?.159:(.129+.118*(1-p))*(.895+.15*z())
   const fin=p+dy
   const rain=(d,w,teint)=>{
    strich(w,teint,()=>{c.moveTo(x,p+d);c.bezierCurveTo(X(.409),p+d+.361*dy,X(.84),fin+d-.022,X(1.015),fin+d)})
   }
   const breite=gerade?.0017:.0051
   for(let j=1;j<=6;j++){
    const d=j/n/6
    rain(d,breite*.26,ton(z(112,164),v*z(.07,.17),z(-.16,.16)))
   }
   rain(-breite*1.1,breite*2,ton(z(112,127),.077*v,-.217))
   rain(0,breite,ton(z(158,183),.089*v,.219))
   if(!gerade)for(let k=1;k<11;k++){
    const u=k/12,x=X(u),y=p+dy*u
    strich(.0013,ton(z(126,161),v*.128,.112),()=>{c.moveTo(x,y);c.quadraticCurveTo(X(u+.06),y+.026,X(u+.084),y+.733/n)})
   }
   if(F.sporen&&feld===1&&i>4&&i<.88*n)rain(.004,.006,ton(103,.097*v,.31))
  }
  if(F.finger)for(let i=1;i<=F.finger/2;i++){
   const y=.86*i/(F.finger/2)
   strich(.0095,ton(175,v*.26),()=>{c.moveTo(.5,.0);c.bezierCurveTo(X(.13),.089,X(.548),y*.641,X(1.02),y)})
  }
 }
 strich(.015,ton(178,-.265),()=>{c.moveTo(.5,-.05);c.lineTo(.5,.64)})
 strich(.009,ton(166,.217),()=>{c.moveTo(.503,-.05);c.lineTo(.501,1.02)})
 if(F.loch||F.riss){
  c.save();c.globalCompositeOperation='destination-out';c.fillStyle='black'
  for(const v of [-1,1]){
   const X=t=>.5+v*.5*t
   const n=F.schnitt||F.riss||F.adern
   for(let i=0;i<n;i++){
    const t=.116+.753*(i+z(.075,.385))/n+(v>0?.207/n:0),d=.771/n
    if(F.schnitt||F.riss){
     const x=F.riss?z(.324,.87):z(.23,.469),y=t+.104
     c.beginPath();c.moveTo(X(x),t)
     c.bezierCurveTo(X(x+.13),t+.009,X(.83),y-.036,X(1.08),y)
     c.lineTo(X(1.08),y+(F.riss?.013:d*.805))
     c.bezierCurveTo(X(.885),y+(F.riss?.005:d*.44),X(x+.007),t+(F.riss?.004:d*.183),X(x),t)
     c.fill()
    }
    if(F.loch&&(!F.schnitt||z()<.72)){
     const a=F.schnitt?.069:z(.093,.195),b=F.schnitt?z(.19,.331):F.loch>.77?z(.816,.972):z(.552,.858)
     const w=d*F.loch*z(.79,1.063),y=t+(b-a)*.155
     c.beginPath();c.moveTo(X(a),t)
     c.bezierCurveTo(X(a+.064),t-w*.43,X(b-.081),y-w*.85,X(b),y)
     c.bezierCurveTo(X(b+.054),y+w*.45,X(a-.072),t+w*1.27,X(a),t);c.fill()
    }
   }
  }
  c.restore()
 }
}
function spitzen(c,H,z,filz){
 c.lineCap='round'
 for(let i=0;i<(filz?18:86);i++){
  const x=z(.07,.93),t=filz?0:z(.02,.59),h=filz?z(.65,.97):z(.13,.41),d=z(-.11,.11)
  const a=filz?.006:z(.017,.068)
  for(let j=0;j<7;j++){
   const u=j/7,v=(j+1)/7,X=q=>x+d*q*q+.02*sin(q*8+i),Y=q=>t+h*q
   c.strokeStyle=ton(105+u*52,z(-.228,.228),u*.23)
   c.lineWidth=a*(1-u*.873)
   c.beginPath();c.moveTo(X(u),Y(u));c.lineTo(X(v),Y(v));c.stroke()
   if(filz&&j){
    const s=z(-.093,.093)
    c.beginPath();c.moveTo(X(v),Y(v));c.quadraticCurveTo(X(v)+s,Y(v)+.028,X(v)+.57*s,Y(v)+z(.069,.19));c.stroke()
   }
  }
 }
}
// The same short leaf rosettes as on the bark.
// Pillows remain covering up to the edge, the free tips are separate.
function pelz(c,H){
 const p=polster(H),a=c.createImageData(H,H),d=a.data
 for(let j=0;j<p.length;j+=4){
  d[j]=44+.366*p[j]+.691*p[j+1]
  d[j+1]=128+.759*(p[j+2]-128)
  d[j+2]=128-.759*(p[j+3]-128)
  d[j+3]=255
 }
 c.putImageData(a,0,H)
}
export function krautbild(ziel,H,F,saat){
 const bild=new OffscreenCanvas(H*2,H*2)
 const c=bild.getContext('2d',{willReadFrequently:true})
 const felder=[]
 for(let f=0;f<4;f++){
  const x=H*(f%2),y=H*(f>>1),z=strom(saat^((1+f)*593441))
  c.save();c.clearRect(x,y,H,H);c.beginPath();c.rect(x,y,H,H);c.clip();c.translate(x,y)
  if(f<2&&F.fiedernZahl&&!F.filz){
   if(F.doppelt){
    c.strokeStyle=ton(148);c.lineWidth=H*.015;c.beginPath();c.moveTo(.5*H,.998*H);c.lineTo(.5*H,.033*H);c.stroke()
    for(let i=0;i<6;i++)for(const v of [-1,1]){
     c.save();c.translate(.5*H,H*(.91-.146*i));c.rotate(v*(1.215-.058*i));c.translate(-H*.083,-H*.451)
     fiederwedel(c,.166*H,.451*H,saat+22*i+v,11,.452,false);c.restore()
    }
   }else fiederwedel(c,H,H,saat^((f+5)*96287),F.fiedernZahl+f,.453,!!F.zahn)
  }else{
   c.translate(0,H);c.scale(H,-H)
   if(f===2&&F.polster)pelz(c,H)
   else if(f===3&&F.geteilteSpitzen)spitzen(c,H,z,true)
   else if(f<2&&(F.filz||F.polster))spitzen(c,H,z,F.filz)
   else wege(c,H,z,F,f)
  }
  c.restore();felder.push([x,y,H,z,f])
 }
 const a=c.getImageData(0,0,H*2,H*2)
 for(const feld of felder)pigment(a.data,...feld)
 c.putImageData(a,0,0)
 ziel.clearRect(0,0,2*H,2*H);ziel.drawImage(bild,0,0)
}