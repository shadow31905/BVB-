'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),C=require('../christmas-arcade77.js');
test('P07.7 Stack secret requires five real placed blocks and rotates physical faces on restart',()=>{
 for(let n=0;n<5;n++)assert.equal(C.stackSite(n,1),null);
 assert.equal(C.stackSite(5,0),null);assert.equal(C.stackSite(NaN,1),null);
 for(const score of [5,10,2000]){const sites=Array.from({length:6},(_,i)=>C.stackSite(score,i+1));assert.equal(new Set(sites.map(s=>s.block+':'+s.face)).size,6);assert(sites.every(s=>s.block>=score-3&&s.block<score&&[0,1].includes(s.face)))}
});
test('P07.7 Flow contact follows board topology, ignores excluded cells, changes on reset',()=>{
 for(const n of [5,6,12,32]){const excluded=[0,1,n*n-1];const a=C.flowSite(n,'classic-001',excluded,1),b=C.flowSite(n,'classic-001',excluded,2);assert.notEqual(a,b);assert(!excluded.includes(a)&&!excluded.includes(b));assert(a>=0&&a<n*n);assert.equal(C.flowSite(n,'classic-001',excluded,1),a)}
 assert.equal(C.flowSite(2,'a',[0,1,2,3],1),null);assert.equal(C.flowSite(0,'a',[],1),null);assert.equal(C.flowSite(5,'a',[],0),null);
});
test('P07.7 durable clue survives repeated restart and reload; stale attempts and malformed records rejected',()=>{
 let data=null,writes=0;const storage={getItem:()=>data,setItem:(k,v)=>{assert.equal(k,C.KEY);data=v;writes++}};
 const s=C.createStore(storage);assert.equal(s.next(19),1);assert.equal(s.next(19),2);assert.equal(s.discover(19,{attempt:1,slot:4,level:'stack'}),false);assert.equal(s.has(19),false);
 assert(s.discover(19,{attempt:2,slot:4,level:'stack'}));const w=writes;assert(s.discover(19,{attempt:2,slot:4,level:'stack'}));assert.equal(writes,w);assert.equal(s.next(19),3);assert(C.createStore(storage).has(19));assert(!s.has(20));assert.equal(s.next(20),1);
 assert(!s.discover(20,{attempt:1,slot:-1,level:'classic-001'}));assert(s.discover(20,{attempt:1,slot:7,level:'classic-001'}));assert.equal(s.next(20),2);assert(s.has(20));assert.equal(s.inspect().found[20].slot,7);
 data='{invalid';assert.deepEqual(s.inspect(),{version:1,attempts:{19:0,20:0},found:{}});assert.throws(()=>s.next(6),RangeError);
 assert.deepEqual(C.clean({version:1,attempts:{19:1,20:1},found:{19:{attempt:5,slot:0,level:'stack'},20:{attempt:1,slot:-2,level:'x'}}}).found,{});
});
