// Build the missing directional part of a scan's occlusion once. The
// independently supplied AO remains the broad shading term. Do not mix
// these slopes into glossy normals. Only indirect light uses the bend.
const byte=x=>Math.round(Math.max(0,Math.min(255,x)))
const tile=512
export const stride=tile*2
export const panel=stride*stride*4
export const localLayer=10
export const tileStart=(x,y)=>(x*tile+y*tile*stride)*4+localLayer*panel
export function horizons(out,offset,rgba,range){
  // The input is periodic. Use mirrored direction pairs at 3 scales,
  // with the same metre-to-texel conversion as the shader's ray.
  const h=new Float32Array(tile*tile),mask=tile-1
  for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
    const i=8*(x+y*stride)
    h[y*tile+x]=(rgba[i]+rgba[i+4]+rgba[i+4*stride]+rgba[i+4*stride+4])*(range*tile/1020)
  }
  for(let y=0;y<tile;y++){
    const v=y*tile
    for(let x=0;x<tile;x++){
      const here=h[v+x]
      let a=0,b=0,c=0,d=0
      for(let k=1;k<=9;k*=3){
        const scale=1/k
        a=Math.max(a,(h[v+((x+k)&mask)]-here)*scale)
        b=Math.max(b,(h[v+((x-k)&mask)]-here)*scale)
        c=Math.max(c,(h[x+((y+k)&mask)*tile]-here)*scale)
        d=Math.max(d,(h[x+((y-k)&mask)*tile]-here)*scale)
      }
      // sin(atan(slope)), the projected solid angle blocked on each side.
      a=a/Math.sqrt(1+a*a);b=b/Math.sqrt(1+b*b)
      c=c/Math.sqrt(1+c*c);d=d/Math.sqrt(1+d*d)
      const k=offset+4*(y*stride+x)
      out[k]=byte(127+127*(b-a))
      out[k+1]=byte(127+127*(d-c))
      // Separate a rim from a cavity: true pockets are shaded on both sides.
      out[k+2]=byte(255*(1-.5*(Math.min(a,b)+Math.min(c,d))))
      out[k+3]=byte(255*(1-.25*(a+b+c+d)))
    }
  }
}
// Final gameplay height after soil deformation, at one vertex per 6.25 cm.
// Bilinear filtering on the packed pair is equivalent to interpolating
// the decoded elevation. The last two channels carry runoff and trapped litter.
export function bankField(out,heightAt,bedAt){
  const offset=tileStart(1,1)
  for(let j=0;j<tile;j++)for(let i=0;i<tile;i++){
    const x=161+i/16,z=330+j/16,k=offset+4*(j*stride+i)
    const height=heightAt(x,z),value=Math.min(65535,Math.max(0,Math.round((height+8)*2048)))
    const [rim,water,trap]=bedAt(x,z)
    const bowl=.25*(heightAt(x-.375,z)+heightAt(x+.375,z)+heightAt(x,z-.375)+heightAt(x,z+.375))-height
    out[k]=value>>8;out[k+1]=value&255
    out[k+2]=byte(255*(water*.71+Math.max(0,bowl)*6.73))
    out[k+3]=byte(255*(rim*.51+trap*.88+Math.max(0,bowl)*3.11))
  }
}
