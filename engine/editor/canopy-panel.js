import {checkCanopy} from '../renderer/canopy.js'
import {defaultBands} from '../botany/lod.mjs'
import {HYBRID_START} from '../botany/levels.mjs'
const el=id=>document.getElementById(id)
const round=n=>Math.round(n*10)/10
const label=n=>Number(n).toLocaleString('en-US')
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on))
const names=['hold','start','morph','count','size']

export function canopyPanel(rebuild,changed){
 const box=el('canopy'),grid=el('canopy-grid'),rows=[]
 const modes=[...box.querySelectorAll('[data-foliage]')]
 const sizeLevel=el('size-level'),sizeSlider=el('size-range')
 const syncSize=()=>{
   const value=rows[+sizeLevel.value].size.valueAsNumber
   if(Number.isFinite(value))sizeSlider.value=value
   el('size-value').textContent=Number(sizeSlider.value).toFixed(2)+'×'
 }
 const pins=[el('trunk-lod'),el('leaf-lod')]
 let current,activeMode='hybrid',cache=new Map(),key=''
 // Distances are independent of geometry, so keep them across regenerations.
 // Counts and widths still belong to the current source tree.
 const distances=new Map()
 const forMode=mode=>({...cache.get(mode),mode,bands:distances.get(mode)??defaultBands()})
 const store=()=>{if(current)cache.set(activeMode,structuredClone(current.canopy))}
 function settings(id,restored){
   store()
   if(id!==key||restored){cache.clear();key=id}
   if(restored){
     distances.clear()
     for(const [mode,bands] of Object.entries(restored.lodByMode??{}))distances.set(mode,bands)
   }
   return restored??forMode(activeMode)
 }
 function snapshot(){
   if(!current)return
   const lodByMode=Object.fromEntries([...distances].filter(([mode])=>mode!==activeMode))
   return structuredClone({...current.canopy,lodByMode})
 }
 for(const select of pins)for(let l=0;l<5;l++)select.add(new Option('LOD '+l,l))
 for(let i=0;i<5;i++){
   const line=document.createElement('div')
   line.className='lod-line'
   line.innerHTML='<b>'+i+' → '+(i===4?'F':i+1)+'</b>'
   const row={line}
   sizeLevel.add(new Option('Size · LOD '+i,i,i===1,i===1))
   for(const name of names){
     const x=document.createElement('input')
     x.type='number';x.id='canopy-'+name+i
     x.min=name==='count'||name==='size'?1:name==='morph'?.1:0
     x.step=name==='count'?1:name==='size'?.01:.1
     if(name==='size')x.max=5
     x.setAttribute('aria-label','LOD '+i+' '+name)
     line.append(x);row[name]=x
     if(name==='morph'){row.end=document.createElement('span');line.append(row.end)}
   }
   grid.append(line);rows.push(row)
 }
 sizeLevel.onchange=syncSize
 sizeSlider.oninput=()=>{
   const input=rows[+sizeLevel.value].size
   input.value=sizeSlider.value
   update(input)
 }
 function update(field,commit=false){
   const selected=rows.findIndex(r=>r.size===field)
   if(selected>=0)sizeLevel.value=selected
   syncSize()
   const bands=[],counts=[],sizes=[]
   let error='',overlap=false
   for(const [i,row] of rows.entries()){
     const previous=bands[i-1]?.[1]??0
     const byStart=field===row.start
     const want=byStart?row.start.valueAsNumber:round(previous+row.hold.valueAsNumber)
     const start=Math.max(previous,want),end=round(start+row.morph.valueAsNumber)
     if(!Number.isFinite(end)||!(byStart?row.start:row.hold).validity.valid||!row.morph.validity.valid||end<=start)error='Use positive morph lengths and nonnegative holds in 0.1 m steps.'
     bands.push([start,end])
     counts.push(row.count.valueAsNumber);sizes.push(row.size.valueAsNumber)
     row.end.textContent=Number.isFinite(end)?String(end):'–'
     if(want<previous)overlap=true
   }
   const config={mode:activeMode,linear:true,bands,counts,sizes}
   if(activeMode==='hybrid')config.clusterStart=HYBRID_START
   if(!error){
     rows.forEach((row,i)=>{
       if(field!==row.start||commit)row.start.value=bands[i][0]
       if(field===row.start)row.hold.value=round(bands[i][0]-(bands[i-1]?.[1]??0))
     })
     if(JSON.stringify(bands)!==JSON.stringify(current.canopy.bands)){
       current.controls.bands=current.canopy.bands=bands
       distances.set(activeMode,bands)
       changed()
     }
     try{
       checkCanopy(config)
       rows.forEach((r,i)=>{
        if(counts[i]>Number(r.count.max))throw Error('LOD '+i+' allows up to '+label(r.count.max)+' '+r.count.dataset.unit+'.')
        if(!r.size.validity.valid)throw Error('Enter sizes in steps of 0.01×.')
       })
     }catch(e){error=e.message}
   }
   const dirty=rows.some((r,i)=>counts[i]!==current.canopy.counts[i]||sizes[i]!==+current.canopy.sizes[i].toFixed(2))
   el('canopy-apply').disabled=!!error||!dirty
   el('canopy-apply').textContent=dirty?'Apply foliage':'Up to date'
   el('canopy-error').textContent=error||(overlap?'The earlier morph ends here. Start moved forward.':'')
   return error?null:config
 }
 function show(model){
   current=model?.canopy?model:null
   box.hidden=!current
   if(!current){el('stufe').disabled=false;return}
   const {canopy:s,controls:c,foliage:{palm,maximum,start}}=model
   activeMode=s.mode;distances.set(activeMode,s.bands)
   for(const btn of modes)pressed(btn,btn.dataset.foliage===activeMode)
   const unit=palm?'leaflets':'leaves',group=palm?'fronds':'clusters'
   const hybrid=s.mode==='hybrid'
   el('canopy-kind').textContent=hybrid?'LOD 0–'+(start-1)+' '+unit+'  /  '+start+'–4 '+group:'All levels · '+(start===0?group:unit)
   el('canopy-note').textContent=(hybrid?'LOD '+(start-1)+' → '+start+' blends individual '+unit+' into whole '+group+'. ':'')+'Distance starts at the edge of the full-size plant.'
   rows.forEach((r,i)=>{
     r.hold.value=round(s.bands[i][0]-(s.bands[i-1]?.[1]??0))
     r.start.value=s.bands[i][0];r.morph.value=round(s.bands[i][1]-s.bands[i][0])
     r.count.max=maximum[i];r.count.value=s.counts[i];r.size.value=+s.sizes[i].toFixed(2)
     r.count.dataset.unit=i>=start?group:unit
     r.count.title='Up to '+label(maximum[i])+' '+r.count.dataset.unit
     r.count.setAttribute('aria-label','LOD '+i+' '+r.count.dataset.unit)
     r.line.classList.toggle('group',i>=start)
   })
   el('canopy-split').checked=c.split
   pins[0].value=c.trunk??'';pins[1].value=c.leaves??''
   el('split-state').hidden=el('canopy-pins').hidden=!c.split;el('stufe').disabled=c.split
   update()
 }
 const switchTo=async config=>{
   store()
   try{await rebuild(config)}catch(e){el('canopy-error').textContent=e.message}
 }
 for(const btn of modes)btn.onclick=()=>{
   const mode=btn.dataset.foliage
   if(mode!==activeMode)switchTo(forMode(mode))
 }
 grid.oninput=e=>update(e.target)
 grid.onchange=e=>update(e.target,true)
 grid.onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
 el('canopy-apply').onclick=()=>{const v=update();if(v)switchTo(v)}
 el('canopy-defaults').onclick=()=>switchTo({mode:activeMode,bands:defaultBands()})
 el('canopy-auto').onclick=()=>{
   let origin
   const {palm,start}=current.foliage
   for(const [i,r] of rows.entries()){
     const n=r.count.valueAsNumber
     if(!i||i===start)origin=n
     if(n>0)r.size.value=Math.min(5,Math.max(1,(origin/n)**(palm&&i<start?.92:.5))).toFixed(2)
   }
   update()
 }
 function split(){
   const c=current.controls
   c.split=el('canopy-split').checked
   el('split-state').hidden=el('canopy-pins').hidden=!c.split
   el('stufe').disabled=c.split
   if(c.split){el('stufe').value='';el('stufe').dispatchEvent(new Event('change'))}
   ;[c.trunk,c.leaves]=pins.map(e=>e.value===''?null:Number(e.value))
 }
 el('canopy-split').onchange=split
 pins.forEach(e=>e.onchange=split)
 let last=''
 function frame({stufe:l,gleiten:k,fernanteil:beta}){
   if(!current)return
   const c=current.controls
   const pct=Math.round((beta||k)*1000)/10
   const status=c.split?'Wood '+(c.trunk??l)+' · Foliage '+(c.leaves??l):l===5?'Impostor':'LOD '+l+(pct?' → '+(l===4?'Far':l+1)+' · '+pct+'%':'')
   const text='Distance from edge '+(c.distance??0).toFixed(1)+' m · '+status
   if(last===text)return
   el('canopy-readout').textContent=last=text
   el('canopy-progress').style.width=pct+'%'
   rows.forEach(({line},i)=>line.classList.toggle('active',i===(c.split?c.leaves??l:l)))
 }
 return {settings,show,frame,snapshot,get current(){return current}}
}
