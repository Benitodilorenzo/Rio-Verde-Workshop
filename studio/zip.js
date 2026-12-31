// ZIP32 without additional runtime. The large texture blocks are already encoded.
const encoder=new TextEncoder()
const crcTable=Uint32Array.from({length:256},(_,c)=>{
  for(let i=8;i;i--)c=c&1?0xedb88320^(c>>>1):c>>>1
  return c
})
function zipPack(){
 const teile=[],index=[]; let offset=0
 function add(path,value) {
  const name=encoder.encode(path)
  const data=typeof value==='string'?encoder.encode(value):value
  if(!data.length||offset+data.length>=0xffffffff)throw Error('Unsupported ZIP size.')
  let c=-1
  for(let i=0;i<data.length;i++)c=crcTable[(c^data[i])&255]^(c>>>8)
  const info=new DataView(new ArrayBuffer(26))
  info.setUint16(0,20,true);info.setUint16(2,2048,true)
  const date=new Date()
  info.setUint16(6,date.getHours()*2048+date.getMinutes()*32+(date.getSeconds()>>1),true)
  info.setUint16(8,(date.getFullYear()-1980)*512+(date.getMonth()+1)*32+date.getDate(),true)
  info.setUint32(10,~c,true)
  info.setUint32(14,data.length,true);info.setUint32(18,data.length,true);info.setUint16(22,name.length,true)
  const header=new Uint8Array(30),record=new Uint8Array(46)
  header.set([80,75,3,4]);header.set(new Uint8Array(info.buffer),4)
  record.set([80,75,1,2,20,0]);record.set(new Uint8Array(info.buffer),6)
  new DataView(record.buffer).setUint32(42,offset,true)
  index.push(record,name)
  teile.push(new Blob([header,name,data]))
  offset+=header.length+name.length+data.length
 }
 return {add,done(){
  const central=new Blob(index),end=new DataView(new ArrayBuffer(22))
  end.setUint32(0,0x06054b50,true)
  end.setUint16(8,teile.length,true);end.setUint16(10,teile.length,true)
  end.setUint32(12,central.size,true);end.setUint32(16,offset,true)
  const zip=new Blob([...teile,central,end],{type:'application/zip'})
  return zip
 }}
}
function leseDatei(id){
 return new Promise((ok,fail)=>{
   const el=document.createElement('script')
   const finish=()=>{el.remove();delete window.walddaten}
   window.walddaten=x=>{finish();ok(x)}
   el.src='Data/'+(id==='boden'?basis.ground:catalog.get(id).file)
   el.onerror=()=>{finish();fail(Error('File missing or blocked — Data/'+id+'.js'))}
   document.head.appendChild(el)
 })
}
function download(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=name;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),45000)
}