// Fiddles in the same brightness and inclination coding as the
// The drawing is independent of resolution and runs in the browser.
import {zufall} from './shapes.mjs'
const {cos,sin,PI,pow,min,max,round}=Math
const wert=x=>round(min(255,max(0,x)))
const ton=(v,x=0,y=0)=>'rgb('+wert(v)+','+wert(128+x*110)+','+wert(128+y*110)+')'
function linie(c,a,b,f,s){
 c.strokeStyle=f;c.lineWidth=s;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
}
export function fiederwedel(c,w,h,saat,n,weit=.439,gezackt=true){
 const r=zufall(saat|0),rnd=(a,b)=>a+r()*(b-a)
 const lauf=rnd(-.036,.036),achse=t=>[w*(.5+lauf*t*sin(t*4.54)),h*(1-t)]
 const d=h*.825/n,k=rnd(0,6),b=rnd(.077,.143)
 c.save();c.lineJoin='round';c.lineCap='round'
 c.beginPath();c.rect(0,0,w,h);c.clip()
 c.clearRect(0,0,w,h)
 for(let j=0;j<52;j++){
  const t=j/52,a=achse(t),z=achse(t+1/52)
  linie(c,a,z,ton(96+55*t,-.35),max(.82,w*.024*(1-t*.91)))
  linie(c,a,z,ton(184+20*t,.41),max(.45,w*.0083*(1-t*.79)))
 }
 for(let i=0;i<n;i++)for(const s of [-1,1]){
  const t=b+(i+.36+(s===1?.108:-.107)+rnd(-.11,.11))*(.982-b)/n
  const p=achse(t),x=(t-b)/(1-b)
  const l=w*weit*rnd(.861,1.04)*(.133+.867*sin(PI*(.059+.94*pow(x,.738)))**.489)
  const neigung=(.59+2.6*x*x+rnd(-.29,.21))*d*min(1,(1-x)*3.25)
  const halb=d*rnd(.308,.495)*(.484+.516*sin(PI*x)**.336)
  const f=rnd(.26,.64)*d,hell=rnd(119,163)*(1-.098*sin(k+3*t)+.079*t)
  const a=rnd(0,2*PI),welle=rnd(-.083,.113)
  const punkt=(u,v)=>{
   const rippe=sin(PI*u)
   const z=halb*(.036+.964*max(0,sin(PI*pow(u,.689)))**.649)
   const saum=1+(gezackt?.108:.028)*sin(u*78+a)*v
   const knick=(1+.35*max(0,v)*(1-u)**5)
   return [p[0]+s*(l*u+v*u*z*.22),p[1]-u*neigung-f*rippe+v*z*saum*knick+welle*halb*sin(8*u)]
  }
  for(const v of [-1,1]){
   const glanz=hell*(1+v*rnd(.043,.142))
   c.beginPath();c.moveTo(...p)
   for(let j=0;j<=36;j++)c.lineTo(...punkt(j/36,v))
   for(let j=18;j>=0;j--)c.lineTo(...punkt(j/18,-.034*v))
   c.fillStyle=ton(glanz,s*(.184+.176*x),v*.392+welle)
   c.closePath();c.fill()
   for(let j=1;j<=8;j++){
    const u=j/10+rnd(-.023,.018)
    linie(c,punkt(u,0),punkt(u+.082,v*.86),ton(glanz*rnd(.822,1.12),s*.17,v*.48),max(.59,d*.027))
   }
  }
  for(let j=0;j<10;j++)linie(c,punkt(j/10,0),punkt((j+1)/10,0),ton(hell*1.23,s*.28,.12),max(.53,d*.063*(1-j*.07)))
 }
 c.restore()
}
export function farnbild(c,H,saat){
 for(let i=0;i<2;i++){
  c.save();c.translate(H*(1+.2*i),H)
  fiederwedel(c,.2*H,H,saat^((i+67)*82573),i?19:31,i?.425:.449,!i)
  c.restore()
 }
}
