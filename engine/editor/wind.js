// Edit the wind simulation and record a loop for the current model.
export function windlabor(){
 const $=n=>document.getElementById(n),box=$('windlabor'),mode=$('windmodus')
 const ziel=$('waldcanvas'),animation=$('windzeit').closest('details')
 const laeuft=$('windpause'),zeit=$('windzeit'),meld=$('windmeldung')
 const felder=['tempo','richtung','boeen','steife','dauer','blatt','zweig','wedel']
 const regen=$('starkregen'),vorgaben={brise:[4,.24],windig:[9,.62],sturm:[24,.92]}
 function wetter(){
   if(g)g.regen=regen.checked
   const v=werte()
   for(const [id,[tempo,boeen]] of Object.entries(vorgaben)){
     $(id).setAttribute('aria-pressed',String((g?.modus==='simulation'||g?.modus==='aufnahme')&&v.tempo===tempo&&v.boeen===boeen))
   }
 }
 regen.onchange=wetter
 for(const [id,[tempo,boeen]] of Object.entries(vorgaben)){
   $(id).onclick=()=>{
     if(!g)return
     manuell=true
     zeigen({...werte(),tempo,boeen})
     regen.checked=id==='sturm'
     mode.value='simulation';set()
     if(g.clip)status('New simulation active. Choose Record loop to update the saved motion.')
   }
 }
 let g,name='',vorgang=0,manuell=false
 const dez=(v,n=1)=>v.toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n})
 function werte(){
   const w=Object.fromEntries(felder.map(k=>[k,+$('wind-'+k).value]))
   w.hz=w.tempo>=16?48:24
   return w
 }
 const labels=()=>{
  const v=werte()
  for(let [k,u] of Object.entries({tempo:dez(v.tempo)+' m/s',richtung:v.richtung+'°',boeen:Math.round(v.boeen*100)+' %',steife:dez(v.steife,2)+' ×',dauer:v.dauer+' s',blatt:dez(v.blatt,2)+' ×',zweig:dez(v.zweig,2)+' ×',wedel:dez(v.wedel,2)+' ×'}))$('wert-'+k).textContent=u
 }
 function zeigen(w){
  for(const k of felder)$('wind-'+k).value=k==='richtung'&&w[k]<0?w[k]+360:w[k]
  labels()
 }
 function status(msg=''){
   if(!g)return
   const c=g.clip
   wetter()
   mode.value=g.modus;mode.querySelector('[value=aufnahme]').disabled=!c
   zeit.disabled=g.modus!=='aufnahme'
   laeuft.disabled=!['aufnahme','simulation'].includes(g.modus)
   laeuft.textContent=g.pausiert?'Resume':'Pause'
   $('windexport').disabled=!c
   meld.textContent=msg
   const preset=mode.value==='simulation'&&box.querySelector('.wetterwahl button[aria-pressed=true]')
   $('windstatus').textContent=(preset||mode.selectedOptions[0]).textContent+(g.pausiert?' · Paused':'')
 }
 function set(){
   if(!g)return
   vorgang++
   if(mode.value==='simulation')g.simulation(werte())
   else if(mode.value==='aufnahme'){g.abspielen();zeigen(g.clip.w)}
   else if(mode.value==='stille'){g.stille();regen.checked=false}
   else {g.original();regen.checked=false}
   status()
 }
 mode.onchange=set
 laeuft.onclick=()=>{g.pause(!g.pausiert);status()}
 zeit.oninput=()=>{g.suche(+zeit.value*g.clip.w.dauer/1000);status()}
 for(const k of felder){
   const f=$('wind-'+k)
   f.oninput=()=>{labels();manuell=true}
   f.onchange=()=>{
     if(!g)return
     mode.value='simulation';set()
     if(g.clip)status('Simulation changed. Record loop will replace the previous recording.')
   }
 }
 $('windbacken').onclick=async()=>{
   if(!g)return
   const nr=++vorgang
   meld.textContent='Recording a wind loop…'
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   if(nr!==vorgang||!g)return
   try{g.aufnehmen(werte());status('Loop ready. The GLB will include this recording.')}
   catch(e){status(e.message)}
 }
 $('windexport').onclick=()=>{
   const datei=g?.speichern()
   if(!datei)return
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(datei)],{type:'application/json'}))
   a.download=(name||'Tree')+'-'+g.rig.id+'.wind.json'
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 $('windimport').onclick=()=>$('winddatei').click()
 $('winddatei').onchange=async e=>{
   const f=e.target.files[0];e.target.value=''
   if(!f||!g)return
   const start=g
   try{
     if(f.size>48*1024*1024)throw Error('Recording file too large')
     const datei=JSON.parse(await f.text())
     if(start!==g)return
     g.laden(datei);zeigen(g.werte);status('Recording loaded.')
   }catch(e){if(start===g)status(e.message)}
 }
 function update(){
  if(!g||box.hidden||!box.open||!animation.open)return
  const t=g.zeit
  if(g.modus==='aufnahme')zeit.value=1000*t/g.clip.w.dauer
  else zeit.value=0
  $('winduhr').textContent=dez(t,2)+' s'
 }
 function laden(w,id){
   const fortsetzen=g?.modus==='simulation'
   g=w;name=id;vorgang++
   box.hidden=!g||ziel.hidden
   if(!g)return
   const r=g.rig
   const palme=r.joints.some(t=>t[5]===4)
   $('wind-wedel').parentElement.style.display=palme?'':'none'
   box.querySelector('.bewegung summary').textContent=palme?'Leaf and frond movement':'Leaf and branch movement'
   $('wind-zweig').parentElement.style.display=palme?'none':''
   if(!fortsetzen)regen.checked=false
   if(g.clip){regen.checked=false;zeigen(g.werte)}
   else if(fortsetzen)g.simulation(werte())
   else if(!manuell)zeigen(g.werte)
   status();update()
 }
 function sync(){
   if(!g)return
   regen.checked=!!g.regen
   if(g.modus==='simulation'||g.modus==='aufnahme')zeigen(g.werte)
   status()
 }
 return {laden,update,sync,aktiv(an){box.hidden=!an||!g}}
}

