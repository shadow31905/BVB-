'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const H=require('../christmas-hiding-expedition.js'),S=require('../christmas-secrets.js');
test('P07.4 landscape has eight authentic inspection regions; targets stay inside the SVG',()=>{
 assert.deepEqual(Object.keys(H.sites).map(Number),[2,4,6,7,8,9,10,11]);
 const a=H.art();assert.equal(a,H.art());assert.equal((a.match(/data-cx74-feature=/g)||[]).length,8);
 for(const [id,p] of Object.entries(H.sites)){
  assert(p.x-p.w/2>=0&&p.x+p.w/2<=800);
  assert(p.y-p.h/2>=0&&p.y+p.h/2<=500);
  assert(p.label.length>5&&p.hint.length>15);
  assert.equal((a.match(new RegExp('data-cx74-feature="'+id+'"','g'))||[]).length,1);
  assert(H.position(id).w>=5&&H.position(id).h>=8);
 }
 assert(!/data-cx70-object|<button|<image|<script|<text/i.test(a));
 assert((a.match(/<path/g)||[]).length>170);
 assert(!H.position(99));
 for(const [id,site] of [[2,'e1'],[4,'e2'],[6,'e3']]){
  const p=H.position(id),s=S.sites.find(v=>v.id===site);
  assert.equal(p.x,s.x);assert.equal(p.y,s.y);
 }
});
test('P07.4 final hiding place has no locator text in the clue',()=>{
 assert(H.sites[6].hint.includes('tajemnicą'));
 assert(!/las|korze|śnieg|doln|praw/i.test(H.sites[6].hint));
});
