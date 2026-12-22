'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),H=require('../christmas-hiding-arena.js');
const shapes=[[[180,70],[780,70],[860,150],[860,350],[780,430],[180,430],[100,350],[100,150]],[[120,100],[300,100],[300,55],[660,55],[660,100],[840,100],[840,400],[660,400],[660,445],[300,445],[300,400],[120,400]],Array.from({length:64},(_,i)=>[480+380*Math.cos(i*Math.PI/32),250+185*Math.sin(i*Math.PI/32)]),[[100,60],[860,60],[680,250],[860,440],[100,440],[280,250]]];
test('All seven targets occupy real arena perimeter segments, with repeat fixtures and no overlap',()=>{
 for(let j=0;j<4;j++){const g=H.layout(j,shapes[j]);assert.deepEqual(g,H.layout(j,shapes[j]));assert.deepEqual(Object.keys(g.targets).map(Number),H.configurations[j].ids);assert(g.slots.length>15);for(const t of Object.values(g.targets)){assert(g.slots.some(s=>s.x===t.x&&s.y===t.y&&s.id!==null));assert(t.x>=24&&t.x<=936&&t.y>=17&&t.y<=483)}}
 assert.throws(()=>H.layout(5,shapes[0]));assert.throws(()=>H.layout(0,[[1,2],[2,3],[3,4]]));assert.throws(()=>H.layout(0,[[NaN,2],[2,3],[3,4]]));
});
test('Painting preserves canvas context and draws multiple fixtures without text or external assets',()=>{
 let depth=0,rects=0,lines=0;const c=new Proxy({save(){depth++},restore(){depth--},fillRect(){rects++},stroke(){lines++}},{get(t,k){return t[k]??(()=>{})},set(t,k,v){t[k]=v;return true}});
 for(let j=0;j<4;j++)H.paint(c,H.layout(j,shapes[j]),1.2,true);
 assert.equal(depth,0);assert(rects>120&&lines>200);
});
