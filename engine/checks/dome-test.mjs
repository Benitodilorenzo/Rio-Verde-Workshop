import {ok,strictEqual as gleich} from 'node:assert'
import {projektionsringe,nachbarn} from '../editor/dome.mjs'
const kreise=projektionsringe(),alle=kreise.flatMap(k=>k.bilder)
const TAU=Math.PI*2
gleich(alle.length,144)
gleich(kreise[0].bilder.length,32)
gleich(kreise.at(-1).bilder.length,1)
gleich(kreise.at(-1).h,TAU/4)
const tol=(a,b,t=1e-10)=>ok(Math.abs(a-b)<=t,a+' weicht von '+b+' ab')
const summe=(a,h)=>{
 const m=new Map()
 for(const [bild,w] of nachbarn(kreise,a,h)){
  ok(Number.isFinite(w)&&w>=0&&w<=1)
  m.set(bild.i,(m.get(bild.i)||0)+w)
 }
 tol([...m.values()].reduce((a,b)=>a+b),1)
 return m
}
const sprung=(A,B)=>{
 let s=0
 for(const i of new Set([...A.keys(),...B.keys()]))s+=Math.abs((A.get(i)||0)-(B.get(i)||0))
 return s
}
let schritte=0,max=0
for(const [i,{rechts,oben,vorn}] of alle.entries()){
 tol(rechts.length(),1);tol(oben.length(),1);tol(vorn.length(),1)
 tol(rechts.dot(oben),0);tol(vorn.dot(oben),0);tol(vorn.dot(rechts),0)
 tol(rechts.clone().cross(oben).dot(vorn),1)
 gleich(alle[i].i,i)
}
for(const {h,bilder} of kreise)for(const [j,{i}] of bilder.entries()){
 const a=TAU*j/bilder.length
 tol(summe(a,h).get(i),1)
 for(const eps of [1e-7,-1e-7]){
  tol(sprung(summe(a,h),summe(a+eps,h+eps)),0,1e-9)
  tol(sprung(summe(a,h),summe(a+4*TAU,h)),0)
 }
}
for(let j=0;j<=360;j++)for(let i=0;i<720;i++){
 const a=i/720*TAU,h=j/1440*TAU,q=summe(a,h)
 if(j===360)tol(q.get(143),1)
 if(i===0)tol(sprung(summe(-1e-8,h),summe(1e-8,h)),0,1e-10)
 max=Math.max(max,sprung(q,summe(a+1e-7,h+1e-7)))
 schritte++
}
ok(max<.00001)
console.log(alle.length,'camera bases,',schritte,'angles, maximum sum of weight changes at 1e-7 rad',max)
