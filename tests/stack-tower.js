const assert=require('node:assert/strict');
const {StackTower}=require('../stack-tower.js');
const e=new StackTower();
assert.equal(e.score,0);
function position(delta){const m=e.moving,b=e.blocks.at(-1);m.offset=delta;m[m.axis]=b[m.axis]+delta}
position(.5);assert.equal(e.drop().kind,'place');assert.ok(Math.abs(e.blocks.at(-1).w-2.3)<1e-8);assert.equal(e.fragments.length,1);assert.equal(e.moving.axis,'z');
position(-.4);e.drop();assert.ok(Math.abs(e.blocks.at(-1).d-2.4)<1e-8);
for(let i=0;i<4;i++){position(0);assert.equal(e.drop().kind,'perfect')}
assert.equal(e.streak,4);assert.ok(e.blocks.at(-1).w>2.3);assert.ok(e.blocks.at(-1).d>2.4);
for(let i=0;i<80;i++)e.step(.05);assert.equal(e.fragments.length,0);assert.ok(Math.abs(e.moving.offset)<=e.moving.range);
position(e.blocks.at(-1)[e.moving.axis==='x'?'w':'d']+.1);assert.equal(e.drop().kind,'miss');assert.equal(e.ended,true);assert.equal(e.drop(),null);assert.equal(e.score,6);
e.reset();assert.equal(e.score,0);assert.equal(e.ended,false);
for(let i=0;i<500;i++){position(0);e.drop();assert.ok(e.blocks.at(-1).w<=e.initial);assert.ok(e.blocks.at(-1).d<=e.initial)}
assert.equal(e.score,500);console.log('PASS: overlap, both axes, fragments, perfect streak and bounded recovery, motion, miss, reset, 500 placements.');
