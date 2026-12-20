'use strict';
const assert=require('node:assert/strict'),R=require('../solar-reactions.js'),F=require('../solar-field.js');
let l=new R.Lab(),f=new F.Field(l);
f.add('water',800,450);
f.add('stone',800-F.radius('water')-F.radius('stone')-120,450,200,0);
f.add('cold',800+F.radius('water')+F.radius('cold')+120,450,-200,0);
for(let i=0;i<150&&f.objects.length>1;i++)f.step();
assert.equal(f.objects.length,1);assert.equal(f.objects[0].type,'glacier');
assert.equal(f.log[0].tick,f.log[1].tick);assert.deepEqual(f.log[1].inputs,['water','stone','cold']);
let total=0,events=0,pending=0;
function stress(seed){
 let z=seed>>>0,rng=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296},l=new R.Lab(),f=new F.Field(l);
 for(let i=0;i<64;i++){let ty=R.STARTERS[Math.floor(rng()*16)];f.add(ty,80+rng()*1440,80+rng()*740,rng()*800-400,rng()*800-400)}
 for(let i=0;i<600;i++){
  f.step();
  for(let o of f.objects){assert.ok([o.x,o.y,o.vx,o.vy].every(Number.isFinite));assert.ok(o.x>=o.r-1e-8&&o.x<=F.W-o.r+1e-8&&o.y>=o.r-1e-8&&o.y<=F.H-o.r+1e-8);assert.ok(o.parent===null||f.get(o.parent)?.pending.includes(o.id));assert.ok(o.pending.every(id=>f.get(id)?.parent===o.id))}
  let e=f.drain();events+=e.length;pending+=e.filter(x=>x.status==='pending').length;total++
 }return f.snapshot()
}
for(let s=1;s<=12;s++)assert.deepEqual(stress(s),stress(s));
console.log('PASS',total,'physics steps;',events,'contact events;',pending,'partial contacts; 12 paired reproducibility seeds; same-tick three-component reaction');
