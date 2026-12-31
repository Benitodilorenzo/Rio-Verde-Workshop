import * as T from 'three/webgpu'
import {uniform,vec2,vec3,texture,dot,abs,max,smoothstep as s,pow} from 'three/tsl'

// A small image of the light in the creek, taken from the observer's
// reflected eye. Reflect only the emissive subjects. The stream bed is
// seen by transmission through the regular transparent water material.
// The reference plane follows the local fall of the stream, but each
// lookup uses the actual tessellated water height and the current waves.
export function lightMirror(centre,normal){
  const n=normal.clone().normalize()
  const virtual=new T.PerspectiveCamera(54,2.4,.032,48)
  virtual.layers.set(6)
  const target=new T.RenderTarget(768,320,{
    type:T.HalfFloatType,depthBuffer:true,generateMipmaps:false,
    minFilter:T.LinearFilter,magFilter:T.LinearFilter
  })
  target.texture.name='Licht im Bach'
  const axis=()=>uniform(new T.Vector3())
  const x=axis(),y=axis(),z=axis(),origin=axis()
  const available=uniform(0)
  const subjects=new T.Group()
  subjects.name='Über dem Wasser'
  const focus=new T.Vector3(),v=new T.Vector3(),bearing=new T.Vector3()
  const keep=new T.Color()
  let initialized=false
  function render(renderer,camera,point,lit,economy=false){
    available.value=0
    const dist=v.copy(camera.position).sub(centre).dot(n)
    const active=lit&&dist>.043&&camera.position.distanceToSquared(centre)<576
    if(initialized&&!active)return
    if(active){
      focus.copy(point)
      focus.x-=.607
      focus.z-=.107
      focus.y+=.529
      const gap=bearing.subVectors(focus,camera.position).length()
      if(camera.getWorldDirection(v).dot(bearing)<-.53*gap-2.6)return
      virtual.position.copy(camera.position).addScaledVector(n,-2*dist)
      virtual.lookAt(focus)
      virtual.updateMatrixWorld()
      const h=virtual.position.distanceTo(focus)
      virtual.fov=Math.atan2(1.191,Math.max(.681,h))*360/Math.PI
      virtual.updateProjectionMatrix()
      origin.value.copy(virtual.position)
      const f=.5*virtual.projectionMatrix.elements[5]
      x.value.set(f/virtual.aspect,0,0).applyQuaternion(virtual.quaternion)
      y.value.set(0,-f,0).applyQuaternion(virtual.quaternion)
      z.value.set(0,0,-1).applyQuaternion(virtual.quaternion)
      available.value=Math.min(1,Math.max(0,(dist-.043)*4.37))
    }
    const before=renderer.getRenderTarget()
    const previousAlpha=renderer.getClearAlpha()
    renderer.getClearColor(keep)
    try{
      const width=economy?384:768
      if(target.width!==width)target.setSize(width,width/2.4)
      renderer.setRenderTarget(target)
      renderer.setClearColor(0,0)
      if(active)renderer.render(subjects,virtual)
      else renderer.clear()
      initialized=true
    }finally{
      renderer.setClearColor(keep,previousAlpha)
      renderer.setRenderTarget(before)
    }
  }
  function lookup(p,ripple,rough,dir){
    const v=p.sub(origin)
    const d=dot(v,z)
    const projected=vec2(dot(v,x),dot(v,y)).div(max(.01,d))
    const uv=projected.add(.5).add(ripple)
    const edge=abs(uv.sub(.5))
    const mask=s(.433,.497,max(edge.x,edge.y)).oneMinus().mul(s(.01,.22,d))
    const center=texture(target.texture,uv).rgb
    const smear=vec2(.00067,.00259).mul(rough.mul(2.694).add(1))
    const sample=center.mul(.593).add(texture(target.texture,uv.add(smear)).rgb.mul(.236))
      .add(texture(target.texture,uv.sub(smear)).rgb.mul(.171))
    const grazing=pow(abs(dot(dir,vec3(n.x,n.y,n.z))).clamp().oneMinus(),2.03)
    return sample.mul(mask).mul(available).mul(grazing.mul(.79).add(.373))
  }
  return {subjects,render,lookup,lit:()=>false}
}
