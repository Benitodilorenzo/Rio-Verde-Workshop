// Smooth normals for the mutable ranges of an indexed plant batch. Use
// the same area weighting as the original mesh builder. A triangle is
// never lit as an independent rigid patch just because a hand is near.
import {BufferAttribute} from 'three/webgpu'
import {materialFaces} from '@forest/engine/contact/material.ts'

let area=new Float32Array(0)
function pairs(s,normal){
  // UV cuts on tubes have duplicate positions. Only preserve seams that
  // shared their original normal, never weld overlapping blades or bracts.
  const pairs=[],p=s.rest,groups=new Map()
  for(let i=0;i<p.length;i+=3){
    const key=p[i]+'/'+p[i+1]+'/'+p[i+2]
    const j=groups.get(key)
    if(j==null)groups.set(key,i)
    else if(normal[i]===normal[j]&&normal[i+1]===normal[j+1]&&normal[i+2]===normal[j+2])pairs.push(i,j)
  }
  return pairs
}
// Close to release, physical deflection vanishes into the free shader
// pose. Blend out that last fraction in normal space, too. The air by
// itself lights a resting leaf with the original vertex normals.
function unbend(s,u,base,scale){
  const w=s.shadeLoad
  if(w==null||w>=1)return
  const inv=(1-w)/scale
  for(let i=0;i<base.length;i+=3){
    const x=base[i]*inv+u[i]*w,y=base[i+1]*inv+u[i+1]*w,z=base[i+2]*inv+u[i+2]*w
    if(x*x+y*y+z*z<1e-14)continue
    const l=1/Math.sqrt(x*x+y*y+z*z)
    u[i]=x*l;u[i+1]=y*l;u[i+2]=z*l
  }
}
export function updateShade(s,restore,mark){
  const n=s.group?.attributes.normal
  if(!n||!s.rest)return
  const p=s.buffer.array,l=s.l,e=s.e
  const vein=s.group.attributes.veinFrame,from=l/3*4,to=e/3*4

  // The contact solver, rest values and face offsets stay in XYZ units.
  // Only the destination buffer and its upload ranges may use XYZW.
  const padded=n.itemSize===4
  const lo=padded?l/3*4:l,hi=padded?e/3*4:e
  if(restore){
    if(s.shade){
      if(padded){
        const base=s.shade.base
        for(let i=0,j=lo;i<base.length;i+=3,j+=4){
          n.array[j]=base[i];n.array[j+1]=base[i+1];n.array[j+2]=base[i+2]
        }
      }else n.array.set(s.shade.base,l)
      if(vein&&s.shade.frame){
        vein.array.set(s.shade.frame,from)
        mark({buffer:vein,l:from,e:to})
      }
      mark({buffer:n,l:lo,e:hi})
    }
    return
  }
  if(!s.shade){
    const base=padded?new Int16Array(e-l):n.array.slice(l,e)
    if(padded)for(let i=0,j=lo;i<base.length;i+=3,j+=4){
      base[i]=n.array[j];base[i+1]=n.array[j+1];base[i+2]=n.array[j+2]
    }
    s.shade={base,frame:vein?.array.slice(from,to),faces:s.tri??materialFaces(s.group,l/3,e/3),
       join:s.foil?[]:pairs(s,base)}
  }
  const {base,faces,join}=s.shade
  if(!faces.length)return
  if(area.length<base.length)area=new Float32Array(base.length)
  const u=area
  u.fill(0,0,base.length)
  const shade=s.shadeLoad??1
  const raised=vein&&shade>0
  const uv=raised&&s.group.attributes.uv.array
  if(raised){
    if(field.length<2*base.length)field=new Float32Array(2*base.length)
    field.fill(0,0,2*base.length)
  }
  integrate(p,l,faces,1,u,raised&&field,uv,s.rest,1-shade)
  const packed=n.normalized,scale=packed?(n.array instanceof Int16Array?32767:127):1
  const data=n.array
  // Merge UV seam normals before integer quantisation, just as on the
  // undisturbed mesh. Quantising two opposite vectors first can flip
  // the bisector of a very thin near-collapsed tube.
  for(let i=0;i<base.length;i+=3){
    const x=u[i],y=u[i+1],z=u[i+2],m=x*x+y*y+z*z
    if(m<1e-21){
      u[i]=base[i]/scale;u[i+1]=base[i+1]/scale;u[i+2]=base[i+2]/scale
    }else{
      const inv=1/Math.sqrt(m)
      u[i]=x*inv;u[i+1]=y*inv;u[i+2]=z*inv
    }
  }
  for(let i=0;i<join.length;i+=2){
    const a=join[i],b=join[i+1]
    const x=u[a]+u[b],y=u[a+1]+u[b+1],z=u[a+2]+u[b+2]
    const inv=1/Math.sqrt(x*x+y*y+z*z||1)
    u[a]=u[b]=x*inv;u[a+1]=u[b+1]=y*inv;u[a+2]=u[b+2]=z*inv
  }
  unbend(s,u,base,scale)
  if(padded)for(let i=0,j=lo;i<base.length;i+=3,j+=4){
    data[j]=Math.round(u[i]*scale);data[j+1]=Math.round(u[i+1]*scale);data[j+2]=Math.round(u[i+2]*scale)
  }
  else if(packed)for(let i=0;i<base.length;i++)data[l+i]=Math.round(u[i]*scale)
  else data.set(u.subarray(0,base.length),l)
  if(vein){
    if(raised)encode(s.group,l/3,(e-l)/3,field)
    else vein.array.set(s.shade.frame,from)
    mark({buffer:vein,l:from,e:to})
  }
  mark({buffer:n,l:lo,e:hi})
}

// Area-weighted UV gradients. Leave the two lengths and their angle
// intact: a taper gives the two vein directions very different scales.
// Accumulate the numerators first. The area denominator cancels in
// the common normalization and no narrow face needs a reciprocal.
let field=new Float32Array(0)
function integrate(p,l,faces,step,u,h,q,rest=null,relax=0){
  const first=(l*2/3)|0
  for(let m=0;m<faces.length;m+=3){
    const a=faces[m]*step,b=faces[m+1]*step,c=faces[m+2]*step,i=l+a,j=l+b,k=l+c
    let px=p[j]-p[i],py=p[j+1]-p[i+1],pz=p[j+2]-p[i+2]
    let qx=p[k]-p[i],qy=p[k+1]-p[i+1],qz=p[k+2]-p[i+2]
    if(u){
      const x=py*qz-pz*qy,y=pz*qx-px*qz,z=px*qy-py*qx
      u[a]+=x;u[a+1]+=y;u[a+2]+=z
      u[b]+=x;u[b+1]+=y;u[b+2]+=z
      u[c]+=x;u[c+1]+=y;u[c+2]+=z
    }
    if(!h)continue
    // On release the shader takes the breeze back from the CPU. Blend
    // the two material edges before compression, in the same coordinate system as
    // the normals. Linear interpolation of signed bytes may cross a
    // ==References====External links==
    if(relax){
      px+=(rest[b]-rest[a]-px)*relax;py+=(rest[b+1]-rest[a+1]-py)*relax;pz+=(rest[b+2]-rest[a+2]-pz)*relax
      qx+=(rest[c]-rest[a]-qx)*relax;qy+=(rest[c+1]-rest[a+1]-qy)*relax;qz+=(rest[c+2]-rest[a+2]-qz)*relax
    }
    const A=a*2,B=b*2,C=c*2
    const I=first+((A/3)|0),J=first+((B/3)|0),K=first+((C/3)|0)
    const t=q[J]-q[I],v=q[K]-q[I],w=q[J+1]-q[I+1],r=q[K+1]-q[I+1]
    const du=qx*t-px*v,dv=qy*t-py*v,dw=qz*t-pz*v
    const U=qx*w-px*r,V=qy*w-py*r,W=qz*w-pz*r
    h[A]+=du;h[A+1]+=dv;h[A+2]+=dw
    h[B]+=du;h[B+1]+=dv;h[B+2]+=dw
    h[C]+=du;h[C+1]+=dv;h[C+2]+=dw
    h[A+3]+=U;h[A+4]+=V;h[A+5]+=W
    h[B+3]+=U;h[B+4]+=V;h[B+5]+=W
    h[C+3]+=U;h[C+4]+=V;h[C+5]+=W
  }
}
function encode(g,first,count,h){
  const {normal,veinFrame}=g.attributes,m=normal.array,data=veinFrame.array
  // Encode both vectors in the vertex tangent plane with four signed
  // bytes. Decode before interpolation so that a change of base is
  // invisible. The sign must survive the subsequent normal quantisation.
  const scale=normal.normalized?1/32767:1
  for(let i=0,k=first*normal.itemSize,j=first*4;i<count*6;i+=6,k+=normal.itemSize,j+=4){
    const a=m[k]*scale,b=m[k+1]*scale,c=m[k+2]*scale
    const s=c<-.5/32767?-1:1,t=-1/(s+c),ab=a*b*t
    const ex=1+s*a*a*t,ey=s*ab,ez=-s*a
    const fx=ab,fy=s+b*b*t,fz=-b
    const u=h[i]*fx+h[i+1]*fy+h[i+2]*fz
    const v=-h[i]*ex-h[i+1]*ey-h[i+2]*ez
    const r=h[i+3]*fx+h[i+4]*fy+h[i+5]*fz
    const l=-h[i+3]*ex-h[i+4]*ey-h[i+5]*ez
    const inv=127/Math.sqrt(Math.max(u*u+v*v,r*r+l*l,1e-32))
    data[j]=Math.round(u*inv);data[j+1]=Math.round(v*inv)
    data[j+2]=Math.round(r*inv);data[j+3]=Math.round(l*inv)
  }
}
export function attachVeinFrame(g){
  const count=g.attributes.position.count
  g.setAttribute('veinFrame',new BufferAttribute(new Int8Array(count*4),4,true))
  const h=new Float32Array(count*6)
  const p=g.attributes.position.array,q=g.attributes.uv.array,idx=g.index.array
  integrate(p,0,idx,3,null,h,q)
  encode(g,0,count,h)
}
