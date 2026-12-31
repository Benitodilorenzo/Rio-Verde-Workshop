/** These entry points are embedded in the offline export by index.mjs. */
export function windBedienung(lab) {
 const states=['aus','wind','sturm'],titles=['Wind off','Wind','Storm']
 let n=0,button
 const set=(v)=>{
   if(typeof window.rioWind!=='function')return 'aus'
   n=v?Math.max(0,states.indexOf(v)):(n+1)%3
   window.rioWind(states[n])
   if(button)button.textContent=titles[n]+' · N'
   return states[n]
 }
 if(!lab&&typeof window.rioWind==='function'){
   button=document.createElement('button')
   button.textContent=titles[0]+' · N'
   button.onclick=()=>{set();button.blur()}
   document.getElementById('setup').before(button)
   let timer
   const hint=document.createElement('div')
   hint.style.cssText='position:fixed;top:14%;left:50%;transform:translateX(-50%);z-index:20;padding:9px 18px;border-radius:20px;background:#071e1bea;color:white;pointer-events:none'
   hint.hidden=true; document.body.appendChild(hint)
   window.addEventListener('keydown',e=>{
     if(e.code!=='KeyN'||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
     set();hint.hidden=false;hint.textContent=titles[n]
     clearTimeout(timer);timer=setTimeout(()=>hint.hidden=true,1450)
   })
 }
 return set
}

export function labor({renderer:g,canvas,river,trail,ground,collide,setWind,fps,resize,colors,fail,css,options,quality}){
 const health=document.createElement('style');health.textContent=css;document.head.appendChild(health)
 document.title='Río Verde · Forest Lab'
 const host=document.createElement('div');host.id='rio-lab';document.body.appendChild(host)
 const icon={
   tour:'M7 5l12 7-12 7z', stop:'M8 5v14m8-14v14',
   walk:'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0zM5 11l2-3 5-1 3 5 4 1M12 7l-2 7 4 2 2 5M10 14l-2 4-4 3',
   fly:'M3 11l18-8-8 18-3-7zM10 14L21 3', zen:'M3 12c6-11 12-11 18 0-6 11-12 11-18 0zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0z',
   mesh:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10m9-5L12 2 3 17',
   lod:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
   wind:'M3 7h9a2 2 0 1 0-2-2M3 12h15a3 3 0 1 0-3-3M5 17h8a2 2 0 1 1-2 2',
   play:'M4 13c-2-2 1-5 3-6 4-3 11-3 14 2l-4 1c2 4-1 8-5 10l-6-2 4-6-3-1zM14 7h.1',
   home:'M20 6v5h-5M20 11a8 8 0 1 0-1 6',
   eye:'M3 4l18 16M8 7c-2 1-4 3-6 5 6 7 11 8 15 5M11 5c5 0 8 3 11 7l-2 2',
   full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
   config:'M3 6h7m3 0h8M3 12h12m3 0h3M3 18h4m3 0h11M10 4v4m5 2v4m-8 2v4',
 }
 const svg=t=>'<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon[t]+'"/></svg>'
 const btn=(id,label,hint,small=false)=>'<button data-do="'+id+'" title="'+hint+'" aria-label="'+hint+'">'+svg(id)+(small?'':'<span>'+label+'</span>')+'</button>'
 host.innerHTML=`
 <div class="lab-title"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><path d="M8 28 24 11M11 25Q6 10 27 9Q29 28 11 25ZM14 21l-1-6m4 3 6-1"/></svg><div>Río Verde<small>Forest Lab</small></div></div>
 <div class="lab-meter"><svg viewBox="0 0 100 30"><path id="rl-line"/></svg><div><small>FPS</small><b id="rl-fps">—</b></div><div><small>Frame time</small><b id="rl-ms">—</b></div><div><small>Resolution</small><b id="rl-size">—</b></div></div>
 <div class="lab-colors" id="rl-colors" hidden>${colors.map((c,i)=>'<div><i style="background:'+c+'"></i>'+(i<5?'LOD '+i:'Impostor')+'</div>').join('')}</div>
 <div class="lab-base">
 <div class="lab-row"><div><strong id="rl-mode"></strong><span id="rl-pos" title="Tree instances by rendering method. A transitioning tree can appear in both groups."></span></div><div class="lab-keys" id="rl-help"></div></div>
 <div id="rl-track"><time id="rl-time"></time><input type="range" min="0" max="90" value="0" step=".05" aria-label="Scrub through the tour" id="rl-route"><time>1:30</time></div>
 <div class="lab-panel" id="rl-panel" hidden>
   <label>Graphics quality <select id="rl-quality"><option value="auto">Automatic</option><option value="schnell">Fast</option><option value="mittel">Balanced</option><option value="hoch">High</option></select></label>
   <label>LOD colors <select id="rl-group"><option value="0">All</option><option value="1">Trees</option><option value="2">Plants</option></select></label>
   <label title="Turn off to show core forest trees in 3D at every distance. The forest edge and ground cover stay unchanged."><input id="rl-far" type="checkbox" checked> Core forest impostors</label>
   <span id="rl-count"></span><span id="rl-detail"></span>
 </div>
 <div class="lab-dock"><div>
 ${btn('tour','Tour','Start or pause the tour · Space')}${btn('walk','Walk','Walk · F')}${btn('fly','Fly','Fly · F')}${btn('zen','Top view','Top view · B')}</div><div>
 ${btn('mesh','Mesh','Compare wireframe · G')}${btn('lod','LOD','Color by detail level · L')}${btn('wind','Wind off','Cycle wind presets · N')}
 ${btn('home','','Reset position · R',true)}${btn('config','','Settings and metrics · M',true)}${btn('eye','','Hide controls · H',true)}${btn('full','','Fullscreen · V',true)}
 </div><div>${btn('play','Play','Open game · P')}</div></div>
 </div>
 <div id="rl-mesh" hidden><div id="rl-handle" role="slider" aria-label="Wireframe width" tabindex="0" aria-valuemin="0" aria-valuemax="100"><span>‹ ›</span></div></div>
 <button id="rl-show" hidden>Menu · H</button>
 <div id="rl-nav" hidden><div id="rl-pad" aria-label="Move"><span></span></div><div id="rl-lift"><button data-lift="1">＋</button><button data-lift="-1">−</button></div></div>`
 const el=id=>host.querySelector('#rl-'+id),button=id=>host.querySelector('[data-do='+id+']')
 const value=(id,v)=>{if(el(id).textContent!==v)el(id).textContent=v}
 const pressed=(k,b)=>button(k).setAttribute('aria-pressed',String(b))
 const {max,min,sin,cos,PI,atan2,hypot}=Math
 const clamp=(v,l=0,h=1)=>max(l,min(h,v)),number=(n,k=0)=>n.toLocaleString('en-US',{minimumFractionDigits:k,maximumFractionDigits:k})
 const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 let mode='tour',active=false,pos=0,clock=0,cut=1,last=0,prev=-1000,mesh=false,amount=.5,lod=false,wind='aus',hidden=false
 let cam
 const keys=new Set(), samples=[]
 const nav={x:0,z:0,lift:0}
 const pan=(x,z)=>atan2(x,-z)
 const floor=(x,z)=>max(0,ground(x,-z))
 // Path defined in river coordinates. Centre and tangent stay continuous through the map seam.
 const curve=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 function tour(t){
   const h=12-10*curve(0,10,t)+11*curve(15,26,t)+159*curve(26,52,t)-163*curve(61,84,t)+3*curve(84,90,t)
   const f=-62+t*(768/90)
   const tilt=curve(28,55,t)-curve(61,80,t)
   const x=river(f)+sin(f*PI/384*2)*tilt*24
   const d=9+22*(curve(22,39,t)-curve(62,81,t))
   const yaw=pan(river(f+d)-river(f-3),-d-3)*(1-tilt)
   const pitch=-.22+.16*curve(0,9,t)-.20*curve(17,29,t)-1.31*tilt+.04*curve(74,90,t)
   return {x,y:h,z:-f,yaw,pitch,fov:62}
 }
 cam=tour(pos)
 function onTrail(){
   const f=-cam.z, x=trail(f)
   cam={x,y:floor(x,-f)+1.62,z:-f,pitch:-.03,yaw:pan(trail(f+6)-x,-6),fov:67}
 }
 function choose(k,moving=false){
   if(k==='walk'&&mode!=='walk'){
     if(cam.y>floor(cam.x,cam.z)+15||floor(cam.x,cam.z)<.25||collide(cam.x,floor(cam.x,cam.z)+1,cam.z,.20)===3)onTrail()
     else {cam.y=floor(cam.x,cam.z)+1.62;cam.pitch=clamp(cam.pitch,-.35,.35)}
   }
   mode=k;active=moving;cut++
   if(k==='tour')cam=tour(pos)
   if(k==='zen')cam={...cam,y:max(145,cam.y),pitch:-PI/2,yaw:0}
   for(const v of ['walk','fly','tour','zen'])pressed(v,v===k)
   button('tour').innerHTML=svg(active?'stop':'tour')+'<span>'+(active?'Pause':k==='tour'&&pos>0?'Resume':'Tour')+'</span>'
   value('mode',({tour:active?'Tour':'Tour · Paused',fly:'Free flight',walk:'Forest trail',zen:'Top view'})[k])
   value('help',k==='tour'?'Space  ·  Play or pause      Drag  ·  Free flight':k==='walk'?'WASD  ·  Walk      Drag  ·  Look      Shift  ·  Sprint':'WASD  ·  Move      E / Q  ·  Altitude      Shift  ·  Speed up')
   el('track').hidden=k!=='tour'
   el('nav').hidden=k==='tour'||hidden;el('lift').hidden=k==='walk'
   prev=-1000
 }
 const refreshLOD=()=>g.ebene(+el('group').value,lod?.85:0)
 function adjust(v){
   amount=clamp(v,.001,.999)
   el('handle').style.left=((1-amount)*100)+'%'
   el('handle').setAttribute('aria-valuenow',String(Math.round(amount*100)))
 }
 function actions(id){
   if(id==='tour'){if(pos>=90)pos=0;choose('tour',!active)}
   if(id==='fly'||id==='walk'||id==='zen')choose(id)
   if(id==='home'){pos=0;choose('tour')}
   if(id==='lod'){pressed('lod',lod=!lod);refreshLOD();el('colors').hidden=!lod}
   if(id==='mesh'){pressed('mesh',mesh=!mesh);el('mesh').hidden=!mesh;adjust(amount)}
   if(id==='config'){pressed('config',el('panel').hidden);el('panel').hidden=!el('panel').hidden}
   if(id==='wind'){wind=setWind();pressed('wind',wind!=='aus');button('wind').querySelector('span').textContent=({aus:'Wind off',wind:'Wind',sturm:'Storm'})[wind]}
   if(id==='eye'){
     hidden=!hidden;host.classList.toggle('rl-hide',hidden);el('show').hidden=!hidden
     el('nav').hidden=mode==='tour'||hidden
   }
   if(id==='full'){
     const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
     p?.catch(()=>{})
   }
   if(id==='play'){
     if(parent!==window)parent.postMessage({rio:'spiel'},'*')
     else {const url=new URL(location.href);url.searchParams.set('spiel','1');location.href=url.href}
   }
 }
 const down=(...codes)=>Number(codes.some(c=>keys.has(c)))
 function movement(dt){
   const boost=down('ShiftLeft','ShiftRight')
   const dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+nav.x
   const dz=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+nav.z
   const up=down('KeyE')-down('KeyQ')+nav.lift
   if(dx||dz||up){
     if(mode==='tour')choose('fly')
     const c=cos(cam.yaw),s=sin(cam.yaw),walk=mode==='walk'
     const v=dt*(walk?boost?5:1.75:boost?52:11)/max(1,hypot(dx,dz,up))
     const x=cam.x+(c*dx+s*dz)*v,z=cam.z+(s*dx-c*dz)*v,h=floor(x,z)
     if(!walk||[.4,1,1.56].every(y=>collide(x,h+y,z,.18)!==3)){
       cam.x=x;cam.z=z
       cam.y=walk?h+1.62:clamp(cam.y+up*v,h+.24,555)
     }
   }
 }
 function update(ms){
   if(document.body.dataset.phase==='laden')return
   if(document.hidden){last=0;requestAnimationFrame(update);return}
   try{
     const delta=last?ms-last:0,dt=min(.08,delta/1000);last=ms
     const rate=fps(ms,delta)
     clock+=dt;movement(dt)
     if(mode==='tour'&&active){pos=min(90,pos+dt);cam=tour(pos);if(pos===90)choose('tour')}
     const h=ground(cam.x,-cam.z)
     const stats=g.draw({...cam,agl:cam.y-max(h,0),cut},clock,mesh?amount:0,false)
     if(ms-prev>155){
       prev=ms;value('fps',rate?number(rate):'—');value('ms',rate?number(1000/rate,1)+' ms':'—')
       const {width:w,height:y}=canvas;value('size',w+' × '+y)
       const levels=stats.levels,a=levels.slice(0,5).reduce((a,b)=>a+b,0)
       value('pos',number(cam.y,1)+' m above water   ·   '+number(a)+' in 3D   ·   '+number(levels[5])+' Impostors')
       if(mode==='tour'){el('route').value=pos;value('time',time(pos))}
       if(!el('panel').hidden){
         value('count','Tree LODs 0–4   ·   '+levels.slice(0,5).map(n=>number(n)).join(' / '))
         value('detail',number(stats.tri)+' Triangles · Vegetation before GPU culling')
       }
       if(rate>0){samples.push(rate);if(samples.length>33)samples.shift()
       el('line').setAttribute('d',samples.map((v,i)=>(i?'L':'M')+(100-3*(samples.length-i-1))+' '+(28-25*v/max(80,...samples))).join(''))}
     }
     requestAnimationFrame(update)
   }catch(e){fail(e)}
 }
 host.querySelectorAll('[data-do]').forEach(n=>n.onclick=()=>{actions(n.dataset.do);n.blur()})
 el('show').onclick=()=>actions('eye')
 button('wind').hidden=typeof window.rioWind!=='function'
 el('quality').value=options.qualitaet;el('quality').onchange=e=>{quality(e.target.value);e.target.blur()}
 el('group').onchange=e=>{if(!lod)actions('lod');else refreshLOD();e.target.blur()}
 el('far').onchange=e=>{g.modus(!e.target.checked,false);e.target.blur()}
 el('route').oninput=e=>{pos=+e.target.value;choose('tour',active)}
 el('route').onpointerup=e=>e.target.blur()
 function bind(element,drag,end=()=>{}){
   let down=false,x,z
   element.onpointerdown=e=>{if(down)return;down=e.pointerId;x=e.clientX;z=e.clientY;element.setPointerCapture(down);drag(e,0,0)}
   element.onpointermove=e=>{if(down!==e.pointerId)return;drag(e,e.clientX-x,e.clientY-z);x=e.clientX;z=e.clientY}
   element.onlostpointercapture=()=>{down=false;end()}
 }
 bind(el('handle'),e=>adjust(1-e.clientX/innerWidth))
 el('handle').onkeydown=e=>{if(e.key.startsWith('Arrow')){e.stopPropagation();adjust(amount+(/Left|Up/.test(e.key)?.02:-.02))}}
 bind(canvas,(e,x,y)=>{if(!x&&!y)return;if(mode==='tour'||mode==='zen')choose('fly');cam.yaw+=x*.0032;cam.pitch=clamp(cam.pitch-y*.0032,-PI/2,PI/2)})
 canvas.onwheel=e=>{e.preventDefault();if(mode==='tour')choose('fly')
   if(mode==='walk')cam.fov=clamp(cam.fov+e.deltaY*.034,32,89)
   else cam.y=clamp(cam.y-e.deltaY*.032,floor(cam.x,cam.z)+.24,555)}
 bind(el('pad'),e=>{const r=el('pad').getBoundingClientRect();const x=e.clientX-r.left-r.width/2,z=r.top+r.height/2-e.clientY,k=max(r.width*.32,hypot(x,z));nav.x=x/k;nav.z=z/k;el('pad').firstChild.style.transform='translate('+nav.x*86+'%,'+(-nav.z*86)+'%)'},()=>{nav.x=nav.z=0;el('pad').firstChild.style.transform=''})
 host.querySelectorAll('[data-lift]').forEach(n=>bind(n,()=>nav.lift=+n.dataset.lift,()=>nav.lift=0))
 const commands={KeyP:'play',Space:'tour',KeyR:'home',KeyM:'config',KeyH:'eye',KeyN:'wind',KeyB:'zen',KeyG:'mesh',KeyL:'lod',KeyV:'full'}
 addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,select,button'))return
   const act=e.code==='KeyF'?(mode==='walk'?'fly':'walk'):commands[e.code]
   if(act){e.preventDefault();if(!e.repeat)actions(act)}
   else keys.add(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear())
 addEventListener('resize',resize)
 g.modus(false,false)
 choose('tour')
 window.RioLabor={g,canvas,route:tour,action:actions,get camera(){return {...cam}},get mode(){return mode},get wind(){return wind},get mesh(){return mesh},get lod(){return lod}}
 requestAnimationFrame(update)
}
