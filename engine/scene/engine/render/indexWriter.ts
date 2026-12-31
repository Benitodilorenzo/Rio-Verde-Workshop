// Short-lived writer for unchanged, 1-, 3- and 6-index runs. The caller
// copies its exact slice once to the final mesh. Scratch never crosses a
// worker boundary and is not retained by geometry attributes.
type Index=Uint16Array|Uint32Array
type Format=Uint16ArrayConstructor|Uint32ArrayConstructor
export class IndexWriter {
 private storage:Index
 length=0
 constructor(initial:number,format:Format){
  this.storage=new format(initial)
 }
 private extend(minimum:number){
  const ArrayType=this.storage.constructor as Format
  const next=new ArrayType(Math.max(minimum,64,this.storage.length*2))
  next.set(this.storage)
  this.storage=next
 }
 push(a:number,b?:number,c?:number,d?:number,e?:number,f?:number){
  const n=this.length,count=f!==undefined?6:c!==undefined?3:1
  if(n+count>this.storage.length)this.extend(n+count)
  const dst=this.storage
  dst[n]=a
  if(count>1){
   dst[n+1]=b!;dst[n+2]=c!
   if(count===6){dst[n+3]=d!;dst[n+4]=e!;dst[n+5]=f!}
  }
  this.length=n+count
 }
 copy(input:Index,begin:number,end:number){
  if(end<=begin)return
  const n=this.length+(end-begin)
  if(n>this.storage.length)this.extend(n)
  this.storage.set(input.subarray(begin,end),this.length)
  this.length=n
 }
 finish(){return this.storage.subarray(0,this.length)}
}
