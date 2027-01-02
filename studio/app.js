const $=id=>document.getElementById(id)
const catalog=new Map(basis.list.map(t=>[t.id,t]))
const frame=$('welt'),tree=$('baum'),pending=new Map()
let selected=null,changed=new Map(),mode='editor',busy=false,building=true,locked=false,needs=false,last=0,timer,repo
const dbname='RioVerde-1-'+location.pathname
const storage=new Promise(ok=>{
 try{
  const open=indexedDB.open(dbname,1)
  open.onupgradeneeded=()=>open.result.createObjectStore('bestand')
  open.onerror=()=>ok()
  open.onsuccess=()=>{
    repo=open.result
    const get=repo.transaction('bestand').objectStore('bestand').getAll()
    get.onerror=()=>ok()
    get.onsuccess=()=>{for(const r of get.result)if(catalog.has(r.id))changed.set(r.id,r);ok()}
  }
 }catch{ok()}
}).then(refresh)
async function store(id,r){
 if(r)changed.set(id,r);else changed.delete(id)
 refresh()
 if(!repo)return
 try{
  await new Promise((ok,no)=>{
   const tr=repo.transaction('bestand','readwrite')
   tr.oncomplete=ok;tr.onabort=tr.onerror=no
   const os=tr.objectStore('bestand')
   if(r)os.put(r,id);else os.delete(id)
  })
 }catch{repo=null;refresh();say('Storage full. Save changes in Collection before closing.')}
}
function say(t,laufend=false){
 clearTimeout(timer)
 $('status').textContent=t;$('status').hidden=!t;$('status').dataset.busy=laufend?'1':'0'
 if(t&&!laufend)timer=setTimeout(()=>{$('status').hidden=true},6000)
}
function refresh(){
 $('num').textContent=changed.size
 $('num').hidden=!changed.size
 $('num').title='Custom plants in this collection'
 $('storage').textContent=repo?'This browser remembers your assignments. Save changes to transfer them to another computer.':'Temporary session. Save changes before closing.'
 $('changes').replaceChildren()
 for(const [id,r] of changed){
   const row=document.createElement('div'),desc=document.createElement('div'),del=document.createElement('button'),b=document.createElement('b')
   b.textContent=(basis.templates[r.brief.id]??r.brief.name)+' · Variant '+r.brief.nummer
   desc.append(b,document.createTextNode('Replacing '+catalog.get(id).name));del.textContent='Original';del.title='Reset only this slot';del.className='del'
   del.onclick=()=>action(async()=>{await store(id,null);if(selected&&$('slot').value===id)needs=false;hint();if(mode!=='editor'){$('bestand').close();await view(mode)}say('Original model restored.')})
   row.className='line';row.append(desc,del);$('changes').append(row)
 }
 $('save').disabled=!changed.size||locked
 $('set').disabled=!selected||busy||locked||building
 $('open').disabled=locked
 for(const id of ['lab','play','export','zipLab','zipPlay','zipBoth'])$(id).disabled=locked||(building&&!!selected)
 $('editor').disabled=locked
 $('slot').disabled=locked||!selected||building
 $('load').disabled=locked
}
function proposal(b){
 if(catalog.has(b.id)&&(catalog.get(b.id).h>7)===(b.h>7))return b.id
 if(b.form==='teich')return 'victoria'
 if(b.typ==='rohr')return b.h>7?'acai':'bambuspalme'
 if(b.form==='horst')return 'bahiagras'
 if(b.h>7)return 'kapok'
 return b.typ==='staude'?'anthurie':'inga'
}
function selectModel(b){
 selected=b
 const use=proposal(b)
 $('slot').replaceChildren()
 const base=catalog.get(use)
 for(const x of basis.list){
  if(x.id!==use&&((base.id==='victoria')!==(x.id==='victoria')||(base.h>7)!==(x.h>7)||(base.typ==='staude')!==(x.typ==='staude')))continue
  $('slot').add(new Option(x.name,x.id))
 }
 $('slot').value=use
 $('model').textContent=b.name+' · '+b.h.toFixed(1)+' m · Variant '+b.nummer
 needs=b.serial>1&&(b.nummer!==0||b.bearbeitet||b.phase||b.geladen||!catalog.has(b.id))
 hint()
 if(needs)$('open').title=b.name+' will replace '+base.name+' in the next preview or export.'
 else $('open').title='Manage plants in the forest and game'
 refresh()
}
function hint(){
 $('hint').textContent=needs?'Your next preview or export will use this design. Select Apply to keep it before editing another plant.':'Select Apply to use this design in previews and exports.'
}
$('slot').onchange=()=>{needs=true;hint()}
function packageModel(){
 const token=++last
 return new Promise((ok,no)=>{
  const t=setTimeout(()=>{pending.delete(token);no(Error('Timed out while packing the model.'))},90000)
  pending.set(token,x=>{clearTimeout(t);x.error?no(Error(x.error)):ok(x.model)})
  tree.contentWindow.postMessage({rio:'pack',nr:selected.serial,token},'*')
 })
}

async function apply(force){
 await storage
 if(!force&&!needs)return
 if(!selected||building)throw Error('The model is still being generated.')
 busy=true;refresh()
 try{
  const id=$('slot').value
  if(!catalog.has(id))throw Error('Select a slot in the collection.')
 say('Preparing '+selected.name+'…',true)
  const r=await packageModel()
  if(r.meta.h>7!== (catalog.get(id).h>7))throw Error('Choose a slot that matches this plant’s height.')
  await store(id,{...r,id})
  needs=false;hint()
 }finally{busy=false;refresh()}
}
async function action(work){
 if(locked)return
 locked=true;tree.inert=true;refresh()
 try{await work()}
 catch(e){console.error(e);$('bestand').close();say(e?.message||String(e))}
 finally{locked=false;tree.inert=false;refresh()}
}
function definitionen(){
 const forms={},clips={}
 for(const [slot,m] of changed){forms[slot]=m.meta;clips[slot]=m.wind}
 return 'window.rioFormen='+safe(forms)+';window.rioWindClips='+safe(clips)+';\n'
}
function header(lab){return basis.frame[0]+'window.RIO_LAB='+lab+';'+definitionen()}
function safe(obj){return JSON.stringify(obj).replaceAll('<','\\u003c')}
function indicate(id){
 mode=id
 for(const k of ['editor','lab','play']){
  $(k).classList.toggle('on',k===id)
  $(k).setAttribute('aria-pressed',String(k===id))
 }
 tree.hidden=id!=='editor';frame.hidden=!tree.hidden
 tree.contentWindow.postMessage({rio:'pause',value:tree.hidden},'*')
}
// The preview only gets each new network when loading the respective type.
// The large data blocks do not belong in the HTML attribute of the frame.
function ladeVorschau(ids){
 const daten=window.rioPakete=Object.create(null)
 for(const id of ids){
  let pending
  Object.defineProperty(daten,id,{get(){
    return pending??=new Promise((ok,no)=>{
     const {port1,port2}=new MessageChannel()
     const timer=setTimeout(()=>{port1.close();no(Error('Model '+id+' could not be loaded.'))},60000)
     port1.onmessage=e=>{clearTimeout(timer);port1.close();e.data?ok(e.data):no(Error('Model '+id+' is missing.'))}
     parent.postMessage({rio:'modell',id},'*',[port2])
    })
  }})
 }
}
async function view(id){
 if(id==='editor'){frame.removeAttribute('srcdoc');frame.src='about:blank';indicate(id);say('');tree.focus();return}
 await apply(false)
 const doc=header(id==='lab')+'('+ladeVorschau.toString()+')('+safe([...changed.keys()])+');\n</script><script src="Modules/Scene.js"></script><script>RioStart()'+basis.frame[1]
 frame.srcdoc=doc;indicate(id);say('');frame.focus()
}
let loaded
function getCode(){
 if(!loaded)loaded=new Promise((ok,no)=>{
  let s=document.createElement('script')
  s.src='Modules/Scene.js';s.onload=ok;s.onerror=()=>{loaded=null;no(Error('Missing module Scene.js.'))};document.head.appendChild(s)
 })
 return loaded
}
async function zip(lab){
 await apply(false)
 const both=lab==='beide',name=both?'Forest and game':lab?'Forest':'Game',base=both?'Rio-Verde':'Rio-Verde-'+(lab?'Forest':'Game')
 say('Preparing '+name+'…',true)
 await getCode()
 const ar=zipPack()
 if(both){
  ar.add(base+'/Scene.js',definitionen()+RioStart.toString()+'\nRioStart()')
  for(const [file,flag] of [['Forest',true],['Play',false]]){
   ar.add(base+'/'+file+'.html',basis.frame[0]+'window.RIO_LAB='+flag+';</script><script src="Scene.js">'+basis.frame[1])
  }
 }else{
 const entry=header(lab)+RioStart.toString().replaceAll('</script','<\\/script')+'\nRioStart()'+basis.frame[1]
 ar.add(base+'/'+(lab?'Forest':'Play')+'.html',entry)
 }
 let done=0
 for(const key of ['boden',...catalog.keys()]){
  say(name+' · '+(++done)+' / 33 · '+(catalog.get(key)?.name||'Ground'),true)
  const f=changed.get(key)?.data||await leseDatei(key)
  ar.add(base+'/Data/'+(key==='boden'?basis.ground:catalog.get(key).file),'window.walddaten('+JSON.stringify(f)+')')
 }
 download(ar.done(),base+'.zip')
 say(name+' ZIP ready. Extract the entire archive before opening it.')
}
for(const k of ['editor','lab','play'])$(k).onclick=()=>action(()=>view(k))
for(const [id,destination] of [['zipLab',true],['zipPlay',false],['zipBoth','beide']]){
 $(id).onclick=()=>{$('exports').hidePopover();action(()=>zip(destination))}
}
$('open').onclick=()=>{say('');$('bestand').showModal()}
$('close').onclick=()=>$('bestand').close()
$('set').onclick=()=>action(async()=>{await apply(true);$('bestand').close();say('Plant added to the forest and game.');if(mode!=='editor')await view(mode)})
$('save').onclick=()=>action(async()=>{
 const parts=['{"version":1,"list":[\n']
 let i=0
 for(const x of changed.values()){
  if(i++)parts.push(',\n')
  parts.push(new Blob([JSON.stringify(x)]))
 }
 parts.push('\n]}')
 download(new Blob(parts,{type:'application/json'}),'Rio-Verde-Collection.json')
})
$('load').onclick=()=>$('file').click()
$('file').onchange=()=>action(async()=>{
 const file=$('file').files[0];$('file').value=''
 if(!file)return
 const stream=file.stream().pipeThrough(new TextDecoderStream()).getReader()
 let text='',d={version:1,list:[]},own=false
 for(;;){
   const {done,value}=await stream.read()
   if(done)break
   text+=value
   if(!own&&text.startsWith('{"version":1,"list":[\n')){own=true;text=text.slice(text.indexOf('\n')+1)}
   if(!own)continue
   let i
   while((i=text.indexOf('\n'))>=0){
    const row=text.slice(0,i).replace(/,$/,'')
    text=text.slice(i+1)
    d.list.push(JSON.parse(row))
   }
 }
 if(!own)d=JSON.parse(text)
 else if(text.trim()!==']}')throw Error('Incomplete collection file.')
 if(d.version!==1||!Array.isArray(d.list)||!d.list.length||d.list.length>catalog.size||!d.list.every(x=>catalog.has(x?.id)&&x.meta?.levels?.length===5&&typeof x.data?.mesh==='string'&&typeof x.data?.leaf==='string'&&typeof x.brief?.name==='string'&&Number.isFinite(x.meta.h)&&(x.meta.h>7)===(catalog.get(x.id).h>7)&&Number.isFinite(x.meta.rad)))throw Error('Invalid collection file.')
 for(const x of d.list)await store(x.id,x)
 needs=false;hint();$('bestand').close();if(mode!=='editor')await view(mode);say('Collection loaded.')
})
addEventListener('message',e=>{
 const m=e.data
 if(m?.rio==='modell'&&e.source===frame.contentWindow&&e.ports[0]){
   e.ports[0].postMessage(changed.get(m.id)?.data);e.ports[0].close();return
 }
 if(m?.rio==='spiel'&&e.source===frame.contentWindow){action(()=>view('play'));return}
 if(m?.rio!=='baum'||e.source!==tree.contentWindow)return
 if(m.token){pending.get(m.token)?.(m);pending.delete(m.token)}
 if(m.brief)selectModel(m.brief)
 if(typeof m.busy==='boolean'){building=m.busy;refresh()}
})
tree.src='Modules/Plant.html';refresh()
