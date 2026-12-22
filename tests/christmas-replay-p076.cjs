'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),R=require('../christmas-replay76.js');
const img=n=>'data:image/webp;base64,'+n;
const meta=t=>({t,hp:[3,4],max:[5,5]});
function setup(capacity=440){const pending=[],errors=[],canvas={width:960,height:500};const r={frames:[]};let calls=0;
 const a=R.create({capacity,encode:(cv,m,q)=>{assert.equal(cv,canvas);assert.equal(m,'image/webp');assert.equal(q,.68);return new Promise((resolve,reject)=>pending.push({resolve,reject}))},encodeSync:(cv,m,q)=>{calls++;assert.equal(cv,canvas);assert.equal(q,.68);return img('final')},onError:e=>errors.push(e.message)});
 return {a,r,canvas,pending,errors,calls:()=>calls};
}
test('live capture is asynchronous, snapshot metadata is stable, and final frames remain ordered',async()=>{
 const x=setup(),m=meta(1);x.a.capture(x.r,x.canvas,m);m.hp[0]=99;x.a.capture(x.r,x.canvas,meta(2));assert.equal(x.calls(),0);assert.equal(x.r.frames.length,0);
 x.a.capture(x.r,x.canvas,meta(3),true);assert.equal(x.calls(),1);assert.deepEqual(x.r.frames.map(f=>f.t),[3]);
 x.pending[1].resolve(img('second'));x.pending[0].resolve(img('first'));await x.a.ready(x.r);
 assert.deepEqual(x.r.frames.map(f=>f.t),[1,2,3]);assert.equal(x.r.frames[0].hp[0],3);assert.deepEqual(x.a.stats(x.r),{accepted:3,finished:3,failed:0,pending:0,retained:3});
});
test('capacity retains newest capture positions even when old callbacks arrive late',async()=>{
 const x=setup(2);for(let i=0;i<4;i++)x.a.capture(x.r,x.canvas,meta(i));
 for(const i of [3,0,2,1])x.pending[i].resolve(img(i));await x.a.ready(x.r);assert.deepEqual(x.r.frames.map(f=>f.t),[2,3]);assert.equal(x.a.stats(x.r).finished,4);
});
test('encoder rejection and invalid images never become blank frames',async()=>{
 const x=setup();x.a.capture(x.r,x.canvas,meta(1));x.a.capture(x.r,x.canvas,meta(2));x.pending[0].reject(Error('codec'));x.pending[1].resolve(null);await x.a.ready(x.r);
 assert.equal(x.a.stats(x.r).failed,2);assert.equal(x.errors.length,2);assert.deepEqual(x.r.frames,[]);assert.throws(()=>R.create({}),TypeError);
});
