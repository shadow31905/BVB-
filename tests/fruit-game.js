'use strict';
const assert=require('node:assert/strict'),F=require('../fruit-core.js');
let checks=0,sections=0,worst=0;
const ok=x=>{assert.ok(x);checks++},eq=(x,y)=>{assert.deepEqual(x,y);checks++};
eq(F.FRUITS.length,24);eq(F.TRAILS.length,30);eq(F.SCENES.length,10);eq(F.MODES.length,5);eq(F.CHALLENGES.length,100);
eq(new Set(F.FRUITS.map(f=>f.name)).size,24);eq(new Set(F.CHALLENGES.map(c=>c.seed)).size,100);eq(new Set(F.CHALLENGES.map(c=>c.kind)).size,10);
for(const fruit of F.FRUITS){
 const mesh=F.makeMesh(fruit.id),v=Math.abs(F.signedVolume(mesh.faces));ok(v>0);ok(mesh.faces.length>=800);
 for(let angle of [.13,.51,1.11,2.4])for(let f of [-.35,.03,.35]){
  let n=[Math.cos(angle),Math.sin(angle),0],cut=F.sliceMesh(mesh,n,fruit.r*f);ok(cut!==null);ok(cut.area>0);
  let volumes=cut.halves.map(h=>Math.abs(F.signedVolume([...h.shell,...h.interior])));
  ok(volumes.every(x=>x>0));let err=Math.abs(volumes[0]+volumes[1]-v)/v;worst=Math.max(worst,err);ok(err<1e-8);
  ok(cut.halves.every(h=>h.interior.length>0&&h.shell.length>0));sections++;
 }
 eq(F.sliceMesh(mesh,[1,0,0],fruit.r*4),null);
 ok(F.segmentMeshHit([-fruit.r*2,0],[fruit.r*2,0],mesh)!==null);
 eq(F.segmentMeshHit([fruit.r*3,fruit.r*3],[fruit.r*4,fruit.r*4],mesh),null);
}
function fresh(mode='classic',id=null){let g=new F.FruitGame(F.config(mode,id,7,3));g.begin();g.spawnAt=1e8;return g}
function stationary(g,id,x,y,extra={}){return g.spawn(id,{x,y,angle:0,vx:0,vy:0,omega:0,...extra})}
let combo=fresh();for(let i=0;i<3;i++)stationary(combo,i,180+i*120,220);
ok(combo.pointerDown(1,60,220));eq(combo.move(1,560,220).length,3);eq(combo.sliced,3);eq(combo.bestCombo,3);eq(combo.fragments.length,6);eq(combo.precision,3);ok(combo.score>=9);eq(combo.move(1,60,220).length,0);ok(combo.pointerUp(1));eq(combo.comboCount,1);
let multi=fresh('zen');stationary(multi,21,180,120);stationary(multi,17,520,320);multi.pointerDown(11,70,120);multi.pointerDown(12,420,320);eq(multi.move(11,300,120).length,1);eq(multi.move(12,630,320).length,1);multi.pointerUp(11);multi.pointerUp(12);eq(multi.sliced,2);eq(multi.strokes,2);eq(multi.successStrokes,2);
let fast=fresh('zen');let moving=stationary(fast,0,500,250);moving.px=200;moving.py=250;fast.pointerDown(3,350,240);eq(fast.move(3,350,260).length,1);
let trap=fresh();stationary(trap,'trap',360,260);trap.pointerDown(1,280,260);trap.move(1,440,260);eq(trap.status,'lost');eq(trap.lives,0);
let misses=fresh();for(let i=0;i<3;i++){let f=stationary(misses,i,100+i*140,F.HEIGHT+100,{vy:100});f.entered=true}misses.step();eq(misses.missed,3);eq(misses.status,'lost');
let life=fresh();life.lives=1;life.addPoints(100);eq(life.lives,2);life.addPoints(100);eq(life.lives,3);life.addPoints(100);eq(life.lives,3);
let arcade=fresh('arcade');for(let bonus of ['freeze','double','frenzy','prism']){arcade.effect(bonus);ok(arcade.effects[bonus]>arcade.tick)}eq(arcade.bonusCount,4);eq(arcade.multiplier,3);
for(const mode of ['zen','arcade']){let g=fresh(mode);for(let n=0;n<g.c.duration/F.DT;n++)g.step();eq(g.status,'won');eq(g.remaining,0)}
for(const mode of ['zen','training']){let g=new F.FruitGame(F.config(mode,null,12,5));g.begin();for(let n=0;n<2400;n++){g.step();ok(g.fruits.length<=g.cap);ok(g.fruits.every(a=>a.kind==='fruit'))}}
for(const ch of F.CHALLENGES){let g=fresh('challenge',ch.id);eq(g.c.kind,ch.kind);switch(ch.kind){case 'score':case 'limited':g.score=ch.target;break;case 'combo':g.bestCombo=ch.target;break;case 'precision':g.precision=ch.target;break;case 'sequence':g.sequences=ch.target;break;case 'group':g.groups[ch.group]=ch.target;break;case 'survive':g.tick=Math.ceil(ch.target/F.DT);break;case 'bonus':g.bonusCount=ch.target;break;case 'variety':for(let i=0;i<ch.target;i++)g.byFruit[i]=1;break;case 'clean':g.sliced=ch.target;break}g.checkChallenge();eq(g.status,'won')}
let limited=fresh('challenge',6);limited.strokes=limited.c.limit+1;limited.checkChallenge();eq(limited.status,'lost');
let clean=fresh('challenge',10);clean.missed=1;clean.checkChallenge();eq(clean.status,'lost');
let resume=fresh('arcade');stationary(resume,13,300,210);resume.pointerDown(1,210,210);resume.move(1,380,210);resume.pointerUp(1);for(let i=0;i<10;i++)resume.step();let restored=new F.FruitGame(resume.c,resume.snapshot());eq(restored.snapshot(),resume.snapshot());for(let i=0;i<120;i++){resume.step();restored.step()}eq(restored.snapshot(),resume.snapshot());
console.log('PASS',checks,'assertions;',sections,'geometric cuts, 24 meshes, relative volume error',worst,'gesture collisions, combos, multi-pointer, five modes, 100 objective conditions and save replay');
