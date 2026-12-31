// Operation and X-ray view of the articulated frame actually used.
export function windlabor(){
 const $=n=>document.getElementById(n),box=$('windlabor'),mode=$('windmodus')
 const cv=$('windsicht'),s=cv.getContext('2d'),ziel=$('waldcanvas')
 const laeuft=$('windpause'),zeit=$('windzeit'),skelett=$('windknochen'),meld=$('windmeldung')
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
   $('windinfo').textContent=c?c.w.dauer+' s · '+c.w.hz+' Hz · '+dez(c.daten.byteLength/1024,0)+' KiB of rotation data':'No recording yet'
   meld.textContent=msg
   $('windstatus').textContent=mode.selectedOptions[0].textContent+(g.pausiert?' · Paused':'')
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
   meld.textContent='Computing gusts and spring response…'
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
 function zeichne(){
  const m=g.view
  if(!m)return
  const w=ziel.clientWidth,h=ziel.clientHeight,k=Math.min(2,window.devicePixelRatio||1)
  if(cv.width!==Math.round(w*k)||cv.height!==Math.round(h*k)){
   cv.width=Math.round(w*k);cv.height=Math.round(h*k);cv.style.height=h+'px';cv.style.width=w+'px'
  }
  s.setTransform(k,0,0,k,0,0);s.clearRect(0,0,w,h)
  s.fillStyle='#061d2275';s.fillRect(0,0,w,h)
  const pal=g.palette,J=g.rig.joints,f=g.anteil??1
  const p=J.map((r,j)=>{
    const x=r[1]+(pal[8*j+4]-r[1])*f,y=r[2]+(pal[8*j+5]-r[2])*f,z=r[3]+(pal[8*j+6]-r[3])*f
    const a=m[3]*x+m[7]*y+m[11]*z+m[15]
    if(a<=.01)return null
    return [w*(.5+.5*(m[0]*x+m[4]*y+m[8]*z+m[12])/a),h*(.5-.5*(m[1]*x+m[5]*y+m[9]*z+m[13])/a)]
  })
  s.lineCap='round';s.lineJoin='round'
  for(let t=2;t>=0;t--){
    s.beginPath()
    for(let i=1;i<J.length;i++){
     if(!J[i][0]||!p[i]||!p[J[i][0]])continue
     const art=J[i][5],grp=art===1||art===3?0:art===5?2:1
     if(grp!==t)continue
     s.moveTo(...p[J[i][0]]);s.lineTo(...p[i])
    }
    s.strokeStyle=['#ffd47c','#85ffcb','#bee1f4bb'][t]
    s.lineWidth=[3.5,1.9,.95][t];s.stroke()
  }
  s.fillStyle='#fcf8df'
  for(let i=1;i<J.length;i++)if(p[i]&&J[i][5]!==5){s.beginPath();s.arc(...p[i],J[i][5]===1||J[i][5]===3?3.2:1.75,0,Math.PI*2);s.fill()}
 }
 function update(){
  cv.hidden=!g||!skelett.checked||ziel.hidden
  if(!g)return
  if(!cv.hidden)zeichne()
  if(!box.open)return
  const t=g.zeit
  if(g.modus==='aufnahme')zeit.value=1000*t/g.clip.w.dauer
  else zeit.value=0
  $('winduhr').textContent=dez(t,2)+' s'
  let weit=0,J=g.rig.joints,p=g.palette
  for(let i=1;i<J.length;i++){
    const [,x,y,z]=J[i]
    weit=Math.max(weit,(x-p[8*i+4])**2+(y-p[8*i+5])**2+(z-p[8*i+6])**2)
  }
  $('windauslenkung').textContent=g.fern===1?(g.kronenanteil>0?'Branch motion · impostor':g.wedelanteil>0?'Individual fronds · impostor':'Canopy motion · impostor'):g.wedelnetz?'Frond mesh · wind active':dez(100*Math.sqrt(weit)*(g.anteil??1))+' cm max.'
 }
 function laden(w,id){
   const fortsetzen=g?.modus==='simulation'
   g=w;name=id;vorgang++
   box.hidden=!g||ziel.hidden;cv.hidden=true
   if(!g)return
   const r=g.rig
   const palme=r.joints.some(t=>t[5]===4)
   $('wind-wedel').parentElement.style.display=palme?'':'none'
   $('wind-zweig').parentElement.style.display=palme?'none':''
   if(!fortsetzen)regen.checked=false
   $('windmasse').textContent=(r.joints.length-1)+' joints · '+r.zweige+(r.joints.some(x=>x[5]===4)?' fronds':' branches')+(r.fein?' · '+r.fein+' twigs':'')
   if(g.clip){regen.checked=false;zeigen(g.werte);box.open=true}
   else if(fortsetzen)g.simulation(werte())
   else if(!manuell)zeigen(g.werte)
   status();update()
 }
 return {laden,update,aktiv(an){box.hidden=!an||!g;cv.hidden=true}}
}

