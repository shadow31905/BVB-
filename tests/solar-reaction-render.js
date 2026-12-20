'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),R=require('../solar-reactions.js');
const src=fs.readFileSync(path.join(__dirname,'../solar-reaction-ui.html'),'utf8'),start=src.indexOf('function ring('),end=src.indexOf('const icons=',start);
assert.ok(start>=0&&end>start);
const art=new Function('R','TAU',src.slice(start,end)+'return art;')(R,Math.PI*2);
let calls=0,frames=0;
for(const e of R.ELEMENTS)for(let t of [0,.15,.45,.75,1.1,3.8])for(let radius of [10,28,42]){
 let stack=0,draw=0;const grad={addColorStop(p,c){assert.ok(Number.isFinite(p)&&p>=0&&p<=1&&typeof c==='string');calls++}};
 const ctx=new Proxy({},{
  get(o,k){
   if(k==='save')return ()=>{stack++;calls++};
   if(k==='restore')return ()=>{assert.ok(--stack>=0);calls++};
   if(k==='createLinearGradient'||k==='createRadialGradient')return (...args)=>{assert.ok(args.every(Number.isFinite));calls++;return grad};
   return (...args)=>{assert.ok(!args.some(v=>typeof v==='number'&&!Number.isFinite(v)),e.id+' '+String(k));if(['fill','stroke','fillRect'].includes(k))draw++;calls++}
  },
  set(o,k,v){assert.ok(typeof v!=='number'||Number.isFinite(v));o[k]=v;return true}
 });
 art(ctx,e,100,100,radius,t);assert.equal(stack,0);assert.ok(draw>0);frames++
}
assert.equal(frames,1566);
console.log('PASS',frames,'element render states;',calls,'instrumented Canvas calls; finite geometry and balanced state. This is not a browser screenshot/performance test.');
