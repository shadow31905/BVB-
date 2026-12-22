/* Native replay capture without synchronous WebP compression in live frames.
   Retains original canvas dimensions, .68 WebP quality, interval and capacity. */
(function(root){
'use strict';
const MIME='image/webp',QUALITY=.68,CAPACITY=440;
function create({encode,encodeSync,capacity=CAPACITY,onError=()=>{}}={}){
 if(typeof encode!=='function'||typeof encodeSync!=='function'||!Number.isInteger(capacity)||capacity<1)throw TypeError('Invalid replay encoder');
 const records=new WeakMap();
 function state(r){let s=records.get(r);if(!s){s={next:0,slots:[],pending:new Set(),failed:0,accepted:0,finished:0};records.set(r,s)}return s}
 function capture(r,canvas,meta,force=false){
  const s=state(r),slot={n:s.next++,meta:{...meta,hp:[...meta.hp],max:[...meta.max]},url:null};s.slots.push(slot);s.accepted++;
  while(s.slots.length>capacity)s.slots.shift();
  const publish=()=>{r.frames.splice(0,r.frames.length,...s.slots.filter(x=>x.url!==null).map(x=>({...x.meta,url:x.url})))};
  function complete(url){if(typeof url!=='string'||!url.startsWith('data:image/'))throw Error('Replay encoder returned no image');slot.url=url;s.finished++;if(s.slots.includes(slot))publish()}
  function failed(e){s.failed++;onError(e);return false}
  if(force){try{complete(encodeSync(canvas,MIME,QUALITY));return true}catch(e){return failed(e)}}
  // The encoder takes the snapshot at invocation, not when the promise resolves.
  let p;
  try{p=Promise.resolve(encode(canvas,MIME,QUALITY)).then(complete).catch(failed)}catch(e){failed(e);return false}
  s.pending.add(p);p.finally(()=>s.pending.delete(p));return true;
 }
 function ready(r){return Promise.all([...state(r).pending]).then(()=>r.frames.slice())}
 function stats(r){const s=state(r);return {accepted:s.accepted,finished:s.finished,failed:s.failed,pending:s.pending.size,retained:r.frames.length}}
 return Object.freeze({capture,ready,stats});
}
function encode(canvas,mime,quality){
 if(typeof canvas.toBlob!=='function'||typeof FileReader!=='function')return Promise.resolve(canvas.toDataURL(mime,quality));
 return new Promise((resolve,reject)=>{
  canvas.toBlob(blob=>{
   if(!blob){reject(Error('Nie udało się zakodować klatki powtórki'));return}
   const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error||Error('Błąd odczytu klatki'));reader.onabort=()=>reject(Error('Przerwano odczyt klatki'));reader.readAsDataURL(blob);
  },mime,quality);
 });
}
const api=Object.freeze({create,MIME,QUALITY,CAPACITY});
if(typeof module==='object'&&module.exports){module.exports=api;return}
root.NexusReplay76=Object.freeze({...api,recorder:create({encode,encodeSync:(cv,m,q)=>cv.toDataURL(m,q),onError:e=>console.warn('NEXUS replay:',e.message)})});
})(typeof globalThis==='object'?globalThis:this);
