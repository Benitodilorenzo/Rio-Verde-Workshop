// The same small, periodic map for all species whose bark
// density and growing place continue to originate from the plant.
// R = upholstery height, G = leaf tips, BA = local surface inclination.
import {zufall} from './shapes.mjs'
const {sqrt,cos,sin,PI,floor,min,max,round}=Math
const byte=x=>max(0,min(255,round(255*x))),s=x=>x*x*(3-2*x)
export function polster(n=256){
 const r=zufall(2738447),rund=x=>(x+n)%n,ix=(x,y)=>rund(x)+rund(y)*n
 const S=n*n,C=new Uint8Array(S*4),d=new Float32Array(S),h=new Float32Array(S),a=new Float32Array(S)
 // Various sizes of cushions growing into each other. The outer edge
 // is dissolved by small, differently inclined leaf groups.
 for(const [zahl,breite,amplitude] of [[6,13,.83],[14,6,.58],[33,2.1,.38],[87,.8,.216]]){
  const k=n/zahl
  for(let j=0;j<zahl;j++)for(let i=0;i<zahl;i++){
   const x0=k*(i+r()),y0=k*(j+r()),v=amplitude*(.316+.814*r()),w=r()*2*PI
   const x1=cos(w),y1=sin(w),b=(.78+.62*r())*breite*n/256,l=b*(1.062+.758*r()),m=1+Math.ceil(l)
   for(let y=floor(y0)-m;y<=y0+m;y++)for(let x=floor(x0)-m;x<=x0+m;x++){
    const u=((x-x0)*x1+(y-y0)*y1)/b,t=((y-y0)*x1-(x-x0)*y1)/l,q=1-u*u-t*t
    if(q>0)d[ix(x,y)]+=v*s(q)
   }
  }
 }
 for(let j=0;j<5143;j++){
  const x0=n*r(),y0=n*r(),ph=r()*2*PI,tone=.519+.46*r(),z=3+floor(r()*5)
  for(let i=0;i<z;i++){
   const f=ph+2*PI*(i+r()*.59)/z,u=cos(f),v=sin(f)
   const l=(.751+2.095*r())*n/256,b=(.369+.487*r())*n/256,hell=tone*(.491+.562*r())
   const x1=x0+u*(l*.553),y1=y0+v*(l*.553),m=Math.ceil(l)
   for(let y=floor(y1)-m;y<=y1+m;y++)for(let x=floor(x1)-m;x<=x1+m;x++){
    const t=((x-x1)*u+(y-y1)*v)/l,w=((y-y1)*u-(x-x1)*v)/b,q=1-t*t-w*w
    if(q<=0)continue
    const p=ix(x,y)
    a[p]=max(a[p],hell*sqrt(q)*(.838+.191*t))
   }
  }
 }
 for(let i=0;i<S;i++){
  const j=4*i,k=r()-.5,m=1-Math.exp(-1.296*d[i])
  h[i]=.871*m+.582*a[i]+.211*k
  C[j]=byte(.036+m*.958+.136*k);C[j+1]=byte(.13+.913*a[i]+.29*k)
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const j=4*ix(x,y)
  C[j+2]=byte(.5+.836*(h[ix(x-1,y)]-h[ix(x+1,y)]))
  C[j+3]=byte(.5+.836*(h[ix(x,y-1)]-h[ix(x,y+1)]))
 }
 return C
}
