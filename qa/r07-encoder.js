function encodeNative(canvas,mime,quality){
 if(typeof canvas.toBlob!=='function'||typeof FileReader!=='function')return Promise.resolve(canvas.toDataURL(mime,quality));
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?readBlob(blob).then(resolve,reject):reject(Error('Nie udało się zakodować klatki powtórki')),mime,quality));
}
function readBlob(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error||Error('Błąd odczytu klatki'));reader.onabort=()=>reject(Error('Przerwano odczyt klatki'));reader.readAsDataURL(blob)})}
// R07: isolate replay compression from the live canvas and JS thread. The
// immutable snapshot is retained until success, including worker failure.
const replayWorker07=(()=>{
 const limit=3, pending=new Map(), counters={worker:0,native:0,fallback:0,completed:0,failed:0,peak:0};let worker=null,url=null,disabled=false,next=0;
 function releaseURL(){if(url){URL.revokeObjectURL(url);url=null}}
 function shutdown(reason){disabled=true;const old=worker;worker=null;if(old)old.terminate();releaseURL();for(const task of [...pending.values()])task.fallback(reason)}
 function ensure(){if(disabled)return null;if(worker)return worker;if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||typeof createImageBitmap!=='function'||typeof FileReader!=='function'||typeof URL.createObjectURL!=='function'){disabled=true;return null}
  try{const source=`self.onmessage=async({data:m})=>{let bitmap=m.bitmap;try{const c=new OffscreenCanvas(bitmap.width,bitmap.height),g=c.getContext('2d',{alpha:false});if(!g)throw Error('Offscreen 2D unavailable');g.drawImage(bitmap,0,0);bitmap.close();bitmap=null;const blob=await c.convertToBlob({type:m.mime,quality:m.quality});self.postMessage({id:m.id,blob});}catch(e){if(bitmap)bitmap.close();self.postMessage({id:m.id,error:String(e)})}};`;url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));worker=new Worker(url);releaseURL();worker.onmessage=e=>{const task=pending.get(e.data.id);if(!task)return;if(e.data.error||!(e.data.blob instanceof Blob)||!e.data.blob.size){task.fallback(e.data.error||'Invalid worker blob');return}task.complete(e.data.blob)};worker.onerror=e=>shutdown(e.message||'Replay worker failed');worker.onmessageerror=()=>shutdown('Replay worker message error');return worker}catch(e){shutdown(String(e));return null}}
 function encode(canvas,mime,quality){const w=ensure();if(!w||pending.size>=limit){counters.native++;return encodeNative(canvas,mime,quality)}
  // Canvas 2D copy is synchronous: later simulation/rendering cannot change it.
  let snapshot;try{snapshot=document.createElement('canvas');snapshot.width=canvas.width;snapshot.height=canvas.height;const g=snapshot.getContext('2d',{alpha:false});if(!g)throw Error('Snapshot context unavailable');g.drawImage(canvas,0,0)}catch(e){counters.native++;return encodeNative(canvas,mime,quality)}
  counters.worker++;const id=++next;return new Promise((resolve,reject)=>{let settled=false,timer;
   function detach(){if(settled)return false;settled=true;clearTimeout(timer);pending.delete(id);return true}
   function release(){snapshot.width=0;snapshot.height=0;snapshot=null}
   const task={complete(blob){if(!detach())return;readBlob(blob).then(value=>{counters.completed++;release();resolve(value)},()=>{counters.fallback++;encodeNative(snapshot,mime,quality).then(value=>{counters.completed++;release();resolve(value)},e=>{counters.failed++;release();reject(e)})})},fallback(){if(!detach())return;counters.fallback++;encodeNative(snapshot,mime,quality).then(value=>{counters.completed++;release();resolve(value)},e=>{counters.failed++;release();reject(e)})}};
   pending.set(id,task);counters.peak=Math.max(counters.peak,pending.size);timer=setTimeout(()=>shutdown('Replay worker timeout'),10000);
   Promise.resolve().then(()=>createImageBitmap(snapshot)).then(bitmap=>{if(settled){bitmap.close();return}try{w.postMessage({id,bitmap,mime,quality},[bitmap])}catch(e){bitmap.close();task.fallback(e)}}).catch(task.fallback);
  });
 }
 return Object.freeze({encode,stats:()=>({...counters,pending:pending.size,disabled})})
})();
function encode(canvas,mime,quality){return replayWorker07.encode(canvas,mime,quality)}
