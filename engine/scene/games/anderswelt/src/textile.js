import * as T from 'three/webgpu'
import {uv,vec2,vec3,attribute,positionLocal as L,smoothstep as s,texture,normalize,sin,float,mix} from 'three/tsl'
import {dice} from './terrain.ts'

// A stepped shuttle route. The two bands wind in opposite directions,
// enclosing tiny seed diamonds and an ochre thread down their centre.
function fabric(){
  const W=2048,H=896
  const cloth=document.createElement('canvas')
  cloth.width=W;cloth.height=H
  const ctx=cloth.getContext('2d',{willReadFrequently:true})
  const base='#dfa969',ivory='#edce99', madder='#722821', umber='#431c1a', black='#2b2023', corn='#c57932'
  const rule=(y,w,c)=>{ctx.fillStyle=c;ctx.fillRect(-8,y,W+16,w)}
  const line=(x,y,path,c,w)=>{
    ctx.strokeStyle=c;ctx.lineWidth=w
    ctx.beginPath()
    for(let i=0;i<path.length;i+=2){
      const a=path[i]+x,b=path[i+1]+y
      if(i)ctx.lineTo(a,b)
      else ctx.moveTo(a,b)
    }
    ctx.stroke()
  }
  ctx.fillStyle=base;ctx.fillRect(0,0,W,H)
  rule(0,H,ivory)
  for(const side of [0,1]){
    ctx.save()
    if(side){ctx.translate(W,H);ctx.scale(-1,-1)}
    for(const [y,w,c] of [
      [0,15,umber],[15,5,base],[20,5,madder],[29,2,umber],[35,14,corn],[37,10,madder],
      [56,4,umber],[66,196,base],[70,188,ivory],[266,5,black],[277,17,madder],[299,3,corn],
      [308,5,umber],[323,2,madder],[342,3,corn],[421,1,madder],[428,2,corn]
    ])rule(y,w,c)
    for(let j=0;j<W+6;j+=12){
      line(j,38,[0,0,6,9,12,0],base,2.284)
      line(j,278,[0,2,6,14,12,2],corn,2.2)
      if(j%36===0)line(j,281,[0,0,3,7,6,0],ivory,2.1)
    }
    for(let x=-152;x<W+164;x+=256){
      const path=[-64,0,-64,-27,-38,-27,-38,-54,-11,-54,-11,-80,11,-80,11,-54,38,-54,38,-27,
        64,-27,64,27,90,27,90,54,117,54,117,80,139,80,139,54,166,54,166,27,192,27,192,0]
      for(const flip of [1,-1]){
        ctx.save()
        ctx.translate(x,164);ctx.scale(1,flip)
        line(0,0,path,black,20)
        line(0,0,path,madder,13)
        line(0,0,path,base,3.8)
        line(128,0,[0,-22,-9,-22,-9,-11,-22,-11,-22,0,-9,0,-9,5],umber,10)
        line(128,0,[0,-22,10,-22,10,-11,22,-11,22,0],umber,10)
        line(128,0,[0,-15,0,0],corn,7)
        line(0,0,[-9,-9,0,-18,9,-9,18,0],madder,6)
        for(const z of [-1,1]){
          ctx.save();ctx.scale(z,1)
          line(0,0,[37,-77,65,-77,65,-54,88,-54,88,-31,101,-31],madder,9.3)
          line(0,0,[80,-79,105,-79,105,-64,96,-64],umber,6)
          line(0,0,[0,-39,18,-39,18,-21,36,-21,36,-1],madder,6)
          ctx.restore()
        }
        ctx.restore()
      }
    }
    // A pin stripe folded back at each gathered end.
    for(let x=0;x<W;x+=64){
      line(x,357,[0,0,6,-6,12,0,6,6,0,0],base,2)
      line(x+15,357,[0,0,19,0],corn,1.52)
    }
    ctx.restore()
  }
  for(const x of [0,W-19]){ctx.fillStyle=umber;ctx.fillRect(x,0,19,H)}
  for(const x of [22,W-28]){ctx.fillStyle=madder;ctx.fillRect(x,0,6,H)}

  const dyed=ctx.getImageData(0,0,W,H).data
  const data=new Uint8Array(dyed.length)
  const r=dice(4319)
  const rows=Array.from({length:H},()=>r()*.113-.061)
  const yarn=Array.from({length:W},()=>r()*.087-.041)
  const {sin,cos}=Math
  for(let y=0;y<H;y++){
    const f=sin(y*.074)*.814+.53*sin(y*.16)
    const offset=Math.round(f+r()*.541)
    for(let x=0;x<W;x++){
      const i=(x+W*y)*4
      const a=((x+W+offset)%W+W*y)*4
      const fibre=((y&3)===0?(x&1):x+y&1)?.962:.871
      const strength=fibre+rows[y]+yarn[x]+(r()-.47)*.207
      const wear=.033+r()**4*.101
      data[i]=Math.min(255,(dyed[a]*(1-wear)+wear*196)*strength)
      data[i+1]=Math.min(255,(dyed[a+1]*(1-wear)+wear*137)*strength)
      data[i+2]=Math.min(255,(dyed[a+2]*(1-wear)+wear*74)*strength)
      data[i+3]=255
    }
  }
  const map=new T.DataTexture(data,W,H,T.RGBAFormat)
  map.name='Webschiffchen'
  map.anisotropy=4
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
export function wovenMaterials(m,{U,N,lit,surface,rand,shadeBody}){
  const v=uv()
  const tone=attribute('tint','vec3')
  const fall=attribute('flex','float')
  const sample=texture(fabric(),v)
  const fray=texture(rand,v.mul(vec2(10.47,12.6)))
  const linen=texture(rand,v.mul(vec2(6.76,1.684)))
  const thread=normalize(N.add(vec3(fray.b,fray.a,fray.g).sub(.5).mul(.209)))
  const rgb=sample.rgb.mul(tone).mul(linen.g.mul(.357).add(.812))
  const mark=sin(v.x.mul(563.4).add(linen.r)).mul(.016).add(.946)
  const wool=lit(rgb.mul(mark),thread,float(.91),.971,.118,.016,.081,shadeBody)
  const weave=surface('Gewebte Hängematte',wool)
  const bow=L.sub(vec3(0,fall.mul(U.recline),0))
  weave.positionNode=bow
  m.sling=weave
  const twist=sin(v.x.mul(47.52).sub(v.y.mul(134.7))).mul(.057).add(.923)
  m.linen=surface('Hanfleinen und Saum',lit(tone.mul(twist).mul(fray.r.mul(.361).add(.824)),thread,
    float(.93),.94,.09,.019,.082))
  m.linen.positionNode=bow
}
