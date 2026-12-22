'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),C=require('../christmas-rounds76.js'),H=require('../christmas-hiding-arena.js');
const frame=(id,change={})=>({map:C.rules[id].map,t:C.rules[id].fallback,phase:'fight',status:'fight',countdown:0,paused:false,signals:{ice:1,skills:1,hits:1,events:1},...change});
test('Seven individual activation schedules reject incorrect map, countdown, pause, premature time and expired window',()=>{
 for(const id of Object.keys(C.rules).map(Number)){
  const r=C.rules[id];assert(C.active(id,frame(id)));assert(!C.active(id,frame(id,{map:99})));assert(!C.active(id,frame(id,{phase:'aim'})));assert(!C.active(id,frame(id,{countdown:1})));assert(!C.active(id,frame(id,{paused:true})));assert(!C.active(id,frame(id,{t:r.start-.001})));assert(!C.active(id,frame(id,{t:r.start+r.span})));assert(C.active(id,frame(id,{t:r.start+r.period+.01})));
  if(r.signal!=='time'){assert(!C.active(id,frame(id,{t:r.start,signals:{}})));assert(C.active(id,frame(id,{signals:{}})))}
 }
 assert(!C.active(99,{}));assert(!C.active(12,null));
});
test('Fixed and seeded variable fixtures occupy the real perimeter, never overlap or mutate input',()=>{
 const poly=Object.freeze([[100,60],[860,60],[860,440],[100,440]].map(Object.freeze));
 for(let index=0;index<4;index++){
  const g=C.pickLayout(H,index,poly,123,1);assert.deepEqual(g,C.pickLayout(H,index,poly,123,1));
  assert.deepEqual(Object.keys(g.targets).map(Number),H.configurations[index].ids);
  for(const [id,t] of Object.entries(g.targets)){assert(g.slots.some(s=>s.id===Number(id)&&s.x===t.x&&s.y===t.y));assert.equal(C.targetAt(g.targets,[Number(id)],t),Number(id));assert.equal(C.targetAt(g.targets,[],t),null)}
  if(Object.keys(g.targets).length===2){const [a,b]=Object.values(g.targets);assert(Math.hypot(a.x-b.x,a.y-b.y)>64)}
 }
 assert.deepEqual(poly,[[100,60],[860,60],[860,440],[100,440]]);
});
test('Tap, hold and double gestures enforce duration and reject malformed input',()=>{
 assert(C.acceptGesture('tap',100));assert(!C.acceptGesture('tap',501));assert(C.acceptGesture('hold',400));assert(!C.acceptGesture('hold',399));assert(C.acceptGesture('double',100,300));assert(!C.acceptGesture('double',100,1000));assert(!C.acceptGesture('tap',NaN));
});
test('Round discoveries survive reload, cannot grant reward or duplicate, and reject invalid state',()=>{
 let data=null,writes=0;const storage={getItem:()=>data,setItem:(k,v)=>{data=v;writes++}};
 const s=C.createStore(storage);assert(!s.has(12));assert(!s.save(12,frame(12,{map:5}),1));assert(!s.save(12,frame(12),0));
 assert(s.save(12,frame(12),1));assert(s.save(12,frame(12),2));assert.equal(writes,1);assert(C.createStore(storage).has(12));
 assert.deepEqual(Object.keys(s.inspect().found),['12']);assert(!('coins'in s.inspect()));
 data='bad';assert.deepEqual(s.inspect(),{version:1,found:{}});
 const frozen=Object.freeze({iceHits:Object.freeze([2,1]),skills:3,hits:4,events:Object.freeze([Object.freeze({done:false})])});assert.deepEqual(C.signals(frozen),{ice:3,skills:3,hits:4,events:1});
});
