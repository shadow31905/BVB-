'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),A=require('../christmas-expedition-art75.js');
test('P07.5 complete landscape is deterministic, cached and has all original inspection features',()=>{
 const s=A.render();assert.equal(s,A.scene());assert.equal(s,A.render());
 assert(s.startsWith('<svg viewBox="0 0 800 500"'));assert(s.endsWith('</svg>'));
 for(const id of [2,4,6,7,8,9,10,11])assert.equal((s.match(new RegExp('data-cx74-feature="'+id+'"','g'))||[]).length,1);
 assert.equal((s.match(/data-cx74-feature=/g)||[]).length,8);
 assert((s.match(/<path/g)||[]).length>2000);assert((s.match(/<linearGradient/g)||[]).length>=15);
 assert(!/<script|<image|<foreignObject|<button|NaN|Infinity|https?:/i.test(s));
 assert(s.length<500000);assert.equal((s.match(/<use href="#wvPine/g)||[]).length,105);
});
test('P07.5 materials and lighting include non-flat roof, masonry, water, snow and wood grain',()=>{
 const s=A.render();for(const id of ['wvRoofTile','wvMasonry','wvWoodgrain','wvRiver','wvSky','wvDrift','wvVignette','wvLight'])assert(s.includes('id="'+id+'"')&&s.includes('url(#'+id+')'));
});
