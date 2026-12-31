// Number in local Peru image atlas, display name. The board root tree
// is a form study of the workshop without its own botanical number.
export const atlas={
 kapok:[1,'Kapokbaum'],wuergfeige:[3,'Florida-Würgefeige'],mahagoni:[50,'Amerikanisches Mahagoni'],
 paranuss:[43,'Paranussbaum'],bretter:[0,'Brettwurzelbaum'],capirona:[46,'Capirona'],
 kautschuk:[45,'Kautschukbaum'],gumbolimbo:[7,'Gumbo-Limbo'],jequitiba:[8,'Jequitibá-rosa'],
 jatoba:[6,'Jatobá'],buriti:[16,'Buriti-Palme'],socratea:[13,'Stelzwurzelpalme'],
 huasai:[49,'Huasaí-Palme'],cetico:[51,'Cetico'],acai:[12,'Açaí-Palme'],
 kakao:[53,'Kakaobaum'],inga:[10,'Eiscremebohne'],ameisenbaum:[9,'Ameisenbaum'],
 bambuspalme:[17,'Bambuspalme'],wildbanane:[25,'Wildbanane'],monstera:[24,'Köstliches Fensterblatt'],
 rostrata:[54,'Hängende Helikonie'],helikonie:[27,'Helikonie'],blattpfeffer:[19,'Mexikanischer Blattpfeffer'],
 anthurie:[31,'Vogelnest-Anthurie'],schwertfarn:[28,'Schwertfarn'],einblatt:[26,'Einblatt'],
 mangrovenfarn:[30,'Mangrovenfarn'],taro:[21,'Taro'],rosettenfarn:[29,'Rosettenfarn'],
 bahiagras:[38,'Bahiagras'],victoria:[40,'Amazonas-Riesenseerose']
}
export function baum(id){
 const nr=atlas[id]?.[0]
 return nr<=17||nr>=43&&nr<=53
}
export const farben=['#44E99B','#4ECEFF','#F4DD53','#FF9138','#FC5478','#AC89FF']
export const farbcode='const stufen=array<vec3f,6>('+farben.map(f=>'vec3f('+f.slice(1).match(/../g).map(x=>parseInt(x,16)+'.').join(',')+')/255.').join(',')+');'

// Small plants could already be found directly at the foot of the viewer in LOD 2
// The scale in the near field is gently extended.
// CPU and the independent GPU visual inspection must be exactly the same again.
export function nahdistanz(d,skala){
 if(d>=42||skala>=2.25/7.2)return d
 const ende=Math.min(28,2.25/skala)
 const t=Math.max(0,(d-ende)/(42-ende))
 return d*(1-(1-7.2/ende)*(1-t*t*(3-2*t)))
}

// Local envelopes from the actual near geometry. Empty areas below
// wide crowns should not raise the detail level on the path.
export function nahform(a,raw){
 const n=6,boxen=[],p=new Float32Array(raw.buffer,raw.byteOffset,a.count*15)
 const [m,start]=a.levels[0]
 const indices=new Uint32Array(raw.buffer,raw.byteOffset+60*a.count+start*4,m)
 for(let k of indices){
   let j=15*k,x=p[j],y=p[j+1],z=p[j+2]
   let i=Math.min(n-1,Math.floor((x/a.rad+1)*n*.5))+n*(Math.min(n-1,Math.max(0,Math.floor(y/a.h*n)))+n*Math.min(n-1,Math.floor((z/a.rad+1)*n*.5)))
   const b=boxen[i]??=[x,y,z,x,y,z]
   if(x<b[0])b[0]=x;if(y<b[1])b[1]=y;if(z<b[2])b[2]=z
   if(x>b[3])b[3]=x;if(y>b[4])b[4]=y;if(z>b[5])b[5]=z
 }
 return new Float32Array(boxen.flat())
}
export function amBaum(d,p,x,boxen){
 if(d<=2.6||d>=28||p.y>x.y+x.h+8)return d
 const k=1/x.size
 const a=((p.x-x.x)*x.c+(p.z-x.z)*x.s)*k,b=(p.y-x.y)*k,c=((p.z-x.z)*x.c-(p.x-x.x)*x.s)*k
 let best=64*k*k
 for(let j=0;j<boxen.length;j+=6){
   const y=Math.max(0,boxen[j+1]-b,b-boxen[j+4])
   if(y*y>=best)continue
   const u=Math.max(0,boxen[j]-a,a-boxen[j+3]),v=Math.max(0,boxen[j+2]-c,c-boxen[j+5])
   best=Math.min(best,u*u+v*v+y*y)
 }
 const t=Math.max(0,(Math.sqrt(best)*x.size-1.25)/6.75)
 return Math.min(d,2.6+25.4*t*t*(3-2*t))
}
