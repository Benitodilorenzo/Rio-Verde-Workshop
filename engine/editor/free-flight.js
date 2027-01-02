export function freeFlight(canvas,camera,orbit,stop){
 const $=id=>document.getElementById(id)
 let enabled=false,drag=null,keys=new Set()
 const speed=$('canopy-speed'),button=$('canopy-fly')
 const direction=camera.position.clone(),step=direction.clone(),right=direction.clone()
 speed.oninput=()=>$('flight-velocity').textContent=Number(speed.value).toFixed(1)+' m/s'
 function toggle(on){
   if(on===enabled)return
   enabled=on
   if(on){
     stop()
     orbit.autoRotate=false;$('dreh').setAttribute('aria-pressed','false')
     camera.rotation.order='YXZ'
     camera.lookAt(orbit.target)
   }
   keys.clear();drag=null;orbit.enabled=!on
   button.setAttribute('aria-pressed',String(on))
   $('flight-help').hidden=!on
   canvas.style.cursor=on?'crosshair':''
 }
 button.onclick=()=>toggle(!enabled)
 canvas.addEventListener('pointerdown',e=>{
   if(!enabled)return
   drag=e.pointerId;canvas.setPointerCapture(drag)
   if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
 })
 canvas.addEventListener('pointermove',e=>{
   if(!enabled||e.pointerId!==drag)return
   camera.rotation.y-=e.movementX*.003
   camera.rotation.x=Math.max(-1.569,Math.min(1.569,camera.rotation.x-e.movementY*.003))
   camera.rotation.z=0
 })
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 canvas.addEventListener('wheel',e=>{
  if(!enabled)return
  e.preventDefault()
  camera.position.addScaledVector(camera.getWorldDirection(direction),-Math.sign(e.deltaY)*Number(speed.value)*.16)
 },{passive:false})
 addEventListener('keydown',e=>{
   if(e.key==='Escape')toggle(false)
   if(!enabled||e.target.matches?.('input,select,textarea')||e.ctrlKey||e.altKey||e.metaKey)return
   if(!['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ShiftLeft','ShiftRight'].includes(e.code))return
   keys.add(e.code);e.preventDefault()
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>keys.clear())
 for(const el of document.querySelectorAll('[data-b],#fahrt,#fernflug,#neigung,#weit,#dreh'))for(const event of ['pointerdown','keydown','input','click'])el.addEventListener(event,()=>toggle(false),true)
 return {stop:()=>toggle(false),get active(){return enabled},tick(dt,floor){
    if(!enabled)return
    const down=k=>+keys.has('Key'+k)
    camera.getWorldDirection(direction)
    right.set(-direction.z,0,direction.x).normalize()
    step.copy(direction).multiplyScalar(down('W')-down('S')).addScaledVector(right,down('D')-down('A'))
    step.y+=down('E')-down('Q')
    camera.position.addScaledVector(step.normalize(),dt*Number(speed.value)*(keys.has('ShiftLeft')||keys.has('ShiftRight')?4:1))
    camera.position.y=Math.max(floor+.09,camera.position.y)
    orbit.target.copy(camera.position).addScaledVector(direction,2)
 }}
}