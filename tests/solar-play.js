'use strict';
const assert=require('node:assert/strict'),R=require('../solar-reactions.js'),F=require('../solar-field.js'),P=require('../solar-play.js');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert.ok(x);checks++};
function drop(f,a,t){let b=f.add(t,200,200);f.begin(b.id);f.move(b.id,a.x,a.y);return f.end(b.id)}
let lab=new R.Lab(),f=new F.Field(lab),p=new P.Play();
let stone=f.add('stone',450,450);ok(p.placed(stone,f));eq(p.stage,1);
let dust=f.add('dust',180,450);ok(p.placed(dust,f));eq(p.stage,2);
f.begin(dust.id);f.move(dust.id,stone.x,stone.y);let e=f.end(dust.id);ok(p.event(e));eq(stone.type,'regolith');eq(p.stage,3);
let t=P.apply(f,'gravity',stone.x,stone.y,stone.id);eq(t.out,'asteroid');eq(t.tool,'gravity');ok(p.event(t));eq(p.stage,4);ok(!p.focus(999));ok(p.focus(stone.id));eq(p.stage,5);ok(!p.guideDone);ok(p.openSurface(stone.id));eq(p.stage,6);ok(!p.surfaceAction(stone.id,'cold'));ok(p.surfaceAction(stone.id,'light'));ok(p.guideDone);eq(p.stage,7);
eq(new P.Play(p.snapshot()).snapshot(),p.snapshot());
p.restart();eq(p.stage,0);ok(!p.guideDone);p.skip();ok(p.guideDone);
for(let m of P.MISSIONS){let q=new P.Play();ok(q.start(m.id));let lab=new R.Lab(),f=new F.Field(lab);
 while(lab.count<R.ELEMENTS.length){let n=lab.count;for(let r of R.RECIPES)if(lab.has(r.a)&&lab.has(r.b))lab.combine(r.a,r.b);ok(lab.count>n)}
 for(let key of m.goals){let r=R.RECIPES.find(x=>x.id===key)||R.MULTI.find(x=>x.id===key),inputs=r.inputs||[r.a,r.b];let base=f.add(inputs[0],800,450),res;for(let a of inputs.slice(1))res=drop(f,base,a);eq(res.id,key);eq(res.out,r.out);ok(q.event(res));ok(!q.event(res));f.clear()}
 ok(q.finished);ok(q.completed.includes(m.id));eq(new P.Play(q.snapshot()).snapshot(),q.snapshot())}
let field=new F.Field(new R.Lab()),a=field.add('ice',500,450),b=field.add('metal',1050,450);
eq(P.apply(field,'attract',700,450).affected,2);ok(a.vx>0&&b.vx<0);
eq(P.apply(field,'stop',a.x,a.y,a.id).affected,1);eq(a.vx,0);
eq(P.apply(field,'repel',700,450).affected,2);ok(a.vx<0);
eq(P.apply(field,'cold',a.x,a.y,a.id).out,'snow');
eq(P.apply(field,'magnetism',b.x,b.y,b.id).out,'magcore');
eq(P.apply(field,'heat',0,0,null),null);
let l=new R.Lab();l.combine('water','cold');let ff=new F.Field(l);let water=ff.add('water',450,450);eq(P.apply(ff,'cold',water.x,water.y,water.id).out,'frost');
console.log('PASS',checks,'assertions; complete seven-action tutorial; six missions with real reactions, no duplicate scoring, progress restore and real tool effects.');
