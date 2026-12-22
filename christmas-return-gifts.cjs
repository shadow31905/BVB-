'use strict';
// Delivery presentation is separate from the authoritative reward ledger.
// A successful event departure, not opening the event, publishes the parcels.
const {gifts}=require('./christmas-gifts.cjs');
const {originalSites}=require('./christmas-entry-gate.cjs');
const KEY='nexus.christmas.returned-gifts.v1';
const known=id=>Number.isInteger(id)&&id>=1&&id<=gifts.length;
const natural=a=>Array.isArray(a)?[...new Set(a.filter(known))].sort((a,b)=>a-b):[];
function clean(raw){
 const r=raw&&raw.version===1?raw:{};
 return {version:1,seen:natural(r.seen).filter(id=>!originalSites[id]),returned:natural(r.returned)};
}
function discover(raw,id){
 const s=clean(raw);
 if(known(id)&&!originalSites[id])s.seen=natural([...s.seen,id]);
 return s;
}
function finishReturn(raw,spawned,ledger){
 const s=clean(raw),sites=new Set(Array.isArray(spawned)?spawned:[]);
 const delivered=Object.keys(originalSites).map(Number).filter(id=>sites.has(originalSites[id]));
 const l=ledger&&typeof ledger==='object'?ledger:{};
 const played=natural([...Object.keys(l.progress&&typeof l.progress==='object'?l.progress:{}).map(Number),...natural(l.revealed),...natural(l.claimed)]).filter(id=>!originalSites[id]);
 s.returned=natural([...s.returned,...delivered,...s.seen,...played]);return s;
}
function createStore({storage,key=KEY}={}){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw TypeError('Wymagany zapis dostaw');
 function read(){const raw=storage.getItem(key);if(!raw)return clean(null);try{return clean(JSON.parse(raw))}catch{return clean(null)}}
 function update(fn){const previous=read(),next=fn(previous),value=JSON.stringify(next);if(value!==JSON.stringify(previous))storage.setItem(key,value);return next}
 return Object.freeze({inspect:read,has:id=>read().returned.includes(id),discover:id=>update(s=>discover(s,id)),finish:(spawned,ledger)=>update(s=>finishReturn(s,spawned,ledger))});
}
module.exports={KEY,clean,discover,finishReturn,createStore};
